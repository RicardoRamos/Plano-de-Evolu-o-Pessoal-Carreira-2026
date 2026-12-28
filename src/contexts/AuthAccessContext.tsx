import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import type { TabId } from '../types/strategy';
import {
  DEFAULT_ACCESS_POLICY,
  formatGoogleAuthError,
  isBootstrapAdminEmail,
  isTabAllowed,
  resolveEffectiveAccess,
  sanitizeAccessPolicy,
  sanitizeAdminNotes,
  sanitizeDisplayName,
  sanitizeOptionalUserPolicy,
  validateAccessRequestInput,
  type AccessInterest,
  type AccessPolicy,
  type AccessRequestInput,
  type AccessRequestStatus,
  type AccessStatus,
  type StoredUserStatus,
} from '../utils/accessControl';

export interface UserAccessRecord {
  uid: string;
  email: string;
  displayName: string;
  status: StoredUserStatus;
  role: 'user' | 'admin';
  notes: string;
  moduleAccess?: AccessPolicy | null;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface AccessRequestRecord {
  uid: string;
  name: string;
  email: string;
  whatsapp: string;
  interest: AccessInterest;
  message: string;
  status: AccessRequestStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

interface AuthAccessContextValue {
  authReady: boolean;
  user: FirebaseUser | null;
  userProfile: UserAccessRecord | null;
  myRequest: AccessRequestRecord | null;
  accessPolicy: AccessPolicy;
  permissions: AccessPolicy;
  hasCustomUserPolicy: boolean;
  isAdmin: boolean;
  accessStatus: AccessStatus;
  canUseAi: boolean;
  canExport: boolean;
  isFullyLocked: boolean;
  canAccessTab: (tab: TabId) => boolean;
  authBusy: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<boolean>;
  signOutUser: () => Promise<void>;
  submitAccessRequest: (input: AccessRequestInput) => Promise<{ ok: boolean; error?: string }>;
  adminLoadLists: () => Promise<{ users: UserAccessRecord[]; requests: AccessRequestRecord[] }>;
  adminUpdateUserStatus: (
    targetUid: string,
    nextStatus: StoredUserStatus,
    notes?: string,
  ) => Promise<void>;
  adminUpdateUserModuleAccess: (
    targetUid: string,
    nextModuleAccess: AccessPolicy | null,
  ) => Promise<void>;
  adminReviewRequest: (
    requestRecord: AccessRequestRecord,
    decision: 'approved' | 'rejected',
  ) => Promise<void>;
  adminSaveAccessPolicy: (nextPolicy: AccessPolicy) => Promise<void>;
}

const AuthAccessContext = createContext<AuthAccessContextValue | null>(null);

export function AuthAccessProvider({ children }: { children: ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userProfile, setUserProfile] = useState<UserAccessRecord | null>(null);
  const [myRequest, setMyRequest] = useState<AccessRequestRecord | null>(null);
  const [accessPolicy, setAccessPolicy] = useState<AccessPolicy>(DEFAULT_ACCESS_POLICY);
  const [isAdminRecord, setIsAdminRecord] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setUserProfile(null);
        setMyRequest(null);
        setIsAdminRecord(false);
      }
    });
    return unsub;
  }, []);

  // Live sync of global non-PII lock policy configured by admin (/appSettings/accessPolicy)
  useEffect(() => {
    const policyRef = doc(db, 'appSettings', 'accessPolicy');
    const unsubPolicy = onSnapshot(
      policyRef,
      (snap) => {
        if (snap.exists()) {
          setAccessPolicy(sanitizeAccessPolicy(snap.data()));
        } else {
          setAccessPolicy({ ...DEFAULT_ACCESS_POLICY });
        }
      },
      (error) => {
        // Fallback gracefully to DEFAULT_ACCESS_POLICY on transient/offline errors
        console.warn('Não foi possível sincronizar política de travas; usando padrão.', error);
        setAccessPolicy({ ...DEFAULT_ACCESS_POLICY });
      },
    );
    return unsubPolicy;
  }, []);

  const uid = user?.uid ?? null;
  const userEmail = user?.email ?? null;
  const emailVerified = Boolean(user?.emailVerified);
  const userDisplayName = user?.displayName ?? null;

  // Live sync of own user access profile (so admin approval unlocks instantly)
  useEffect(() => {
    if (!authReady || !uid || !emailVerified || !userEmail) return;

    let cancelled = false;
    const userPath = `users/${uid}`;
    const userRef = doc(db, 'users', uid);
    const reqRef = doc(db, 'accessRequests', uid);
    const bootstrapAdmin = isBootstrapAdminEmail(userEmail);

    const ensureProfileAndLoadRequest = async () => {
      try {
        const snap = await getDoc(userRef);
        if (!snap.exists() && !cancelled) {
          await setDoc(userRef, {
            uid,
            email: userEmail,
            displayName: sanitizeDisplayName(userDisplayName, userEmail),
            status: bootstrapAdmin ? 'approved' : 'pending',
            role: bootstrapAdmin ? 'admin' : 'user',
            notes: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        console.error('Erro ao inicializar perfil no Firestore:', userPath, err);
      }

      if (!bootstrapAdmin && !cancelled) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', uid));
          if (!cancelled) setIsAdminRecord(adminSnap.exists());
        } catch {
          if (!cancelled) setIsAdminRecord(false);
        }
      } else if (bootstrapAdmin && !cancelled) {
        setIsAdminRecord(true);
      }

      try {
        const reqSnap = await getDoc(reqRef);
        if (!cancelled) {
          setMyRequest(reqSnap.exists() ? (reqSnap.data() as AccessRequestRecord) : null);
        }
      } catch (err) {
        console.error('Erro ao consultar solicitação no Firestore:', `accessRequests/${uid}`, err);
      }
    };

    void ensureProfileAndLoadRequest();

    const unsubProfile = onSnapshot(
      userRef,
      (snap) => {
        if (snap.exists()) {
          setUserProfile(snap.data() as UserAccessRecord);
        }
      },
      (error) => {
        console.error('Erro ao sincronizar perfil no Firestore:', userPath, error);
      },
    );

    const unsubReq = onSnapshot(
      reqRef,
      (snap) => {
        setMyRequest(snap.exists() ? (snap.data() as AccessRequestRecord) : null);
      },
      (error) => {
        console.error('Erro ao sincronizar solicitação no Firestore:', `accessRequests/${uid}`, error);
      },
    );

    return () => {
      cancelled = true;
      unsubProfile();
      unsubReq();
    };
  }, [authReady, uid, emailVerified, userEmail, userDisplayName]);

  const effective = useMemo(
    () =>
      resolveEffectiveAccess({
        isSignedIn: Boolean(user),
        emailVerified,
        email: userEmail,
        profileStatus: userProfile?.status ?? null,
        isAdminRecord,
        policy: accessPolicy,
        userModuleAccess: sanitizeOptionalUserPolicy(userProfile?.moduleAccess),
      }),
    [
      user,
      emailVerified,
      userEmail,
      userProfile?.status,
      userProfile?.moduleAccess,
      isAdminRecord,
      accessPolicy,
    ],
  );

  const canAccessTab = useCallback(
    (tab: TabId) => isTabAllowed(tab, effective.permissions),
    [effective.permissions],
  );

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      return true;
    } catch (err) {
      const code = (err as { code?: string })?.code ?? '';
      const hostname = typeof window !== 'undefined' ? window.location.hostname : undefined;
      setAuthError(formatGoogleAuthError(code, hostname));
      return false;
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signOut(auth);
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const submitAccessRequest = useCallback(
    async (input: AccessRequestInput): Promise<{ ok: boolean; error?: string }> => {
      if (!user || !user.email || !user.emailVerified) {
        return {
          ok: false,
          error: 'Entre com sua conta Google verificada antes de enviar a solicitação.',
        };
      }

      const validation = validateAccessRequestInput(input);
      if (!validation.valid) {
        const firstErr = Object.values(validation.errors)[0] ?? 'Revise os campos preenchidos.';
        return { ok: false, error: firstErr };
      }

      const reqPath = `accessRequests/${user.uid}`;
      const reqRef = doc(db, 'accessRequests', user.uid);
      const cleanName = input.name.trim().slice(0, 120);
      const cleanWhatsapp = input.whatsapp.trim().slice(0, 30);
      const cleanMessage = input.message.trim().slice(0, 500);

      try {
        const existingSnap = await getDoc(reqRef);
        if (existingSnap.exists()) {
          const existingData = existingSnap.data() as AccessRequestRecord;
          if (existingData.status !== 'pending') {
            return {
              ok: false,
              error:
                existingData.status === 'approved'
                  ? 'Seu acesso já foi aprovado.'
                  : 'Sua solicitação anterior foi encerrada pelo administrador.',
            };
          }
          await updateDoc(reqRef, {
            name: cleanName,
            whatsapp: cleanWhatsapp,
            interest: input.interest,
            message: cleanMessage,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(reqRef, {
            uid: user.uid,
            name: cleanName,
            email: user.email,
            whatsapp: cleanWhatsapp,
            interest: input.interest,
            message: cleanMessage,
            status: 'pending',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        return { ok: true };
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, reqPath);
      }
    },
    [user],
  );

  const adminLoadLists = useCallback(async () => {
    if (!effective.isAdmin) {
      return { users: [], requests: [] };
    }

    try {
      const usersQuery = query(
        collection(db, 'users'),
        orderBy('updatedAt', 'desc'),
        limit(500),
      );
      const usersSnap = await getDocs(usersQuery);
      const users = usersSnap.docs.map((d) => d.data() as UserAccessRecord);

      const reqQuery = query(
        collection(db, 'accessRequests'),
        orderBy('updatedAt', 'desc'),
        limit(500),
      );
      const reqSnap = await getDocs(reqQuery);
      const requests = reqSnap.docs.map((d) => d.data() as AccessRequestRecord);

      return { users, requests };
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'users|accessRequests');
    }
  }, [effective.isAdmin]);

  const adminUpdateUserStatus = useCallback(
    async (targetUid: string, nextStatus: StoredUserStatus, notes?: string) => {
      if (!effective.isAdmin) return;
      const userPath = `users/${targetUid}`;
      try {
        const userRef = doc(db, 'users', targetUid);
        const reqRef = doc(db, 'accessRequests', targetUid);
        const reqSnap = await getDoc(reqRef);

        const batch = writeBatch(db);
        const userPatch: Record<string, unknown> = {
          status: nextStatus,
          updatedAt: serverTimestamp(),
        };
        if (typeof notes === 'string') {
          userPatch.notes = sanitizeAdminNotes(notes);
        }
        batch.update(userRef, userPatch);

        if (reqSnap.exists()) {
          batch.update(reqRef, {
            status:
              nextStatus === 'approved'
                ? 'approved'
                : nextStatus === 'blocked'
                  ? 'rejected'
                  : 'pending',
            updatedAt: serverTimestamp(),
          });
        }

        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, userPath);
      }
    },
    [effective.isAdmin],
  );

  const adminReviewRequest = useCallback(
    async (requestRecord: AccessRequestRecord, decision: 'approved' | 'rejected') => {
      if (!effective.isAdmin) return;
      const reqPath = `accessRequests/${requestRecord.uid}`;
      try {
        const reqRef = doc(db, 'accessRequests', requestRecord.uid);
        const userRef = doc(db, 'users', requestRecord.uid);
        const existingUserSnap = await getDoc(userRef);

        const batch = writeBatch(db);
        batch.update(reqRef, {
          status: decision,
          updatedAt: serverTimestamp(),
        });

        const nextUserStatus: StoredUserStatus = decision === 'approved' ? 'approved' : 'blocked';

        if (existingUserSnap.exists()) {
          batch.update(userRef, {
            status: nextUserStatus,
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(userRef, {
            uid: requestRecord.uid,
            email: requestRecord.email,
            displayName: sanitizeDisplayName(requestRecord.name, requestRecord.email),
            status: nextUserStatus,
            role: 'user',
            notes: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, reqPath);
      }
    },
    [effective.isAdmin],
  );

  const adminUpdateUserModuleAccess = useCallback(
    async (targetUid: string, nextModuleAccess: AccessPolicy | null) => {
      if (!effective.isAdmin) return;
      const userPath = `users/${targetUid}`;
      try {
        const userRef = doc(db, 'users', targetUid);
        const cleanModuleAccess = nextModuleAccess
          ? (() => {
              const clean = sanitizeAccessPolicy(nextModuleAccess);
              return {
                allowDisc: clean.allowDisc,
                allowSpin: clean.allowSpin,
                allowSwot: clean.allowSwot,
                allowW5h2: clean.allowW5h2,
                allowPdca: clean.allowPdca,
                allowDashboard: clean.allowDashboard,
                allowAi: clean.allowAi,
                allowExport: clean.allowExport,
              };
            })()
          : null;

        await updateDoc(userRef, {
          moduleAccess: cleanModuleAccess,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, userPath);
      }
    },
    [effective.isAdmin],
  );

  const adminSaveAccessPolicy = useCallback(
    async (nextPolicy: AccessPolicy) => {
      if (!effective.isAdmin) return;
      const clean = sanitizeAccessPolicy(nextPolicy);
      const policyPath = 'appSettings/accessPolicy';
      try {
        await setDoc(doc(db, 'appSettings', 'accessPolicy'), {
          allowDisc: clean.allowDisc,
          allowSpin: clean.allowSpin,
          allowSwot: clean.allowSwot,
          allowW5h2: clean.allowW5h2,
          allowPdca: clean.allowPdca,
          allowDashboard: clean.allowDashboard,
          allowAi: clean.allowAi,
          allowExport: clean.allowExport,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, policyPath);
      }
    },
    [effective.isAdmin],
  );

  const value = useMemo<AuthAccessContextValue>(
    () => ({
      authReady,
      user,
      userProfile,
      myRequest,
      accessPolicy,
      permissions: effective.permissions,
      hasCustomUserPolicy: effective.hasCustomUserPolicy,
      isAdmin: effective.isAdmin,
      accessStatus: effective.accessStatus,
      canUseAi: effective.canUseAi,
      canExport: effective.canExport,
      isFullyLocked: effective.isFullyLocked,
      canAccessTab,
      authBusy,
      authError,
      clearAuthError,
      signInWithGoogle,
      signOutUser,
      submitAccessRequest,
      adminLoadLists,
      adminUpdateUserStatus,
      adminUpdateUserModuleAccess,
      adminReviewRequest,
      adminSaveAccessPolicy,
    }),
    [
      authReady,
      user,
      userProfile,
      myRequest,
      accessPolicy,
      effective,
      canAccessTab,
      authBusy,
      authError,
      clearAuthError,
      signInWithGoogle,
      signOutUser,
      submitAccessRequest,
      adminLoadLists,
      adminUpdateUserStatus,
      adminUpdateUserModuleAccess,
      adminReviewRequest,
      adminSaveAccessPolicy,
    ],
  );

  return <AuthAccessContext.Provider value={value}>{children}</AuthAccessContext.Provider>;
}

export function useAuthAccess(): AuthAccessContextValue {
  const ctx = useContext(AuthAccessContext);
  if (!ctx) {
    throw new Error('useAuthAccess deve ser usado dentro de AuthAccessProvider.');
  }
  return ctx;
}
