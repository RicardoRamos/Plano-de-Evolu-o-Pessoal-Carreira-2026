import React, { useMemo } from 'react';
import { ArrowRight, RotateCcw, FileText, Scale, Sparkles } from 'lucide-react';
import { DISC_ORDER } from '../../data/discSpinData';
import {
  getDiagnosticQuestionsByMode,
  getDiscProfilesByMode,
} from '../../data/personalDiscSpinData';
import type { DiscKey } from '../../types/discSpin';
import type { AppMode } from '../../types/strategy';
import { evaluateDiagnostic } from '../../utils/diagnostic';
import { DiscQuadrantSvg } from './DiscQuadrantSvg';

interface DiagnosticViewProps {
  mode?: AppMode;
  isDark: boolean;
  answers: Record<string, string>;
  preferredTieProfile: DiscKey | null;
  onSelectOption: (questionId: string, optionId: string) => void;
  onSelectTieProfile: (profile: DiscKey) => void;
  onReset: () => void;
  onApplyProfileToExplorer: (profile: DiscKey) => void;
  onCreatePlaybookForProfile: (profile: DiscKey, contextNote?: string) => void;
  onOptimizeSwotFromDiagnostic?: (profile: DiscKey, secondaryProfile?: DiscKey | null) => void;
}

export const DiagnosticView: React.FC<DiagnosticViewProps> = ({
  mode = 'commercial',
  isDark,
  answers,
  preferredTieProfile,
  onSelectOption,
  onSelectTieProfile,
  onReset,
  onApplyProfileToExplorer,
  onCreatePlaybookForProfile,
  onOptimizeSwotFromDiagnostic,
}) => {
  const isPersonal = mode === 'personal';
  const questions = useMemo(() => getDiagnosticQuestionsByMode(mode), [mode]);
  const profiles = useMemo(() => getDiscProfilesByMode(mode), [mode]);

  const analysis = useMemo(
    () => evaluateDiagnostic(answers, preferredTieProfile, questions),
    [answers, preferredTieProfile, questions],
  );

  const primaryProfile = analysis.primary ? profiles[analysis.primary] : null;

  const secondaryLabel = useMemo(() => {
    if (!analysis.primary) return '';
    if (analysis.isPureProfile) {
      return 'Perfil predominante puro';
    }
    if (analysis.secondaryProfiles.length === 1) {
      const sec = profiles[analysis.secondaryProfiles[0]];
      return `Tendência secundária: ${sec.letra} (${sec.nomeCurto})`;
    }
    if (analysis.secondaryProfiles.length > 1) {
      return `Tendências secundárias: ${analysis.secondaryProfiles.join(' e ')}`;
    }
    return 'Perfil predominante';
  }, [analysis, profiles]);

  const buildPlaybookContextNote = (): string => {
    if (!primaryProfile) return '';
    const pctSummary = DISC_ORDER.filter((k) => analysis.percentages[k] > 0)
      .map((k) => `${k} ${analysis.percentages[k]}%`)
      .join(' · ');
    const tieNote = analysis.isTie
      ? ` (priorizado após empate entre ${analysis.tiedProfiles.join(' e ')})`
      : '';
    return isPersonal
      ? `Autodiagnóstico (${analysis.count}/${analysis.totalQuestions} respostas): ${primaryProfile.nomeCompleto}${tieNote}. Distribuição: ${pctSummary}.`
      : `Diagnóstico (${analysis.count}/${analysis.totalQuestions} sinais): ${primaryProfile.nomeCompleto}${tieNote}. Distribuição: ${pctSummary}.`;
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
            {isPersonal
              ? '1. Autodiagnóstico DISC Pessoal'
              : 'Diagnóstico Rápido de Perfil do Cliente'}
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            {isPersonal
              ? 'Responda às 6 situações abaixo sobre como você decide, reage e se organiza para mapear seu perfil DISC e alimentar sua Reflexão SPIN e Matriz SWOT Pessoal.'
              : 'Marque os sinais observados no seu prospect para mapear a posição real nos eixos DISC e gerar a estratégia SPIN recomendada.'}
          </p>
        </div>

        <div className="flex items-center gap-4">
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {analysis.count} de {analysis.totalQuestions} {isPersonal ? 'respostas' : 'sinais'}
          </span>
          {analysis.count > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reiniciar
            </button>
          )}
        </div>
      </section>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-indigo-600 dark:bg-indigo-400"
          style={{
            width: `${(analysis.count / analysis.totalQuestions) * 100}%`,
            transition: 'width 200ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          {questions.map((q, qIdx) => {
            const currentVal = answers[q.id];
            return (
              <fieldset
                key={q.id}
                className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                      0{qIdx + 1}. {q.contexto}
                    </div>
                    <legend className="text-base font-semibold text-slate-900 dark:text-slate-100">
                      {q.pergunta}
                    </legend>
                  </div>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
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
                        className={`flex flex-col items-start gap-1 rounded-xl border p-4 text-left transition-colors duration-150 cursor-pointer ${
                          isChecked
                            ? 'border-indigo-600 bg-indigo-50/60 dark:border-indigo-400 dark:bg-indigo-950/40'
                            : 'border-slate-200 bg-transparent hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:hover:border-slate-700 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <span className="text-sm font-medium leading-snug text-slate-900 dark:text-slate-100">
                          {opt.label}
                        </span>
                        <span className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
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

        <aside className="space-y-6 lg:sticky lg:top-20 lg:col-span-5">
          <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-3 flex items-baseline justify-between gap-2">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Mapeamento ao vivo
              </h2>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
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

            {analysis.count > 0 && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                <span>
                  Ritmo: Ativo {analysis.axes.ativoPct}% · Reflexivo {analysis.axes.reflexivoPct}%
                </span>
                <span>
                  Foco: Tarefas {analysis.axes.tarefasPct}% · Pessoas {analysis.axes.pessoasPct}%
                </span>
              </div>
            )}

            <div className="my-5 h-px w-full bg-slate-200 dark:bg-slate-800" />

            {analysis.count === 0 || !primaryProfile ? (
              <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                {isPersonal
                  ? 'Responda às perguntas ao lado para mapear sua distribuição DISC nos eixos Ativo/Reflexivo e Tarefas/Pessoas.'
                  : 'Responda às perguntas ao lado para calcular a distribuição DISC e posicionar o cliente nos eixos Ativo/Reflexivo e Tarefas/Pessoas.'}
              </p>
            ) : (
              <div aria-live="polite" className="space-y-5">
                {analysis.isTie && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-800/70">
                    <div className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
                      <Scale className="mt-0.5 h-4 w-4 shrink-0 text-slate-500 dark:text-slate-400" />
                      <div className="space-y-2">
                        <p className="leading-relaxed">
                          <strong className="font-semibold text-slate-900 dark:text-slate-100">
                            Empate entre {analysis.tiedProfiles.join(' e ')}.
                          </strong>{' '}
                          {analysis.isComplete
                            ? isPersonal
                              ? 'Selecione qual tendência mais representa você hoje:'
                              : 'Selecione qual tendência priorizar na condução da reunião:'
                            : 'Responda às etapas restantes ou escolha qual tendência priorizar agora:'}
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.tiedProfiles.map((tiedKey) => {
                            const tp = profiles[tiedKey];
                            const active = analysis.primary === tiedKey;
                            return (
                              <button
                                key={tiedKey}
                                type="button"
                                aria-pressed={active}
                                onClick={() => onSelectTieProfile(tiedKey)}
                                className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                                  active
                                    ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-400 dark:bg-indigo-500'
                                    : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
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
                  <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {analysis.isTie
                      ? `Tendência priorizada · ${secondaryLabel}`
                      : `Perfil predominante · ${secondaryLabel}`}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                    {primaryProfile.nomeCompleto}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {primaryProfile.comoLidar}
                  </p>
                </div>

                {analysis.hasOppositeSignals && analysis.count >= 2 && (
                  <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    Sinais em quadrantes opostos equilibram o ponto próximo ao centro dos eixos — observe o comportamento dominante sob pressão para confirmar a prioridade.
                  </p>
                )}

                <div className="space-y-2.5">
                  {DISC_ORDER.map((k) => {
                    const p = profiles[k];
                    const pct = analysis.percentages[k];
                    const votes = analysis.totals[k];
                    return (
                      <div key={k} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-900 dark:text-slate-200">
                            <span className={`mr-1.5 font-mono font-semibold ${p.colors.text}`}>
                              {p.letra}
                            </span>
                            {p.nomeCurto}
                          </span>
                          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                            {votes}/{analysis.count} · {pct}%
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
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

                <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Prioridade SPIN para {primaryProfile.nomeCurto}
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-xs">
                    {primaryProfile.etapas.map((et) => (
                      <div
                        key={et.codigo}
                        className="flex items-center justify-between text-slate-900 dark:text-slate-200"
                      >
                        <span>{et.tituloCurto}</span>
                        <span
                          className={
                            et.nivelNumerico === 3
                              ? primaryProfile.colors.text
                              : 'text-slate-500 dark:text-slate-400'
                          }
                        >
                          {et.intensidade}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {isPersonal ? (
                  <div className="flex flex-col gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onCreatePlaybookForProfile(
                          primaryProfile.key,
                          buildPlaybookContextNote(),
                        )
                      }
                      className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 whitespace-nowrap cursor-pointer"
                    >
                      2. Avançar para Reflexão SPIN
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <div className="flex flex-col gap-2 sm:flex-row">
                      {onOptimizeSwotFromDiagnostic && (
                        <button
                          type="button"
                          onClick={() =>
                            onOptimizeSwotFromDiagnostic(
                              primaryProfile.key,
                              analysis.secondaryProfiles[0] ?? null,
                            )
                          }
                          className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-950 whitespace-nowrap cursor-pointer"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Otimizar SWOT agora
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onApplyProfileToExplorer(primaryProfile.key)}
                        className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap cursor-pointer"
                      >
                        Explorar perfil {primaryProfile.letra}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => onApplyProfileToExplorer(primaryProfile.key)}
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 whitespace-nowrap cursor-pointer"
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
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap cursor-pointer"
                    >
                      <FileText className="h-4 w-4" />
                      Criar roteiro
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
