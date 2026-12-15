import React, { useMemo } from 'react';
import { ArrowRight, RotateCcw, FileText, Scale } from 'lucide-react';
import {
  DIAGNOSTIC_QUESTIONS,
  DISC_ORDER,
  DISC_PROFILES,
} from '../data/discSpinData';
import { DiscKey } from '../types';
import { evaluateDiagnostic } from '../utils/diagnostic';
import { DiscQuadrantSvg } from './DiscQuadrantSvg';

interface DiagnosticViewProps {
  isDark: boolean;
  answers: Record<string, string>;
  preferredTieProfile: DiscKey | null;
  onSelectOption: (questionId: string, optionId: string) => void;
  onSelectTieProfile: (profile: DiscKey) => void;
  onReset: () => void;
  onApplyProfileToExplorer: (profile: DiscKey) => void;
  onCreatePlaybookForProfile: (profile: DiscKey, contextNote?: string) => void;
}

export const DiagnosticView: React.FC<DiagnosticViewProps> = ({
  isDark,
  answers,
  preferredTieProfile,
  onSelectOption,
  onSelectTieProfile,
  onReset,
  onApplyProfileToExplorer,
  onCreatePlaybookForProfile,
}) => {
  const analysis = useMemo(
    () => evaluateDiagnostic(answers, preferredTieProfile),
    [answers, preferredTieProfile],
  );

  const primaryProfile = analysis.primary ? DISC_PROFILES[analysis.primary] : null;

  const secondaryLabel = useMemo(() => {
    if (!analysis.primary) return '';
    if (analysis.isPureProfile) {
      return 'Perfil predominante puro';
    }
    if (analysis.secondaryProfiles.length === 1) {
      const sec = DISC_PROFILES[analysis.secondaryProfiles[0]];
      return `Tendência secundária: ${sec.letra} (${sec.nomeCurto})`;
    }
    if (analysis.secondaryProfiles.length > 1) {
      return `Tendências secundárias: ${analysis.secondaryProfiles.join(' e ')}`;
    }
    return 'Perfil predominante';
  }, [analysis]);

  const buildPlaybookContextNote = (): string => {
    if (!primaryProfile) return '';
    const pctSummary = DISC_ORDER.filter((k) => analysis.percentages[k] > 0)
      .map((k) => `${k} ${analysis.percentages[k]}%`)
      .join(' · ');
    const tieNote = analysis.isTie
      ? ` (priorizado após empate entre ${analysis.tiedProfiles.join(' e ')})`
      : '';
    return `Diagnóstico (${analysis.count}/${analysis.totalQuestions} sinais): ${primaryProfile.nomeCompleto}${tieNote}. Distribuição: ${pctSummary}.`;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#111318] dark:text-[#F1F5F9] sm:text-3xl [text-wrap:balance]">
            Diagnóstico Rápido de Perfil do Cliente
          </h1>
          <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-[#525866] dark:text-[#9CA3AF]">
            Marque os sinais observados no seu prospect para mapear a posição real nos eixos DISC e gerar a estratégia SPIN recomendada.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <span className="font-mono text-xs tabular-nums text-[#525866] dark:text-[#94A3B8]">
            {analysis.count} de {analysis.totalQuestions} sinais
          </span>
          {analysis.count > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#D8DCE4] bg-white px-3 py-1.5 text-xs font-medium text-[#111318] transition-colors hover:bg-[#F1F3F6] dark:border-[#2E3442] dark:bg-[#15181E] dark:text-[#E2E8F0] dark:hover:bg-[#1E232E] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reiniciar
            </button>
          )}
        </div>
      </section>

      {/* Progress Bar */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E4E6EC] dark:bg-[#242933]">
        <div
          className="h-full rounded-full bg-[#111318] dark:bg-[#F1F5F9]"
          style={{
            width: `${(analysis.count / analysis.totalQuestions) * 100}%`,
            transition: 'width 200ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      </div>

      {/* Two-Zone Split: Questions (Left) + Live Quadrant & Result (Right) */}
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Questions List */}
        <div className="space-y-6 lg:col-span-7">
          {DIAGNOSTIC_QUESTIONS.map((q, qIdx) => {
            const currentVal = answers[q.id];
            return (
              <fieldset
                key={q.id}
                className="rounded-2xl border border-[#E4E6EC] bg-white p-6 dark:border-[#242933] dark:bg-[#15181E]"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="font-mono text-xs text-[#64748B] dark:text-[#94A3B8] tabular-nums">
                      0{qIdx + 1}. {q.contexto}
                    </div>
                    <legend className="text-base font-semibold text-[#111318] dark:text-[#F1F5F9]">
                      {q.pergunta}
                    </legend>
                  </div>
                  <span className="font-mono text-[11px] text-[#64748B] dark:text-[#94A3B8] shrink-0">
                    {currentVal ? 'Respondida' : 'Pendente'}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {q.opcoes.map((opt) => {
                    const isChecked = currentVal === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={isChecked}
                        onClick={() => onSelectOption(q.id, opt.id)}
                        className={`flex flex-col items-start gap-1 rounded-xl border p-4 text-left transition-colors duration-150 ${
                          isChecked
                            ? 'border-[#111318] bg-[#F4F6FA] dark:border-[#F1F5F9] dark:bg-[#1F2532]'
                            : 'border-[#E4E6EC] bg-transparent hover:border-[#CBD5E1] hover:bg-[#FAFBFD] dark:border-[#262C38] dark:hover:border-[#3A4254] dark:hover:bg-[#1A1E27]'
                        }`}
                      >
                        <span className="text-sm font-medium leading-snug text-[#111318] dark:text-[#F1F5F9]">
                          {opt.label}
                        </span>
                        <span className="text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                          {opt.detail}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}
        </div>

        {/* Sticky Live Quadrant & Profile Result */}
        <aside className="space-y-6 lg:sticky lg:top-24 lg:col-span-5">
          <div className="rounded-2xl border border-[#E4E6EC] bg-white p-6 dark:border-[#242933] dark:bg-[#15181E]">
            <div className="mb-3 flex items-baseline justify-between gap-2">
              <h2 className="text-base font-semibold text-[#111318] dark:text-[#F1F5F9]">
                Mapeamento ao vivo
              </h2>
              <span className="font-mono text-xs text-[#64748B] dark:text-[#94A3B8]">
                {analysis.count === 0
                  ? 'Aguardando respostas'
                  : analysis.isTie
                    ? analysis.isComplete
                      ? 'Empate técnico'
                      : 'Leitura parcial · empate'
                    : analysis.isComplete
                      ? 'Diagnóstico concluído'
                      : 'Leitura parcial'}
              </span>
            </div>

            <DiscQuadrantSvg
              selectedProfile={analysis.primary}
              highlightedProfiles={analysis.isTie ? analysis.tiedProfiles : undefined}
              onSelectProfile={
                analysis.isTie
                  ? (clicked) => {
                      if (analysis.tiedProfiles.includes(clicked)) {
                        onSelectTieProfile(clicked);
                      }
                    }
                  : undefined
              }
              isDark={isDark}
              markerPoint={analysis.marker}
            />

            {/* Live Axis Readout */}
            {analysis.count > 0 && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums text-[#64748B] dark:text-[#94A3B8]">
                <span>
                  Ritmo: Ativo {analysis.axes.ativoPct}% · Reflexivo {analysis.axes.reflexivoPct}%
                </span>
                <span>
                  Foco: Tarefas {analysis.axes.tarefasPct}% · Pessoas {analysis.axes.pessoasPct}%
                </span>
              </div>
            )}

            <div className="my-5 h-px w-full bg-[#E4E6EC] dark:bg-[#242933]" />

            {analysis.count === 0 || !primaryProfile ? (
              <p className="text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                Responda às perguntas ao lado para calcular a distribuição DISC e posicionar o cliente nos eixos Ativo/Reflexivo e Tarefas/Pessoas.
              </p>
            ) : (
              <div aria-live="polite" className="space-y-5">
                {/* Explicit Tie Resolution Notice */}
                {analysis.isTie && (
                  <div className="rounded-xl border border-[#E2E5EC] bg-[#F8FAFC] p-3.5 dark:border-[#2B313D] dark:bg-[#1A1E27]">
                    <div className="flex items-start gap-2 text-xs text-[#333842] dark:text-[#CBD5E1]">
                      <Scale className="mt-0.5 h-4 w-4 shrink-0 text-[#525866] dark:text-[#94A3B8]" />
                      <div className="space-y-2">
                        <p className="leading-relaxed">
                          <strong className="font-semibold text-[#111318] dark:text-[#F1F5F9]">
                            Empate entre {analysis.tiedProfiles.join(' e ')}.
                          </strong>{' '}
                          {analysis.isComplete
                            ? 'Selecione qual tendência priorizar na condução da reunião:'
                            : 'Responda às etapas restantes ou escolha qual tendência priorizar agora:'}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.tiedProfiles.map((tiedKey) => {
                            const tp = DISC_PROFILES[tiedKey];
                            const active = analysis.primary === tiedKey;
                            return (
                              <button
                                key={tiedKey}
                                type="button"
                                aria-pressed={active}
                                onClick={() => onSelectTieProfile(tiedKey)}
                                className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                                  active
                                    ? 'border-[#111318] bg-[#111318] text-white dark:border-[#F1F5F9] dark:bg-[#F1F5F9] dark:text-[#111318]'
                                    : 'border-[#D8DCE4] bg-white text-[#111318] hover:bg-[#F1F3F6] dark:border-[#313846] dark:bg-[#15181E] dark:text-[#E2E8F0] dark:hover:bg-[#232834]'
                                }`}
                              >
                                <span className="font-mono font-semibold">{tp.letra}</span>
                                <span>{tp.nomeCurto}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <div className="font-mono text-xs text-[#64748B] dark:text-[#94A3B8]">
                    {analysis.isTie
                      ? `Tendência priorizada · ${secondaryLabel}`
                      : `Perfil predominante · ${secondaryLabel}`}
                  </div>
                  <h3 className="text-xl font-semibold text-[#111318] dark:text-[#F1F5F9]">
                    {primaryProfile.nomeCompleto}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#525866] dark:text-[#CBD5E1]">
                    {primaryProfile.comoLidar}
                  </p>
                </div>

                {analysis.hasOppositeSignals && analysis.count >= 2 && (
                  <p className="text-xs leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                    Sinais em quadrantes opostos equilibram o ponto próximo ao centro dos eixos — observe o comportamento dominante sob pressão para confirmar a prioridade.
                  </p>
                )}

                {/* Percentage Distribution */}
                <div className="space-y-2.5">
                  {DISC_ORDER.map((k) => {
                    const p = DISC_PROFILES[k];
                    const pct = analysis.percentages[k];
                    const votes = analysis.totals[k];
                    return (
                      <div key={k} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-[#111318] dark:text-[#E2E8F0]">
                            <span className={`mr-1.5 font-mono font-semibold ${p.colors.text}`}>
                              {p.letra}
                            </span>
                            {p.nomeCurto}
                          </span>
                          <span className="font-mono tabular-nums text-[#525866] dark:text-[#94A3B8]">
                            {votes}/{analysis.count} · {pct}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#ECEEF2] dark:bg-[#232834]">
                          <div
                            className={`h-full rounded-full ${p.colors.barFill}`}
                            style={{
                              width: `${pct}%`,
                              transition: 'width 200ms cubic-bezier(0.16, 1, 0.3, 1)',
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* SPIN Priority Summary */}
                <div className="rounded-xl bg-[#F4F6F9] p-4 dark:bg-[#1C2029]">
                  <p className="text-xs font-semibold text-[#525866] dark:text-[#94A3B8]">
                    Prioridade SPIN para {primaryProfile.nomeCurto}
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-xs">
                    {primaryProfile.etapas.map((et) => (
                      <div
                        key={et.codigo}
                        className="flex items-center justify-between text-[#111318] dark:text-[#E2E8F0]"
                      >
                        <span>{et.tituloCurto}</span>
                        <span
                          className={
                            et.nivelNumerico === 3
                              ? primaryProfile.colors.text
                              : 'text-[#64748B] dark:text-[#94A3B8]'
                          }
                        >
                          {et.intensidade}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => onApplyProfileToExplorer(primaryProfile.key)}
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg bg-[#111318] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#272B36] dark:bg-[#F1F5F9] dark:text-[#111318] dark:hover:bg-white whitespace-nowrap"
                  >
                    Abrir fluxo SPIN
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onCreatePlaybookForProfile(
                        primaryProfile.key,
                        buildPlaybookContextNote(),
                      )
                    }
                    className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg border border-[#D8DCE4] bg-white px-4 py-2 text-sm font-medium text-[#111318] transition-colors hover:bg-[#F1F3F6] dark:border-[#2E3442] dark:bg-[#1B1F28] dark:text-[#F1F5F9] dark:hover:bg-[#232834] whitespace-nowrap"
                  >
                    <FileText className="h-4 w-4" />
                    Criar roteiro
                  </button>
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
