import React, { useState } from 'react';
import { ArrowUpRight, AlertTriangle } from 'lucide-react';
import { DISC_ORDER } from '../../data/discSpinData';
import { getDiscProfilesByMode, getSpinMetaByMode } from '../../data/personalDiscSpinData';
import type { DiscKey, SpinCode } from '../../types/discSpin';
import type { AppMode } from '../../types/strategy';

interface MatrixViewProps {
  mode?: AppMode;
  selectedProfile: DiscKey;
  onInspectProfile: (profile: DiscKey, stageIdx?: number) => void;
}

const STAGE_FILTERS: Array<{ id: SpinCode; label: string }> = [
  { id: 'S', label: 'S · Situação' },
  { id: 'P', label: 'P · Problema' },
  { id: 'I', label: 'I · Implicação' },
  { id: 'N', label: 'N · Solução' },
];

export const MatrixView: React.FC<MatrixViewProps> = ({
  mode = 'commercial',
  selectedProfile,
  onInspectProfile,
}) => {
  const [selectedStage, setSelectedStage] = useState<SpinCode>('P');
  const stageIdxMap: Record<SpinCode, number> = { S: 0, P: 1, I: 2, N: 3 };
  const currentStageIdx = stageIdxMap[selectedStage];
  const isPersonal = mode === 'personal';
  const profiles = getDiscProfilesByMode(mode);
  const spinMeta = getSpinMetaByMode(mode);

  return (
    <div className="space-y-8">
      <section className="space-y-1.5">
        <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
          {isPersonal
            ? 'Matriz Comparativa DISC × SPIN (Autodesenvolvimento)'
            : 'Matriz Comparativa DISC × SPIN'}
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          {isPersonal
            ? 'Compare como cada perfil comportamental aproveita melhor as etapas SPIN na autoanálise e na priorização do plano SWOT/5W2H.'
            : 'Compare lado a lado onde concentrar energia em cada etapa do SPIN Selling conforme o perfil comportamental do decisor.'}
        </p>
      </section>

      <section
        aria-label="Tabela comparativa de intensidades SPIN por perfil DISC"
        className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Mapa de Intensidade por Etapa
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                <th className="px-6 py-3.5">Perfil DISC</th>
                <th className="px-4 py-3.5">Ritmo e Eixo</th>
                <th className="px-4 py-3.5">S · Situação</th>
                <th className="px-4 py-3.5">P · Problema</th>
                <th className="px-4 py-3.5">I · Implicação</th>
                <th className="px-4 py-3.5">N · Solução</th>
                <th className="px-6 py-3.5 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm dark:divide-slate-800">
              {DISC_ORDER.map((key) => {
                const profile = profiles[key];
                const isSelected = key === selectedProfile;
                return (
                  <tr
                    key={key}
                    className={`transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                      isSelected ? 'bg-indigo-50/40 dark:bg-indigo-950/20' : ''
                    }`}
                  >
                    <td className="px-6 py-4 align-middle">
                      <div className="flex items-baseline gap-2.5">
                        <span className={`font-mono text-base font-bold ${profile.colors.text}`}>
                          {profile.letra}
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {profile.nomeCurto}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 align-middle">
                      <div className="text-slate-800 dark:text-slate-200">
                        {profile.ritmo_geral}
                      </div>
                      <div className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
                        {profile.eixo}
                      </div>
                    </td>
                    {profile.etapas.map((etapa, idx) => (
                      <td key={etapa.codigo} className="px-4 py-4 align-middle">
                        <button
                          type="button"
                          onClick={() => onInspectProfile(key, idx)}
                          className="group flex flex-col items-start gap-1.5 rounded-md p-1 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <span className="font-mono text-xs font-medium text-slate-800 dark:text-slate-200">
                            {etapa.intensidade}
                          </span>
                          <div className="flex items-center gap-1" aria-hidden="true">
                            {[1, 2, 3].map((lvl) => (
                              <span
                                key={lvl}
                                className={`h-1.5 w-3.5 rounded-xs ${
                                  lvl <= etapa.nivelNumerico
                                    ? profile.colors.barFill
                                    : 'bg-slate-200 dark:bg-slate-700'
                                }`}
                              />
                            ))}
                          </div>
                        </button>
                      </td>
                    ))}
                    <td className="px-6 py-4 text-right align-middle">
                      <button
                        type="button"
                        onClick={() => onInspectProfile(key, 0)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 underline decoration-indigo-400/50 underline-offset-4 transition-colors hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-200 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Explorar
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-label="Comparação tática detalhada por etapa SPIN" className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Comparativo por Etapa — {spinMeta[selectedStage].fullName}
            </h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {spinMeta[selectedStage].description}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filtrar etapa SPIN para comparação"
            className="inline-grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800 sm:flex sm:items-center shrink-0"
          >
            {STAGE_FILTERS.map((stage, idx) => {
              const active = stage.id === selectedStage;
              return (
                <button
                  key={stage.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedStage(stage.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight') {
                      e.preventDefault();
                      setSelectedStage(STAGE_FILTERS[(idx + 1) % STAGE_FILTERS.length].id);
                    } else if (e.key === 'ArrowLeft') {
                      e.preventDefault();
                      setSelectedStage(
                        STAGE_FILTERS[(idx + STAGE_FILTERS.length - 1) % STAGE_FILTERS.length].id,
                      );
                    }
                  }}
                  className={`min-h-[36px] whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {stage.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {DISC_ORDER.map((key) => {
            const profile = profiles[key];
            const etapa = profile.etapas[currentStageIdx];

            return (
              <article
                key={key}
                className="flex flex-col justify-between gap-5 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="space-y-4">
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="flex items-baseline gap-2.5">
                      <span className={`font-mono text-lg font-bold ${profile.colors.text}`}>
                        {profile.letra}
                      </span>
                      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                        {profile.nomeCurto}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                      <span>Intensidade {etapa.intensidade}</span>
                      <span className="flex items-center gap-0.5" aria-hidden="true">
                        {[1, 2, 3].map((lvl) => (
                          <span
                            key={lvl}
                            className={`h-1.5 w-2.5 rounded-xs ${
                              lvl <= etapa.nivelNumerico
                                ? profile.colors.barFill
                                : 'bg-slate-200 dark:bg-slate-700'
                            }`}
                          />
                        ))}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    <strong className="font-medium text-slate-900 dark:text-slate-200">
                      Objetivo:
                    </strong>{' '}
                    {etapa.objetivo}
                  </p>

                  <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Pergunta recomendada
                    </p>
                    <p className="mt-1.5 text-sm italic leading-relaxed text-slate-900 dark:text-slate-100">
                      “{etapa.pergunta_exemplo}”
                    </p>
                  </div>
                </div>

                <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <div className="flex items-start gap-2.5 text-sm">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                    <p className="text-slate-700 dark:text-slate-300">
                      <span className="font-medium text-rose-700 dark:text-rose-400">Evitar: </span>
                      {etapa.evitar}
                    </p>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => onInspectProfile(key, currentStageIdx)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 underline decoration-indigo-400/50 underline-offset-4 transition-colors hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-200 whitespace-nowrap cursor-pointer"
                    >
                      Explorar etapa
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
