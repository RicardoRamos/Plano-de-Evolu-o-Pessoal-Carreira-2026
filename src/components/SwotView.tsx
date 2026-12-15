import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import {
  SWOT_META,
  SWOT_QUADRANTS,
  type AppMode,
  type ImpactLevel,
  type StrategyState,
  type SwotItem,
  type SwotQuadrant,
  type TabId,
} from '../types/strategy';

export type FullGenerateMode = 'missing' | 'replace';

interface SwotViewProps {
  mode?: AppMode;
  state: StrategyState;
  autoGenerateOnAdd: boolean;
  isGeneratingFull: boolean;
  generatingItemIds: string[];
  generationError: string | null;
  onDismissError: () => void;
  onToggleAutoGenerate: (enabled: boolean) => void;
  onAddItem: (quadrant: SwotQuadrant, text: string, impact: ImpactLevel) => void;
  onUpdateItem: (quadrant: SwotQuadrant, id: string, text: string, impact: ImpactLevel) => void;
  onDeleteItem: (quadrant: SwotQuadrant, id: string) => void;
  onGenerate5W2HManual: (quadrant: SwotQuadrant, swotId: string) => void;
  onGenerateItemAuto: (quadrant: SwotQuadrant, item: SwotItem) => void;
  onGenerateFullPlan: (mode: FullGenerateMode) => void;
  onNavigate: (tab: TabId) => void;
}

const IMPACT_TEXT_STYLE: Record<ImpactLevel, string> = {
  Alto: 'text-rose-700 dark:text-rose-400 font-semibold',
  Médio: 'text-amber-700 dark:text-amber-400 font-medium',
  Baixo: 'text-slate-500 dark:text-slate-400 font-medium',
};

export function SwotView({
  mode = 'commercial',
  state,
  autoGenerateOnAdd,
  isGeneratingFull,
  generatingItemIds,
  generationError,
  onDismissError,
  onToggleAutoGenerate,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
  onGenerate5W2HManual,
  onGenerateItemAuto,
  onGenerateFullPlan,
  onNavigate,
}: SwotViewProps) {
  const isPersonal = mode === 'personal';
  const [draftTexts, setDraftTexts] = useState<Record<SwotQuadrant, string>>({
    strengths: '',
    weaknesses: '',
    opportunities: '',
    threats: '',
  });

  const [draftImpacts, setDraftImpacts] = useState<Record<SwotQuadrant, ImpactLevel>>({
    strengths: 'Médio',
    weaknesses: 'Médio',
    opportunities: 'Médio',
    threats: 'Médio',
  });

  const [generateMode, setGenerateMode] = useState<FullGenerateMode>('replace');

  const [editing, setEditing] = useState<{
    quadrant: SwotQuadrant;
    id: string;
    text: string;
    impact: ImpactLevel;
  } | null>(null);

  const totalSwotItems = SWOT_QUADRANTS.reduce((sum, q) => sum + state.swot[q].length, 0);
  const linkedSwotIds = new Set(state.actions.map((a) => a.swotId).filter(Boolean));
  const pendingSwotCount = SWOT_QUADRANTS.reduce(
    (sum, q) => sum + state.swot[q].filter((item) => !linkedSwotIds.has(item.id)).length,
    0
  );

  const handleAdd = (e: FormEvent, quadrant: SwotQuadrant) => {
    e.preventDefault();
    const text = draftTexts[quadrant].trim();
    if (!text) return;
    onAddItem(quadrant, text, draftImpacts[quadrant]);
    setDraftTexts((prev) => ({ ...prev, [quadrant]: '' }));
  };

  const startEdit = (quadrant: SwotQuadrant, item: SwotItem) => {
    setEditing({
      quadrant,
      id: item.id,
      text: item.text,
      impact: item.impact || 'Médio',
    });
  };

  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.text.trim()) return;
    onUpdateItem(editing.quadrant, editing.id, editing.text.trim(), editing.impact);
    setEditing(null);
  };

  const effectiveMode: FullGenerateMode =
    state.actions.length > 0 && pendingSwotCount > 0 ? generateMode : 'replace';

  return (
    <div className="space-y-6">
      {/* Cabeçalho + Painel Pilar de Geração Automática */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {isPersonal
                ? '3. Matriz SWOT Pessoal (Otimizada pelo DISC + SPIN)'
                : '1. Matriz SWOT (Pilar Estratégico)'}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {isPersonal
                ? 'Revise os fatores gerados pela sua análise DISC + SPIN ou adicione novos pontos para alimentar o '
                : 'Preencha os fatores internos e externos abaixo para gerar automaticamente o '}
              <button
                type="button"
                onClick={() => onNavigate('5w2h')}
                className="font-semibold text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Plano 5W2H
              </button>{' '}
              e o{' '}
              <button
                type="button"
                onClick={() => onNavigate('pdca')}
                className="font-semibold text-indigo-700 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Ciclo PDCA
              </button>{' '}
              vinculados.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0 no-print">
            {state.actions.length > 0 && pendingSwotCount > 0 && (
              <div className="flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg">
                <button
                  type="button"
                  onClick={() => setGenerateMode('missing')}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    effectiveMode === 'missing'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  Apenas pendentes ({pendingSwotCount})
                </button>
                <button
                  type="button"
                  onClick={() => setGenerateMode('replace')}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    effectiveMode === 'replace'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  Recriar plano todo
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={isGeneratingFull || totalSwotItems === 0}
              onClick={() => onGenerateFullPlan(effectiveMode)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isGeneratingFull ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Gerando 5W2H e PDCA...
                </>
              ) : (
                <>
                  <Wand2 className="w-4 h-4" />
                  {effectiveMode === 'missing' && state.actions.length > 0 && pendingSwotCount > 0
                    ? `Gerar ${pendingSwotCount} pendentes`
                    : 'Gerar 5W2H e PDCA da SWOT'}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Linha de controle de automação + resumo da sincronização */}
        <div className="pt-3.5 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 no-print">
          <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
            <button
              type="button"
              role="switch"
              aria-checked={autoGenerateOnAdd}
              onClick={() => onToggleAutoGenerate(!autoGenerateOnAdd)}
              className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors cursor-pointer shrink-0 ${
                autoGenerateOnAdd
                  ? 'bg-indigo-600 dark:bg-indigo-500'
                  : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${
                  autoGenerateOnAdd ? 'translate-x-4.5' : 'translate-x-1'
                }`}
              />
            </button>
            <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Gerar ação 5W2H e ciclo PDCA automaticamente ao adicionar cada item SWOT
            </span>
          </label>

          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
            <span>{totalSwotItems} itens SWOT</span>
            <span aria-hidden="true"> · </span>
            <span>{state.actions.length} ações no 5W2H / PDCA</span>
            {pendingSwotCount > 0 && (
              <>
                <span aria-hidden="true"> · </span>
                <span className="text-amber-700 dark:text-amber-400 font-medium">
                  {pendingSwotCount} sem ação
                </span>
              </>
            )}
          </div>
        </div>

        {generationError && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 text-xs text-rose-800 dark:text-rose-200 no-print"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
              <p className="leading-relaxed">{generationError}</p>
            </div>
            <button
              type="button"
              onClick={onDismissError}
              aria-label="Fechar aviso"
              className="p-1 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/50 rounded cursor-pointer shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Grid 2x2 da Matriz SWOT */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {SWOT_QUADRANTS.map((quadrant) => {
          const meta = SWOT_META[quadrant];
          const items = state.swot[quadrant];

          return (
            <section
              key={quadrant}
              className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col print-avoid-break"
            >
              {/* Cabeçalho do Quadrante */}
              <div
                className={`${meta.headerBg} border-b border-slate-200 dark:border-slate-800 px-5 py-4 flex items-center justify-between gap-3`}
              >
                <div>
                  <p className={`text-xs font-medium ${meta.textColor}`}>{meta.scope}</p>
                  <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                    {meta.plural}{' '}
                    <span className="font-normal text-slate-500 dark:text-slate-400 text-sm">
                      ({meta.english})
                    </span>
                  </h3>
                </div>
                <span className="text-sm font-mono font-bold text-slate-700 dark:text-slate-300 tabular-nums">
                  {items.length}
                </span>
              </div>

              {/* Lista de Itens */}
              <div className="flex-1 flex flex-col">
                {items.length === 0 ? (
                  <div className="px-5 py-10 text-center text-xs text-slate-400 dark:text-slate-500 flex-1 flex items-center justify-center">
                    Nenhum item cadastrado neste quadrante.
                  </div>
                ) : (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800 flex-1">
                    {items.map((item) => {
                      const isEditing =
                        editing?.quadrant === quadrant && editing?.id === item.id;
                      const linkedActions = state.actions.filter((a) => a.swotId === item.id);
                      const isItemGenerating = generatingItemIds.includes(item.id);

                      if (isEditing && editing) {
                        return (
                          <li key={item.id} className="p-4 bg-slate-50 dark:bg-slate-800/50">
                            <form onSubmit={handleSaveEdit} className="space-y-3">
                              <input
                                type="text"
                                value={editing.text}
                                onChange={(e) =>
                                  setEditing({ ...editing, text: e.target.value })
                                }
                                required
                                autoFocus
                                className="w-full text-sm px-3 py-2 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-indigo-300 dark:border-indigo-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                              />
                              <div className="flex items-center justify-between gap-2">
                                <select
                                  value={editing.impact}
                                  onChange={(e) =>
                                    setEditing({
                                      ...editing,
                                      impact: e.target.value as ImpactLevel,
                                    })
                                  }
                                  className="text-xs px-2.5 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                  <option value="Alto">Impacto Alto</option>
                                  <option value="Médio">Impacto Médio</option>
                                  <option value="Baixo">Impacto Baixo</option>
                                </select>
                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setEditing(null)}
                                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                    Cancelar
                                  </button>
                                  <button
                                    type="submit"
                                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 rounded-lg transition-colors cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    Salvar
                                  </button>
                                </div>
                              </div>
                            </form>
                          </li>
                        );
                      }

                      return (
                        <li
                          key={item.id}
                          className="px-5 py-3.5 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <p className="text-sm text-slate-800 dark:text-slate-200 leading-snug">
                                {item.text}
                              </p>
                              <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                                <span className={IMPACT_TEXT_STYLE[item.impact || 'Médio']}>
                                  Impacto {item.impact || 'Médio'}
                                </span>
                                {isItemGenerating ? (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="inline-flex items-center gap-1.5 text-indigo-700 dark:text-indigo-400 font-medium">
                                      <Loader2 className="w-3 h-3 animate-spin" />
                                      Gerando 5W2H e PDCA...
                                    </span>
                                  </>
                                ) : linkedActions.length > 0 ? (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <button
                                      type="button"
                                      onClick={() => onNavigate('5w2h')}
                                      className="text-emerald-700 dark:text-emerald-400 font-medium hover:underline cursor-pointer tabular-nums"
                                    >
                                      {linkedActions.length}{' '}
                                      {linkedActions.length === 1
                                        ? 'ação no 5W2H/PDCA'
                                        : 'ações no 5W2H/PDCA'}
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span>Sem ação vinculada</span>
                                  </>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0 no-print">
                              <button
                                type="button"
                                onClick={() => startEdit(quadrant, item)}
                                title="Editar item"
                                aria-label="Editar item"
                                className="p-2 text-slate-400 hover:text-indigo-700 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-lg transition-colors cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteItem(quadrant, item.id)}
                                title="Remover item"
                                aria-label="Remover item"
                                className="p-2 text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="mt-2.5 flex flex-wrap items-center justify-end gap-1.5 no-print">
                            <button
                              type="button"
                              disabled={isItemGenerating || isGeneratingFull}
                              onClick={() => onGenerateItemAuto(quadrant, item)}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 disabled:opacity-50 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                            >
                              {isItemGenerating ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : linkedActions.length > 0 ? (
                                <RefreshCw className="w-3.5 h-3.5" />
                              ) : (
                                <Wand2 className="w-3.5 h-3.5" />
                              )}
                              {linkedActions.length > 0 ? 'Gerar outra ação' : 'Gerar automático'}
                            </button>

                            <button
                              type="button"
                              onClick={() => onGenerate5W2HManual(quadrant, item.id)}
                              className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                            >
                              Manual
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {/* Formulário para Adicionar Item */}
                <form
                  onSubmit={(e) => handleAdd(e, quadrant)}
                  className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/80 flex flex-col sm:flex-row gap-2 no-print"
                >
                  <input
                    type="text"
                    value={draftTexts[quadrant]}
                    onChange={(e) =>
                      setDraftTexts((prev) => ({ ...prev, [quadrant]: e.target.value }))
                    }
                    placeholder={meta.placeholder}
                    required
                    className="flex-1 text-sm px-3 py-2 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <div className="flex gap-2">
                    <select
                      value={draftImpacts[quadrant]}
                      onChange={(e) =>
                        setDraftImpacts((prev) => ({
                          ...prev,
                          [quadrant]: e.target.value as ImpactLevel,
                        }))
                      }
                      aria-label={`Impacto de ${meta.label}`}
                      className="text-xs font-medium px-2.5 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Alto">Impacto Alto</option>
                      <option value="Médio">Impacto Médio</option>
                      <option value="Baixo">Impacto Baixo</option>
                    </select>
                    <button
                      type="submit"
                      className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${meta.buttonBg}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Adicionar
                    </button>
                  </div>
                </form>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
