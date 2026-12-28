import type { AppMode, TabId } from '../types/strategy';

export const BOOTSTRAP_ADMIN_EMAIL = 'ricardoramos021@gmail.com';

export type StoredUserStatus = 'pending' | 'approved' | 'blocked';
export type AccessStatus = 'guest' | StoredUserStatus;
export type AccessRequestStatus = 'pending' | 'approved' | 'rejected';
export type AccessInterest = 'personal' | 'commercial' | 'both';

export interface AccessPolicy {
  allowDisc: boolean;
  allowSpin: boolean;
  allowSwot: boolean;
  allowW5h2: boolean;
  allowPdca: boolean;
  allowDashboard: boolean;
  allowAi: boolean;
  allowExport: boolean;
}

export type AccessPolicyKey = keyof AccessPolicy;

export const MANUAL_POLICY_KEYS: AccessPolicyKey[] = [
  'allowDisc',
  'allowSpin',
  'allowSwot',
  'allowW5h2',
  'allowPdca',
  'allowDashboard',
];

export const DEFAULT_ACCESS_POLICY: AccessPolicy = {
  allowDisc: true,
  allowSpin: true,
  allowSwot: true,
  allowW5h2: false,
  allowPdca: false,
  allowDashboard: true,
  allowAi: false,
  allowExport: false,
};

export const FULL_ACCESS_PERMISSIONS: AccessPolicy = {
  allowDisc: true,
  allowSpin: true,
  allowSwot: true,
  allowW5h2: true,
  allowPdca: true,
  allowDashboard: true,
  allowAi: true,
  allowExport: true,
};

export type AccessPolicyPresetId = 'partial-default' | 'lock-all' | 'manual-open';

export interface AccessPolicyPreset {
  id: AccessPolicyPresetId;
  label: string;
  description: string;
  policy: AccessPolicy;
}

export const ACCESS_POLICY_PRESETS: AccessPolicyPreset[] = [
  {
    id: 'partial-default',
    label: 'Trava Parcial Padrão',
    description: 'DISC, SPIN, SWOT e Dashboard livres; 5W2H, PDCA, IA e Exportações bloqueados.',
    policy: { ...DEFAULT_ACCESS_POLICY },
  },
  {
    id: 'lock-all',
    label: 'Bloquear Todo o Fluxo',
    description: 'Exige login Google aprovado pelo administrador para acessar qualquer etapa.',
    policy: {
      allowDisc: false,
      allowSpin: false,
      allowSwot: false,
      allowW5h2: false,
      allowPdca: false,
      allowDashboard: false,
      allowAi: false,
      allowExport: false,
    },
  },
  {
    id: 'manual-open',
    label: 'Liberar Todo o Fluxo Manual',
    description: 'Todo o planejamento manual aberto (inclusive 5W2H e PDCA); apenas IA e Exportações travados.',
    policy: {
      allowDisc: true,
      allowSpin: true,
      allowSwot: true,
      allowW5h2: true,
      allowPdca: true,
      allowDashboard: true,
      allowAi: false,
      allowExport: false,
    },
  },
];

export interface AccessPolicyItemMeta {
  key: AccessPolicyKey;
  label: string;
  shortLabel: string;
  description: string;
  category: 'manual' | 'advanced';
}

export const ACCESS_POLICY_ITEMS: AccessPolicyItemMeta[] = [
  {
    key: 'allowDisc',
    label: 'Diagnóstico DISC, Guia de Perfis e Matriz 4×4',
    shortLabel: 'DISC & Perfis',
    description: 'Autodiagnóstico comportamental, perfis D/I/S/C e tabela comparativa.',
    category: 'manual',
  },
  {
    key: 'allowSpin',
    label: 'Roteiros e Reflexões SPIN',
    shortLabel: 'Roteiros SPIN',
    description: 'Criação e preenchimento de roteiros consultivos e reflexões SPIN.',
    category: 'manual',
  },
  {
    key: 'allowSwot',
    label: 'Matriz SWOT (manual)',
    shortLabel: 'Matriz SWOT',
    description: 'Cadastro e priorização de Forças, Fraquezas, Oportunidades e Ameaças.',
    category: 'manual',
  },
  {
    key: 'allowW5h2',
    label: 'Plano de Ação 5W2H',
    shortLabel: 'Plano 5W2H',
    description: 'Acesso à tabela de ações 5W2H, criação e edição de tarefas estratégicas.',
    category: 'manual',
  },
  {
    key: 'allowPdca',
    label: 'Ciclo PDCA',
    shortLabel: 'Ciclo PDCA',
    description: 'Quadro Plan-Do-Check-Act, metas de KPI e histórico de ciclos.',
    category: 'manual',
  },
  {
    key: 'allowDashboard',
    label: 'Dashboard & Métricas',
    shortLabel: 'Dashboard',
    description: 'Painel executivo com gráficos e indicadores em tempo real.',
    category: 'manual',
  },
  {
    key: 'allowAi',
    label: 'Geração Automática com IA',
    shortLabel: 'Geração com IA',
    description: 'Conversão automática de itens da SWOT em ações 5W2H e PDCA via IA.',
    category: 'advanced',
  },
  {
    key: 'allowExport',
    label: 'Exportações (Excel, CSV, Markdown e PDF)',
    shortLabel: 'Exportações',
    description: 'Download de relatórios em Excel, CSV, Markdown e impressão/PDF de Playbooks.',
    category: 'advanced',
  },
];

export type GatedFeature =
  | 'module-disc'
  | 'module-spin'
  | 'module-swot'
  | 'module-5w2h'
  | 'module-pdca'
  | 'module-dashboard'
  | 'workspace-all'
  | 'ai-plan'
  | 'export-excel'
  | 'export-csv'
  | 'export-markdown'
  | 'export-pdf'
  | 'export-playbook-pdf';

export interface EffectiveAccessInput {
  isSignedIn: boolean;
  emailVerified: boolean;
  email: string | null | undefined;
  profileStatus: StoredUserStatus | null | undefined;
  isAdminRecord?: boolean;
  policy?: AccessPolicy;
  userModuleAccess?: AccessPolicy | null;
}

export interface EffectiveAccessResult {
  isAdmin: boolean;
  accessStatus: AccessStatus;
  permissions: AccessPolicy;
  canUseAi: boolean;
  canExport: boolean;
  isFullyLocked: boolean;
  hasCustomUserPolicy: boolean;
}

export interface AccessRequestInput {
  name: string;
  whatsapp: string;
  interest: AccessInterest;
  message: string;
}

export interface AccessRequestValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof AccessRequestInput, string>>;
}

export const GATED_FEATURE_INFO: Record<
  GatedFeature,
  { title: string; description: string }
> = {
  'module-disc': {
    title: 'Diagnóstico DISC e Guia de Perfis',
    description:
      'O módulo de diagnóstico comportamental DISC e a Matriz 4×4 estão restritos a contas aprovadas pelo administrador.',
  },
  'module-spin': {
    title: 'Roteiros e Reflexões SPIN',
    description:
      'A criação e o gerenciamento de Roteiros e Reflexões SPIN ficam liberados após a aprovação da sua conta Google.',
  },
  'module-swot': {
    title: 'Matriz SWOT Estratégica',
    description:
      'O preenchimento e o gerenciamento da Matriz SWOT estão restritos a contas aprovadas pelo administrador.',
  },
  'module-5w2h': {
    title: 'Plano de Ação 5W2H',
    description:
      'O acesso ao Plano de Ação 5W2H (criação, edição e acompanhamento de tarefas) é exclusivo para contas aprovadas pelo administrador.',
  },
  'module-pdca': {
    title: 'Ciclo PDCA de Melhoria Contínua',
    description:
      'O quadro PDCA (Planejar, Executar, Verificar e Agir) e o histórico de ciclos ficam liberados após a aprovação do seu acesso.',
  },
  'module-dashboard': {
    title: 'Dashboard e Gráficos Executivos',
    description:
      'O painel de indicadores e gráficos em tempo real está restrito a contas aprovadas pelo administrador.',
  },
  'workspace-all': {
    title: 'Acesso Restrito à Ferramenta',
    description:
      'O administrador configurou a plataforma no modo fechado. Entre com sua conta Google e aguarde a aprovação para acessar o fluxo completo.',
  },
  'ai-plan': {
    title: 'Geração automática de planos com IA',
    description:
      'A conversão automática de itens da Matriz SWOT em planos 5W2H e ciclos PDCA via Inteligência Artificial é exclusiva para contas aprovadas.',
  },
  'export-excel': {
    title: 'Exportação em Excel (.xlsx)',
    description:
      'O download da planilha estruturada em Excel (.xlsx) fica liberado após a aprovação do seu acesso.',
  },
  'export-csv': {
    title: 'Exportação em CSV (.csv)',
    description:
      'A exportação de dados em CSV fica liberada após a aprovação do seu acesso.',
  },
  'export-markdown': {
    title: 'Exportação em Markdown (.md)',
    description:
      'A visualização e o download do relatório em Markdown ficam liberados após a aprovação do seu acesso.',
  },
  'export-pdf': {
    title: 'Impressão e relatório PDF',
    description:
      'A geração do relatório completo em PDF/impressão fica liberada após a aprovação do seu acesso.',
  },
  'export-playbook-pdf': {
    title: 'Exportação de Playbook SPIN em PDF',
    description:
      'O download do roteiro SPIN formatado em PDF executivo fica liberado após a aprovação do seu acesso.',
  },
};

export function isBootstrapAdminEmail(email: string | null | undefined): boolean {
  return typeof email === 'string' && email.trim().toLowerCase() === BOOTSTRAP_ADMIN_EMAIL;
}

export function sanitizeAccessPolicy(raw: unknown): AccessPolicy {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...DEFAULT_ACCESS_POLICY };
  }
  const obj = raw as Record<string, unknown>;
  return {
    allowDisc: typeof obj.allowDisc === 'boolean' ? obj.allowDisc : DEFAULT_ACCESS_POLICY.allowDisc,
    allowSpin: typeof obj.allowSpin === 'boolean' ? obj.allowSpin : DEFAULT_ACCESS_POLICY.allowSpin,
    allowSwot: typeof obj.allowSwot === 'boolean' ? obj.allowSwot : DEFAULT_ACCESS_POLICY.allowSwot,
    allowW5h2: typeof obj.allowW5h2 === 'boolean' ? obj.allowW5h2 : DEFAULT_ACCESS_POLICY.allowW5h2,
    allowPdca: typeof obj.allowPdca === 'boolean' ? obj.allowPdca : DEFAULT_ACCESS_POLICY.allowPdca,
    allowDashboard:
      typeof obj.allowDashboard === 'boolean'
        ? obj.allowDashboard
        : DEFAULT_ACCESS_POLICY.allowDashboard,
    allowAi: typeof obj.allowAi === 'boolean' ? obj.allowAi : DEFAULT_ACCESS_POLICY.allowAi,
    allowExport:
      typeof obj.allowExport === 'boolean' ? obj.allowExport : DEFAULT_ACCESS_POLICY.allowExport,
  };
}

export function sanitizeOptionalUserPolicy(raw: unknown): AccessPolicy | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return null;
  }
  return sanitizeAccessPolicy(raw);
}

export function getTabPolicyKey(tab: TabId): AccessPolicyKey {
  switch (tab) {
    case 'disc-diagnostic':
    case 'disc-explorer':
    case 'disc-matrix':
      return 'allowDisc';
    case 'disc-playbook':
      return 'allowSpin';
    case 'swot':
      return 'allowSwot';
    case '5w2h':
      return 'allowW5h2';
    case 'pdca':
      return 'allowPdca';
    case 'dashboard':
      return 'allowDashboard';
  }
}

export function getTabGatedFeature(tab: TabId): GatedFeature {
  switch (tab) {
    case 'disc-diagnostic':
    case 'disc-explorer':
    case 'disc-matrix':
      return 'module-disc';
    case 'disc-playbook':
      return 'module-spin';
    case 'swot':
      return 'module-swot';
    case '5w2h':
      return 'module-5w2h';
    case 'pdca':
      return 'module-pdca';
    case 'dashboard':
      return 'module-dashboard';
  }
}

export function isTabAllowed(tab: TabId, permissions: AccessPolicy): boolean {
  return permissions[getTabPolicyKey(tab)];
}

export function isPolicyFullyLocked(permissions: AccessPolicy): boolean {
  return MANUAL_POLICY_KEYS.every((key) => !permissions[key]);
}

export function getFirstAllowedTab(permissions: AccessPolicy, mode: AppMode): TabId | null {
  const orderedTabs: TabId[] =
    mode === 'personal'
      ? ['disc-diagnostic', 'disc-playbook', 'swot', '5w2h', 'pdca', 'dashboard', 'disc-explorer', 'disc-matrix']
      : ['swot', 'disc-diagnostic', 'disc-playbook', 'disc-explorer', 'disc-matrix', '5w2h', 'pdca', 'dashboard'];

  return orderedTabs.find((tab) => isTabAllowed(tab, permissions)) ?? null;
}

export function summarizeAccessPolicy(policy: AccessPolicy): {
  openItems: AccessPolicyItemMeta[];
  lockedItems: AccessPolicyItemMeta[];
  allManualLocked: boolean;
  allManualOpen: boolean;
  openManualCount: number;
  totalManualCount: number;
} {
  const openItems = ACCESS_POLICY_ITEMS.filter((item) => policy[item.key]);
  const lockedItems = ACCESS_POLICY_ITEMS.filter((item) => !policy[item.key]);
  const openManualCount = MANUAL_POLICY_KEYS.filter((key) => policy[key]).length;
  return {
    openItems,
    lockedItems,
    allManualLocked: openManualCount === 0,
    allManualOpen: openManualCount === MANUAL_POLICY_KEYS.length,
    openManualCount,
    totalManualCount: MANUAL_POLICY_KEYS.length,
  };
}

export function resolveEffectiveAccess(input: EffectiveAccessInput): EffectiveAccessResult {
  const activePolicy = input.policy ? sanitizeAccessPolicy(input.policy) : DEFAULT_ACCESS_POLICY;
  const customUserPolicy = sanitizeOptionalUserPolicy(input.userModuleAccess);

  if (!input.isSignedIn) {
    return {
      isAdmin: false,
      accessStatus: 'guest',
      permissions: { ...activePolicy },
      canUseAi: activePolicy.allowAi,
      canExport: activePolicy.allowExport,
      isFullyLocked: isPolicyFullyLocked(activePolicy),
      hasCustomUserPolicy: false,
    };
  }

  const isAdmin =
    input.emailVerified &&
    (isBootstrapAdminEmail(input.email) || Boolean(input.isAdminRecord));

  if (isAdmin) {
    return {
      isAdmin: true,
      accessStatus: 'approved',
      permissions: { ...FULL_ACCESS_PERMISSIONS },
      canUseAi: true,
      canExport: true,
      isFullyLocked: false,
      hasCustomUserPolicy: false,
    };
  }

  if (input.profileStatus === 'blocked') {
    return {
      isAdmin: false,
      accessStatus: 'blocked',
      permissions: { ...activePolicy },
      canUseAi: activePolicy.allowAi,
      canExport: activePolicy.allowExport,
      isFullyLocked: isPolicyFullyLocked(activePolicy),
      hasCustomUserPolicy: false,
    };
  }

  if (input.emailVerified && customUserPolicy) {
    return {
      isAdmin: false,
      accessStatus: input.profileStatus === 'approved' ? 'approved' : 'pending',
      permissions: { ...customUserPolicy },
      canUseAi: customUserPolicy.allowAi,
      canExport: customUserPolicy.allowExport,
      isFullyLocked: isPolicyFullyLocked(customUserPolicy),
      hasCustomUserPolicy: true,
    };
  }

  if (input.profileStatus === 'approved' && input.emailVerified) {
    return {
      isAdmin: false,
      accessStatus: 'approved',
      permissions: { ...FULL_ACCESS_PERMISSIONS },
      canUseAi: true,
      canExport: true,
      isFullyLocked: false,
      hasCustomUserPolicy: false,
    };
  }

  return {
    isAdmin: false,
    accessStatus: 'pending',
    permissions: { ...activePolicy },
    canUseAi: activePolicy.allowAi,
    canExport: activePolicy.allowExport,
    isFullyLocked: isPolicyFullyLocked(activePolicy),
    hasCustomUserPolicy: false,
  };
}

export function sanitizeDisplayName(
  raw: string | null | undefined,
  fallbackEmail?: string | null,
): string {
  const candidate = (raw ?? '').trim();
  if (candidate.length >= 1) {
    return candidate.slice(0, 120);
  }
  const emailPrefix = (fallbackEmail ?? '').split('@')[0]?.trim() || 'Usuário';
  return emailPrefix.slice(0, 120);
}

export function sanitizeAdminNotes(raw: string | null | undefined): string {
  return (raw ?? '').trim().slice(0, 300);
}

export function validateAccessRequestInput(
  values: AccessRequestInput,
): AccessRequestValidationResult {
  const errors: Partial<Record<keyof AccessRequestInput, string>> = {};

  const trimmedName = values.name.trim();
  if (trimmedName.length < 2) {
    errors.name = 'Informe seu nome completo (mínimo 2 caracteres).';
  } else if (trimmedName.length > 120) {
    errors.name = 'O nome deve ter no máximo 120 caracteres.';
  }

  const trimmedWhatsapp = values.whatsapp.trim();
  const digits = trimmedWhatsapp.replace(/\D/g, '');
  if (trimmedWhatsapp.length > 30) {
    errors.whatsapp = 'O número de WhatsApp deve ter no máximo 30 caracteres.';
  } else if (trimmedWhatsapp.length > 0 && (digits.length < 10 || digits.length > 13)) {
    errors.whatsapp = 'Informe DDD + número (10 a 13 dígitos) ou deixe em branco.';
  }

  if (values.message.trim().length > 500) {
    errors.message = 'A observação deve ter no máximo 500 caracteres.';
  }

  if (!['personal', 'commercial', 'both'].includes(values.interest)) {
    errors.interest = 'Selecione um foco de uso válido.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatGoogleAuthError(code: string, hostname?: string): string | null {
  const normalized = (code ?? '').trim();
  if (
    normalized === 'auth/popup-closed-by-user' ||
    normalized === 'auth/cancelled-popup-request'
  ) {
    return null;
  }
  if (normalized === 'auth/popup-blocked') {
    return 'O navegador bloqueou a janela de login do Google. Libere pop-ups para este endereço ou abra o app em uma nova aba.';
  }
  if (normalized === 'auth/unauthorized-domain') {
    const cleanHost = (hostname ?? '').trim();
    return cleanHost
      ? `O domínio "${cleanHost}" ainda não está autorizado no Firebase Auth. Adicione-o em Firebase Console → Authentication → Settings → Authorized domains.`
      : 'Este domínio ainda não está autorizado no Firebase Auth. Adicione-o em Firebase Console → Authentication → Settings → Authorized domains.';
  }
  if (normalized === 'auth/operation-not-allowed') {
    return 'O login com Google não está ativado neste projeto Firebase. Ative o provedor Google em Firebase Console → Authentication → Sign-in method.';
  }
  if (normalized === 'auth/network-request-failed') {
    return 'Falha de conexão ao contatar o Google. Verifique sua internet e tente novamente.';
  }
  if (normalized === 'auth/internal-error') {
    return 'Não foi possível abrir o login do Google nesta janela. Tente abrir o aplicativo em uma nova aba e entrar novamente.';
  }
  if (normalized) {
    return `Não foi possível concluir o login com Google (${normalized}). Tente novamente ou abra o app em uma nova aba.`;
  }
  return 'Não foi possível concluir o login com Google. Tente novamente.';
}

