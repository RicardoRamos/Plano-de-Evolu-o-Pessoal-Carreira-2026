import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ListPlus,
  RefreshCw,
} from 'lucide-react';
import { DISC_ORDER } from '../../data/discSpinData';
import { getDiscProfilesByMode } from '../../data/personalDiscSpinData';
import type { DiscKey, SpinCode } from '../../types/discSpin';
import type { AppMode } from '../../types/strategy';
import { copyToClipboard } from '../../utils/clipboard';
import { DiscQuadrantSvg } from './DiscQuadrantSvg';
import { SpinFlowSvg } from './SpinFlowSvg';

interface ExplorerViewProps {
  mode?: AppMode;
  selectedProfile: DiscKey;
  onSelectProfile: (profile: DiscKey) => void;
  activeStepIdx: number;
  onSelectStep: (idx: number) => void;
  isDark: boolean;
  onAddQuestionToPlaybook: (profile: DiscKey, stage: SpinCode, question: string) => void;
  onOpenPlaybook: (profile: DiscKey) => void;
  onNotify?: (msg: string) => void;
}

export const ExplorerView: React.FC<ExplorerViewProps> = ({
  mode = 'commercial',
  selectedProfile,
  onSelectProfile,
  activeStepIdx,
  onSelectStep,
  isDark,
  onAddQuestionToPlaybook,
  onOpenPlaybook,
  onNotify,
}) => {
  const [variationIndex, setVariationIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setVariationIndex(0);
    setCopied(false);
  }, [selectedProfile, activeStepIdx, mode]);

  const isPersonal = mode === 'personal';
  const profiles = getDiscProfilesByMode(mode);
  const profile = profiles[selectedProfile];
  const etapa = profile.etapas[activeStepIdx] ?? profile.etapas[0];

  const allQuestions = [etapa.pergunta_exemplo, ...etapa.perguntas_extras];
  const currentQuestion = allQuestions[variationIndex % allQuestions.length];

  const handleProfileChange = (next: DiscKey) => {
    onSelectProfile(next);
    setVariationIndex(0);
  };

  const handleStepChange = (idx: number) => {
    onSelectStep(idx);
    setVariationIndex(0);
  };

  const handleCopyQuestion = async () => {
    const ok = await copyToClipboard(currentQuestion);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } else {
      onNotify?.('Não foi possível copiar automaticamente neste navegador.');
    }
  };

  return (
    <div className="space-y-8">
      <section aria-label="Seletor de perfil comportamental DISC" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
              {isPersonal
                ? 'Guia de Perfis DISC + Reflexão SPIN Pessoal'
                : 'Modelo DISC integrado ao SPIN Selling'}
            </h1>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              {isPersonal
                ? 'Explore as forças naturais, pontos de atenção e perguntas de autodescoberta SPIN para cada perfil comportamental.'
                : 'Selecione um quadrante comportamental para calibrar imediatamente a abordagem, a intensidade de cada etapa SPIN e as perguntas de descoberta.'}
            </p>
          </div>
          <div
            role="radiogroup"
            aria-label="Selecionar perfil DISC"
            className="inline-grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800/80 sm:flex sm:items-center shrink-0"
          >
            {DISC_ORDER.map((key) => {
              const item = profiles[key];
              const isSelected = key === selectedProfile;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleProfileChange(key)}
                  className={`flex min-h-[38px] items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <span className={`font-mono text-xs font-semibold ${item.colors.text}`}>
                    {item.letra}
                  </span>
                  <span>{item.nomeCurto}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section
        aria-label="Quadrante Comportamental DISC e perfil selecionado"
        className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12"
      >
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Quadrante Comportamental DISC
            </h2>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              Clique para alternar
            </span>
          </div>

          <div className="my-auto py-2">
            <DiscQuadrantSvg
              selectedProfile={selectedProfile}
              onSelectProfile={handleProfileChange}
              isDark={isDark}
            />
          </div>
        </div>

        <article
          aria-live="polite"
          className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 lg:col-span-6"
        >
          <div className="space-y-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                <span className={`font-semibold ${profile.colors.text}`}>Perfil {profile.letra}</span>
                <span aria-hidden="true">·</span>
                <span>{profile.eixo}</span>
                <span aria-hidden="true">·</span>
                <span>Ritmo: {profile.ritmo_geral}</span>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {profile.nomeCompleto}
              </h2>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {profile.resumo}
              </p>
            </div>

            <div className="h-px w-full bg-slate-200 dark:bg-slate-800" />

            <div className="space-y-2">
              <h3 className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                Principais motivadores
              </h3>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {profile.motivadores.map((item, idx) => (
                  <li
                    key={item}
                    className="flex items-baseline gap-2 text-sm text-slate-900 dark:text-slate-200"
                  >
                    <span className={`font-mono text-xs font-medium tabular-nums ${profile.colors.text}`}>
                      0{idx + 1}.
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="h-px w-full bg-slate-200 dark:bg-slate-800" />

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                  Estilo de comunicação
                </h3>
                <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                  {profile.estiloComunicacao}
                </p>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                  {isPersonal ? 'Como potencializar seu perfil' : 'Como lidar'}
                </h3>
                <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                  {profile.comoLidar}
                </p>
              </div>
            </div>

            <div className="h-px w-full bg-slate-200 dark:bg-slate-800" />

            <div className="space-y-2">
              <h3 className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                {isPersonal ? 'Sinais no seu dia a dia' : 'Sinais observáveis em reunião'}
              </h3>
              <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300">
                {profile.sinaisObservaveis.map((sinal) => (
                  <li key={sinal} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1 w-1 shrink-0 rounded-full bg-slate-400 dark:bg-slate-500"
                    />
                    <span>{sinal}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      </section>

      <section
        aria-label={
          isPersonal
            ? 'Fluxo de reflexão pessoal SPIN adaptado ao perfil DISC'
            : 'Fluxo tático SPIN Selling adaptado ao perfil DISC'
        }
        className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-7"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              {isPersonal
                ? `Reflexão SPIN Pessoal para ${profile.nomeSpin}`
                : `Fluxo SPIN Selling para ${profile.nomeSpin}`}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
              Ritmo recomendado: {profile.ritmo_geral}
            </p>
          </div>
          <div className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            Etapa {activeStepIdx + 1} de 4
          </div>
        </div>

        <div className="my-5">
          <SpinFlowSvg
            mode={mode}
            profileKey={selectedProfile}
            activeStepIndex={activeStepIdx}
            onSelectStep={handleStepChange}
            isDark={isDark}
          />
        </div>

        <div className="h-px w-full bg-slate-200 dark:bg-slate-800" />

        <div aria-live="polite" className="mt-6 space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {etapa.etapa}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                {etapa.objetivo}
              </p>
            </div>

            <div className="flex items-center gap-3 self-start sm:self-center">
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                Intensidade: <strong className={profile.colors.text}>{etapa.intensidade}</strong>
              </span>
              <div className="flex items-center gap-1" aria-hidden="true">
                {[1, 2, 3].map((lvl) => (
                  <span
                    key={lvl}
                    className={`h-2 w-4 rounded-xs transition-colors duration-150 ${
                      lvl <= etapa.nivelNumerico
                        ? profile.colors.barFill
                        : 'bg-slate-200 dark:bg-slate-700'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="flex flex-col justify-between gap-4 rounded-xl bg-slate-50 p-5 dark:bg-slate-800/60 lg:col-span-7">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold tracking-wide text-slate-500 dark:text-slate-400">
                    Pergunta recomendada ({(variationIndex % allQuestions.length) + 1}/{allQuestions.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setVariationIndex((v) => (v + 1) % allQuestions.length)}
                    className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Outra variação
                  </button>
                </div>
                <blockquote className="text-base font-medium italic leading-relaxed text-slate-900 dark:text-slate-100 sm:text-lg">
                  “{currentQuestion}”
                </blockquote>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleCopyQuestion}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                      Pergunta copiada
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copiar pergunta
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onAddQuestionToPlaybook(selectedProfile, etapa.codigo, currentQuestion);
                  }}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ListPlus className="h-3.5 w-3.5" />
                  {isPersonal ? 'Adicionar à minha reflexão' : 'Adicionar ao roteiro'}
                </button>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-4 rounded-xl bg-rose-50/80 p-5 dark:bg-rose-950/35 lg:col-span-5">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-rose-700 dark:text-rose-300">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>{isPersonal ? 'Armadilha a evitar nesta etapa' : 'Erro a evitar nesta etapa'}</span>
                </div>
                <p className="text-sm leading-relaxed text-rose-950 dark:text-rose-100">
                  {etapa.evitar}
                </p>
              </div>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onOpenPlaybook(selectedProfile)}
                  className="text-xs font-medium text-rose-800 underline decoration-rose-700/40 underline-offset-4 transition-colors hover:text-rose-950 dark:text-rose-300 dark:decoration-rose-300/40 dark:hover:text-white cursor-pointer"
                >
                  {isPersonal
                    ? `Abrir reflexão SPIN completa de ${profile.nomeCurto} →`
                    : `Abrir roteiro completo de ${profile.nomeCurto} →`}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2">
            <button
              type="button"
              disabled={activeStepIdx === 0}
              onClick={() => handleStepChange(Math.max(0, activeStepIdx - 1))}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Anterior
            </button>

            <div className="hidden items-center gap-2 font-mono text-xs text-slate-500 dark:text-slate-400 sm:flex">
              {profile.etapas.map((st, idx) => (
                <button
                  key={st.codigo}
                  type="button"
                  onClick={() => handleStepChange(idx)}
                  className={`rounded px-2 py-1 transition-colors cursor-pointer ${
                    idx === activeStepIdx
                      ? 'font-semibold text-slate-900 underline underline-offset-4 dark:text-white'
                      : 'hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {st.codigo}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={activeStepIdx === 3}
              onClick={() => handleStepChange(Math.min(3, activeStepIdx + 1))}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-40 dark:bg-indigo-500 dark:hover:bg-indigo-400 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Próxima etapa
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
