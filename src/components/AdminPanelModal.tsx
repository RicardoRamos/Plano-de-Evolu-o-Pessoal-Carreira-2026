import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Download,
  FileSpreadsheet,
  Lock,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Unlock,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import {
  useAuthAccess,
  type AccessRequestRecord,
  type UserAccessRecord,
} from '../contexts/AuthAccessContext';
import {
  ACCESS_POLICY_ITEMS,
  ACCESS_POLICY_PRESETS,
  DEFAULT_ACCESS_POLICY,
  FULL_ACCESS_PERMISSIONS,
  sanitizeOptionalUserPolicy,
  summarizeAccessPolicy,
  type AccessPolicy,
  type AccessPolicyKey,
  type StoredUserStatus,
} from '../utils/accessControl';
import {
  exportAdminRegistrationsCsv,
  exportAdminRegistrationsExcel,
} from '../utils/adminExport';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

type AdminTab = 'requests' | 'users' | 'locks';

const STATUS_LABELS: Record<StoredUserStatus | 'rejected', string> = {
  pending: 'Aguardando',
  approved: 'Liberado',
  blocked: 'Bloqueado',
  rejected: 'Recusado',
};

const INTEREST_LABELS: Record<string, string> = {
  personal: 'Análise Pessoal',
  commercial: 'Comercial & Vendas',
  both: 'Pessoal + Comercial',
};

function formatDate(ts?: { toDate?: () => Date } | null): string {
  if (!ts || typeof ts.toDate !== 'function') return 'Recente';
  return ts.toDate().toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function arePoliciesEqual(a: AccessPolicy, b: AccessPolicy): boolean {
  return (
    a.allowDisc === b.allowDisc &&
    a.allowSpin === b.allowSpin &&
    a.allowSwot === b.allowSwot &&
    a.allowW5h2 === b.allowW5h2 &&
    a.allowPdca === b.allowPdca &&
    a.allowDashboard === b.allowDashboard &&
    a.allowAi === b.allowAi &&
    a.allowExport === b.allowExport
  );
}

export function AdminPanelModal({ isOpen, onClose, onNotify }: AdminPanelModalProps) {
  const {
    isAdmin,
    user,
    accessPolicy,
    adminLoadLists,
    adminUpdateUserStatus,
    adminUpdateUserModuleAccess,
    adminReviewRequest,
    adminSaveAccessPolicy,
  } = useAuthAccess();

  const [activeTab, setActiveTab] = useState<AdminTab>('requests');
  const [users, setUsers] = useState<UserAccessRecord[]>([]);
  const [requests, setRequests] = useState<AccessRequestRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyUid, setBusyUid] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loadError, setLoadError] = useState<string | null>(null);

  // Global lock policy editor state
  const [draftPolicy, setDraftPolicy] = useState<AccessPolicy>(accessPolicy);
  const [savingPolicy, setSavingPolicy] = useState(false);

  // Per-user stage lock editor state
  const [editingLocksUid, setEditingLocksUid] = useState<string | null>(null);
  const [userDraftPolicy, setUserDraftPolicy] = useState<AccessPolicy>(DEFAULT_ACCESS_POLICY);

  useEffect(() => {
    if (isOpen) {
      setDraftPolicy(accessPolicy);
    } else {
      setEditingLocksUid(null);
    }
  }, [isOpen, accessPolicy]);

  const refreshData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setLoadError(null);
    try {
      const data = await adminLoadLists();
      setUsers(data.users);
      setRequests(data.requests);
    } catch {
      setLoadError('Não foi possível carregar os registros do Firebase agora.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, adminLoadLists]);

  useEffect(() => {
    if (isOpen && isAdmin) {
      void refreshData();
    }
  }, [isOpen, isAdmin, refreshData]);

  const filteredRequests = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return requests;
    return requests.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q) ||
        r.whatsapp.toLowerCase().includes(q),
    );
  }, [requests, searchTerm]);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q),
    );
  }, [users, searchTerm]);

  const pendingRequestsCount = useMemo(
    () => requests.filter((r) => r.status === 'pending').length,
    [requests],
  );

  const policyHasChanges = useMemo(
    () => !arePoliciesEqual(draftPolicy, accessPolicy),
    [draftPolicy, accessPolicy],
  );

  const draftSummary = useMemo(() => summarizeAccessPolicy(draftPolicy), [draftPolicy]);

  const manualItems = useMemo(
    () => ACCESS_POLICY_ITEMS.filter((item) => item.category === 'manual'),
    [],
  );

  const advancedItems = useMemo(
    () => ACCESS_POLICY_ITEMS.filter((item) => item.category === 'advanced'),
    [],
  );

  const totalRegistrationsCount = useMemo(() => {
    const uids = new Set<string>();
    users.forEach((u) => uids.add(u.uid));
    requests.forEach((r) => uids.add(r.uid));
    return uids.size;
  }, [users, requests]);

  if (!isOpen || !isAdmin) return null;

  const handleExportExcel = () => {
    const res = exportAdminRegistrationsExcel(users, requests);
    if (res.ok) {
      onNotify(
        `Planilha Excel (.xlsx) baixada com ${res.count} ${res.count === 1 ? 'cadastro' : 'cadastros'}.`,
      );
    } else {
      onNotify(
        `Planilha CSV baixada como alternativa (${res.count} ${res.count === 1 ? 'cadastro' : 'cadastros'}).`,
      );
    }
  };

  const handleExportCsv = () => {
    const res = exportAdminRegistrationsCsv(users, requests);
    onNotify(
      `Planilha CSV (.csv) baixada com ${res.count} ${res.count === 1 ? 'cadastro' : 'cadastros'}.`,
    );
  };

  const handleReview = async (req: AccessRequestRecord, decision: 'approved' | 'rejected') => {
    setBusyUid(req.uid);
    try {
      await adminReviewRequest(req, decision);
      await refreshData();
      onNotify(
        decision === 'approved'
          ? `Acesso liberado para ${req.name} (${req.email}).`
          : `Pedido de ${req.name} recusado.`,
      );
    } catch {
      setLoadError('Não foi possível atualizar a solicitação.');
    } finally {
      setBusyUid(null);
    }
  };

  const handleStatusChange = async (target: UserAccessRecord, nextStatus: StoredUserStatus) => {
    setBusyUid(target.uid);
    try {
      await adminUpdateUserStatus(target.uid, nextStatus);
      await refreshData();
      onNotify(
        `Status de ${target.displayName} atualizado para ${STATUS_LABELS[nextStatus]}.`,
      );
    } catch {
      setLoadError('Não foi possível atualizar o status do usuário.');
    } finally {
      setBusyUid(null);
    }
  };

  const handleTogglePolicyKey = (key: AccessPolicyKey) => {
    setDraftPolicy((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleApplyPreset = (presetPolicy: AccessPolicy) => {
    setDraftPolicy({ ...presetPolicy });
  };

  const handleSavePolicy = async () => {
    setSavingPolicy(true);
    setLoadError(null);
    try {
      await adminSaveAccessPolicy(draftPolicy);
      onNotify('Configuração global de travas salva e aplicada em tempo real.');
    } catch {
      setLoadError('Não foi possível salvar a configuração de travas.');
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleToggleEditUserLocks = (target: UserAccessRecord) => {
    if (editingLocksUid === target.uid) {
      setEditingLocksUid(null);
      return;
    }
    const existingCustom = sanitizeOptionalUserPolicy(target.moduleAccess);
    const initialPolicy: AccessPolicy = existingCustom
      ? { ...existingCustom }
      : target.status === 'approved'
        ? { ...FULL_ACCESS_PERMISSIONS }
        : { ...accessPolicy };
    setUserDraftPolicy(initialPolicy);
    setEditingLocksUid(target.uid);
  };

  const handleSaveUserLocks = async (target: UserAccessRecord) => {
    setBusyUid(target.uid);
    setLoadError(null);
    try {
      await adminUpdateUserModuleAccess(target.uid, userDraftPolicy);
      await refreshData();
      setEditingLocksUid(null);
      onNotify(`Travas por etapa salvas para ${target.displayName}.`);
    } catch {
      setLoadError(
        'Não foi possível salvar as travas deste usuário. Confirme se as regras atualizadas do Firestore já foram publicadas.',
      );
    } finally {
      setBusyUid(null);
    }
  };

  const handleResetUserLocks = async (target: UserAccessRecord) => {
    setBusyUid(target.uid);
    setLoadError(null);
    try {
      await adminUpdateUserModuleAccess(target.uid, null);
      await refreshData();
      setEditingLocksUid(null);
      onNotify(`${target.displayName} voltou a seguir o padrão do status (${STATUS_LABELS[target.status]}).`);
    } catch {
      setLoadError('Não foi possível restaurar o padrão de travas deste usuário.');
    } finally {
      setBusyUid(null);
    }
  };

  const renderPolicyToggleRow = (item: (typeof ACCESS_POLICY_ITEMS)[number]) => {
    const isOpenForVisitors = draftPolicy[item.key];
    return (
      <div
        key={item.key}
        className="p-4 bg-white dark:bg-slate-900 flex items-center justify-between gap-4"
      >
        <div className="min-w-0 space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-slate-900 dark:text-white">
              {item.label}
            </span>
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                isOpenForVisitors
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-amber-700 dark:text-amber-400'
              }`}
            >
              {isOpenForVisitors ? (
                <>
                  <Unlock className="w-3 h-3" aria-hidden="true" />
                  Livre para visitantes
                </>
              ) : (
                <>
                  <Lock className="w-3 h-3" aria-hidden="true" />
                  Exige aprovação
                </>
              )}
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            {item.description}
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isOpenForVisitors}
          aria-label={`${item.label}: ${isOpenForVisitors ? 'Livre para visitantes' : 'Exige aprovação'}`}
          onClick={() => handleTogglePolicyKey(item.key)}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
            isOpenForVisitors
              ? 'bg-emerald-600 dark:bg-emerald-500'
              : 'bg-slate-300 dark:bg-slate-700'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
              isOpenForVisitors ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-panel-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <div className="min-w-0">
              <h2
                id="admin-panel-title"
                className="font-display text-base font-bold text-slate-900 dark:text-white truncate"
              >
                Painel de Controle de Acesso (Admin)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Aprovações de usuários e controle granular das travas em tempo real · {user?.email}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={loading || totalRegistrationsCount === 0}
              onClick={handleExportExcel}
              title="Baixar planilha Excel (.xlsx) com todos os cadastros e pedidos"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800/80 rounded-lg transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">Baixar Excel</span>
              <span className="sm:hidden">Excel</span>
            </button>
            <button
              type="button"
              disabled={loading || totalRegistrationsCount === 0}
              onClick={handleExportCsv}
              title="Baixar planilha CSV (.csv) com todos os cadastros"
              className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>CSV</span>
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => void refreshData()}
              aria-label="Atualizar lista"
              className="p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar painel admin"
              className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Toolbar: Tabs + Search / Lock Summary */}
        <div className="px-6 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 bg-slate-50/70 dark:bg-slate-950/40">
          <div
            role="tablist"
            aria-label="Seções do painel administrativo"
            className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 self-start"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'requests'}
              onClick={() => setActiveTab('requests')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'requests'
                  ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Pedidos ({pendingRequestsCount} pend.)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'users'}
              onClick={() => setActiveTab('users')}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'users'
                  ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Usuários ({users.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'locks'}
              onClick={() => setActiveTab('locks')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'locks'
                  ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
              Controle de Travas
            </button>
          </div>

          {activeTab === 'locks' ? (
            <p className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
              {draftSummary.allManualLocked
                ? 'Modo fechado · todo o fluxo bloqueado'
                : `${draftSummary.openItems.length} livres · ${draftSummary.lockedItems.length} travados`}
            </p>
          ) : (
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar por nome ou e-mail..."
                aria-label="Buscar por nome ou e-mail"
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600"
              />
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {loadError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 px-4 py-3 text-xs text-rose-700 dark:text-rose-300"
            >
              {loadError}
            </div>
          )}

          {activeTab === 'locks' ? (
            <div className="space-y-5">
              {/* Atalho contextual para travas individuais */}
              <div className="rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/60 dark:bg-indigo-950/30 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  <strong>Travas globais:</strong> definem o que visitantes e contas sem regra individual podem usar. Para liberar ou bloquear etapas de um usuário específico, configure na aba <strong>Usuários</strong>.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('users')}
                  className="px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-300 dark:border-indigo-700 hover:bg-indigo-100/70 dark:hover:bg-indigo-950/70 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
                >
                  Configurar por usuário
                </button>
              </div>

              {/* Presets rápidos */}
              <div className="space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Perfis rápidos de bloqueio para visitantes não aprovados
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Contas aprovadas (sem restrição individual) e o admin têm acesso total.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {ACCESS_POLICY_PRESETS.map((preset) => {
                    const isSelected = arePoliciesEqual(draftPolicy, preset.policy);
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleApplyPreset(preset.policy)}
                        className={`text-left p-3.5 rounded-xl border transition-colors cursor-pointer space-y-1 ${
                          isSelected
                            ? 'border-indigo-600 dark:border-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/40'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900 dark:text-white">
                            {preset.label}
                          </span>
                          {isSelected && (
                            <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                          {preset.description}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fluxo Manual Granular */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Módulos do fluxo manual (ative o que deseja deixar livre sem aprovação)
                </p>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  {manualItems.map(renderPolicyToggleRow)}
                </div>
              </div>

              {/* Recursos Avançados */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Recursos avançados (IA e Exportações)
                </p>
                <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  {advancedItems.map(renderPolicyToggleRow)}
                </div>
              </div>

              {/* Barra de salvamento */}
              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {policyHasChanges
                    ? 'Você tem alterações pendentes. Salve para aplicar em tempo real.'
                    : 'Configuração sincronizada com o banco de dados.'}
                </p>
                <div className="flex items-center gap-2 shrink-0">
                  {policyHasChanges && (
                    <button
                      type="button"
                      disabled={savingPolicy}
                      onClick={() => setDraftPolicy(accessPolicy)}
                      className="px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                    >
                      Descartar
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={savingPolicy || !policyHasChanges}
                    onClick={() => void handleSavePolicy()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Save className="w-3.5 h-3.5" />
                    {savingPolicy ? 'Salvando...' : 'Salvar configuração de travas'}
                  </button>
                </div>
              </div>
            </div>
          ) : loading ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
              Carregando registros...
            </p>
          ) : activeTab === 'requests' ? (
            filteredRequests.length === 0 ? (
              <div className="py-10 text-center space-y-1">
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                  Nenhum pedido de acesso encontrado
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Pedidos enviados na página /vendas ou na trava da ferramenta aparecem aqui.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                {filteredRequests.map((req) => (
                  <div
                    key={req.uid}
                    className="p-4 bg-white dark:bg-slate-900 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                          {req.name}
                        </span>
                        <span className="text-xs text-slate-400">·</span>
                        <span
                          className={`text-xs font-semibold ${
                            req.status === 'approved'
                              ? 'text-emerald-700 dark:text-emerald-400'
                              : req.status === 'rejected'
                                ? 'text-rose-700 dark:text-rose-400'
                                : 'text-amber-700 dark:text-amber-400'
                          }`}
                        >
                          {STATUS_LABELS[req.status]}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {req.email}
                        {req.whatsapp ? ` · ${req.whatsapp}` : ''} ·{' '}
                        {INTEREST_LABELS[req.interest] || req.interest} ·{' '}
                        <span className="font-mono tabular-nums">{formatDate(req.updatedAt)}</span>
                      </p>
                      {req.message && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 pt-0.5">
                          “{req.message}”
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {req.status !== 'approved' && (
                        <button
                          type="button"
                          disabled={busyUid === req.uid}
                          onClick={() => void handleReview(req, 'approved')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Aprovar
                        </button>
                      )}
                      {req.status !== 'rejected' && (
                        <button
                          type="button"
                          disabled={busyUid === req.uid}
                          onClick={() => void handleReview(req, 'rejected')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <UserX className="w-3.5 h-3.5" />
                          Recusar
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : filteredUsers.length === 0 ? (
            <div className="py-10 text-center space-y-1">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Nenhum usuário encontrado
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Usuários que entrarem com Google aparecem automaticamente nesta lista.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              {filteredUsers.map((u) => {
                const isSelf = u.uid === user?.uid;
                const canManageUser = !isSelf && u.role !== 'admin';
                const customPolicy = sanitizeOptionalUserPolicy(u.moduleAccess);
                const customSummary = customPolicy ? summarizeAccessPolicy(customPolicy) : null;
                const isEditingLocks = editingLocksUid === u.uid;
                const draftUserSummary = isEditingLocks
                  ? summarizeAccessPolicy(userDraftPolicy)
                  : null;

                return (
                  <div key={u.uid} className="bg-white dark:bg-slate-900">
                    <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                          <span className="text-sm font-semibold text-slate-900 dark:text-white">
                            {u.displayName}
                          </span>
                          <span className="text-xs text-slate-400">·</span>
                          <span
                            className={`text-xs font-semibold ${
                              u.status === 'approved'
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : u.status === 'blocked'
                                  ? 'text-rose-700 dark:text-rose-400'
                                  : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {u.role === 'admin' ? 'Administrador' : STATUS_LABELS[u.status]}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          {u.email} ·{' '}
                          <span className="font-mono tabular-nums">{formatDate(u.updatedAt)}</span>
                        </p>
                        {canManageUser && customSummary && (
                          <p className="text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                            Travas personalizadas · {customSummary.openItems.length} de{' '}
                            {ACCESS_POLICY_ITEMS.length} etapas liberadas (
                            {customSummary.openItems.length > 0
                              ? customSummary.openItems.map((i) => i.shortLabel).join(', ')
                              : 'nenhuma'}
                            )
                          </p>
                        )}
                      </div>

                      {canManageUser && (
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={busyUid === u.uid}
                            onClick={() => handleToggleEditUserLocks(u)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 ${
                              isEditingLocks || customPolicy
                                ? 'text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 border-indigo-300 dark:border-indigo-700'
                                : 'text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                            }`}
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                            <span>
                              {customSummary
                                ? `Travas (${customSummary.openItems.length}/${ACCESS_POLICY_ITEMS.length})`
                                : 'Travas por etapa'}
                            </span>
                            {isEditingLocks ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {u.status !== 'approved' && (
                            <button
                              type="button"
                              disabled={busyUid === u.uid}
                              onClick={() => void handleStatusChange(u, 'approved')}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              Liberar acesso
                            </button>
                          )}
                          {u.status !== 'blocked' && (
                            <button
                              type="button"
                              disabled={busyUid === u.uid}
                              onClick={() => void handleStatusChange(u, 'blocked')}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <UserX className="w-3.5 h-3.5" />
                              Bloquear
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Painel expansível de travas por etapa deste usuário */}
                    {canManageUser && isEditingLocks && draftUserSummary && (
                      <div className="px-4 pb-4 pt-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950/50 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold text-slate-900 dark:text-white">
                              Etapas liberadas individualmente para {u.displayName}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              {draftUserSummary.openItems.length} de {ACCESS_POLICY_ITEMS.length}{' '}
                              etapas liberadas · aplica em tempo real para esta conta.
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setUserDraftPolicy({ ...FULL_ACCESS_PERMISSIONS })}
                              className="px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-emerald-400 rounded-md cursor-pointer"
                            >
                              Liberar tudo
                            </button>
                            <button
                              type="button"
                              onClick={() => setUserDraftPolicy({ ...DEFAULT_ACCESS_POLICY })}
                              className="px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-indigo-400 rounded-md cursor-pointer"
                            >
                              Parcial padrão
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setUserDraftPolicy({
                                  allowDisc: false,
                                  allowSpin: false,
                                  allowSwot: false,
                                  allowW5h2: false,
                                  allowPdca: false,
                                  allowDashboard: false,
                                  allowAi: false,
                                  allowExport: false,
                                })
                              }
                              className="px-2.5 py-1 text-[11px] font-semibold text-rose-700 dark:text-rose-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-rose-400 rounded-md cursor-pointer"
                            >
                              Bloquear tudo
                            </button>
                          </div>
                        </div>

                        {u.status === 'blocked' && (
                          <p className="text-[11px] text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-lg px-3 py-2">
                            Atenção: este usuário está com status <strong>Bloqueado</strong>.
                            Salve as etapas desejadas e clique em <strong>Liberar acesso</strong>{' '}
                            para ativar as permissões personalizadas dele.
                          </p>
                        )}

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {ACCESS_POLICY_ITEMS.map((item) => {
                            const isAllowedForUser = userDraftPolicy[item.key];
                            return (
                              <div
                                key={item.key}
                                className="px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3"
                              >
                                <div className="min-w-0">
                                  <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                    {item.shortLabel}
                                  </p>
                                  <p
                                    className={`text-[11px] font-medium ${
                                      isAllowedForUser
                                        ? 'text-emerald-700 dark:text-emerald-400'
                                        : 'text-amber-700 dark:text-amber-400'
                                    }`}
                                  >
                                    {isAllowedForUser ? 'Liberado' : 'Travado'}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  role="switch"
                                  aria-checked={isAllowedForUser}
                                  aria-label={`${item.shortLabel} para ${u.displayName}: ${isAllowedForUser ? 'Liberado' : 'Travado'}`}
                                  onClick={() =>
                                    setUserDraftPolicy((prev) => ({
                                      ...prev,
                                      [item.key]: !prev[item.key],
                                    }))
                                  }
                                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                                    isAllowedForUser
                                      ? 'bg-emerald-600 dark:bg-emerald-500'
                                      : 'bg-slate-300 dark:bg-slate-700'
                                  }`}
                                >
                                  <span
                                    className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                                      isAllowedForUser ? 'translate-x-5' : 'translate-x-0.5'
                                    }`}
                                  />
                                </button>
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1">
                          <div>
                            {customPolicy && (
                              <button
                                type="button"
                                disabled={busyUid === u.uid}
                                onClick={() => void handleResetUserLocks(u)}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer disabled:opacity-50"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                                Voltar ao padrão do status
                              </button>
                            )}
                          </div>
                          <div className="flex items-center gap-2 self-end sm:self-auto">
                            <button
                              type="button"
                              disabled={busyUid === u.uid}
                              onClick={() => setEditingLocksUid(null)}
                              className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                            >
                              Cancelar
                            </button>
                            <button
                              type="button"
                              disabled={busyUid === u.uid}
                              onClick={() => void handleSaveUserLocks(u)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 disabled:opacity-50 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <Save className="w-3.5 h-3.5" />
                              {busyUid === u.uid ? 'Salvando...' : 'Salvar travas do usuário'}
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
