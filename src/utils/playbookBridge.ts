import {
  getDiscProfilesByMode,
  PERSONAL_PROFILE_SWOT_SEEDS,
} from '../data/personalDiscSpinData';
import type { DiscKey, SavedPlaybook, SpinCode } from '../types/discSpin';
import {
  SWOT_QUADRANTS,
  uid,
  type Action5W2H,
  type AppMode,
  type ImpactLevel,
  type StrategyState,
  type SwotItem,
  type SwotQuadrant,
} from '../types/strategy';

const SPIN_ORDER: SpinCode[] = ['S', 'P', 'I', 'N'];

function normalizeText(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLowerCase();
}

function addDaysIso(days: number): string {
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + days);
  return dueDate.toISOString().slice(0, 10);
}

export function buildActionDraftFromPlaybook(
  playbook: SavedPlaybook,
  options?: { swotId?: string; swotType?: SwotQuadrant | ''; mode?: AppMode },
): Omit<Action5W2H, 'id'> {
  const mode: AppMode = options?.mode ?? 'commercial';
  const profiles = getDiscProfilesByMode(mode);
  const profile = profiles[playbook.profile];
  const isPersonal = mode === 'personal';

  const clientLabel =
    playbook.clientName.trim() || (isPersonal ? 'Minha Reflexão Pessoal' : 'Cliente sem nome');
  const companyLabel = playbook.company.trim();
  const targetLabel = companyLabel ? `${clientLabel} (${companyLabel})` : clientLabel;

  const collectedNotes = SPIN_ORDER.map((code) => {
    const note = playbook.stages[code]?.notes?.trim();
    return note ? `${code}: ${note}` : null;
  }).filter((n): n is string => Boolean(n));

  const selectedCount = SPIN_ORDER.reduce((sum, code) => {
    const st = playbook.stages[code];
    return sum + (st?.selectedQuestions.length ?? 0) + (st?.customQuestion.trim() ? 1 : 0);
  }, 0);

  const completedCount = SPIN_ORDER.filter((code) => playbook.stages[code]?.checked).length;
  const isoDueDate = addDaysIso(14);

  const firstQuestion =
    SPIN_ORDER.flatMap((code) => [
      ...(playbook.stages[code]?.selectedQuestions ?? []),
      ...(playbook.stages[code]?.customQuestion.trim()
        ? [playbook.stages[code].customQuestion.trim()]
        : []),
    ])[0] || profile.etapas[0].pergunta_exemplo;

  if (isPersonal) {
    const seed = PERSONAL_PROFILE_SWOT_SEEDS[playbook.profile];
    const howSummary =
      collectedNotes.length > 0
        ? `Ritmo ${profile.letra} (${seed.cadenceTip}). Síntese SPIN: ${collectedNotes.join(' | ')}`
        : `${seed.cadenceTip}. Ponto de partida: "${firstQuestion}"`;

    return {
      swotId: options?.swotId ?? '',
      swotType: options?.swotType ?? 'opportunities',
      what: `${seed.actionPrefix}: ${targetLabel}`,
      why: `Transformar descobertas do perfil ${profile.nomeCompleto} e reflexão SPIN (${completedCount}/4 etapas) em evolução prática`,
      where: companyLabel || 'Rotina Pessoal / Carreira',
      when: isoDueDate,
      who: 'Eu mesmo',
      how: howSummary,
      howMuch: 0,
      status: completedCount === 4 ? 'Concluído' : completedCount > 0 ? 'Em andamento' : 'Não iniciado',
      phase: completedCount === 4 ? 'Check' : completedCount > 0 ? 'Do' : 'Plan',
      cycle: 1,
      kpiTarget: seed.kpiStyle,
      kpiActual: `${completedCount}/4 etapas SPIN concluídas`,
      checkNotes: `Diretriz do perfil ${profile.letra}: ${profile.comoLidar}`,
      actNotes: '',
      history: [],
    };
  }

  const howSummary =
    collectedNotes.length > 0
      ? `Abordagem ${profile.nomeCompleto} (${profile.ritmo_geral}). Notas SPIN: ${collectedNotes.join(' | ')}`
      : `Conduzir descoberta SPIN (${selectedCount} perguntas preparadas) no ritmo "${profile.ritmo_geral}". Pergunta-chave: "${firstQuestion}"`;

  return {
    swotId: options?.swotId ?? '',
    swotType: options?.swotType ?? 'opportunities',
    what: `Executar reunião consultiva DISC × SPIN com ${targetLabel}`,
    why: `Avançar diagnóstico consultivo e conversão com decisor ${profile.nomeCompleto} (${completedCount}/4 etapas SPIN concluídas)`,
    where: companyLabel || 'Reunião Consultiva / Pipeline Comercial',
    when: isoDueDate,
    who: 'Equipe Comercial',
    how: howSummary,
    howMuch: 0,
    status: completedCount === 4 ? 'Concluído' : completedCount > 0 ? 'Em andamento' : 'Não iniciado',
    phase: completedCount === 4 ? 'Check' : completedCount > 0 ? 'Do' : 'Plan',
    cycle: 1,
    kpiTarget: '4/4 etapas SPIN concluídas e próximo passo validado',
    kpiActual: `${completedCount}/4 etapas concluídas no roteiro`,
    checkNotes: `Validar aderência à diretriz ${profile.letra}: ${profile.comoLidar}`,
    actNotes: '',
    history: [],
  };
}

export interface PersonalSwotDraft {
  quadrant: SwotQuadrant;
  text: string;
  impact: ImpactLevel;
}

export interface PersonalOptimizationResult {
  addedSwotByQuadrant: Record<SwotQuadrant, SwotItem[]>;
  addedActions: Action5W2H[];
  totalSwotAdded: number;
  totalActionsAdded: number;
}

/**
 * Synthesizes personal SWOT items from the user's DISC profile (primary + optional secondary)
 * and their 4 SPIN personal reflection stages:
 *   - S (Situação) -> Forças (Strengths)
 *   - P (Problema) -> Fraquezas (Weaknesses)
 *   - N (Necessidade de Evolução) -> Oportunidades (Opportunities)
 *   - I (Implicação) -> Ameaças (Threats)
 */
export function buildPersonalSwotDraftsFromDiscSpin(
  profileKey: DiscKey,
  playbook?: SavedPlaybook | null,
  secondaryProfile?: DiscKey | null,
): PersonalSwotDraft[] {
  const profiles = getDiscProfilesByMode('personal');
  const primary = profiles[profileKey];
  const seed = PERSONAL_PROFILE_SWOT_SEEDS[profileKey];

  const drafts: PersonalSwotDraft[] = [
    {
      quadrant: 'strengths',
      text: `[DISC ${primary.letra}] ${seed.strength}`,
      impact: 'Alto',
    },
    {
      quadrant: 'weaknesses',
      text: `[DISC ${primary.letra}] ${seed.weakness}`,
      impact: 'Alto',
    },
    {
      quadrant: 'opportunities',
      text: `[DISC ${primary.letra}] ${seed.opportunity}`,
      impact: 'Alto',
    },
    {
      quadrant: 'threats',
      text: `[DISC ${primary.letra}] ${seed.threat}`,
      impact: 'Médio',
    },
  ];

  if (secondaryProfile && secondaryProfile !== profileKey) {
    const secSeed = PERSONAL_PROFILE_SWOT_SEEDS[secondaryProfile];
    drafts.push({
      quadrant: 'strengths',
      text: `[Tendência ${secondaryProfile}] ${secSeed.strength}`,
      impact: 'Médio',
    });
  }

  if (playbook) {
    const stageToQuadrant: Record<SpinCode, { quadrant: SwotQuadrant; tag: string; impact: ImpactLevel }> = {
      S: { quadrant: 'strengths', tag: 'SPIN Situação', impact: 'Médio' },
      P: { quadrant: 'weaknesses', tag: 'SPIN Problema', impact: 'Alto' },
      I: { quadrant: 'threats', tag: 'SPIN Implicação', impact: 'Alto' },
      N: { quadrant: 'opportunities', tag: 'SPIN Solução', impact: 'Alto' },
    };

    for (const code of SPIN_ORDER) {
      const rawNote = playbook.stages[code]?.notes?.trim();
      if (!rawNote) continue;
      const cleaned = rawNote
        .split('\n')
        .map((line) => line.trim())
        .filter(
          (line) =>
            line.length > 0 &&
            !/^(Auto)?diagn[oó]stico\s*\(/i.test(line),
        )
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (cleaned.length < 6) continue;
      const mapping = stageToQuadrant[code];
      drafts.push({
        quadrant: mapping.quadrant,
        text: `[${mapping.tag}] ${cleaned}`,
        impact: mapping.impact,
      });
    }
  }

  return drafts;
}

/**
 * Merges DISC + SPIN insights into Personal SWOT and creates DISC-calibrated starter 5W2H + PDCA actions
 * linked directly to the newly added (or matching) SWOT items without duplicating existing entries.
 */
export function buildPersonalOptimizationBundle(
  currentState: StrategyState,
  profileKey: DiscKey,
  playbook?: SavedPlaybook | null,
  secondaryProfile?: DiscKey | null,
): PersonalOptimizationResult {
  const profiles = getDiscProfilesByMode('personal');
  const primary = profiles[profileKey];
  const seed = PERSONAL_PROFILE_SWOT_SEEDS[profileKey];
  const areaLabel = playbook?.company?.trim() || 'Rotina Pessoal & Carreira';

  const drafts = buildPersonalSwotDraftsFromDiscSpin(
    profileKey,
    playbook,
    secondaryProfile,
  );

  const addedSwotByQuadrant: Record<SwotQuadrant, SwotItem[]> = {
    strengths: [],
    weaknesses: [],
    opportunities: [],
    threats: [],
  };

  const existingSwotNormalized = new Map<SwotQuadrant, Set<string>>();
  for (const q of SWOT_QUADRANTS) {
    existingSwotNormalized.set(
      q,
      new Set(currentState.swot[q].map((item) => normalizeText(item.text))),
    );
  }

  for (const draft of drafts) {
    const key = normalizeText(draft.text);
    const seen = existingSwotNormalized.get(draft.quadrant)!;
    if (seen.has(key)) continue;
    seen.add(key);
    addedSwotByQuadrant[draft.quadrant].push({
      id: uid(),
      text: draft.text,
      impact: draft.impact,
    });
  }

  // Pick anchor SWOT items (preferring newly added SPIN/DISC items, falling back to existing)
  const weaknessAnchor =
    addedSwotByQuadrant.weaknesses.find((i) => i.text.startsWith('[SPIN')) ??
    addedSwotByQuadrant.weaknesses[0] ??
    currentState.swot.weaknesses[0];
  const opportunityAnchor =
    addedSwotByQuadrant.opportunities.find((i) => i.text.startsWith('[SPIN')) ??
    addedSwotByQuadrant.opportunities[0] ??
    currentState.swot.opportunities[0];
  const threatAnchor =
    addedSwotByQuadrant.threats.find((i) => i.text.startsWith('[SPIN')) ??
    addedSwotByQuadrant.threats[0] ??
    currentState.swot.threats[0];

  const existingActionTitles = new Set(
    currentState.actions.map((a) => normalizeText(a.what)),
  );

  const candidateActions: Array<Omit<Action5W2H, 'id'>> = [];

  if (weaknessAnchor) {
    const problemNote = playbook?.stages.P?.notes?.trim();
    candidateActions.push({
      swotId: weaknessAnchor.id,
      swotType: 'weaknesses',
      what: `${seed.actionPrefix} para destravar ponto cego do perfil ${primary.letra}`,
      why: problemNote
        ? `Neutralizar trava mapeada no SPIN: ${problemNote}`
        : `Superar ponto de atenção natural (${seed.weakness})`,
      where: areaLabel,
      when: addDaysIso(14),
      who: 'Eu mesmo',
      how: `${seed.cadenceTip}. Diretriz: ${primary.comoLidar}`,
      howMuch: 0,
      status: 'Não iniciado',
      phase: 'Plan',
      cycle: 1,
      kpiTarget: seed.kpiStyle,
      kpiActual: 'Aguardando 1º ciclo',
      checkNotes: `Revisar aderência à cadência ${primary.letra} ao final da semana 2.`,
      actNotes: '',
      history: [],
    });
  }

  if (opportunityAnchor) {
    const needNote = playbook?.stages.N?.notes?.trim();
    candidateActions.push({
      swotId: opportunityAnchor.id,
      swotType: 'opportunities',
      what: `Alavancar força ${primary.letra} rumo à meta de evolução (90 dias)`,
      why: needNote
        ? `Concretizar visão SPIN: ${needNote}`
        : `Capturar oportunidade alinhada ao perfil ${primary.nomeCompleto}`,
      where: areaLabel,
      when: addDaysIso(30),
      who: 'Eu mesmo',
      how: `Aplicar forças naturais (${primary.motivadores[0]}) em blocos protegidos usando: ${seed.cadenceTip}`,
      howMuch: 0,
      status: 'Não iniciado',
      phase: 'Plan',
      cycle: 1,
      kpiTarget: 'Marco trimestral principal entregue e medido no PDCA',
      kpiActual: 'Planejado via DISC + SPIN',
      checkNotes: '',
      actNotes: '',
      history: [],
    });
  }

  if (threatAnchor) {
    const impNote = playbook?.stages.I?.notes?.trim();
    candidateActions.push({
      swotId: threatAnchor.id,
      swotType: 'threats',
      what: `Criar ritual de proteção contra risco mapeado (${primary.nomeCurto})`,
      why: impNote
        ? `Evitar impacto apontado no SPIN: ${impNote}`
        : `Prevenir gatilho de desgaste (${seed.threat})`,
      where: areaLabel,
      when: addDaysIso(21),
      who: 'Eu mesmo',
      how: `Definir sinal de alerta semanal na etapa Check do PDCA e ajuste rápido de rota no Act.`,
      howMuch: 0,
      status: 'Não iniciado',
      phase: 'Plan',
      cycle: 1,
      kpiTarget: '0 semanas sem revisão preventiva no PDCA',
      kpiActual: 'Ritual definido',
      checkNotes: '',
      actNotes: '',
      history: [],
    });
  }

  const addedActions: Action5W2H[] = [];
  for (const cand of candidateActions) {
    const key = normalizeText(cand.what);
    if (existingActionTitles.has(key)) continue;
    existingActionTitles.add(key);
    addedActions.push({
      id: uid(),
      ...cand,
    });
  }

  const totalSwotAdded = SWOT_QUADRANTS.reduce(
    (sum, q) => sum + addedSwotByQuadrant[q].length,
    0,
  );

  return {
    addedSwotByQuadrant,
    addedActions,
    totalSwotAdded,
    totalActionsAdded: addedActions.length,
  };
}
