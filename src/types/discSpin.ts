export type DiscKey = 'D' | 'I' | 'S' | 'C';

export type SpinCode = 'S' | 'P' | 'I' | 'N';

export type DiscSpinView = 'explorer' | 'matrix' | 'diagnostic' | 'playbook';

export interface DiscProfileColors {
  hexLight: string;
  hexDark: string;
  text: string;
  barFill: string;
}

export interface SpinStageData {
  codigo: SpinCode;
  etapa: string;
  tituloCurto: string;
  intensidade: 'Baixa' | 'Moderada' | 'Alta';
  nivelNumerico: 1 | 2 | 3;
  objetivo: string;
  pergunta_exemplo: string;
  perguntas_extras: string[];
  evitar: string;
}

export interface DiscProfile {
  key: DiscKey;
  letra: DiscKey;
  nomeCurto: string;
  nomeCompleto: string;
  nomeSpin: string;
  eixo: string;
  eixoCurto: string;
  ritmo_geral: string;
  resumo: string;
  motivadores: string[];
  estiloComunicacao: string;
  comoLidar: string;
  sinaisObservaveis: string[];
  colors: DiscProfileColors;
  etapas: SpinStageData[];
}

export interface DiagnosticOption {
  id: string;
  label: string;
  detail: string;
  profile: DiscKey;
}

export interface DiagnosticQuestion {
  id: string;
  contexto: string;
  pergunta: string;
  opcoes: DiagnosticOption[];
}

export interface PlaybookStageState {
  checked: boolean;
  selectedQuestions: string[];
  customQuestion: string;
  notes: string;
}

export interface SavedPlaybook {
  id: string;
  clientName: string;
  company: string;
  profile: DiscKey;
  updatedAt: string;
  stages: Record<SpinCode, PlaybookStageState>;
}
