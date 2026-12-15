import { DIAGNOSTIC_QUESTIONS, DISC_ORDER } from '../data/discSpinData';
import type { DiagnosticQuestion, DiscKey } from '../types/discSpin';

export interface DiagnosticEvaluation {
  count: number;
  totalQuestions: number;
  isComplete: boolean;
  totals: Record<DiscKey, number>;
  percentages: Record<DiscKey, number>;
  primary: DiscKey | null;
  isTie: boolean;
  tiedProfiles: DiscKey[];
  isPureProfile: boolean;
  secondaryProfiles: DiscKey[];
  hasOppositeSignals: boolean;
  marker: { x: number; y: number } | null;
  axes: {
    ativoPct: number;
    reflexivoPct: number;
    tarefasPct: number;
    pessoasPct: number;
  };
}

// Quadrant unit vectors matching DiscQuadrantSvg layout:
// D: top-left (Ativo, Tarefas) -> (-1, -1)
// I: top-right (Ativo, Pessoas) -> (+1, -1)
// C: bottom-left (Reflexivo, Tarefas) -> (-1, +1)
// S: bottom-right (Reflexivo, Pessoas) -> (+1, +1)
const QUADRANT_VECTORS: Record<DiscKey, { x: number; y: number }> = {
  D: { x: -1, y: -1 },
  I: { x: 1, y: -1 },
  C: { x: -1, y: 1 },
  S: { x: 1, y: 1 },
};

function buildOptionLookup(
  questions: DiagnosticQuestion[],
): Map<string, Map<string, DiscKey>> {
  return new Map(
    questions.map((q) => [q.id, new Map(q.opcoes.map((opt) => [opt.id, opt.profile]))]),
  );
}

export function sanitizeDiagnosticAnswers(
  raw: unknown,
  questions: DiagnosticQuestion[] = DIAGNOSTIC_QUESTIONS,
): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {};
  }

  const lookup = buildOptionLookup(questions);
  const input = raw as Record<string, unknown>;
  const clean: Record<string, string> = {};

  for (const [questionId, optionId] of Object.entries(input)) {
    if (typeof optionId !== 'string') continue;
    const validOptions = lookup.get(questionId);
    if (validOptions && validOptions.has(optionId)) {
      clean[questionId] = optionId;
    }
  }

  return clean;
}

export function evaluateDiagnostic(
  answers: Record<string, string>,
  preferredTieProfile: DiscKey | null = null,
  questions: DiagnosticQuestion[] = DIAGNOSTIC_QUESTIONS,
): DiagnosticEvaluation {
  const lookup = buildOptionLookup(questions);
  const totalQuestions = questions.length;
  const totals: Record<DiscKey, number> = { D: 0, I: 0, S: 0, C: 0 };

  let count = 0;
  let sumX = 0;
  let sumY = 0;

  for (const q of questions) {
    const selectedOptionId = answers[q.id];
    if (!selectedOptionId) continue;
    const profile = lookup.get(q.id)?.get(selectedOptionId);
    if (!profile) continue;

    totals[profile] += 1;
    count += 1;
    sumX += QUADRANT_VECTORS[profile].x;
    sumY += QUADRANT_VECTORS[profile].y;
  }

  if (count === 0) {
    return {
      count: 0,
      totalQuestions,
      isComplete: false,
      totals,
      percentages: { D: 0, I: 0, S: 0, C: 0 },
      primary: null,
      isTie: false,
      tiedProfiles: [],
      isPureProfile: false,
      secondaryProfiles: [],
      hasOppositeSignals: false,
      marker: null,
      axes: {
        ativoPct: 0,
        reflexivoPct: 0,
        tarefasPct: 0,
        pessoasPct: 0,
      },
    };
  }

  const percentages: Record<DiscKey, number> = {
    D: Math.round((totals.D / count) * 100),
    I: Math.round((totals.I / count) * 100),
    S: Math.round((totals.S / count) * 100),
    C: Math.round((totals.C / count) * 100),
  };

  const maxScore = Math.max(...DISC_ORDER.map((k) => totals[k]));
  const tiedProfiles = DISC_ORDER.filter((k) => totals[k] === maxScore);
  const isTie = tiedProfiles.length > 1;

  const primary: DiscKey =
    isTie && preferredTieProfile && tiedProfiles.includes(preferredTieProfile)
      ? preferredTieProfile
      : tiedProfiles[0];

  const remainingCandidates = DISC_ORDER.filter((k) => k !== primary && totals[k] > 0);
  const secondMax =
    remainingCandidates.length > 0
      ? Math.max(...remainingCandidates.map((k) => totals[k]))
      : 0;
  const secondaryProfiles =
    secondMax > 0 ? remainingCandidates.filter((k) => totals[k] === secondMax) : [];

  const isPureProfile = !isTie && totals[primary] === count;

  // Opposite diagonal pairs: D <-> S, I <-> C
  const hasOppositeSignals =
    (totals.D > 0 && totals.S > 0) || (totals.I > 0 && totals.C > 0);

  // Axis percentages
  const ativoVotes = totals.D + totals.I;
  const tarefasVotes = totals.D + totals.C;
  const ativoPct = Math.round((ativoVotes / count) * 100);
  const reflexivoPct = 100 - ativoPct;
  const tarefasPct = Math.round((tarefasVotes / count) * 100);
  const pessoasPct = 100 - tarefasPct;

  // Normalized marker coordinate within [-1, 1] scaled slightly inset (0.62) for visual readability
  const rawX = sumX / count;
  const rawY = sumY / count;
  const marker = {
    x: Math.max(-1, Math.min(1, Number((rawX * 0.62).toFixed(3)))),
    y: Math.max(-1, Math.min(1, Number((rawY * 0.62).toFixed(3)))),
  };

  return {
    count,
    totalQuestions,
    isComplete: count === totalQuestions,
    totals,
    percentages,
    primary,
    isTie,
    tiedProfiles,
    isPureProfile,
    secondaryProfiles,
    hasOppositeSignals,
    marker,
    axes: {
      ativoPct,
      reflexivoPct,
      tarefasPct,
      pessoasPct,
    },
  };
}
