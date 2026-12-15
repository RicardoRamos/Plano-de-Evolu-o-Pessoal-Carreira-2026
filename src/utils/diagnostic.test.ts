import test from 'node:test';
import assert from 'node:assert/strict';
import { DIAGNOSTIC_QUESTIONS, DISC_ORDER, DISC_PROFILES } from '../data/discSpinData';
import { getPersonalEmptyState } from '../data/exampleData';
import {
  PERSONAL_DIAGNOSTIC_QUESTIONS,
  PERSONAL_DISC_PROFILES,
} from '../data/personalDiscSpinData';
import { getContextualSmartTip } from '../data/smartStageTips';
import type { SavedPlaybook, SpinCode } from '../types/discSpin';
import { evaluateDiagnostic, sanitizeDiagnosticAnswers } from './diagnostic';
import {
  buildActionDraftFromPlaybook,
  buildPersonalOptimizationBundle,
  buildPersonalSwotDraftsFromDiscSpin,
} from './playbookBridge';

test('evaluateDiagnostic handles empty answers cleanly', () => {
  const result = evaluateDiagnostic({});
  assert.equal(result.count, 0);
  assert.equal(result.totalQuestions, DIAGNOSTIC_QUESTIONS.length);
  assert.equal(result.isComplete, false);
  assert.equal(result.primary, null);
  assert.equal(result.marker, null);
  assert.equal(result.isTie, false);
});

test('evaluateDiagnostic identifies pure profile and accurate quadrant vector', () => {
  const allD: Record<string, string> = {};
  for (const q of DIAGNOSTIC_QUESTIONS) {
    const opt = q.opcoes.find((o) => o.profile === 'D');
    assert.ok(opt);
    allD[q.id] = opt.id;
  }

  const result = evaluateDiagnostic(allD);
  assert.equal(result.count, DIAGNOSTIC_QUESTIONS.length);
  assert.equal(result.isComplete, true);
  assert.equal(result.primary, 'D');
  assert.equal(result.isPureProfile, true);
  assert.equal(result.percentages.D, 100);
  assert.equal(result.axes.ativoPct, 100);
  assert.equal(result.axes.tarefasPct, 100);
  assert.ok(result.marker && result.marker.x < 0 && result.marker.y < 0);
});

test('evaluateDiagnostic detects ties, honors explicit tie-breaker, and detects opposite signals', () => {
  const answers: Record<string, string> = {
    [DIAGNOSTIC_QUESTIONS[0].id]: DIAGNOSTIC_QUESTIONS[0].opcoes.find((o) => o.profile === 'D')!.id,
    [DIAGNOSTIC_QUESTIONS[1].id]: DIAGNOSTIC_QUESTIONS[1].opcoes.find((o) => o.profile === 'S')!.id,
  };

  const defaultTie = evaluateDiagnostic(answers);
  assert.equal(defaultTie.isTie, true);
  assert.deepEqual(defaultTie.tiedProfiles, ['D', 'S']);
  assert.equal(defaultTie.primary, 'D');
  assert.equal(defaultTie.hasOppositeSignals, true);
  assert.deepEqual(defaultTie.marker, { x: 0, y: 0 });

  const resolvedTie = evaluateDiagnostic(answers, 'S');
  assert.equal(resolvedTie.primary, 'S');
});

test('sanitizeDiagnosticAnswers drops unknown question and option ids', () => {
  const q0 = DIAGNOSTIC_QUESTIONS[0];
  const validOpt = q0.opcoes[0].id;
  const cleaned = sanitizeDiagnosticAnswers({
    [q0.id]: validOpt,
    fake_q: 'fake_opt',
    [DIAGNOSTIC_QUESTIONS[1].id]: 'not_a_real_option',
  });
  assert.deepEqual(cleaned, { [q0.id]: validOpt });
  assert.deepEqual(sanitizeDiagnosticAnswers(null), {});
  assert.deepEqual(sanitizeDiagnosticAnswers(['invalid']), {});
});

test('getContextualSmartTip covers all 16 DISC x SPIN cells and personalizes client/company', () => {
  const stages: SpinCode[] = ['S', 'P', 'I', 'N'];
  for (const profileKey of DISC_ORDER) {
    for (const stageCode of stages) {
      const tip = getContextualSmartTip({
        profileKey,
        stageCode,
        clientName: 'Mariana',
        company: 'Grupo Horizonte',
        selectedQuestionsCount: 0,
        hasCustomQuestion: false,
      });
      assert.ok(tip.tomDeVoz.length > 0);
      assert.ok(tip.trocaDeLinguagem.evitarFrase.length > 0);
      assert.ok(tip.trocaDeLinguagem.usarFrase.length > 0);
      assert.ok(tip.aberturaSugerida.includes('Grupo Horizonte'));
      assert.ok(tip.palavrasChave.length >= 3);
      assert.ok(tip.alertaContexto && tip.alertaContexto.length > 0);
    }
  }
});

test('buildActionDraftFromPlaybook creates a valid 5W2H + PDCA action linked to playbook data', () => {
  const profile = DISC_PROFILES.I;
  const samplePlaybook: SavedPlaybook = {
    id: 'pb-test',
    clientName: 'Carlos Lima',
    company: 'Horizonte Tech',
    profile: 'I',
    updatedAt: new Date().toISOString(),
    stages: {
      S: { checked: true, selectedQuestions: [profile.etapas[0].pergunta_exemplo], customQuestion: '', notes: 'Expansão nacional em curso' },
      P: { checked: true, selectedQuestions: [profile.etapas[1].pergunta_exemplo], customQuestion: '', notes: '' },
      I: { checked: false, selectedQuestions: [], customQuestion: '', notes: '' },
      N: { checked: false, selectedQuestions: [], customQuestion: '', notes: '' },
    },
  };

  const draft = buildActionDraftFromPlaybook(samplePlaybook, {
    swotId: 'opp-1',
    swotType: 'opportunities',
  });

  assert.equal(draft.swotId, 'opp-1');
  assert.equal(draft.swotType, 'opportunities');
  assert.ok(draft.what.includes('Carlos Lima'));
  assert.ok(draft.what.includes('Horizonte Tech'));
  assert.ok(draft.how.includes('Expansão nacional em curso'));
  assert.equal(draft.status, 'Em andamento');
  assert.equal(draft.phase, 'Do');
  assert.match(draft.when, /^\d{4}-\d{2}-\d{2}$/);
});

test('personal diagnostic questions evaluate and sanitize cleanly without leaking commercial ids', () => {
  const answers: Record<string, string> = {};
  for (const q of PERSONAL_DIAGNOSTIC_QUESTIONS) {
    const opt = q.opcoes.find((o) => o.profile === 'C');
    assert.ok(opt);
    answers[q.id] = opt.id;
  }

  const sanitized = sanitizeDiagnosticAnswers(
    {
      ...answers,
      [DIAGNOSTIC_QUESTIONS[0].id]: DIAGNOSTIC_QUESTIONS[0].opcoes[0].id,
    },
    PERSONAL_DIAGNOSTIC_QUESTIONS,
  );
  assert.equal(Object.keys(sanitized).length, PERSONAL_DIAGNOSTIC_QUESTIONS.length);

  const result = evaluateDiagnostic(sanitized, null, PERSONAL_DIAGNOSTIC_QUESTIONS);
  assert.equal(result.isComplete, true);
  assert.equal(result.primary, 'C');
  assert.equal(result.percentages.C, 100);
});

test('getContextualSmartTip in personal mode covers all 16 DISC x SPIN coaching cells', () => {
  const stages: SpinCode[] = ['S', 'P', 'I', 'N'];
  for (const profileKey of DISC_ORDER) {
    for (const stageCode of stages) {
      const tip = getContextualSmartTip({
        mode: 'personal',
        profileKey,
        stageCode,
        clientName: 'Plano Q2',
        company: 'Carreira & Liderança',
        selectedQuestionsCount: 1,
        hasCustomQuestion: true,
      });
      assert.ok(tip.tomDeVoz.length > 0);
      assert.ok(tip.aberturaSugerida.includes('Carreira & Liderança'));
      assert.ok(tip.trocaDeLinguagem.usarFrase.length > 0);
      assert.ok(tip.palavrasChave.length >= 3);
    }
  }
});

test('buildPersonalSwotDraftsFromDiscSpin maps DISC and SPIN notes to correct SWOT quadrants', () => {
  const profile = PERSONAL_DISC_PROFILES.S;
  const personalPlaybook: SavedPlaybook = {
    id: 'pb-personal-1',
    clientName: 'Ciclo Pessoal S1',
    company: 'Gestão de Tempo',
    profile: 'S',
    updatedAt: new Date().toISOString(),
    stages: {
      S: { checked: true, selectedQuestions: [profile.etapas[0].pergunta_exemplo], customQuestion: '', notes: 'Constância diária em projetos de longo prazo' },
      P: { checked: true, selectedQuestions: [profile.etapas[1].pergunta_exemplo], customQuestion: '', notes: 'Dificuldade para dizer não a demandas paralelas' },
      I: { checked: true, selectedQuestions: [profile.etapas[2].pergunta_exemplo], customQuestion: '', notes: 'Sobrecarga silenciosa e atraso nos projetos estratégicos' },
      N: { checked: true, selectedQuestions: [profile.etapas[3].pergunta_exemplo], customQuestion: '', notes: 'Negociar prioridades semanais com clareza e foco' },
    },
  };

  const drafts = buildPersonalSwotDraftsFromDiscSpin('S', personalPlaybook, 'C');
  assert.ok(drafts.some((d) => d.quadrant === 'strengths' && d.text.includes('[DISC S]')));
  assert.ok(drafts.some((d) => d.quadrant === 'strengths' && d.text.includes('[Tendência C]')));
  assert.ok(drafts.some((d) => d.quadrant === 'strengths' && d.text.includes('[SPIN Situação]')));
  assert.ok(drafts.some((d) => d.quadrant === 'weaknesses' && d.text.includes('[SPIN Problema]')));
  assert.ok(drafts.some((d) => d.quadrant === 'threats' && d.text.includes('[SPIN Implicação]')));
  assert.ok(drafts.some((d) => d.quadrant === 'opportunities' && d.text.includes('[SPIN Solução]')));

  const autoHeaderOnlyPlaybook: SavedPlaybook = {
    ...personalPlaybook,
    stages: {
      ...personalPlaybook.stages,
      S: {
        ...personalPlaybook.stages.S,
        notes: 'Autodiagnóstico (3/6 respostas): S — Estabilidade. Distribuição: S 100%',
      },
    },
  };
  const filteredDrafts = buildPersonalSwotDraftsFromDiscSpin('S', autoHeaderOnlyPlaybook);
  assert.equal(
    filteredDrafts.some((d) => d.text.includes('Autodiagnóstico (3/6')),
    false,
  );
});

test('buildPersonalOptimizationBundle adds linked SWOT + 5W2H/PDCA actions and deduplicates reruns', () => {
  const emptyPersonal = getPersonalEmptyState();
  const profile = PERSONAL_DISC_PROFILES.D;
  const playbook: SavedPlaybook = {
    id: 'pb-personal-d',
    clientName: 'Foco Executivo',
    company: 'Liderança',
    profile: 'D',
    updatedAt: new Date().toISOString(),
    stages: {
      S: { checked: true, selectedQuestions: [profile.etapas[0].pergunta_exemplo], customQuestion: '', notes: 'Alta velocidade na tomada de decisão' },
      P: { checked: true, selectedQuestions: [profile.etapas[1].pergunta_exemplo], customQuestion: '', notes: 'Impaciência com alinhamentos de equipe' },
      I: { checked: false, selectedQuestions: [], customQuestion: '', notes: 'Desgaste nas relações-chave do time' },
      N: { checked: true, selectedQuestions: [profile.etapas[3].pergunta_exemplo], customQuestion: '', notes: 'Delegar com clareza e acompanhar por métricas' },
    },
  };

  const firstRun = buildPersonalOptimizationBundle(emptyPersonal, 'D', playbook, 'I');
  assert.equal(firstRun.totalSwotAdded, 9);
  assert.equal(firstRun.totalActionsAdded, 3);
  assert.ok(firstRun.addedActions.every((a) => a.who === 'Eu mesmo' && a.swotId.length > 0));

  const mergedState = {
    ...emptyPersonal,
    swot: {
      strengths: [...emptyPersonal.swot.strengths, ...firstRun.addedSwotByQuadrant.strengths],
      weaknesses: [...emptyPersonal.swot.weaknesses, ...firstRun.addedSwotByQuadrant.weaknesses],
      opportunities: [...emptyPersonal.swot.opportunities, ...firstRun.addedSwotByQuadrant.opportunities],
      threats: [...emptyPersonal.swot.threats, ...firstRun.addedSwotByQuadrant.threats],
    },
    actions: [...emptyPersonal.actions, ...firstRun.addedActions],
  };

  const secondRun = buildPersonalOptimizationBundle(mergedState, 'D', playbook, 'I');
  assert.equal(secondRun.totalSwotAdded, 0);
  assert.equal(secondRun.totalActionsAdded, 0);

  const personalDraft = buildActionDraftFromPlaybook(playbook, { mode: 'personal' });
  assert.equal(personalDraft.who, 'Eu mesmo');
  assert.equal(personalDraft.where, 'Liderança');
  assert.ok(personalDraft.how.includes('Impaciência com alinhamentos de equipe'));
});

