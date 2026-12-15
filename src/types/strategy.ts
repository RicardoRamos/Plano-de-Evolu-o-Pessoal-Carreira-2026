export type SwotQuadrant = 'strengths' | 'weaknesses' | 'opportunities' | 'threats';

export type ImpactLevel = 'Alto' | 'Médio' | 'Baixo';

export type ActionStatus = 'Não iniciado' | 'Em andamento' | 'Concluído' | 'Atrasado';

export type PdcaPhase = 'Plan' | 'Do' | 'Check' | 'Act';

export type AppMode = 'personal' | 'commercial';

export type TabId =
  | 'dashboard'
  | 'swot'
  | '5w2h'
  | 'pdca'
  | 'disc-explorer'
  | 'disc-matrix'
  | 'disc-diagnostic'
  | 'disc-playbook';

export interface SwotItem {
  id: string;
  text: string;
  impact: ImpactLevel;
}

export interface PdcaCycleHistory {
  cycle: number;
  date: string;
  kpiActual: string;
  actNotes: string;
}

export interface Action5W2H {
  id: string;
  swotId: string;
  swotType: SwotQuadrant | '';
  what: string;
  why: string;
  where: string;
  when: string;
  who: string;
  how: string;
  howMuch: number;
  status: ActionStatus;
  phase: PdcaPhase;
  cycle: number;
  kpiTarget: string;
  kpiActual: string;
  checkNotes: string;
  actNotes: string;
  history: PdcaCycleHistory[];
}

export interface StrategyState {
  projectName: string;
  swot: Record<SwotQuadrant, SwotItem[]>;
  actions: Action5W2H[];
}

export const STORAGE_KEY = 'matriz_swot_5w2h_pdca_pro_v2';
export const PERSONAL_STORAGE_KEY = 'matriz_swot_5w2h_pdca_personal_v1';
export const MODE_STORAGE_KEY = 'hub_estrategico_mode_v1';

export const SWOT_QUADRANTS: SwotQuadrant[] = [
  'strengths',
  'weaknesses',
  'opportunities',
  'threats',
];

export const PHASE_ORDER: PdcaPhase[] = ['Plan', 'Do', 'Check', 'Act'];

export const STATUS_LIST: ActionStatus[] = [
  'Concluído',
  'Em andamento',
  'Não iniciado',
  'Atrasado',
];

export const SWOT_META: Record<
  SwotQuadrant,
  {
    label: string;
    plural: string;
    english: string;
    scope: string;
    placeholder: string;
    chartColor: string;
    textColor: string;
    headerBg: string;
    borderColor: string;
    buttonBg: string;
  }
> = {
  strengths: {
    label: 'Força',
    plural: 'Forças',
    english: 'Strengths',
    scope: 'Interno · Positivo',
    placeholder: 'Adicionar nova força interna...',
    chartColor: '#16A34A',
    textColor: 'text-emerald-700 dark:text-emerald-400',
    headerBg: 'bg-emerald-50/70 dark:bg-emerald-950/35',
    borderColor: 'border-emerald-200/80 dark:border-emerald-900/60',
    buttonBg: 'bg-emerald-700 hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-500',
  },
  weaknesses: {
    label: 'Fraqueza',
    plural: 'Fraquezas',
    english: 'Weaknesses',
    scope: 'Interno · Negativo',
    placeholder: 'Adicionar nova fraqueza interna...',
    chartColor: '#DC2626',
    textColor: 'text-rose-700 dark:text-rose-400',
    headerBg: 'bg-rose-50/70 dark:bg-rose-950/35',
    borderColor: 'border-rose-200/80 dark:border-rose-900/60',
    buttonBg: 'bg-rose-700 hover:bg-rose-800 dark:bg-rose-600 dark:hover:bg-rose-500',
  },
  opportunities: {
    label: 'Oportunidade',
    plural: 'Oportunidades',
    english: 'Opportunities',
    scope: 'Externo · Positivo',
    placeholder: 'Adicionar nova oportunidade externa...',
    chartColor: '#2563EB',
    textColor: 'text-blue-700 dark:text-blue-400',
    headerBg: 'bg-blue-50/70 dark:bg-blue-950/35',
    borderColor: 'border-blue-200/80 dark:border-blue-900/60',
    buttonBg: 'bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500',
  },
  threats: {
    label: 'Ameaça',
    plural: 'Ameaças',
    english: 'Threats',
    scope: 'Externo · Negativo',
    placeholder: 'Adicionar nova ameaça externa...',
    chartColor: '#D97706',
    textColor: 'text-amber-700 dark:text-amber-400',
    headerBg: 'bg-amber-50/70 dark:bg-amber-950/35',
    borderColor: 'border-amber-200/80 dark:border-amber-900/60',
    buttonBg: 'bg-amber-700 hover:bg-amber-800 dark:bg-amber-600 dark:hover:bg-amber-500',
  },
};

export const STATUS_META: Record<
  ActionStatus,
  {
    textColor: string;
    selectBg: string;
    chartColor: string;
  }
> = {
  'Concluído': {
    textColor: 'text-emerald-700 dark:text-emerald-400',
    selectBg:
      'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70',
    chartColor: '#16A34A',
  },
  'Em andamento': {
    textColor: 'text-blue-700 dark:text-blue-400',
    selectBg:
      'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/70',
    chartColor: '#2563EB',
  },
  'Não iniciado': {
    textColor: 'text-slate-600 dark:text-slate-400',
    selectBg:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    chartColor: '#64748B',
  },
  'Atrasado': {
    textColor: 'text-rose-700 dark:text-rose-400',
    selectBg:
      'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/70',
    chartColor: '#DC2626',
  },
};

export const PHASE_META: Record<
  PdcaPhase,
  {
    letter: string;
    title: string;
    subtitle: string;
    chartColor: string;
    accentText: string;
    headerBg: string;
    letterBg: string;
  }
> = {
  Plan: {
    letter: 'P',
    title: 'Plan (Planejar)',
    subtitle: 'Escopo e metas 5W2H',
    chartColor: '#4F46E5',
    accentText: 'text-indigo-700 dark:text-indigo-400',
    headerBg: 'bg-indigo-50/60 dark:bg-indigo-950/35',
    letterBg: 'bg-indigo-600 text-white',
  },
  Do: {
    letter: 'D',
    title: 'Do (Executar)',
    subtitle: 'Plano em andamento',
    chartColor: '#0284C7',
    accentText: 'text-sky-700 dark:text-sky-400',
    headerBg: 'bg-sky-50/60 dark:bg-sky-950/35',
    letterBg: 'bg-sky-600 text-white',
  },
  Check: {
    letter: 'C',
    title: 'Check (Checar)',
    subtitle: 'KPI: Meta vs. Real',
    chartColor: '#D97706',
    accentText: 'text-amber-700 dark:text-amber-400',
    headerBg: 'bg-amber-50/60 dark:bg-amber-950/35',
    letterBg: 'bg-amber-600 text-white',
  },
  Act: {
    letter: 'A',
    title: 'Act (Agir)',
    subtitle: 'Padronizar ou Ajustar',
    chartColor: '#16A34A',
    accentText: 'text-emerald-700 dark:text-emerald-400',
    headerBg: 'bg-emerald-50/60 dark:bg-emerald-950/35',
    letterBg: 'bg-emerald-600 text-white',
  },
};

export function uid(): string {
  return 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

export function formatBRL(val: number | string | undefined): string {
  const num = typeof val === 'number' ? val : parseFloat(String(val ?? 0)) || 0;
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatDateBR(iso: string | undefined): string {
  if (!iso) return '—';
  const parts = iso.split('-');
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : iso;
}

export function findSwotItem(
  swot: StrategyState['swot'],
  swotId: string
): (SwotItem & { type: SwotQuadrant }) | null {
  if (!swotId) return null;
  for (const type of SWOT_QUADRANTS) {
    const found = swot[type].find((item) => item.id === swotId);
    if (found) return { type, ...found };
  }
  return null;
}
