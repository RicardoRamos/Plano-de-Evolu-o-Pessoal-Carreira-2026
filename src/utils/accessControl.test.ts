import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACCESS_POLICY_PRESETS,
  BOOTSTRAP_ADMIN_EMAIL,
  DEFAULT_ACCESS_POLICY,
  FULL_ACCESS_PERMISSIONS,
  formatGoogleAuthError,
  getFirstAllowedTab,
  getTabGatedFeature,
  isTabAllowed,
  resolveEffectiveAccess,
  sanitizeAccessPolicy,
  sanitizeAdminNotes,
  sanitizeDisplayName,
  summarizeAccessPolicy,
  validateAccessRequestInput,
} from './accessControl';

test('default partial lock keeps DISC/SPIN/SWOT/Dashboard open and locks 5W2H, PDCA, AI, and Exports', () => {
  assert.equal(DEFAULT_ACCESS_POLICY.allowDisc, true);
  assert.equal(DEFAULT_ACCESS_POLICY.allowSpin, true);
  assert.equal(DEFAULT_ACCESS_POLICY.allowSwot, true);
  assert.equal(DEFAULT_ACCESS_POLICY.allowDashboard, true);
  assert.equal(DEFAULT_ACCESS_POLICY.allowW5h2, false);
  assert.equal(DEFAULT_ACCESS_POLICY.allowPdca, false);
  assert.equal(DEFAULT_ACCESS_POLICY.allowAi, false);
  assert.equal(DEFAULT_ACCESS_POLICY.allowExport, false);

  const guest = resolveEffectiveAccess({
    isSignedIn: false,
    emailVerified: false,
    email: null,
    profileStatus: null,
  });
  assert.equal(guest.accessStatus, 'guest');
  assert.equal(guest.isFullyLocked, false);
  assert.equal(isTabAllowed('disc-diagnostic', guest.permissions), true);
  assert.equal(isTabAllowed('disc-playbook', guest.permissions), true);
  assert.equal(isTabAllowed('swot', guest.permissions), true);
  assert.equal(isTabAllowed('dashboard', guest.permissions), true);
  assert.equal(isTabAllowed('5w2h', guest.permissions), false);
  assert.equal(isTabAllowed('pdca', guest.permissions), false);
  assert.equal(guest.canUseAi, false);
  assert.equal(guest.canExport, false);
  assert.equal(getTabGatedFeature('5w2h'), 'module-5w2h');
  assert.equal(getTabGatedFeature('pdca'), 'module-pdca');
});

test('admin lock-all preset blocks the entire flow for guests/pending while keeping admin and approved users fully unlocked', () => {
  const lockAllPreset = ACCESS_POLICY_PRESETS.find((p) => p.id === 'lock-all')!;
  const guestLocked = resolveEffectiveAccess({
    isSignedIn: false,
    emailVerified: false,
    email: null,
    profileStatus: null,
    policy: lockAllPreset.policy,
  });
  assert.equal(guestLocked.isFullyLocked, true);
  assert.equal(getFirstAllowedTab(guestLocked.permissions, 'personal'), null);
  assert.equal(isTabAllowed('disc-diagnostic', guestLocked.permissions), false);
  assert.equal(isTabAllowed('swot', guestLocked.permissions), false);

  const approvedUser = resolveEffectiveAccess({
    isSignedIn: true,
    emailVerified: true,
    email: 'cliente@empresa.com.br',
    profileStatus: 'approved',
    policy: lockAllPreset.policy,
  });
  assert.equal(approvedUser.isFullyLocked, false);
  assert.deepEqual(approvedUser.permissions, FULL_ACCESS_PERMISSIONS);
  assert.equal(approvedUser.canUseAi, true);
  assert.equal(approvedUser.canExport, true);

  const verifiedAdmin = resolveEffectiveAccess({
    isSignedIn: true,
    emailVerified: true,
    email: BOOTSTRAP_ADMIN_EMAIL,
    profileStatus: 'pending',
    policy: lockAllPreset.policy,
  });
  assert.equal(verifiedAdmin.isAdmin, true);
  assert.equal(verifiedAdmin.isFullyLocked, false);
  assert.deepEqual(verifiedAdmin.permissions, FULL_ACCESS_PERMISSIONS);

  // Unverified spoofed admin email must NEVER get admin privileges
  const unverifiedAdmin = resolveEffectiveAccess({
    isSignedIn: true,
    emailVerified: false,
    email: BOOTSTRAP_ADMIN_EMAIL,
    profileStatus: 'pending',
    policy: lockAllPreset.policy,
  });
  assert.equal(unverifiedAdmin.isAdmin, false);
  assert.equal(unverifiedAdmin.isFullyLocked, true);
  assert.equal(unverifiedAdmin.canUseAi, false);
});

test('custom admin policy lets admin pick individual manual modules and sanitizes malformed payloads', () => {
  const custom = sanitizeAccessPolicy({
    allowDisc: true,
    allowSpin: false,
    allowSwot: false,
    allowW5h2: true,
    allowPdca: false,
    allowDashboard: 'invalid', // falls back to default true
  });
  assert.equal(custom.allowDisc, true);
  assert.equal(custom.allowSpin, false);
  assert.equal(custom.allowSwot, false);
  assert.equal(custom.allowW5h2, true);
  assert.equal(custom.allowPdca, false);
  assert.equal(custom.allowDashboard, true);
  assert.equal(custom.allowAi, false);
  assert.equal(custom.allowExport, false);

  const summary = summarizeAccessPolicy(custom);
  assert.equal(summary.allManualLocked, false);
  assert.equal(summary.allManualOpen, false);
  assert.equal(summary.openManualCount, 3);
  assert.equal(getFirstAllowedTab(custom, 'commercial'), 'disc-diagnostic');
});

test('validateAccessRequestInput and sanitizers match firebase-blueprint.json limits', () => {
  const invalid = validateAccessRequestInput({
    name: 'A',
    whatsapp: '123',
    interest: 'both',
    message: 'x'.repeat(501),
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.whatsapp);
  assert.ok(invalid.errors.message);

  const valid = validateAccessRequestInput({
    name: 'Marina Silva',
    whatsapp: '(11) 99988-7766',
    interest: 'commercial',
    message: 'Quero usar com minha equipe comercial.',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});

  assert.equal(sanitizeDisplayName('', 'joao@teste.com'), 'joao');
  assert.equal(sanitizeDisplayName('a'.repeat(150)).length, 120);
  assert.equal(sanitizeAdminNotes('n'.repeat(400)).length, 300);
});

test('formatGoogleAuthError returns null on user cancel and actionable Portuguese diagnostics otherwise', () => {
  assert.equal(formatGoogleAuthError('auth/popup-closed-by-user'), null);
  assert.equal(formatGoogleAuthError('auth/cancelled-popup-request'), null);

  const blocked = formatGoogleAuthError('auth/popup-blocked');
  assert.ok(blocked && blocked.includes('pop-up'));

  const unauthorized = formatGoogleAuthError('auth/unauthorized-domain', 'meuapp.run.app');
  assert.ok(unauthorized && unauthorized.includes('meuapp.run.app'));
  assert.ok(unauthorized && unauthorized.includes('Authorized domains'));

  const unknown = formatGoogleAuthError('auth/custom-failure');
  assert.ok(unknown && unknown.includes('auth/custom-failure'));

  const empty = formatGoogleAuthError('');
  assert.ok(empty && empty.includes('Google'));
});

test('per-user moduleAccess overrides global policy for approved and pending users while respecting blocked and admin rules', () => {
  const onlySwotAnd5w2h = {
    allowDisc: false,
    allowSpin: false,
    allowSwot: true,
    allowW5h2: true,
    allowPdca: false,
    allowDashboard: false,
    allowAi: false,
    allowExport: false,
  };

  // Approved user with custom per-user locks only gets the exact stages enabled by admin
  const approvedCustom = resolveEffectiveAccess({
    isSignedIn: true,
    emailVerified: true,
    email: 'aluno@empresa.com',
    profileStatus: 'approved',
    userModuleAccess: onlySwotAnd5w2h,
  });
  assert.equal(approvedCustom.hasCustomUserPolicy, true);
  assert.equal(approvedCustom.accessStatus, 'approved');
  assert.equal(isTabAllowed('swot', approvedCustom.permissions), true);
  assert.equal(isTabAllowed('5w2h', approvedCustom.permissions), true);
  assert.equal(isTabAllowed('disc-diagnostic', approvedCustom.permissions), false);
  assert.equal(isTabAllowed('pdca', approvedCustom.permissions), false);
  assert.equal(approvedCustom.canUseAi, false);
  assert.equal(approvedCustom.canExport, false);

  // Pending user granted specific stages by admin gets those stages immediately
  const pendingCustom = resolveEffectiveAccess({
    isSignedIn: true,
    emailVerified: true,
    email: 'novo@empresa.com',
    profileStatus: 'pending',
    userModuleAccess: onlySwotAnd5w2h,
  });
  assert.equal(pendingCustom.hasCustomUserPolicy, true);
  assert.equal(isTabAllowed('5w2h', pendingCustom.permissions), true);
  assert.equal(isTabAllowed('disc-diagnostic', pendingCustom.permissions), false);

  // Blocked user ignores custom unlocks and falls back to global policy
  const blockedUser = resolveEffectiveAccess({
    isSignedIn: true,
    emailVerified: true,
    email: 'bloqueado@empresa.com',
    profileStatus: 'blocked',
    userModuleAccess: FULL_ACCESS_PERMISSIONS,
  });
  assert.equal(blockedUser.hasCustomUserPolicy, false);
  assert.equal(blockedUser.accessStatus, 'blocked');
  assert.equal(isTabAllowed('5w2h', blockedUser.permissions), false);
  assert.equal(blockedUser.canUseAi, false);

  // Admin always stays fully unlocked regardless of any moduleAccess field
  const adminRes = resolveEffectiveAccess({
    isSignedIn: true,
    emailVerified: true,
    email: BOOTSTRAP_ADMIN_EMAIL,
    profileStatus: 'approved',
    userModuleAccess: onlySwotAnd5w2h,
  });
  assert.equal(adminRes.isAdmin, true);
  assert.deepEqual(adminRes.permissions, FULL_ACCESS_PERMISSIONS);
});


