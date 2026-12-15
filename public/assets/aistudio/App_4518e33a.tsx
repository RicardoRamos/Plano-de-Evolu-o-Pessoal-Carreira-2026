import React, { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { DISC_ORDER, DISC_PROFILES } from './data/discSpinData';
import { AppView, DiscKey, SavedPlaybook, SpinCode } from './types';
import { sanitizeDiagnosticAnswers } from './utils/diagnostic';
import { ExplorerView } from './components/ExplorerView';
import { MatrixView } from './components/MatrixView';
import { DiagnosticView } from './components/DiagnosticView';
import { PlaybookView } from './components/PlaybookView';

const STORAGE_KEY_PLAYBOOKS = 'disc_spin_playbooks_v1';
const STORAGE_KEY_THEME = 'disc_spin_theme_v1';
const STORAGE_KEY_DIAGNOSTIC = 'disc_spin_diagnostic_v1';

const SPIN_CODES: SpinCode[] = ['S', 'P', 'I', 'N'];

function isValidDiscKey(value: unknown): value is DiscKey {
  return typeof value === 'string' && DISC_ORDER.includes(value as DiscKey);
}

function createDefaultPlaybook(
  profile: DiscKey = 'D',
  index = 1,
  contextNote?: string,
): SavedPlaybook {
  const data = DISC_PROFILES[profile];
  const stages = {} as SavedPlaybook['stages'];
  data.etapas.forEach((et) => {
    stages[et.codigo] = {
      checked: false,
      selectedQuestions: [et.pergunta_exemplo],
      customQuestion: '',
      notes: et.codigo === 'S' && contextNote ? contextNote : '',
    };
  });

  return {
    id: `pb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    clientName: contextNote
      ? `Diagnóstico · ${data.nomeCurto} #${index}`
      : index === 1
        ? 'Reunião de Descoberta #1'
        : `Novo Cliente #${index}`,
    company: '',
    profile,
    updatedAt: new Date().toISOString(),
    stages,
  };
}

function sanitizePlaybook(raw: unknown, fallbackIndex: number): SavedPlaybook | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const item = raw as Record<string, unknown>;
  const profile: DiscKey = isValidDiscKey(item.profile) ? item.profile : 'D';
  const profileData = DISC_PROFILES[profile];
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
      ? rawStage.selectedQuestions.filter((q): q is string => typeof q === 'string' && q.trim().length > 0)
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
        : `pb-recovered-${fallbackIndex}`,
    clientName:
      typeof item.clientName === 'string'
        ? item.clientName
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

function loadInitialPlaybooks(): SavedPlaybook[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_PLAYBOOKS);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const sanitized = parsed
          .map((item, idx) => sanitizePlaybook(item, idx + 1))
          .filter((item): item is SavedPlaybook => item !== null);
        if (sanitized.length > 0) {
          return sanitized;
        }
      }
    }
  } catch {
    // Ignore storage errors
  }
  return [createDefaultPlaybook('D', 1)];
}

function loadInitialDiagnostic(): {
  answers: Record<string, string>;
  preferredTieProfile: DiscKey | null;
} {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_DIAGNOSTIC);
    if (raw) {
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const answers = sanitizeDiagnosticAnswers(parsed.answers);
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

function loadInitialDark(): boolean {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY_THEME);
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
  } catch {
    // Ignore storage errors
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
}

const NAV_ITEMS: Array<{ id: AppView; label: string }> = [
  { id: 'explorer', label: 'Modelo DISC × SPIN' },
  { id: 'matrix', label: 'Matriz Comparativa' },
  { id: 'diagnostic', label: 'Diagnóstico' },
  { id: 'playbook', label: 'Roteiro' },
];

export default function App() {
  const [view, setView] = useState<AppView>('explorer');
  const [selectedProfile, setSelectedProfile] = useState<DiscKey>('D');
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [isDark, setIsDark] = useState<boolean>(loadInitialDark);
  const [playbooks, setPlaybooks] = useState<SavedPlaybook[]>(loadInitialPlaybooks);
  const [activePlaybookId, setActivePlaybookId] = useState<string>(
    () => playbooks[0]?.id ?? '',
  );
  const [diagnosticState, setDiagnosticState] = useState(loadInitialDiagnostic);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    try {
      window.localStorage.setItem(STORAGE_KEY_THEME, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_PLAYBOOKS, JSON.stringify(playbooks));
    } catch {
      // Ignore storage errors
    }
  }, [playbooks]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY_DIAGNOSTIC,
        JSON.stringify(diagnosticState),
      );
    } catch {
      // Ignore storage errors
    }
  }, [diagnosticState]);

  const showFeedback = (msg: string) => {
    setFeedbackMessage(msg);
    window.setTimeout(() => {
      setFeedbackMessage((cur) => (cur === msg ? null : cur));
    }, 2600);
  };

  const handleCreatePlaybook = (profileKey?: DiscKey, contextNote?: string) => {
    const targetProfile = profileKey ?? selectedProfile;
    const nextPb = createDefaultPlaybook(
      targetProfile,
      playbooks.length + 1,
      contextNote,
    );
    setPlaybooks((prev) => [nextPb, ...prev]);
    setActivePlaybookId(nextPb.id);
    setSelectedProfile(targetProfile);
    setView('playbook');
    showFeedback(`Novo roteiro criado para ${DISC_PROFILES[targetProfile].nomeCompleto}.`);
  };

  const handleOpenPlaybookForProfile = (profileKey: DiscKey) => {
    const matching = playbooks.find((pb) => pb.profile === profileKey);
    if (matching) {
      setActivePlaybookId(matching.id);
      setView('playbook');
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
      const fresh = createDefaultPlaybook(selectedProfile, 1);
      setPlaybooks([fresh]);
      setActivePlaybookId(fresh.id);
      return;
    }

    setPlaybooks(remaining);
    if (activePlaybookId === id) {
      setActivePlaybookId(remaining[0].id);
    }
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
      showFeedback(`Esta pergunta já está na etapa ${stage} do roteiro ativo.`);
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
    showFeedback(
      `Pergunta adicionada à etapa ${stage} de “${target.clientName || 'Roteiro ativo'}”.`,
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
  };

  const handleInspectFromMatrix = (profile: DiscKey, stageIdx = 0) => {
    setSelectedProfile(profile);
    setActiveStepIdx(stageIdx);
    setView('explorer');
  };

  const handleApplyFromDiagnostic = (profile: DiscKey) => {
    setSelectedProfile(profile);
    setActiveStepIdx(0);
    setView('explorer');
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F8FA] text-[#111318] transition-colors duration-150 dark:bg-[#0D0F13] dark:text-[#EEF1F6]">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-[#E4E6EC] bg-[#F7F8FA]/90 backdrop-blur-md dark:border-[#20242E] dark:bg-[#0D0F13]/90">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          {/* Zone 1: Single-element brand wordmark */}
          <button
            type="button"
            onClick={() => setView('explorer')}
            className="text-lg font-bold tracking-tight text-[#111318] dark:text-white whitespace-nowrap shrink-0"
          >
            DISC × SPIN
          </button>

          {/* Zone 2: 4 concise single-line text nav links */}
          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-6 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={`py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-[#111318] underline decoration-2 underline-offset-8 dark:text-white'
                      : 'text-[#525866] hover:text-[#111318] dark:text-[#9CA3AF] dark:hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => handleCreatePlaybook()}
              className="inline-flex min-h-[38px] items-center justify-center rounded-lg bg-[#111318] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#272B36] dark:bg-[#F1F5F9] dark:text-[#111318] dark:hover:bg-white whitespace-nowrap shrink-0"
            >
              Novo roteiro
            </button>
          </div>
        </div>

        {/* Mobile Navigation Strip (visible only < md, compact height) */}
        <nav
          aria-label="Navegação móvel"
          className="flex items-center gap-4 overflow-x-auto border-t border-[#E4E6EC] px-4 py-2 dark:border-[#20242E] md:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`py-1 text-xs font-medium whitespace-nowrap shrink-0 ${
                  active
                    ? 'text-[#111318] underline decoration-2 underline-offset-4 dark:text-white'
                    : 'text-[#525866] dark:text-[#9CA3AF]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-[1200px] flex-1 px-4 py-8 sm:px-6 sm:py-10">
        {view === 'explorer' && (
          <ExplorerView
            selectedProfile={selectedProfile}
            onSelectProfile={setSelectedProfile}
            activeStepIdx={activeStepIdx}
            onSelectStep={setActiveStepIdx}
            isDark={isDark}
            onAddQuestionToPlaybook={handleAddQuestionToPlaybook}
            onOpenPlaybook={handleOpenPlaybookForProfile}
            onNotify={showFeedback}
          />
        )}

        {view === 'matrix' && (
          <MatrixView
            selectedProfile={selectedProfile}
            onInspectProfile={handleInspectFromMatrix}
          />
        )}

        {view === 'diagnostic' && (
          <DiagnosticView
            isDark={isDark}
            answers={diagnosticState.answers}
            preferredTieProfile={diagnosticState.preferredTieProfile}
            onSelectOption={handleSelectDiagnosticOption}
            onSelectTieProfile={handleSelectDiagnosticTieProfile}
            onReset={handleResetDiagnostic}
            onApplyProfileToExplorer={handleApplyFromDiagnostic}
            onCreatePlaybookForProfile={(p, note) => handleCreatePlaybook(p, note)}
          />
        )}

        {view === 'playbook' && (
          <PlaybookView
            playbooks={playbooks}
            activePlaybookId={activePlaybookId}
            onSelectPlaybook={setActivePlaybookId}
            onCreatePlaybook={handleCreatePlaybook}
            onUpdatePlaybook={handleUpdatePlaybook}
            onDeletePlaybook={handleDeletePlaybook}
            onNotify={showFeedback}
          />
        )}
      </main>

      {/* Quiet Toast Feedback */}
      {feedbackMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-5 bottom-5 z-40 rounded-xl border border-[#E4E6EC] bg-[#111318] px-4 py-3 text-xs font-medium text-white shadow-lg dark:border-[#313846] dark:bg-[#F1F5F9] dark:text-[#111318]"
        >
          {feedbackMessage}
        </div>
      )}

      {/* Quiet Footer with Theme Switch */}
      <footer className="mt-auto border-t border-[#E4E6EC] dark:border-[#20242E]">
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-4 px-4 py-6 text-xs text-[#64748B] dark:text-[#94A3B8] sm:flex-row sm:items-center sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span>Modelo Comportamental DISC</span>
            <span aria-hidden="true">·</span>
            <span>Metodologia SPIN Selling</span>
          </div>

          <button
            type="button"
            onClick={() => setIsDark((d) => !d)}
            className="inline-flex min-h-[34px] items-center gap-2 rounded-lg border border-[#D8DCE4] bg-white px-3 py-1.5 text-xs font-medium text-[#111318] transition-colors hover:bg-[#F1F3F6] dark:border-[#2E3442] dark:bg-[#15181E] dark:text-[#E2E8F0] dark:hover:bg-[#1E232E] whitespace-nowrap shrink-0"
          >
            {isDark ? (
              <>
                <Sun className="h-3.5 w-3.5" />
                Tema claro
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5" />
                Tema escuro
              </>
            )}
          </button>
        </div>
      </footer>
    </div>
  );
}
