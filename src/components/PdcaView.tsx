import { ArrowLeft, ArrowRight, ClipboardList, RotateCcw } from 'lucide-react';
import {
  formatBRL,
  PHASE_META,
  PHASE_ORDER,
  STATUS_META,
  type Action5W2H,
  type AppMode,
  type PdcaPhase,
  type StrategyState,
} from '../types/strategy';

interface PdcaViewProps {
  mode?: AppMode;
  state: StrategyState;
  onMovePhase: (id: string, phase: PdcaPhase) => void;
  onOpenPdcaModal: (action: Action5W2H) => void;
  onStartNewCycle: (action: Action5W2H) => void;
}

export function PdcaView({
  mode = 'commercial',
  state,
  onMovePhase,
  onOpenPdcaModal,
  onStartNewCycle,
}: PdcaViewProps) {
  const isPersonal = mode === 'personal';
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          {isPersonal
            ? '5. Ciclo PDCA Pessoal (Execução e Melhoria Contínua)'
            : '3. Ciclo PDCA (Execução e Melhoria Contínua)'}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Avance ações entre as fases, registre KPIs (Meta vs. Resultado) e use{' '}
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            Iniciar Novo Ciclo
          </span>{' '}
          na fase Act para girar a melhoria contínua.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-start">
        {PHASE_ORDER.map((phase, phaseIndex) => {
          const meta = PHASE_META[phase];
          const items = state.actions.filter((a) => a.phase === phase);
          const prevPhase = phaseIndex > 0 ? PHASE_ORDER[phaseIndex - 1] : null;
          const nextPhase = phaseIndex < PHASE_ORDER.length - 1 ? PHASE_ORDER[phaseIndex + 1] : null;

          return (
            <section
              key={phase}
              className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col"
            >
              {/* Cabeçalho da Coluna */}
              <div
                className={`${meta.headerBg} border-b border-slate-200 dark:border-slate-800 px-4 py-3.5 flex items-center justify-between gap-2`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-lg font-display font-bold text-sm flex items-center justify-center shrink-0 ${meta.letterBg}`}
                  >
                    {meta.letter}
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
                      {meta.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {meta.subtitle}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-mono font-bold text-slate-700 dark:text-slate-300 tabular-nums shrink-0">
                  {items.length}
                </span>
              </div>

              {/* Lista de Ações da Fase */}
              {items.length === 0 ? (
                <div className="px-4 py-10 text-center text-xs text-slate-400 dark:text-slate-500">
                  Sem ações nesta fase
                </div>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {items.map((action) => (
                    <article
                      key={action.id}
                      className="p-4 space-y-3 hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors print-avoid-break"
                    >
                      {/* Metadados limpos sem pílulas */}
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className={`font-semibold ${STATUS_META[action.status].textColor}`}>
                          {action.status}
                        </span>
                        <span className="font-mono text-slate-400 dark:text-slate-500 tabular-nums">
                          Ciclo #{action.cycle || 1}
                        </span>
                      </div>

                      <div>
                        <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                          {action.what}
                        </h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                          <span>{action.who || 'Sem responsável'}</span>
                          <span aria-hidden="true"> · </span>
                          <span className="font-mono font-medium text-slate-700 dark:text-slate-300 tabular-nums">
                            {formatBRL(action.howMuch)}
                          </span>
                        </p>
                      </div>

                      {(action.kpiTarget || action.kpiActual) && (
                        <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs space-y-1">
                          <p className="text-slate-700 dark:text-slate-300">
                            <span className="font-semibold text-indigo-700 dark:text-indigo-400">
                              KPI Meta:
                            </span>{' '}
                            {action.kpiTarget || '—'}
                          </p>
                          <p className="text-slate-600 dark:text-slate-400">
                            <span className="font-semibold text-slate-700 dark:text-slate-300">
                              Atual:
                            </span>{' '}
                            {action.kpiActual || '—'}
                          </p>
                        </div>
                      )}

                      {action.checkNotes && (
                        <p className="text-xs bg-amber-50/80 dark:bg-amber-950/35 text-amber-950 dark:text-amber-200 p-2.5 rounded-lg leading-relaxed">
                          <span className="font-semibold">Check:</span> {action.checkNotes}
                        </p>
                      )}

                      {action.actNotes && (
                        <p className="text-xs bg-emerald-50/80 dark:bg-emerald-950/35 text-emerald-950 dark:text-emerald-200 p-2.5 rounded-lg leading-relaxed">
                          <span className="font-semibold">Act:</span> {action.actNotes}
                        </p>
                      )}

                      {action.history && action.history.length > 0 && (
                        <p className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                          {action.history.length}{' '}
                          {action.history.length === 1
                            ? 'ciclo anterior registrado'
                            : 'ciclos anteriores registrados'}
                        </p>
                      )}

                      {/* Controles do Card */}
                      <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 no-print">
                        <button
                          type="button"
                          onClick={() => onOpenPdcaModal(action)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <ClipboardList className="w-3.5 h-3.5" />
                          KPI / Notas
                        </button>

                        <div className="flex items-center gap-1">
                          {prevPhase && (
                            <button
                              type="button"
                              onClick={() => onMovePhase(action.id, prevPhase)}
                              title={`Voltar para ${prevPhase}`}
                              aria-label={`Voltar para ${prevPhase}`}
                              className="p-1.5 text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                            >
                              <ArrowLeft className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {nextPhase && (
                            <button
                              type="button"
                              onClick={() => onMovePhase(action.id, nextPhase)}
                              title={`Avançar para ${nextPhase}`}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                            >
                              {nextPhase}
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      {phase === 'Act' && (
                        <button
                          type="button"
                          onClick={() => onStartNewCycle(action)}
                          className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 border border-emerald-200 dark:border-emerald-800/70 rounded-lg transition-colors cursor-pointer no-print"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          Iniciar Novo Ciclo PDCA
                        </button>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
