import type { IncomingMessage, ServerResponse } from 'node:http';
import { GoogleGenAI } from '@google/genai';

type SwotQuadrant = 'strengths' | 'weaknesses' | 'opportunities' | 'threats';
type PdcaPhase = 'Plan' | 'Do' | 'Check' | 'Act';

interface SwotItemInput {
  id: string;
  text: string;
  impact?: string;
}

interface GeneratePlanRequest {
  projectName?: string;
  mode?: 'personal' | 'commercial';
  swot?: Record<SwotQuadrant, SwotItemInput[]>;
  targetItem?: {
    quadrant: SwotQuadrant;
    item: SwotItemInput;
  };
  existingActionTitles?: string[];
}

interface RawGeneratedAction {
  swotId: string;
  swotType: SwotQuadrant;
  what: string;
  why: string;
  where: string;
  when: string;
  who: string;
  how: string;
  howMuch: number;
  phase: PdcaPhase;
  kpiTarget: string;
  checkNotes: string;
  actNotes: string;
}

type VercelLikeRequest = IncomingMessage & {
  body?: unknown;
};

const VALID_QUADRANTS: SwotQuadrant[] = [
  'strengths',
  'weaknesses',
  'opportunities',
  'threats',
];

const VALID_PHASES: PdcaPhase[] = ['Plan', 'Do', 'Check', 'Act'];

const QUADRANT_LABELS: Record<SwotQuadrant, string> = {
  strengths: 'Força (Interno · Positivo)',
  weaknesses: 'Fraqueza (Interno · Negativo)',
  opportunities: 'Oportunidade (Externo · Positivo)',
  threats: 'Ameaça (Externo · Negativo)',
};

function sendJson(res: ServerResponse, statusCode: number, payload: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req: VercelLikeRequest): Promise<GeneratePlanRequest> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as GeneratePlanRequest;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body) as GeneratePlanRequest;
  }
  if (Buffer.isBuffer(req.body) && req.body.length > 0) {
    return JSON.parse(req.body.toString('utf8')) as GeneratePlanRequest;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw) as GeneratePlanRequest;
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    throw Object.assign(
      new Error(
        'Chave da API Gemini não configurada no servidor. Adicione GEMINI_API_KEY nas Variáveis de Ambiente do projeto (ex.: Vercel > Settings > Environment Variables) e faça um novo deploy.'
      ),
      { statusCode: 503 }
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function isValidIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function extractHttpStatus(err: unknown): number {
  if (err && typeof err === 'object') {
    const e = err as { statusCode?: number; status?: number; code?: number };
    if (typeof e.statusCode === 'number') return e.statusCode;
    if (typeof e.status === 'number') return e.status;
    if (typeof e.code === 'number' && e.code >= 400 && e.code < 600) return e.code;
  }
  return 500;
}

function formatFriendlyError(err: unknown): { status: number; message: string } {
  const status = extractHttpStatus(err);
  const rawMessage = err instanceof Error ? err.message : String(err);

  if (status === 503) {
    return { status: 503, message: rawMessage };
  }
  if (
    status === 403 ||
    rawMessage.includes('API_KEY_INVALID') ||
    rawMessage.includes('PERMISSION_DENIED')
  ) {
    return {
      status: 403,
      message:
        'Permissão negada ou chave da API inválida. Verifique GEMINI_API_KEY nas variáveis de ambiente.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Limite de requisições atingido no momento. Tente novamente em alguns instantes.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 500,
    message: 'Não foi possível gerar o plano de ação automaticamente. Tente novamente.',
  };
}

function stripJsonFences(text: string): string {
  return text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

export default async function handler(
  req: VercelLikeRequest,
  res: ServerResponse
): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    sendJson(res, 405, { error: 'Método não permitido. Use POST.' });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const isPersonalMode = body.mode === 'personal';
    const projectName = (
      body.projectName ||
      (isPersonalMode ? 'Plano de Desenvolvimento Pessoal' : 'Projeto Estratégico')
    ).trim();
    const swot = body.swot;
    const targetItem = body.targetItem;
    const existingActionTitles = Array.isArray(body.existingActionTitles)
      ? body.existingActionTitles.filter((t): t is string => typeof t === 'string')
      : [];

    if (!swot || typeof swot !== 'object') {
      sendJson(res, 400, { error: 'Dados da Matriz SWOT inválidos.' });
      return;
    }

    const validItemMap = new Map<string, { quadrant: SwotQuadrant; item: SwotItemInput }>();
    for (const q of VALID_QUADRANTS) {
      const list = Array.isArray(swot[q]) ? swot[q] : [];
      for (const item of list) {
        if (item && typeof item.id === 'string' && typeof item.text === 'string' && item.text.trim()) {
          validItemMap.set(item.id, { quadrant: q, item });
        }
      }
    }

    if (targetItem) {
      if (
        !VALID_QUADRANTS.includes(targetItem.quadrant) ||
        !targetItem.item?.id ||
        !targetItem.item?.text?.trim()
      ) {
        sendJson(res, 400, { error: 'Item SWOT alvo inválido.' });
        return;
      }
      validItemMap.set(targetItem.item.id, {
        quadrant: targetItem.quadrant,
        item: targetItem.item,
      });
    }

    if (validItemMap.size === 0) {
      sendJson(res, 400, {
        error: 'Cadastre pelo menos um item na Matriz SWOT antes de gerar o plano.',
      });
      return;
    }

    const todayIso = new Date().toISOString().slice(0, 10);

    const swotSummary = VALID_QUADRANTS.map((q) => {
      const list = Array.isArray(swot[q]) ? swot[q] : [];
      const lines = list.map(
        (i) => `  - [id="${i.id}"] (Impacto ${i.impact || 'Médio'}): ${i.text}`
      );
      return `${QUADRANT_LABELS[q]}:\n${lines.length > 0 ? lines.join('\n') : '  (vazio)'}`;
    }).join('\n\n');

    const systemInstruction = [
      isPersonalMode
        ? 'Você é um mentor sênior de desenvolvimento pessoal e carreira especialista em SWOT Pessoal, Plano de Ação 5W2H e Ciclo PDCA.'
        : 'Você é um consultor sênior de gestão estratégica especialista em Matriz SWOT, Plano de Ação 5W2H e Ciclo PDCA.',
      'Responda estritamente em português do Brasil (pt-BR) seguindo exatamente o JSON Schema fornecido, de forma concisa e direta.',
      'Regras obrigatórias:',
      '1. Cada ação deve referenciar um swotId e swotType EXATOS fornecidos na entrada.',
      '2. Estratégia por quadrante: Forças = potencializar/escalar; Fraquezas = corrigir/estruturar; Oportunidades = capturar/converter; Ameaças = mitigar/proteger.',
      '3. "what": ação objetiva iniciada por verbo no infinitivo.',
      '4. "why": meta clara e mensurável (ex: aumentar em X%, concluir Y entregas).',
      isPersonalMode
        ? '5. "where": contexto pessoal ou profissional onde será executada (ex: Rotina Semanal, Trabalho, Estudos, LinkedIn/Comunidade).'
        : '5. "where": canal, setor, sistema ou processo onde será executada.',
      '6. "when": data realista no formato YYYY-MM-DD, sempre posterior à data de hoje (entre 7 e 60 dias).',
      isPersonalMode
        ? '7. "who": use "Eu mesmo" (ou "Eu mesmo + Mentor/Parceiro" se envolver apoio).'
        : '7. "who": cargo ou área responsável sugerida (ex: Líder Comercial, Marketing, Operações).',
      '8. "how": passos práticos e diretos de implementação (1 a 2 frases).',
      '9. "howMuch": estimativa numérica realista de investimento em Reais (BRL), número >= 0 (use 0 quando não houver custo financeiro direto).',
      '10. "phase": use "Plan" para iniciar o ciclo PDCA de forma estruturada.',
      '11. "kpiTarget": indicador quantitativo objetivo para acompanhar na fase Check.',
      '12. "checkNotes": critério prático de verificação e frequência de medição para a fase Check.',
      '13. "actNotes": plano de padronização caso a meta seja batida ou ajuste corretivo caso haja desvio (fase Act).',
    ].join('\n');

    const ai = getAiClient();

    const responseSchema = {
      type: 'object',
      properties: {
        actions: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              swotId: { type: 'string' },
              swotType: {
                type: 'string',
                enum: ['strengths', 'weaknesses', 'opportunities', 'threats'],
              },
              what: { type: 'string' },
              why: { type: 'string' },
              where: { type: 'string' },
              when: { type: 'string' },
              who: { type: 'string' },
              how: { type: 'string' },
              howMuch: { type: 'number' },
              phase: {
                type: 'string',
                enum: ['Plan', 'Do', 'Check', 'Act'],
              },
              kpiTarget: { type: 'string' },
              checkNotes: { type: 'string' },
              actNotes: { type: 'string' },
            },
            required: [
              'swotId',
              'swotType',
              'what',
              'why',
              'where',
              'when',
              'who',
              'how',
              'howMuch',
              'phase',
              'kpiTarget',
              'checkNotes',
              'actNotes',
            ],
          },
        },
      },
      required: ['actions'],
    };

    const callGeminiForPrompt = async (promptText: string): Promise<RawGeneratedAction[]> => {
      const executeCall = () =>
        ai.interactions.create({
          model: 'gemini-3.5-flash-lite',
          input: promptText,
          system_instruction: systemInstruction,
          generation_config: {
            thinking_level: 'minimal',
          },
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: responseSchema,
          },
        });

      let interaction;
      try {
        interaction = await executeCall();
      } catch (firstErr) {
        const status = extractHttpStatus(firstErr);
        if (status >= 500) {
          await new Promise((r) => setTimeout(r, 800));
          interaction = await executeCall();
        } else {
          throw firstErr;
        }
      }

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        return [];
      }
      const parsed = JSON.parse(stripJsonFences(rawText)) as { actions?: RawGeneratedAction[] };
      return Array.isArray(parsed.actions) ? parsed.actions : [];
    };

    const buildBatchPrompt = (
      items: Array<{ quadrant: SwotQuadrant; item: SwotItemInput }>
    ): string => {
      const focusLines = items.map(
        ({ quadrant, item }) =>
          `- Quadrante: ${quadrant} (${QUADRANT_LABELS[quadrant]}) | swotId obrigatório: "${item.id}" | Impacto: ${item.impact || 'Médio'} | Descrição: "${item.text}"`
      );

      return [
        `${isPersonalMode ? 'Plano Pessoal' : 'Projeto'}: ${projectName}`,
        `Data de hoje: ${todayIso}`,
        '',
        'Contexto da Matriz SWOT:',
        swotSummary,
        '',
        items.length === 1
          ? 'Gere exatamente 1 ação 5W2H + Ciclo PDCA altamente específica e prática para o item foco abaixo:'
          : `Gere exatamente ${items.length} ações 5W2H + Ciclo PDCA (1 ação concreta por item foco abaixo, priorizando prazos mais curtos para Impacto Alto):`,
        ...focusLines,
        existingActionTitles.length > 0
          ? `\nEvite repetir ações já existentes: ${existingActionTitles.join('; ')}`
          : '',
      ].join('\n');
    };

    let rawActions: RawGeneratedAction[] = [];

    if (targetItem) {
      rawActions = await callGeminiForPrompt(buildBatchPrompt([targetItem]));
    } else {
      const allItems = Array.from(validItemMap.values());
      const batchSize = allItems.length <= 4 ? 1 : 2;
      const batches: Array<Array<{ quadrant: SwotQuadrant; item: SwotItemInput }>> = [];
      for (let i = 0; i < allItems.length; i += batchSize) {
        batches.push(allItems.slice(i, i + batchSize));
      }

      const maxConcurrency = 4;
      for (let i = 0; i < batches.length; i += maxConcurrency) {
        const slice = batches.slice(i, i + maxConcurrency);
        const batchResults = await Promise.all(
          slice.map((batch) => callGeminiForPrompt(buildBatchPrompt(batch)))
        );
        for (const actions of batchResults) {
          rawActions.push(...actions);
        }
      }
    }

    if (rawActions.length === 0) {
      sendJson(res, 502, { error: 'A IA retornou uma resposta vazia. Tente novamente.' });
      return;
    }

    const sanitized = rawActions
      .filter((a) => a && typeof a.what === 'string' && a.what.trim())
      .map((a, idx) => {
        const matched = validItemMap.get(a.swotId);
        const fallbackTarget = targetItem
          ? { quadrant: targetItem.quadrant, id: targetItem.item.id }
          : null;
        const resolvedSwotId = matched ? a.swotId : fallbackTarget?.id || '';
        const resolvedSwotType = matched
          ? matched.quadrant
          : VALID_QUADRANTS.includes(a.swotType)
            ? a.swotType
            : fallbackTarget?.quadrant || '';

        return {
          swotId: resolvedSwotId,
          swotType: resolvedSwotType,
          what: a.what.trim(),
          why: (a.why || '').trim() || 'Atingir objetivo estratégico vinculado à Matriz SWOT',
          where: (a.where || '').trim(),
          when: isValidIsoDate(a.when) ? a.when : addDaysIso(14 + idx * 7),
          who: (a.who || '').trim(),
          how: (a.how || '').trim(),
          howMuch: Math.max(0, Number(a.howMuch) || 0),
          status: 'Não iniciado' as const,
          phase: VALID_PHASES.includes(a.phase) ? a.phase : ('Plan' as const),
          cycle: 1,
          kpiTarget: (a.kpiTarget || '').trim(),
          kpiActual: '',
          checkNotes: (a.checkNotes || '').trim(),
          actNotes: (a.actNotes || '').trim(),
          history: [],
        };
      });

    sendJson(res, 200, { actions: sanitized });
  } catch (err) {
    console.error('Erro em /api/generate-plan:', err);
    const friendly = formatFriendlyError(err);
    sendJson(res, friendly.status, { error: friendly.message });
  }
}
