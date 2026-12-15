import React, { useState } from 'react';
import { ArrowUpRight, AlertTriangle } from 'lucide-react';
import { DISC_ORDER, DISC_PROFILES, SPIN_META } from '../data/discSpinData';
import { DiscKey, SpinCode } from '../types';

interface MatrixViewProps {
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
  selectedProfile,
  onInspectProfile,
}) => {
  const [selectedStage, setSelectedStage] = useState<SpinCode>('P');
  const stageIdxMap: Record<SpinCode, number> = { S: 0, P: 1, I: 2, N: 3 };
  const currentStageIdx = stageIdxMap[selectedStage];

  return (
    <div className="space-y-10">
      {/* Header */}
      <section className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-[#111318] dark:text-[#F1F5F9] sm:text-3xl [text-wrap:balance]">
          Matriz Comparativa DISC × SPIN
        </h1>
        <p className="max-w-3xl text-[15px] leading-relaxed text-[#525866] dark:text-[#9CA3AF]">
          Compare lado a lado onde concentrar energia em cada etapa do SPIN Selling conforme o perfil comportamental do decisor.
        </p>
      </section>

      {/* Intensity Overview Table */}
      <section
        aria-label="Tabela comparativa de intensidades SPIN por perfil DISC"
        className="overflow-hidden rounded-2xl border border-[#E4E6EC] bg-white dark:border-[#242933] dark:bg-[#15181E]"
      >
        <div className="border-b border-[#E4E6EC] px-6 py-4 dark:border-[#242933]">
          <h2 className="text-base font-semibold text-[#111318] dark:text-[#F1F5F9]">
            Mapa de Intensidade por Etapa
          </h2>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E4E6EC] bg-[#F8FAFC] text-xs font-semibold text-[#525866] dark:border-[#242933] dark:bg-[#191D26] dark:text-[#94A3B8]">
                <th className="px-6 py-3.5">Perfil DISC</th>
                <th className="px-4 py-3.5">Ritmo e Eixo</th>
                <th className="px-4 py-3.5">S · Situação</th>
                <th className="px-4 py-3.5">P · Problema</th>
                <th className="px-4 py-3.5">I · Implicação</th>
                <th className="px-4 py-3.5">N · Solução</th>
                <th className="px-6 py-3.5 text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E6EC] text-sm dark:divide-[#242933]">
              {DISC_ORDER.map((key) => {
                const profile = DISC_PROFILES[key];
                const isSelected = key === selectedProfile;
                return (
                  <tr
                    key={key}
                    className={`transition-colors hover:bg-[#F8FAFC] dark:hover:bg-[#1A1E27] ${
                      isSelected ? 'bg-[#F4F7FB] dark:bg-[#1A202C]/70' : ''
                    }`}
                  >
                    <td className="px-6 py-4 align-middle">
                      <div className="flex items-baseline gap-2.5">
                        <span className={`font-mono text-base font-bold ${profile.colors.text}`}>
                          {profile.letra}
                        </span>
                        <span className="font-semibold text-[#111318] dark:text-[#F1F5F9]">
                          {profile.nomeCurto}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-4 align-middle">
                      <div className="text-[#111318] dark:text-[#E2E8F0]">
                        {profile.ritmo_geral}
                      </div>
                      <div className="mt-0.5 font-mono text-xs text-[#64748B] dark:text-[#94A3B8]">
                        {profile.eixo}
                      </div>
                    </td>
                    {profile.etapas.map((etapa, idx) => (
                      <td key={etapa.codigo} className="px-4 py-4 align-middle">
                        <button
                          type="button"
                          onClick={() => onInspectProfile(key, idx)}
                          className="group flex flex-col items-start gap-1.5 rounded-md p-1 text-left transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                        >
                          <span className="font-mono text-xs font-medium text-[#111318] dark:text-[#E2E8F0]">
                            {etapa.intensidade}
                          </span>
                          <div className="flex items-center gap-1" aria-hidden="true">
                            {[1, 2, 3].map((lvl) => (
                              <span
                                key={lvl}
                                className={`h-1.5 w-3.5 rounded-xs ${
                                  lvl <= etapa.nivelNumerico
                                    ? profile.colors.barFill
                                    : 'bg-[#E2E5EC] dark:bg-[#2B313D]'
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
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#111318] underline decoration-[#94A3B8]/60 underline-offset-4 transition-colors hover:decoration-[#111318] dark:text-[#E2E8F0] dark:hover:text-white whitespace-nowrap shrink-0"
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

      {/* Stage-by-Stage Side-by-Side Comparison */}
      <section aria-label="Comparação tática detalhada por etapa SPIN" className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#111318] dark:text-[#F1F5F9]">
              Comparativo por Etapa — {SPIN_META[selectedStage].fullName}
            </h2>
            <p className="mt-1 text-sm text-[#525866] dark:text-[#9CA3AF]">
              {SPIN_META[selectedStage].description}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filtrar etapa SPIN para comparação"
            className="inline-grid grid-cols-2 gap-1 rounded-xl bg-[#ECEEF2] p-1 dark:bg-[#181C24] sm:flex sm:items-center"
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
                  className={`min-h-[36px] whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-white text-[#111318] shadow-xs dark:bg-[#232834] dark:text-white'
                      : 'text-[#525866] hover:text-[#111318] dark:text-[#9CA3AF] dark:hover:text-white'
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
            const profile = DISC_PROFILES[key];
            const etapa = profile.etapas[currentStageIdx];

            return (
              <article
                key={key}
                className="flex flex-col justify-between gap-5 rounded-2xl border border-[#E4E6EC] bg-white p-6 dark:border-[#242933] dark:bg-[#15181E]"
              >
                <div className="space-y-4">
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="flex items-baseline gap-2.5">
                      <span className={`font-mono text-lg font-bold ${profile.colors.text}`}>
                        {profile.letra}
                      </span>
                      <h3 className="text-base font-semibold text-[#111318] dark:text-[#F1F5F9]">
                        {profile.nomeCurto}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-xs text-[#525866] dark:text-[#94A3B8]">
                      <span>Intensidade {etapa.intensidade}</span>
                      <span className="flex items-center gap-0.5" aria-hidden="true">
                        {[1, 2, 3].map((lvl) => (
                          <span
                            key={lvl}
                            className={`h-1.5 w-2.5 rounded-xs ${
                              lvl <= etapa.nivelNumerico
                                ? profile.colors.barFill
                                : 'bg-[#E2E5EC] dark:bg-[#2B313D]'
                            }`}
                          />
                        ))}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-[#525866] dark:text-[#9CA3AF]">
                    <strong className="font-medium text-[#111318] dark:text-[#E2E8F0]">
                      Objetivo:
                    </strong>{' '}
                    {etapa.objetivo}
                  </p>

                  <div className="rounded-xl bg-[#F4F6F9] p-4 dark:bg-[#1C2029]">
                    <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                      Pergunta recomendada
                    </p>
                    <p className="mt-1.5 text-[15px] italic leading-relaxed text-[#111318] dark:text-[#F8FAFC]">
                      “{etapa.pergunta_exemplo}”
                    </p>
                  </div>
                </div>

                <div className="space-y-3 border-t border-[#E4E6EC] pt-4 dark:border-[#242933]">
                  <div className="flex items-start gap-2.5 text-sm text-[#7F1D1D] dark:text-[#FCA5A5]">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p className="text-[#3F1518] dark:text-[#FDE8E8]">
                      <span className="font-medium text-[#B91C1C] dark:text-[#FCA5A5]">Evitar: </span>
                      {etapa.evitar}
                    </p>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => onInspectProfile(key, currentStageIdx)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-[#111318] underline decoration-[#94A3B8]/60 underline-offset-4 transition-colors hover:decoration-[#111318] dark:text-[#E2E8F0] dark:hover:text-white whitespace-nowrap"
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
