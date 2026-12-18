import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  Compass,
  FileSpreadsheet,
  FileText,
  Globe,
  Grid2x2,
  LayoutDashboard,
  ListChecks,
  Lock,
  LogIn,
  Menu,
  Moon,
  NotebookPen,
  Pencil,
  Plus,
  Printer,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Table2,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { AccessGateModal } from './components/AccessGateModal';
import { Action5W2HView } from './components/Action5W2HView';
import { ActionModal, type ActionFormData } from './components/ActionModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { ConfirmModal, type ConfirmDialogState } from './components/ConfirmModal';
import { DashboardView } from './components/DashboardView';
import { LandingPageView } from './components/landing/LandingPageView';
import { MarkdownModal } from './components/MarkdownModal';
import { PdcaModal, type PdcaUpdatePayload } from './components/PdcaModal';
import { PdcaView } from './components/PdcaView';
import { SwotView, type FullGenerateMode } from './components/SwotView';
import { DiagnosticView } from './components/disc/DiagnosticView';
import { ExplorerView } from './components/disc/ExplorerView';
import { MatrixView } from './components/disc/MatrixView';
import { PlaybookView } from './components/disc/PlaybookView';
import { useAuthAccess } from './contexts/AuthAccessContext';
import { DISC_ORDER } from './data/discSpinData';
import {
  getEmptyState,
  getExampleData,
  getPersonalEmptyState,
  getPersonalExampleData,
} from './data/exampleData';
import {
  getDiagnosticQuestionsByMode,
  getDiscProfilesByMode,
} from './data/personalDiscSpinData';
import type { DiscKey, SavedPlaybook, SpinCode } from './types/discSpin';
import {
  MODE_STORAGE_KEY,
  PERSONAL_STORAGE_KEY,
  STORAGE_KEY,
  SWOT_QUADRANTS,
  uid,
  type Action5W2H,
  type ActionStatus,
  type AppMode,
  type ImpactLevel,
  type PdcaPhase,
  type StrategyState,
  type SwotItem,
  type SwotQuadrant,
  type TabId,
} from './types/strategy';
import { evaluateDiagnostic, sanitizeDiagnosticAnswers } from './utils/diagnostic';
import {
  downloadMarkdown,
  exportToCSV,
  exportToExcel,
  generateMarkdown,
} from './utils/exporters';
import { generatePlanFromSwot } from './utils/planGenerator';
import {
  buildActionDraftFromPlaybook,
  buildPersonalOptimizationBundle,
} from './utils/playbookBridge';
import { resolveInitialSurface, type AppSurface } from './utils/landingLogic';
import {
  GATED_FEATURE_INFO,
  getFirstAllowedTab,
  getTabGatedFeature,
  type GatedFeature,
} from './utils/accessControl';

const THEME_STORAGE_KEY = 'matriz_theme_preference';
const AUTO_GEN_STORAGE_KEY = 'matriz_auto_generate_swot';
const SPIN_CODES: SpinCode[] = ['S', 'P', 'I', 'N'];

const MODE_STORAGE_KEYS: Record<
  AppMode,
  { strategy: string; playbooks: string; diagnostic: string }
> = {
  commercial: {
    strategy: STORAGE_KEY,
    playbooks: 'disc_spin_playbooks_v1',
    diagnostic: 'disc_spin_diagnostic_v1',
  },
  personal: {
    strategy: PERSONAL_STORAGE_KEY,
    playbooks: 'disc_spin_playbooks_personal_v1',
    diagnostic: 'disc_spin_diagnostic_personal_v1',
  },
};

interface DiagnosticStore {
  answers: Record<string, string>;
  preferredTieProfile: DiscKey | null;
}

interface ModeWorkspace {
  strategy: StrategyState;
  playbooks: SavedPlaybook[];
  activePlaybookId: string;
  diagnostic: DiagnosticStore;
  selectedDiscProfile: DiscKey;
  activeSpinStepIdx: number;
}

function isValidDiscKey(value: unknown): value is DiscKey {
  return typeof value === 'string' && DISC_ORDER.includes(value as DiscKey);
}

function createDefaultPlaybook(
  profile: DiscKey = 'D',
  index = 1,
  contextNote?: string,
  mode: AppMode = 'commercial',
): SavedPlaybook {
  const profiles = getDiscProfilesByMode(mode);
  const data = profiles[profile];
  const stages = {} as SavedPlaybook['stages'];
  data.etapas.forEach((et) => {
    stages[et.codigo] = {
      checked: false,
      selectedQuestions: [et.pergunta_exemplo],
      customQuestion: '',
      notes: et.codigo === 'S' && contextNote ? contextNote : '',
    };
  });

  const isPersonal = mode === 'personal';

  return {
    id: `pb-${mode}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    clientName: isPersonal
      ? contextNote
        ? `Reflexão Pessoal · ${data.nomeCurto} #${index}`
        : index === 1
          ? 'Minha Reflexão SPIN #1'
          : `Ciclo de Reflexão #${index}`
      : contextNote
        ? `Diagnóstico · ${data.nomeCurto} #${index}`
        : index === 1
          ? 'Reunião de Descoberta #1'
          : `Novo Cliente #${index}`,
    company: isPersonal ? 'Carreira & Produtividade' : '',
    profile,
    updatedAt: new Date().toISOString(),
    stages,
  };
}

function sanitizePlaybook(
  raw: unknown,
  fallbackIndex: number,
  mode: AppMode,
): SavedPlaybook | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const item = raw as Record<string, unknown>;
  const profile: DiscKey = isValidDiscKey(item.profile) ? item.profile : 'D';
  const profileData = getDiscProfilesByMode(mode)[profile];
  const rawStages =
    item.stages && typeof item.stages === 'object' && !Array.isArray(item.stages)
      ? (item.stages as Record<string, unknown>)
      : {};

  const stages = {} as SavedPlaybook['stages'];
  SPIN_CODES.forEach((code) => {
    const etapaMeta = profileData.etapas.find((e) => e.codigo === code);
    const rawStage =
      rawStages[code] && typeof rawStages[code] === 'object' && !Array.isArray(rawStages[code])
        ? (rawStages[code] as Record<string, unknown>)
        : {};

    const selectedQuestions = Array.isArray(rawStage.selectedQuestions)
      ? rawStage.selectedQuestions.filter(
          (q): q is string => typeof q === 'string' && q.trim().length > 0,
        )
      : etapaMeta
        ? [etapaMeta.pergunta_exemplo]
        : [];

    stages[code] = {
      checked: Boolean(rawStage.checked),
      selectedQuestions,
      customQuestion: typeof rawStage.customQuestion === 'string' ? rawStage.customQuestion : '',
      notes: typeof rawStage.notes === 'string' ? rawStage.notes : '',
    };
  });

  return {
    id:
      typeof item.id === 'string' && item.id.trim().length > 0
        ? item.id
        : `pb-${mode}-recovered-${fallbackIndex}`,
    clientName:
      typeof item.clientName === 'string'
        ? item.clientName
        : mode === 'personal'
          ? `Minha Reflexão SPIN #${fallbackIndex}`
          : `Reunião de Descoberta #${fallbackIndex}`,
    company: typeof item.company === 'string' ? item.company : '',
    profile,
    updatedAt:
      typeof item.updatedAt === 'string' && item.updatedAt.trim().length > 0
        ? item.updatedAt
        : new Date().toISOString(),
    stages,
  };
}

function loadInitialPlaybooks(mode: AppMode): SavedPlaybook[] {
  try {
    const raw = localStorage.getItem(MODE_STORAGE_KEYS[mode].playbooks);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const sanitized = parsed
          .map((item, idx) => sanitizePlaybook(item, idx + 1, mode))
          .filter((item): item is SavedPlaybook => item !== null);
        if (sanitized.length > 0) {
          return sanitized;
        }
      }
    }
  } catch {
    // Ignore storage errors
  }
  return [createDefaultPlaybook('D', 1, undefined, mode)];
}

function loadInitialDiagnostic(mode: AppMode): DiagnosticStore {
  try {
    const raw = localStorage.getItem(MODE_STORAGE_KEYS[mode].diagnostic);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const questions = getDiagnosticQuestionsByMode(mode);
      const answers = sanitizeDiagnosticAnswers(parsed.answers, questions);
      const preferredTieProfile = isValidDiscKey(parsed.preferredTieProfile)
        ? parsed.preferredTieProfile
        : null;
      return { answers, preferredTieProfile };
    }
  } catch {
    // Ignore storage errors
  }
  return { answers: {}, preferredTieProfile: null };
}

function loadInitialTheme(): boolean {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
}

function loadInitialAutoGenerate(): boolean {
  try {
    const saved = localStorage.getItem(AUTO_GEN_STORAGE_KEY);
    if (saved === 'false') return false;
    return true;
  } catch {
    return true;
  }
}

function loadInitialMode(): AppMode {
  try {
    const saved = localStorage.getItem(MODE_STORAGE_KEY);
    if (saved === 'commercial' || saved === 'personal') {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'personal';
}

function loadInitialState(mode: AppMode): StrategyState {
  const storageKey = MODE_STORAGE_KEYS[mode].strategy;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      const parsed = JSON.parse(saved) as StrategyState;
      if (parsed && parsed.swot && Array.isArray(parsed.actions)) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Erro ao ler localStorage:', err);
  }
  const initial = mode === 'personal' ? getPersonalExampleData() : getExampleData();
  try {
    localStorage.setItem(storageKey, JSON.stringify(initial));
  } catch {
    // Ignore storage quota errors
  }
  return initial;
}

function loadModeWorkspace(mode: AppMode): ModeWorkspace {
  const playbooks = loadInitialPlaybooks(mode);
  const diagnostic = loadInitialDiagnostic(mode);
  return {
    strategy: loadInitialState(mode),
    playbooks,
    activePlaybookId: playbooks[0]?.id ?? '',
    diagnostic,
    selectedDiscProfile: 'D',
    activeSpinStepIdx: 0,
  };
}

export default function App() {
  const {
    user,
    isAdmin,
    accessStatus,
    permissions,
    canUseAi,
    canExport,
    isFullyLocked,
    canAccessTab,
  } = useAuthAccess();

  const initialRoute = useMemo(
    () =>
      typeof window !== 'undefined'
        ? resolveInitialSurface(window.location.pathname, window.location.search)
        : { surface: 'app' as AppSurface, requestedMode: null },
    [],
  );

  const [activeSurface, setActiveSurface] = useState<AppSurface>(initialRoute.surface);
  const [accessGateModal, setAccessGateModal] = useState<{
    open: boolean;
    feature: GatedFeature | null;
  }>({ open: false, feature: null });
  const [adminPanelOpen, setAdminPanelOpen] = useState(false);

  const openAccessGate = (feature: GatedFeature | null) => {
    setMobileMenuOpen(false);
    setAccessGateModal({ open: true, feature });
  };
  const [appMode, setAppMode] = useState<AppMode>(
    () => initialRoute.requestedMode ?? loadInitialMode(),
  );
  const [workspaces, setWorkspaces] = useState<Record<AppMode, ModeWorkspace>>(() => ({
    personal: loadModeWorkspace('personal'),
    commercial: loadModeWorkspace('commercial'),
  }));
  const [isDark, setIsDark] = useState<boolean>(loadInitialTheme);
  const [autoGenerateOnAdd, setAutoGenerateOnAdd] = useState<boolean>(loadInitialAutoGenerate);
  const [activeTab, setActiveTab] = useState<TabId>(() => {
    const startMode = initialRoute.requestedMode ?? loadInitialMode();
    return startMode === 'personal' ? 'disc-diagnostic' : 'swot';
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  useEffect(() => {
    const handlePopState = () => {
      const next = resolveInitialSurface(window.location.pathname, window.location.search);
      setActiveSurface(next.surface);
      if (next.requestedMode) {
        setAppMode(next.requestedMode);
        setActiveTab(next.requestedMode === 'personal' ? 'disc-diagnostic' : 'swot');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleEnterApp = (mode?: AppMode) => {
    if (mode) {
      setAppMode(mode);
      setActiveTab(mode === 'personal' ? 'disc-diagnostic' : 'swot');
    }
    setActiveSurface('app');
    try {
      const nextUrl = mode ? `/?mode=${mode}` : '/';
      window.history.pushState({}, '', nextUrl);
      window.scrollTo({ top: 0, behavior: 'instant' });
    } catch {
      // Ignore history API restrictions
    }
  };

  const handleOpenLanding = () => {
    setMobileMenuOpen(false);
    setActiveSurface('landing');
    try {
      window.history.pushState({}, '', '/vendas');
      window.scrollTo({ top: 0, behavior: 'instant' });
    } catch {
      // Ignore history API restrictions
    }
  };

  const currentWorkspace = workspaces[appMode];
  const state = currentWorkspace.strategy;
  const playbooks = currentWorkspace.playbooks;
  const activePlaybookId = currentWorkspace.activePlaybookId;
  const diagnosticState = currentWorkspace.diagnostic;
  const selectedDiscProfile = currentWorkspace.selectedDiscProfile;
  const activeSpinStepIdx = currentWorkspace.activeSpinStepIdx;

  const setStateForMode = (
    targetMode: AppMode,
    updater: StrategyState | ((prev: StrategyState) => StrategyState),
  ) => {
    setWorkspaces((prev) => ({
      ...prev,
      [targetMode]: {
        ...prev[targetMode],
        strategy:
          typeof updater === 'function' ? updater(prev[targetMode].strategy) : updater,
      },
    }));
  };

  const setState = (updater: StrategyState | ((prev: StrategyState) => StrategyState)) => {
    setStateForMode(appMode, updater);
  };

  const setPlaybooks = (
    updater: SavedPlaybook[] | ((prev: SavedPlaybook[]) => SavedPlaybook[]),
  ) => {
    setWorkspaces((prev) => ({
      ...prev,
      [appMode]: {
        ...prev[appMode],
        playbooks:
          typeof updater === 'function' ? updater(prev[appMode].playbooks) : updater,
      },
    }));
  };

  const setActivePlaybookId = (id: string) => {
    setWorkspaces((prev) => ({
      ...prev,
      [appMode]: {
        ...prev[appMode],
        activePlaybookId: id,
      },
    }));
  };

  const setDiagnosticState = (
    updater: DiagnosticStore | ((prev: DiagnosticStore) => DiagnosticStore),
  ) => {
    setWorkspaces((prev) => ({
      ...prev,
      [appMode]: {
        ...prev[appMode],
        diagnostic:
          typeof updater === 'function' ? updater(prev[appMode].diagnostic) : updater,
      },
    }));
  };

  const setSelectedDiscProfile = (profile: DiscKey) => {
    setWorkspaces((prev) => ({
      ...prev,
      [appMode]: {
        ...prev[appMode],
        selectedDiscProfile: profile,
      },
    }));
  };

  const setActiveSpinStepIdx = (idx: number) => {
    setWorkspaces((prev) => ({
      ...prev,
      [appMode]: {
        ...prev[appMode],
        activeSpinStepIdx: idx,
      },
    }));
  };

  useEffect(() => {
    const handleBeforePrint = () => setIsPrinting(true);
    const handleAfterPrint = () => setIsPrinting(false);
    window.addEventListener('beforeprint', handleBeforePrint);
    window.addEventListener('afterprint', handleAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', handleBeforePrint);
      window.removeEventListener('afterprint', handleAfterPrint);
    };
  }, []);

  // Automatic generation state
  const [isGeneratingFull, setIsGeneratingFull] = useState(false);
  const [generatingItemIds, setGeneratingItemIds] = useState<string[]>([]);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Modals
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [editingAction, setEditingAction] = useState<Action5W2H | null>(null);
  const [prefillSwot, setPrefillSwot] = useState<{
    swotType: SwotQuadrant;
    swotId: string;
  } | null>(null);
  const [pdcaModalActionId, setPdcaModalActionId] = useState<string | null>(null);
  const [markdownModalOpen, setMarkdownModalOpen] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  // Sync dark mode class & persistence
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  // Persist auto-generate toggle
  useEffect(() => {
    try {
      localStorage.setItem(AUTO_GEN_STORAGE_KEY, String(autoGenerateOnAdd));
    } catch {
      // Ignore storage errors
    }
  }, [autoGenerateOnAdd]);

  // Persist active mode
  useEffect(() => {
    try {
      localStorage.setItem(MODE_STORAGE_KEY, appMode);
    } catch {
      // Ignore storage errors
    }
  }, [appMode]);

  // Auto-persist isolated workspaces to localStorage
  useEffect(() => {
    const modes: AppMode[] = ['personal', 'commercial'];
    for (const m of modes) {
      const ws = workspaces[m];
      const keys = MODE_STORAGE_KEYS[m];
      try {
        localStorage.setItem(keys.strategy, JSON.stringify(ws.strategy));
        localStorage.setItem(keys.playbooks, JSON.stringify(ws.playbooks));
        localStorage.setItem(keys.diagnostic, JSON.stringify(ws.diagnostic));
      } catch (err) {
        console.error('Erro ao salvar localStorage:', err);
      }
    }
  }, [workspaces]);

  const diagnosticQuestions = useMemo(
    () => getDiagnosticQuestionsByMode(appMode),
    [appMode],
  );

  const diagnosticSummary = useMemo(
    () =>
      evaluateDiagnostic(
        diagnosticState.answers,
        diagnosticState.preferredTieProfile,
        diagnosticQuestions,
      ),
    [diagnosticState, diagnosticQuestions],
  );

  const activePlaybook = useMemo(
    () => playbooks.find((pb) => pb.id === activePlaybookId) ?? playbooks[0] ?? null,
    [playbooks, activePlaybookId],
  );

  const activePlaybookSpinProgress = useMemo(() => {
    if (!activePlaybook) return 0;
    return SPIN_CODES.filter(
      (code) =>
        activePlaybook.stages[code]?.checked ||
        (activePlaybook.stages[code]?.notes?.trim().length ?? 0) > 0,
    ).length;
  }, [activePlaybook]);

  const isDiscSection = activeTab.startsWith('disc-');
  const isPersonalMode = appMode === 'personal';

  const totalSwotCount = useMemo(
    () => SWOT_QUADRANTS.reduce((sum, q) => sum + state.swot[q].length, 0),
    [state.swot],
  );

  const completedActionsCount = useMemo(
    () => state.actions.filter((a) => a.status === 'Concluído').length,
    [state.actions],
  );

  const pdcaModalAction = useMemo(
    () => state.actions.find((a) => a.id === pdcaModalActionId) ?? null,
    [state.actions, pdcaModalActionId]
  );

  const markdownContent = useMemo(
    () => (markdownModalOpen ? generateMarkdown(state) : ''),
    [markdownModalOpen, state]
  );

  const printDate = useMemo(
    () => new Date().toLocaleDateString('pt-BR', { dateStyle: 'long' }),
    []
  );

  const toggleTheme = () => {
    setIsDark((prev) => !prev);
  };

  // Automatic Plan Generation (Single SWOT Item)
  const runItemAutoGeneration = async (
    quadrant: SwotQuadrant,
    item: SwotItem,
    swotSnapshot: StrategyState['swot'],
    existingTitles: string[]
  ) => {
    const targetMode = appMode;
    setGenerationError(null);
    setGeneratingItemIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
    try {
      const generated = await generatePlanFromSwot({
        projectName: state.projectName,
        mode: targetMode,
        swot: swotSnapshot,
        targetItem: { quadrant, item },
        existingActionTitles: existingTitles,
      });

      setStateForMode(targetMode, (prev) => ({
        ...prev,
        actions: [...prev.actions, ...generated],
      }));
      showToast('Ação 5W2H e ciclo PDCA gerados automaticamente.');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Não foi possível gerar a ação automaticamente.';
      setGenerationError(msg);
      showToast('Erro ao gerar ação automaticamente.');
    } finally {
      setGeneratingItemIds((prev) => prev.filter((id) => id !== item.id));
    }
  };

  // Automatic Plan Generation (Full SWOT Matrix or Pending Items)
  const executeFullPlanGeneration = async (mode: FullGenerateMode) => {
    const targetMode = appMode;
    setGenerationError(null);
    setIsGeneratingFull(true);
    try {
      const linkedIds = new Set(state.actions.map((a) => a.swotId).filter(Boolean));
      const targetSwot: StrategyState['swot'] =
        mode === 'missing'
          ? {
              strengths: state.swot.strengths.filter((i) => !linkedIds.has(i.id)),
              weaknesses: state.swot.weaknesses.filter((i) => !linkedIds.has(i.id)),
              opportunities: state.swot.opportunities.filter((i) => !linkedIds.has(i.id)),
              threats: state.swot.threats.filter((i) => !linkedIds.has(i.id)),
            }
          : state.swot;

      const generated = await generatePlanFromSwot({
        projectName: state.projectName,
        mode: targetMode,
        swot: targetSwot,
        existingActionTitles: mode === 'missing' ? state.actions.map((a) => a.what) : [],
      });

      setStateForMode(targetMode, (prev) => ({
        ...prev,
        actions: mode === 'replace' ? generated : [...prev.actions, ...generated],
      }));

      setActiveTab('5w2h');
      showToast(
        `${generated.length} ${
          generated.length === 1 ? 'ação 5W2H e ciclo PDCA gerada' : 'ações 5W2H e ciclos PDCA gerados'
        } a partir da SWOT.`
      );
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Não foi possível gerar o plano completo a partir da SWOT.';
      setGenerationError(msg);
    } finally {
      setIsGeneratingFull(false);
    }
  };

  const handleGenerateFullPlan = (mode: FullGenerateMode) => {
    if (!canUseAi) {
      openAccessGate('ai-plan');
      return;
    }
    if (mode === 'replace' && state.actions.length > 0) {
      setConfirmDialog({
        title: 'Recriar Plano 5W2H e Ciclo PDCA?',
        message:
          'As ações atuais serão substituídas por um novo plano completo gerado automaticamente a partir da sua Matriz SWOT.',
        confirmLabel: 'Gerar Novo Plano',
        tone: 'primary',
        onConfirm: () => {
          void executeFullPlanGeneration('replace');
        },
      });
      return;
    }
    void executeFullPlanGeneration(mode);
  };

  // Handlers — Project Name
  const handleProjectNameChange = (value: string) => {
    setState((prev) => ({ ...prev, projectName: value }));
  };

  // Handlers — SWOT
  const handleAddSwotItem = (quadrant: SwotQuadrant, text: string, impact: ImpactLevel) => {
    const newItem: SwotItem = { id: uid(), text, impact };
    const nextSwot: StrategyState['swot'] = {
      ...state.swot,
      [quadrant]: [...state.swot[quadrant], newItem],
    };

    setState((prev) => ({
      ...prev,
      swot: {
        ...prev.swot,
        [quadrant]: [...prev.swot[quadrant], newItem],
      },
    }));

    if (autoGenerateOnAdd && canUseAi) {
      showToast('Item SWOT salvo. Gerando 5W2H e PDCA...');
      void runItemAutoGeneration(
        quadrant,
        newItem,
        nextSwot,
        state.actions.map((a) => a.what)
      );
    } else if (autoGenerateOnAdd && !canUseAi) {
      showToast('Item salvo na SWOT. Geração com IA disponível após liberação de acesso.');
    } else {
      showToast('Item adicionado à Matriz SWOT.');
    }
  };

  const handleUpdateSwotItem = (
    quadrant: SwotQuadrant,
    id: string,
    text: string,
    impact: ImpactLevel
  ) => {
    setState((prev) => ({
      ...prev,
      swot: {
        ...prev.swot,
        [quadrant]: prev.swot[quadrant].map((item) =>
          item.id === id ? { ...item, text, impact } : item
        ),
      },
    }));
    showToast('Item SWOT atualizado.');
  };

  const handleDeleteSwotItem = (quadrant: SwotQuadrant, id: string) => {
    setState((prev) => ({
      ...prev,
      swot: {
        ...prev.swot,
        [quadrant]: prev.swot[quadrant].filter((item) => item.id !== id),
      },
      actions: prev.actions.map((action) =>
        action.swotId === id ? { ...action, swotId: '', swotType: '' } : action
      ),
    }));
    showToast('Item removido da SWOT.');
  };

  const handleGenerate5W2HManual = (swotType: SwotQuadrant, swotId: string) => {
    if (!permissions.allowW5h2) {
      openAccessGate('module-5w2h');
      return;
    }
    setActiveTab('5w2h');
    setEditingAction(null);
    setPrefillSwot({ swotType, swotId });
    setActionModalOpen(true);
  };

  const handleGenerateItemAuto = (quadrant: SwotQuadrant, item: SwotItem) => {
    if (!canUseAi) {
      openAccessGate('ai-plan');
      return;
    }
    void runItemAutoGeneration(
      quadrant,
      item,
      state.swot,
      state.actions.map((a) => a.what)
    );
  };

  // Handlers — 5W2H Actions
  const handleOpenCreateAction = () => {
    if (!permissions.allowW5h2) {
      openAccessGate('module-5w2h');
      return;
    }
    setEditingAction(null);
    setPrefillSwot(null);
    setActionModalOpen(true);
  };

  const handleOpenEditAction = (action: Action5W2H) => {
    if (!permissions.allowW5h2) {
      openAccessGate('module-5w2h');
      return;
    }
    setEditingAction(action);
    setPrefillSwot(null);
    setActionModalOpen(true);
  };

  const handleSaveAction = (data: ActionFormData, existingId?: string) => {
    if (existingId) {
      setState((prev) => ({
        ...prev,
        actions: prev.actions.map((a) => (a.id === existingId ? { ...a, ...data } : a)),
      }));
      showToast('Ação 5W2H atualizada.');
    } else {
      const created: Action5W2H = {
        id: uid(),
        ...data,
        cycle: 1,
        kpiTarget: '',
        kpiActual: '',
        checkNotes: '',
        actNotes: '',
        history: [],
      };
      setState((prev) => ({
        ...prev,
        actions: [...prev.actions, created],
      }));
      showToast('Nova ação 5W2H criada.');
    }
    setActionModalOpen(false);
    setEditingAction(null);
    setPrefillSwot(null);
  };

  const handleQuickStatusChange = (id: string, status: ActionStatus) => {
    setState((prev) => ({
      ...prev,
      actions: prev.actions.map((a) => (a.id === id ? { ...a, status } : a)),
    }));
    showToast(`Status alterado para "${status}".`);
  };

  const handleDeleteAction = (id: string) => {
    setConfirmDialog({
      title: 'Excluir ação?',
      message: 'A ação será removida do Plano 5W2H e do Ciclo PDCA.',
      confirmLabel: 'Excluir',
      tone: 'danger',
      onConfirm: () => {
        setState((prev) => ({
          ...prev,
          actions: prev.actions.filter((a) => a.id !== id),
        }));
        showToast('Ação excluída.');
      },
    });
  };

  // Handlers — PDCA
  const handleMovePdcaPhase = (id: string, targetPhase: PdcaPhase) => {
    setState((prev) => ({
      ...prev,
      actions: prev.actions.map((a) => {
        if (a.id !== id) return a;
        const nextStatus =
          targetPhase === 'Do' && a.status === 'Não iniciado' ? 'Em andamento' : a.status;
        return { ...a, phase: targetPhase, status: nextStatus };
      }),
    }));
    showToast(`Ação movida para a fase ${targetPhase}.`);
  };

  const handleSavePdcaDetails = (id: string, payload: PdcaUpdatePayload) => {
    setState((prev) => ({
      ...prev,
      actions: prev.actions.map((a) => (a.id === id ? { ...a, ...payload } : a)),
    }));
    setPdcaModalActionId(null);
    showToast('Registro PDCA salvo.');
  };

  const handleStartNewPdcaCycle = (action: Action5W2H) => {
    const nextCycle = (action.cycle || 1) + 1;
    setConfirmDialog({
      title: 'Iniciar Novo Ciclo PDCA?',
      message: `O aprendizado atual será salvo no histórico da ação e ela voltará para a fase Plan (Ciclo #${nextCycle}).`,
      confirmLabel: `Iniciar Ciclo #${nextCycle}`,
      tone: 'success',
      onConfirm: () => {
        setState((prev) => ({
          ...prev,
          actions: prev.actions.map((a) => {
            if (a.id !== action.id) return a;
            const prevHistory = a.history || [];
            return {
              ...a,
              history: [
                ...prevHistory,
                {
                  cycle: a.cycle || 1,
                  date: new Date().toLocaleDateString('pt-BR'),
                  kpiActual: a.kpiActual,
                  actNotes: a.actNotes,
                },
              ],
              cycle: nextCycle,
              phase: 'Plan',
              status: 'Em andamento',
              kpiActual: '',
              checkNotes: '',
              actNotes: '',
            };
          }),
        }));
        showToast(`Ciclo #${nextCycle} iniciado na fase Plan.`);
      },
    });
  };

  // Handlers — Exports & Reset
  const handleExportExcel = () => {
    if (!canExport) {
      openAccessGate('export-excel');
      return;
    }
    const res = exportToExcel(state);
    if (res.ok) {
      showToast('Arquivo Excel (.xlsx) gerado com 3 abas.');
    } else {
      showToast('Falha ao gerar Excel. Arquivo CSV exportado como alternativa.');
    }
    setMobileMenuOpen(false);
  };

  const handleExportCSV = () => {
    if (!canExport) {
      openAccessGate('export-csv');
      return;
    }
    exportToCSV(state);
    showToast('Arquivo CSV (.csv) baixado.');
    setMobileMenuOpen(false);
  };

  const handleOpenMarkdown = () => {
    if (!canExport) {
      openAccessGate('export-markdown');
      return;
    }
    setMarkdownModalOpen(true);
    setMobileMenuOpen(false);
  };

  const handlePrint = () => {
    if (!canExport) {
      openAccessGate('export-pdf');
      return;
    }
    setMobileMenuOpen(false);
    window.setTimeout(() => window.print(), 80);
  };

  const handleChangeMode = (nextMode: AppMode) => {
    if (nextMode === appMode) return;
    setAppMode(nextMode);
    setGenerationError(null);
    const preferredTab: TabId = nextMode === 'personal' ? 'disc-diagnostic' : 'swot';
    const nextTab = canAccessTab(preferredTab)
      ? preferredTab
      : (getFirstAllowedTab(permissions, nextMode) ?? preferredTab);
    setActiveTab(nextTab);
    setMobileMenuOpen(false);
    showToast(
      nextMode === 'personal'
        ? 'Modo Análise Pessoal ativado (DISC + SPIN → SWOT + 5W2H + PDCA).'
        : 'Modo Comercial / Vendas ativado.',
    );
  };

  const handleRestoreExample = () => {
    setMobileMenuOpen(false);
    const targetMode = appMode;
    setConfirmDialog({
      title: isPersonalMode
        ? 'Restaurar exemplo pessoal?'
        : 'Restaurar dados de exemplo?',
      message: isPersonalMode
        ? 'Os dados da sua análise pessoal serão substituídos pelo exemplo "Plano de Evolução Pessoal e Carreira".'
        : 'Os dados comerciais atuais serão substituídos pelo exemplo "Otimização de Atendimento e Vendas Digitais".',
      confirmLabel: 'Restaurar Exemplo',
      tone: 'primary',
      onConfirm: () => {
        setStateForMode(
          targetMode,
          targetMode === 'personal' ? getPersonalExampleData() : getExampleData(),
        );
        setGenerationError(null);
        showToast('Exemplo restaurado com sucesso.');
      },
    });
  };

  const handleClearAll = () => {
    setMobileMenuOpen(false);
    const targetMode = appMode;
    setConfirmDialog({
      title: isPersonalMode ? 'Limpar análise pessoal?' : 'Limpar todos os dados?',
      message: isPersonalMode
        ? 'Todos os itens da SWOT pessoal, ações 5W2H e registros PDCA deste modo serão removidos permanentemente.'
        : 'Todos os itens da SWOT, ações 5W2H e registros do PDCA do modo comercial serão removidos permanentemente.',
      confirmLabel: 'Limpar Tudo',
      tone: 'danger',
      onConfirm: () => {
        setStateForMode(
          targetMode,
          targetMode === 'personal' ? getPersonalEmptyState() : getEmptyState(),
        );
        setGenerationError(null);
        setActiveTab(targetMode === 'personal' ? 'disc-diagnostic' : 'swot');
        showToast('Todos os dados deste modo foram limpos.');
      },
    });
  };

  // Handlers — DISC x SPIN
  const handleCreatePlaybook = (profileKey?: DiscKey, contextNote?: string) => {
    if (!permissions.allowSpin) {
      openAccessGate('module-spin');
      return;
    }
    const targetProfile = profileKey ?? selectedDiscProfile;
    const profiles = getDiscProfilesByMode(appMode);
    const nextPb = createDefaultPlaybook(
      targetProfile,
      playbooks.length + 1,
      contextNote,
      appMode,
    );
    setPlaybooks((prev) => [nextPb, ...prev]);
    setActivePlaybookId(nextPb.id);
    setSelectedDiscProfile(targetProfile);
    setActiveTab('disc-playbook');
    setMobileMenuOpen(false);
    showToast(
      isPersonalMode
        ? `Nova reflexão SPIN criada para o perfil ${profiles[targetProfile].nomeCompleto}.`
        : `Novo roteiro criado para ${profiles[targetProfile].nomeCompleto}.`,
    );
  };

  const handleOpenPlaybookForProfile = (profileKey: DiscKey) => {
    if (!permissions.allowSpin) {
      openAccessGate('module-spin');
      return;
    }
    const matching = playbooks.find((pb) => pb.profile === profileKey);
    if (matching) {
      setActivePlaybookId(matching.id);
      setActiveTab('disc-playbook');
      return;
    }
    handleCreatePlaybook(profileKey);
  };

  const handleUpdatePlaybook = (updated: SavedPlaybook) => {
    setPlaybooks((prev) => prev.map((pb) => (pb.id === updated.id ? updated : pb)));
  };

  const handleDeletePlaybook = (id: string) => {
    const remaining = playbooks.filter((pb) => pb.id !== id);
    if (remaining.length === 0) {
      const fresh = createDefaultPlaybook(selectedDiscProfile, 1, undefined, appMode);
      setPlaybooks([fresh]);
      setActivePlaybookId(fresh.id);
      showToast(isPersonalMode ? 'Reflexão redefinida.' : 'Roteiro redefinido.');
      return;
    }

    setPlaybooks(remaining);
    if (activePlaybookId === id) {
      setActivePlaybookId(remaining[0].id);
    }
    showToast(isPersonalMode ? 'Reflexão excluída.' : 'Roteiro excluído.');
  };

  const handleAddQuestionToPlaybook = (
    _profileKey: DiscKey,
    stage: SpinCode,
    question: string,
  ) => {
    const targetIdx = playbooks.findIndex((p) => p.id === activePlaybookId);
    const idx = targetIdx >= 0 ? targetIdx : 0;
    const target = playbooks[idx];
    if (!target) return;

    const stageData = target.stages[stage];
    if (stageData.selectedQuestions.includes(question)) {
      showToast(
        isPersonalMode
          ? `Esta pergunta já está na etapa ${stage} da reflexão ativa.`
          : `Esta pergunta já está na etapa ${stage} do roteiro ativo.`,
      );
      return;
    }

    const updatedTarget: SavedPlaybook = {
      ...target,
      updatedAt: new Date().toISOString(),
      stages: {
        ...target.stages,
        [stage]: {
          ...stageData,
          selectedQuestions: [...stageData.selectedQuestions, question],
        },
      },
    };

    setPlaybooks((prev) =>
      prev.map((pb) => (pb.id === updatedTarget.id ? updatedTarget : pb)),
    );
    showToast(
      `Pergunta adicionada à etapa ${stage} de “${target.clientName || (isPersonalMode ? 'Reflexão ativa' : 'Roteiro ativo')}”.`,
    );
  };

  const handleSelectDiagnosticOption = (questionId: string, optionId: string) => {
    setDiagnosticState((prev) => {
      const nextAnswers = { ...prev.answers };
      if (nextAnswers[questionId] === optionId) {
        delete nextAnswers[questionId];
      } else {
        nextAnswers[questionId] = optionId;
      }
      return {
        answers: nextAnswers,
        preferredTieProfile: null,
      };
    });
  };

  const handleSelectDiagnosticTieProfile = (profile: DiscKey) => {
    setDiagnosticState((prev) => ({
      ...prev,
      preferredTieProfile: profile,
    }));
  };

  const handleResetDiagnostic = () => {
    setDiagnosticState({
      answers: {},
      preferredTieProfile: null,
    });
    showToast(
      isPersonalMode ? 'Autodiagnóstico DISC reiniciado.' : 'Diagnóstico DISC reiniciado.',
    );
  };

  const handleInspectFromMatrix = (profile: DiscKey, stageIdx = 0) => {
    setSelectedDiscProfile(profile);
    setActiveSpinStepIdx(stageIdx);
    setActiveTab('disc-explorer');
  };

  const handleApplyFromDiagnostic = (profile: DiscKey) => {
    setSelectedDiscProfile(profile);
    setActiveSpinStepIdx(0);
    setActiveTab('disc-explorer');
  };

  const applyPersonalOptimization = (
    profileKey: DiscKey,
    playbook: SavedPlaybook | null,
    secondaryProfile?: DiscKey | null,
  ) => {
    if (!permissions.allowSwot) {
      openAccessGate('module-swot');
      return;
    }
    const bundle = buildPersonalOptimizationBundle(
      state,
      profileKey,
      playbook,
      secondaryProfile ?? null,
    );

    const actionsToAdd = permissions.allowW5h2 ? bundle.addedActions : [];

    if (bundle.totalSwotAdded > 0 || actionsToAdd.length > 0) {
      setState((prev) => ({
        ...prev,
        swot: {
          strengths: [...prev.swot.strengths, ...bundle.addedSwotByQuadrant.strengths],
          weaknesses: [...prev.swot.weaknesses, ...bundle.addedSwotByQuadrant.weaknesses],
          opportunities: [
            ...prev.swot.opportunities,
            ...bundle.addedSwotByQuadrant.opportunities,
          ],
          threats: [...prev.swot.threats, ...bundle.addedSwotByQuadrant.threats],
        },
        actions: [...prev.actions, ...actionsToAdd],
      }));
      showToast(
        permissions.allowW5h2
          ? `Otimização aplicada: +${bundle.totalSwotAdded} itens na SWOT e +${actionsToAdd.length} ações no 5W2H/PDCA.`
          : `Otimização aplicada na SWOT (+${bundle.totalSwotAdded} itens). Plano 5W2H e PDCA disponíveis após liberação de acesso.`,
      );
    } else {
      showToast('Sua Matriz SWOT já está sincronizada com este perfil e reflexão.');
    }

    setSelectedDiscProfile(profileKey);
    setActiveTab('swot');
  };

  const handleOptimizeStrategyFromPlaybook = (playbook: SavedPlaybook) => {
    applyPersonalOptimization(
      playbook.profile,
      playbook,
      diagnosticSummary.secondaryProfiles[0] ?? null,
    );
  };

  const handleOptimizeSwotFromDiagnostic = (
    profileKey: DiscKey,
    secondaryProfile?: DiscKey | null,
  ) => {
    const matchingPlaybook =
      playbooks.find((pb) => pb.id === activePlaybookId && pb.profile === profileKey) ??
      playbooks.find((pb) => pb.profile === profileKey) ??
      null;
    applyPersonalOptimization(profileKey, matchingPlaybook, secondaryProfile ?? null);
  };

  const handleSendPlaybookTo5W2H = (playbook: SavedPlaybook) => {
    if (!permissions.allowW5h2) {
      openAccessGate('module-5w2h');
      return;
    }
    const firstOpportunityId = state.swot.opportunities[0]?.id ?? '';
    const draft = buildActionDraftFromPlaybook(playbook, {
      swotId: firstOpportunityId,
      swotType: firstOpportunityId ? 'opportunities' : '',
      mode: appMode,
    });

    const newAction: Action5W2H = {
      id: uid(),
      ...draft,
    };

    setState((prev) => ({
      ...prev,
      actions: [...prev.actions, newAction],
    }));
    setActiveTab('5w2h');
    showToast(
      isPersonalMode
        ? `Ação pessoal de “${playbook.clientName || 'Minha Reflexão'}” enviada para 5W2H e PDCA.`
        : `Roteiro de “${playbook.clientName || 'Cliente'}” enviado para o Plano 5W2H e Ciclo PDCA.`,
    );
  };

  type NavItem = {
    id: TabId;
    label: string;
    shortLabel: string;
    count?: number;
    badgeText?: string;
    icon: typeof LayoutDashboard;
  };

  const strategyNavItems: NavItem[] = isPersonalMode
    ? [
        { id: 'swot', label: '3. Matriz SWOT', shortLabel: '3. SWOT', count: totalSwotCount, icon: Grid2x2 },
        { id: '5w2h', label: '4. Plano 5W2H', shortLabel: '4. 5W2H', count: state.actions.length, icon: ListChecks },
        { id: 'pdca', label: '5. Ciclo PDCA', shortLabel: '5. PDCA', count: state.actions.length, icon: RefreshCw },
        { id: 'dashboard', label: 'Dashboard Pessoal', shortLabel: 'Dashboard', icon: LayoutDashboard },
      ]
    : [
        { id: 'swot', label: '1. Matriz SWOT', shortLabel: 'SWOT', count: totalSwotCount, icon: Grid2x2 },
        { id: '5w2h', label: '2. Plano 5W2H', shortLabel: '5W2H', count: state.actions.length, icon: ListChecks },
        { id: 'pdca', label: '3. Ciclo PDCA', shortLabel: 'PDCA', count: state.actions.length, icon: RefreshCw },
        { id: 'dashboard', label: 'Dashboard & Gráficos', shortLabel: 'Dashboard', icon: LayoutDashboard },
      ];

  const discNavItems: NavItem[] = isPersonalMode
    ? [
        {
          id: 'disc-diagnostic',
          label: '1. Autodiagnóstico DISC',
          shortLabel: '1. DISC',
          badgeText: `${diagnosticSummary.count}/${diagnosticSummary.totalQuestions}`,
          icon: SlidersHorizontal,
        },
        {
          id: 'disc-playbook',
          label: '2. Reflexão SPIN',
          shortLabel: '2. SPIN',
          count: playbooks.length,
          icon: NotebookPen,
        },
        {
          id: 'disc-explorer',
          label: 'Guia de Perfis',
          shortLabel: 'Perfis',
          icon: Compass,
        },
        {
          id: 'disc-matrix',
          label: 'Matriz Comparativa',
          shortLabel: 'Comparativo',
          icon: Table2,
        },
      ]
    : [
        { id: 'disc-explorer', label: 'Modelo DISC × SPIN', shortLabel: 'DISC × SPIN', icon: Compass },
        { id: 'disc-matrix', label: 'Matriz Comparativa', shortLabel: 'Comparativo', icon: Table2 },
        { id: 'disc-diagnostic', label: 'Diagnóstico DISC', shortLabel: 'Diagnóstico', icon: SlidersHorizontal },
        { id: 'disc-playbook', label: 'Roteiros SPIN', shortLabel: 'Roteiros', count: playbooks.length, icon: NotebookPen },
      ];

  const navGroups: Array<{ label: string; ariaLabel: string; items: NavItem[] }> = isPersonalMode
    ? [
        {
          label: '1. Análise · DISC + SPIN',
          ariaLabel: 'Análise Pessoal DISC e SPIN',
          items: discNavItems,
        },
        {
          label: '2. Otimização · SWOT → PDCA',
          ariaLabel: 'Otimização Estratégica Pessoal',
          items: strategyNavItems,
        },
      ]
    : [
        {
          label: 'Fluxo Estratégico',
          ariaLabel: 'Fluxo Estratégico',
          items: strategyNavItems,
        },
        {
          label: 'Vendas Consultivas · DISC × SPIN',
          ariaLabel: 'Vendas Consultivas DISC e SPIN',
          items: discNavItems,
        },
      ];

  const mobileQuickNavItems = isPersonalMode
    ? [...discNavItems, ...strategyNavItems]
    : [...strategyNavItems, ...discNavItems];

  const handleSelectTab = (tab: TabId) => {
    if (!canAccessTab(tab)) {
      openAccessGate(getTabGatedFeature(tab));
      return;
    }
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  const renderModeSwitcher = (compact = false) => (
    <div
      role="tablist"
      aria-label="Seletor de modo de análise"
      className={`grid grid-cols-2 gap-1 rounded-lg bg-slate-100 dark:bg-slate-800/90 p-1 ${
        compact ? 'w-[196px] shrink-0' : 'w-full'
      }`}
    >
      <button
        type="button"
        role="tab"
        aria-selected={appMode === 'personal'}
        onClick={() => handleChangeMode('personal')}
        className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
          appMode === 'personal'
            ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
        }`}
      >
        <User className="w-3.5 h-3.5 shrink-0" />
        Pessoal
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={appMode === 'commercial'}
        onClick={() => handleChangeMode('commercial')}
        className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
          appMode === 'commercial'
            ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
        }`}
      >
        <Briefcase className="w-3.5 h-3.5 shrink-0" />
        Comercial
      </button>
    </div>
  );

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900">
      {/* Brand Wordmark */}
      <div className="h-16 px-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0">
            <Grid2x2 className="w-4 h-4" />
          </div>
          <span className="font-display text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap truncate">
            Hub Estratégico
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Fechar menu"
          className="lg:hidden p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Seletor de Modo: Análise Pessoal vs Comercial / Vendas */}
      <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800 shrink-0">
        {renderModeSwitcher(false)}
      </div>

      {/* Navegação Principal */}
      <div className="flex-1 overflow-y-auto px-3 py-2.5 space-y-2.5">
        {navGroups.map((group, groupIdx) => (
          <nav
            key={group.label}
            aria-label={group.ariaLabel}
            className={
              groupIdx > 0
                ? 'pt-2.5 border-t border-slate-200 dark:border-slate-800 space-y-0.5'
                : 'space-y-0.5'
            }
          >
            <p className="px-3 pb-0.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
              {group.label}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isLocked = !canAccessTab(item.id);
              const isActive = activeTab === item.id && !isLocked;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-1.5 text-[13px] font-medium rounded-lg transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold'
                      : isLocked
                        ? 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    />
                    <span className="truncate whitespace-nowrap">{item.label}</span>
                  </span>
                  {isLocked ? (
                    <Lock
                      className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0"
                      aria-hidden="true"
                    />
                  ) : item.badgeText ? (
                    <span
                      className={`text-[11px] font-mono tabular-nums shrink-0 ${
                        isActive
                          ? 'text-indigo-700 dark:text-indigo-300 font-semibold'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {item.badgeText}
                    </span>
                  ) : typeof item.count === 'number' ? (
                    <span
                      className={`text-xs font-mono tabular-nums shrink-0 ${
                        isActive
                          ? 'text-indigo-700 dark:text-indigo-300 font-semibold'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {item.count}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        ))}

        {/* Exportação */}
        <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 space-y-0.5">
          <p className="px-3 pb-0.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
            Exportar {!canExport ? '· Requer liberação' : ''}
          </p>
          <button
            type="button"
            onClick={handleExportExcel}
            className="w-full flex items-center justify-between gap-2 px-3 py-1.5 text-[13px] font-medium text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="flex items-center gap-2.5">
              <FileSpreadsheet className="w-4 h-4 shrink-0" />
              Excel (.xlsx)
            </span>
            {!canExport && <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            className="w-full flex items-center justify-between gap-2 px-3 py-1.5 text-[13px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="flex items-center gap-2.5">
              <FileText className="w-4 h-4 shrink-0 text-slate-400 dark:text-slate-500" />
              CSV (.csv)
            </span>
            {!canExport && <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={handleOpenMarkdown}
            className="w-full flex items-center justify-between gap-2 px-3 py-1.5 text-[13px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="flex items-center gap-2.5">
              <FileText className="w-4 h-4 shrink-0 text-slate-400 dark:text-slate-500" />
              Markdown (.md)
            </span>
            {!canExport && <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />}
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="w-full flex items-center justify-between gap-2 px-3 py-1.5 text-[13px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="flex items-center gap-2.5">
              <Printer className="w-4 h-4 shrink-0 text-slate-400 dark:text-slate-500" />
              Imprimir / PDF
            </span>
            {!canExport && <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />}
          </button>
        </div>

        {/* Gerenciar Dados & Aparência */}
        <div className="pt-2.5 border-t border-slate-200 dark:border-slate-800 space-y-0.5">
          <p className="px-3 pb-0.5 text-[11px] font-medium text-slate-400 dark:text-slate-500">
            Preferências &amp; Dados
          </p>
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-between gap-2 px-3 py-1.5 text-[13px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="flex items-center gap-2.5">
              {isDark ? (
                <Sun className="w-4 h-4 shrink-0 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 shrink-0 text-slate-400" />
              )}
              {isDark ? 'Modo Claro' : 'Modo Escuro'}
            </span>
          </button>
          <button
            type="button"
            onClick={handleRestoreExample}
            className="w-full flex items-center gap-2.5 px-3 py-1.5 text-[13px] font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4 shrink-0 text-slate-400 dark:text-slate-500" />
            Restaurar Exemplo
          </button>
          <button
            type="button"
            onClick={handleClearAll}
            className="w-full flex items-center gap-2.5 px-3 py-1.5 text-[13px] font-medium text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-4 h-4 shrink-0" />
            Limpar Tudo
          </button>
        </div>
      </div>

      {/* Rodapé discreto da sidebar com acesso ao Painel Admin e Guia de Uso */}
      <div className="px-3 py-2 border-t border-slate-200 dark:border-slate-800 shrink-0 space-y-1">
        {isAdmin && (
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setAdminPanelOpen(true);
            }}
            className="w-full flex items-center justify-between gap-2 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">Painel Admin</span>
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={handleOpenLanding}
          className="w-full flex items-center justify-between gap-2 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-700 dark:hover:text-indigo-300 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
        >
          <span className="flex items-center gap-2 min-w-0">
            <Globe className="w-3.5 h-3.5 shrink-0 text-slate-400 dark:text-slate-500" />
            <span className="truncate">Guia de Uso</span>
          </span>
          <span className="text-[11px] text-slate-400 dark:text-slate-500 shrink-0">↗</span>
        </button>
      </div>
    </div>
  );

  if (activeSurface === 'landing') {
    return (
      <>
        <LandingPageView
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onEnterApp={handleEnterApp}
          onOpenAdminPanel={isAdmin ? () => setAdminPanelOpen(true) : undefined}
        />
        <AdminPanelModal
          isOpen={adminPanelOpen}
          onClose={() => setAdminPanelOpen(false)}
          onNotify={showToast}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex transition-colors duration-150">
      {/* Sidebar Desktop Fixa */}
      <aside className="hidden lg:block w-64 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 sticky top-0 h-screen no-print">
        {renderSidebarContent()}
      </aside>

      {/* Drawer Mobile */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden no-print flex"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div className="fixed inset-0 bg-slate-900/50 dark:bg-black/70 backdrop-blur-xs" aria-hidden="true" />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-xl border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Área Principal */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar enxuta */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-30 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menu"
              className="lg:hidden p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 min-w-0 flex-1 max-w-xl group">
              <input
                type="text"
                value={state.projectName}
                onChange={(e) => handleProjectNameChange(e.target.value)}
                placeholder={
                  isPersonalMode
                    ? 'Título do seu Plano de Análise Pessoal...'
                    : 'Nome do Projeto ou Empresa...'
                }
                aria-label={isPersonalMode ? 'Título do plano pessoal' : 'Nome do projeto'}
                className="font-display text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 bg-transparent border-b border-transparent hover:border-slate-300 dark:hover:border-slate-700 focus:border-indigo-600 dark:focus:border-indigo-400 focus:outline-none py-1 w-full truncate transition-colors"
              />
              <Pencil
                className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 opacity-60 group-hover:opacity-100 shrink-0 pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isAdmin && (
              <button
                type="button"
                onClick={() => setAdminPanelOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Painel Admin</span>
                <span className="sm:hidden">Admin</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => openAccessGate(null)}
              aria-label={user ? 'Gerenciar conta e acesso' : 'Entrar com Google'}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {user ? (
                <>
                  <User className="w-3.5 h-3.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
                  <span className="hidden md:inline max-w-[120px] truncate">
                    {accessStatus === 'approved'
                      ? user.displayName?.split(' ')[0] || 'Liberado'
                      : accessStatus === 'blocked'
                        ? 'Bloqueado'
                        : 'Aguardando'}
                  </span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5 shrink-0" />
                  <span className="hidden sm:inline">Entrar</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              title={isDark ? 'Alternar para modo claro' : 'Alternar para modo escuro'}
              aria-label={isDark ? 'Alternar para modo claro' : 'Alternar para modo escuro'}
              className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors cursor-pointer shrink-0"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {!isFullyLocked &&
              (isDiscSection ? (
                <button
                  type="button"
                  onClick={() => handleCreatePlaybook()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {!permissions.allowSpin ? (
                    <Lock className="w-3.5 h-3.5" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  <span className="hidden sm:inline">
                    {isPersonalMode ? 'Nova Reflexão SPIN' : 'Novo Roteiro SPIN'}
                  </span>
                  <span className="sm:hidden">
                    {isPersonalMode ? 'Nova Reflexão' : 'Novo Roteiro'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleOpenCreateAction}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {!permissions.allowW5h2 ? (
                    <Lock className="w-3.5 h-3.5" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  <span className="hidden sm:inline">Nova Ação 5W2H</span>
                  <span className="sm:hidden">Nova Ação</span>
                </button>
              ))}
          </div>
        </header>

        {/* Navegação rápida + seletor de modo em telas menores que lg */}
        <div className="lg:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-2 space-y-2 no-print">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Modo de uso
            </span>
            {renderModeSwitcher(true)}
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {mobileQuickNavItems.map((item) => {
              const isLocked = !canAccessTab(item.id);
              const isActive = activeTab === item.id && !isLocked;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelectTab(item.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-indigo-600 text-white'
                      : isLocked
                        ? 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {isLocked && <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />}
                  {item.shortLabel}
                  {!isLocked &&
                    (item.badgeText
                      ? ` (${item.badgeText})`
                      : typeof item.count === 'number'
                        ? ` (${item.count})`
                        : '')}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cabeçalho exclusivo para Impressão / PDF */}
        <div className="hidden print-only px-6 py-5 border-b border-slate-300 mb-4">
          <p className="text-xs font-semibold text-indigo-700">
            {isPersonalMode
              ? 'Análise Pessoal Integrada: DISC · SPIN · SWOT · 5W2H · PDCA'
              : 'Matriz Interativa: SWOT · 5W2H · PDCA'}
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            {state.projectName || 'Projeto Sem Título'}
          </h1>
          <p className="text-xs text-slate-500 mt-1">Relatório gerado em {printDate}</p>
        </div>

        {/* Viewport Principal */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {/* Trilha guiada de 5 etapas exclusiva do Modo Análise Pessoal */}
          {isPersonalMode && !isFullyLocked && (
            <nav
              aria-label="Trilha guiada de análise pessoal"
              className="no-print bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5"
            >
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                {[
                  {
                    tab: 'disc-diagnostic' as TabId,
                    step: '1. DISC',
                    meta: diagnosticSummary.primary
                      ? `Perfil ${diagnosticSummary.primary} (${diagnosticSummary.count}/${diagnosticSummary.totalQuestions})`
                      : `${diagnosticSummary.count}/${diagnosticSummary.totalQuestions} resp.`,
                    done: diagnosticSummary.count >= 3,
                  },
                  {
                    tab: 'disc-playbook' as TabId,
                    step: '2. SPIN',
                    meta: `${activePlaybookSpinProgress}/4 etapas`,
                    done: activePlaybookSpinProgress >= 2,
                  },
                  {
                    tab: 'swot' as TabId,
                    step: '3. SWOT',
                    meta: `${totalSwotCount} itens`,
                    done: totalSwotCount > 0,
                  },
                  {
                    tab: '5w2h' as TabId,
                    step: '4. 5W2H',
                    meta: `${state.actions.length} ações`,
                    done: state.actions.length > 0,
                  },
                  {
                    tab: 'pdca' as TabId,
                    step: '5. PDCA',
                    meta: `${completedActionsCount}/${state.actions.length} concl.`,
                    done: completedActionsCount > 0,
                  },
                ].map((s, idx) => {
                  const stepLocked = !canAccessTab(s.tab);
                  const isCurrent = activeTab === s.tab && !stepLocked;
                  return (
                    <button
                      key={s.tab}
                      type="button"
                      onClick={() => handleSelectTab(s.tab)}
                      className={`text-left rounded-lg border px-3 py-2 transition-colors cursor-pointer ${
                        idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                      } ${
                        isCurrent
                          ? 'border-indigo-500 dark:border-indigo-400 bg-indigo-50/70 dark:bg-indigo-950/50'
                          : stepLocked
                            ? 'border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/40 hover:bg-slate-100/70 dark:hover:bg-slate-800/50'
                            : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span
                          className={`text-xs font-bold ${
                            isCurrent
                              ? 'text-indigo-700 dark:text-indigo-300'
                              : stepLocked
                                ? 'text-slate-500 dark:text-slate-400'
                                : 'text-slate-800 dark:text-slate-200'
                          }`}
                        >
                          {s.step}
                        </span>
                        {stepLocked ? (
                          <Lock
                            className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0"
                            aria-hidden="true"
                          />
                        ) : (
                          s.done && (
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                              aria-hidden="true"
                            />
                          )
                        )}
                      </div>
                      <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {stepLocked ? 'Requer liberação' : s.meta}
                      </p>
                    </button>
                  );
                })}
              </div>
            </nav>
          )}

          {isFullyLocked || !canAccessTab(activeTab) ? (
            (() => {
              const lockFeature = isFullyLocked
                ? 'workspace-all'
                : getTabGatedFeature(activeTab);
              const lockMeta = GATED_FEATURE_INFO[lockFeature];
              const fallbackTab = !isFullyLocked
                ? getFirstAllowedTab(permissions, appMode)
                : null;
              return (
                <section className="max-w-xl mx-auto my-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-center space-y-5 shadow-xs">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      {lockMeta.title}
                    </h2>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {lockMeta.description}
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => openAccessGate(lockFeature)}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <LogIn className="w-4 h-4 shrink-0" />
                      {user ? 'Ver status ou solicitar acesso' : 'Entrar com Google'}
                    </button>
                    {fallbackTab ? (
                      <button
                        type="button"
                        onClick={() => handleSelectTab(fallbackTab)}
                        className="px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Voltar para módulo aberto
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleOpenLanding}
                        className="px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Ler Guia de Uso
                      </button>
                    )}
                  </div>
                </section>
              );
            })()
          ) : (
            <>
              {canAccessTab('swot') && (
                <div className={activeTab === 'swot' ? 'block' : 'hidden print-only'}>
                  <SwotView
                    mode={appMode}
                    state={state}
                    autoGenerateOnAdd={autoGenerateOnAdd}
                    isGeneratingFull={isGeneratingFull}
                    generatingItemIds={generatingItemIds}
                    generationError={generationError}
                    onDismissError={() => setGenerationError(null)}
                    onToggleAutoGenerate={setAutoGenerateOnAdd}
                    onAddItem={handleAddSwotItem}
                    onUpdateItem={handleUpdateSwotItem}
                    onDeleteItem={handleDeleteSwotItem}
                    onGenerate5W2HManual={handleGenerate5W2HManual}
                    onGenerateItemAuto={handleGenerateItemAuto}
                    onGenerateFullPlan={handleGenerateFullPlan}
                    onNavigate={handleSelectTab}
                  />
                </div>
              )}

              {canAccessTab('5w2h') && (
                <div
                  className={
                    activeTab === '5w2h' ? 'block' : 'hidden print-only print-break'
                  }
                >
                  <Action5W2HView
                    mode={appMode}
                    state={state}
                    onCreateAction={handleOpenCreateAction}
                    onEditAction={handleOpenEditAction}
                    onDeleteAction={handleDeleteAction}
                    onQuickStatusChange={handleQuickStatusChange}
                  />
                </div>
              )}

              {canAccessTab('pdca') && (
                <div
                  className={
                    activeTab === 'pdca' ? 'block' : 'hidden print-only print-break'
                  }
                >
                  <PdcaView
                    mode={appMode}
                    state={state}
                    onMovePhase={handleMovePdcaPhase}
                    onOpenPdcaModal={(action) => setPdcaModalActionId(action.id)}
                    onStartNewCycle={handleStartNewPdcaCycle}
                  />
                </div>
              )}

              {canAccessTab('dashboard') && (
                <div
                  className={
                    activeTab === 'dashboard' ? 'block' : 'hidden print-only print-break'
                  }
                >
                  <DashboardView
                    mode={appMode}
                    state={state}
                    playbooks={playbooks}
                    diagnosticPrimary={diagnosticSummary.primary}
                    isDark={isDark}
                    chartsVisible={activeTab === 'dashboard' || isPrinting}
                    onNavigate={handleSelectTab}
                  />
                </div>
              )}

              {activeTab === 'disc-explorer' && canAccessTab('disc-explorer') && (
                <ExplorerView
                  mode={appMode}
                  selectedProfile={selectedDiscProfile}
                  onSelectProfile={setSelectedDiscProfile}
                  activeStepIdx={activeSpinStepIdx}
                  onSelectStep={setActiveSpinStepIdx}
                  isDark={isDark}
                  onAddQuestionToPlaybook={handleAddQuestionToPlaybook}
                  onOpenPlaybook={handleOpenPlaybookForProfile}
                  onNotify={showToast}
                />
              )}

              {activeTab === 'disc-matrix' && canAccessTab('disc-matrix') && (
                <MatrixView
                  mode={appMode}
                  selectedProfile={selectedDiscProfile}
                  onInspectProfile={handleInspectFromMatrix}
                />
              )}

              {activeTab === 'disc-diagnostic' && canAccessTab('disc-diagnostic') && (
                <DiagnosticView
                  mode={appMode}
                  isDark={isDark}
                  answers={diagnosticState.answers}
                  preferredTieProfile={diagnosticState.preferredTieProfile}
                  onSelectOption={handleSelectDiagnosticOption}
                  onSelectTieProfile={handleSelectDiagnosticTieProfile}
                  onReset={handleResetDiagnostic}
                  onApplyProfileToExplorer={handleApplyFromDiagnostic}
                  onCreatePlaybookForProfile={(p, note) => handleCreatePlaybook(p, note)}
                  onOptimizeSwotFromDiagnostic={handleOptimizeSwotFromDiagnostic}
                />
              )}

              {activeTab === 'disc-playbook' && canAccessTab('disc-playbook') && (
                <PlaybookView
                  mode={appMode}
                  canExport={canExport}
                  onRequireExportAccess={() => openAccessGate('export-playbook-pdf')}
                  playbooks={playbooks}
                  activePlaybookId={activePlaybookId}
                  onSelectPlaybook={setActivePlaybookId}
                  onCreatePlaybook={handleCreatePlaybook}
                  onUpdatePlaybook={handleUpdatePlaybook}
                  onDeletePlaybook={handleDeletePlaybook}
                  onSendPlaybookTo5W2H={handleSendPlaybookTo5W2H}
                  onOptimizeStrategyFromPlaybook={handleOptimizeStrategyFromPlaybook}
                  onNotify={showToast}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Modais */}
      <AccessGateModal
        isOpen={accessGateModal.open}
        feature={accessGateModal.feature}
        onClose={() => setAccessGateModal({ open: false, feature: null })}
        onOpenGuide={handleOpenLanding}
        onOpenAdminPanel={
          isAdmin
            ? () => {
                setAccessGateModal({ open: false, feature: null });
                setAdminPanelOpen(true);
              }
            : undefined
        }
      />

      <AdminPanelModal
        isOpen={adminPanelOpen}
        onClose={() => setAdminPanelOpen(false)}
        onNotify={showToast}
      />

      <ActionModal
        isOpen={actionModalOpen}
        swot={state.swot}
        editingAction={editingAction}
        prefillSwot={prefillSwot}
        onClose={() => {
          setActionModalOpen(false);
          setEditingAction(null);
          setPrefillSwot(null);
        }}
        onSave={handleSaveAction}
      />

      <PdcaModal
        action={pdcaModalAction}
        onClose={() => setPdcaModalActionId(null)}
        onSave={handleSavePdcaDetails}
      />

      <MarkdownModal
        isOpen={markdownModalOpen}
        content={markdownContent}
        onClose={() => setMarkdownModalOpen(false)}
        onDownload={() => {
          downloadMarkdown(state);
          showToast('Arquivo Markdown (.md) baixado.');
        }}
        onCopied={() => showToast('Markdown copiado para a área de transferência.')}
      />

      <ConfirmModal dialog={confirmDialog} onClose={() => setConfirmDialog(null)} />

      {/* Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs sm:text-sm font-medium px-4 py-3 rounded-lg shadow-lg no-print"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
