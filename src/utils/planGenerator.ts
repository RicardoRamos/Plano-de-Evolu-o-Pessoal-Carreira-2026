import {
  uid,
  type Action5W2H,
  type AppMode,
  type StrategyState,
  type SwotItem,
  type SwotQuadrant,
} from '../types/strategy';

export interface GeneratePlanOptions {
  projectName: string;
  mode?: AppMode;
  swot: StrategyState['swot'];
  targetItem?: {
    quadrant: SwotQuadrant;
    item: SwotItem;
  };
  existingActionTitles?: string[];
}

interface GeneratedActionPayload {
  swotId: string;
  swotType: SwotQuadrant | '';
  what: string;
  why: string;
  where: string;
  when: string;
  who: string;
  how: string;
  howMuch: number;
  status: Action5W2H['status'];
  phase: Action5W2H['phase'];
  cycle: number;
  kpiTarget: string;
  kpiActual: string;
  checkNotes: string;
  actNotes: string;
  history: Action5W2H['history'];
}

export async function generatePlanFromSwot(
  options: GeneratePlanOptions
): Promise<Action5W2H[]> {
  const response = await fetch('/api/generate-plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(options),
  });

  const data = (await response.json().catch(() => ({}))) as {
    actions?: GeneratedActionPayload[];
    error?: string;
  };

  if (!response.ok) {
    if (!data.error && response.status === 404) {
      throw new Error(
        'A rota /api/generate-plan não está ativa neste servidor. Verifique o deploy da função serverless.'
      );
    }
    if (!data.error && (response.status === 504 || response.status === 502 || response.status === 408)) {
      throw new Error(
        'A geração demorou mais do que o esperado. Tente novamente em instantes.'
      );
    }
    throw new Error(
      data.error || 'Não foi possível gerar o plano de ação automaticamente.'
    );
  }

  const actions = Array.isArray(data.actions) ? data.actions : [];
  if (actions.length === 0) {
    throw new Error('Nenhuma ação foi gerada a partir da Matriz SWOT informada.');
  }

  return actions.map((item) => ({
    ...item,
    id: uid(),
  }));
}
