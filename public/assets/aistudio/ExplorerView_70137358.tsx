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
import { DISC_ORDER, DISC_PROFILES } from '../data/discSpinData';
import { DiscKey, SpinCode } from '../types';
import { copyToClipboard } from '../utils/clipboard';
import { DiscQuadrantSvg } from './DiscQuadrantSvg';
import { SpinFlowSvg } from './SpinFlowSvg';

interface ExplorerViewProps {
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
  }, [selectedProfile, activeStepIdx]);

  const profile = DISC_PROFILES[selectedProfile];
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
    <div className="space-y-10">
      {/* Unified Profile Selector Bar */}
      <section aria-label="Seletor de perfil comportamental DISC" className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#111318] dark:text-[#F1F5F9] sm:text-3xl [text-wrap:balance]">
              Modelo DISC integrado ao SPIN Selling
            </h1>
            <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-[#525866] dark:text-[#9CA3AF]">
              Selecione um quadrante comportamental para calibrar imediatamente a abordagem, a intensidade de cada etapa SPIN e as perguntas de descoberta.
            </p>
          </div>
          <div
            role="radiogroup"
            aria-label="Selecionar perfil DISC"
            className="inline-grid grid-cols-2 gap-1.5 rounded-xl bg-[#ECEEF2] p-1 dark:bg-[#181C24] sm:flex sm:items-center"
          >
            {DISC_ORDER.map((key) => {
              const item = DISC_PROFILES[key];
              const isSelected = key === selectedProfile;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleProfileChange(key)}
                  className={`flex min-h-[38px] items-center justify-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors duration-150 ${
                    isSelected
                      ? 'bg-white text-[#111318] shadow-xs dark:bg-[#232834] dark:text-white'
                      : 'text-[#525866] hover:text-[#111318] dark:text-[#9CA3AF] dark:hover:text-white'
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

      {/* Two-Zone Behavioral Explorer: Quadrant (Left) + Profile Dossier (Right) */}
      <section
        aria-label="Quadrante Comportamental DISC e perfil selecionado"
        className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12"
      >
        {/* Left Zone: Interactive 2D DISC Quadrant */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E4E6EC] bg-white p-6 dark:border-[#242933] dark:bg-[#15181E] lg:col-span-6">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 className="text-base font-semibold text-[#111318] dark:text-[#F1F5F9]">
              Quadrante Comportamental DISC
            </h2>
            <span className="font-mono text-xs text-[#64748B] dark:text-[#94A3B8]">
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

        {/* Right Zone: Behavioral Profile Dossier */}
        <article
          aria-live="polite"
          className="flex flex-col justify-between rounded-2xl border border-[#E4E6EC] bg-white p-6 dark:border-[#242933] dark:bg-[#15181E] lg:col-span-6"
        >
          <div className="space-y-5">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#525866] dark:text-[#94A3B8]">
                <span className={`font-semibold ${profile.colors.text}`}>Perfil {profile.letra}</span>
                <span aria-hidden="true">·</span>
                <span>{profile.eixo}</span>
                <span aria-hidden="true">·</span>
                <span>Ritmo: {profile.ritmo_geral}</span>
              </div>
              <h2 className="text-xl font-semibold tracking-tight text-[#111318] dark:text-[#F1F5F9]">
                {profile.nomeCompleto}
              </h2>
              <p className="text-[15px] leading-relaxed text-[#333842] dark:text-[#CBD5E1]">
                {profile.resumo}
              </p>
            </div>

            <div className="h-px w-full bg-[#E4E6EC] dark:bg-[#242933]" />

            {/* Motivators — clean unboxed typographic list */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold tracking-wide text-[#64748B] dark:text-[#94A3B8]">
                Principais motivadores
              </h3>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {profile.motivadores.map((item, idx) => (
                  <li
                    key={item}
                    className="flex items-baseline gap-2 text-sm text-[#111318] dark:text-[#E2E8F0]"
                  >
                    <span className={`font-mono text-xs font-medium tabular-nums ${profile.colors.text}`}>
                      0{idx + 1}.
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="h-px w-full bg-[#E4E6EC] dark:bg-[#242933]" />

            {/* Communication Style & How to Handle */}
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold tracking-wide text-[#64748B] dark:text-[#94A3B8]">
                  Estilo de comunicação
                </h3>
                <p className="text-sm leading-relaxed text-[#111318] dark:text-[#E2E8F0]">
                  {profile.estiloComunicacao}
                </p>
              </div>
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold tracking-wide text-[#64748B] dark:text-[#94A3B8]">
                  Como lidar
                </h3>
                <p className="text-sm leading-relaxed text-[#111318] dark:text-[#E2E8F0]">
                  {profile.comoLidar}
                </p>
              </div>
            </div>

            <div className="h-px w-full bg-[#E4E6EC] dark:bg-[#242933]" />

            {/* Observable Cues in Sales Calls */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold tracking-wide text-[#64748B] dark:text-[#94A3B8]">
                Sinais observáveis em reunião
              </h3>
              <ul className="space-y-1.5 text-sm text-[#333842] dark:text-[#CBD5E1]">
                {profile.sinaisObservaveis.map((sinal) => (
                  <li key={sinal} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#94A3B8] dark:bg-[#64748B]"
                    />
                    <span>{sinal}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      </section>

      {/* Focal Tactical Stage: SPIN Selling × Selected DISC Profile */}
      <section
        aria-label="Fluxo tático SPIN Selling adaptado ao perfil DISC"
        className="rounded-2xl border border-[#E4E6EC] bg-white p-6 dark:border-[#242933] dark:bg-[#15181E] sm:p-8"
      >
        <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-[#111318] dark:text-[#F1F5F9]">
              Fluxo SPIN Selling para {profile.nomeSpin}
            </h2>
            <p className="mt-0.5 text-sm text-[#525866] dark:text-[#9CA3AF]">
              Ritmo recomendado: {profile.ritmo_geral}
            </p>
          </div>
          <div className="font-mono text-xs tabular-nums text-[#64748B] dark:text-[#94A3B8]">
            Etapa {activeStepIdx + 1} de 4
          </div>
        </div>

        {/* 4-Stage Interactive SPIN Flowchart SVG */}
        <div className="my-6">
          <SpinFlowSvg
            profileKey={selectedProfile}
            activeStepIndex={activeStepIdx}
            onSelectStep={handleStepChange}
            isDark={isDark}
          />
        </div>

        <div className="h-px w-full bg-[#E4E6EC] dark:bg-[#242933]" />

        {/* Tactical Detail Panel for Selected SPIN Stage */}
        <div aria-live="polite" className="mt-6 space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5">
              <h3 className="text-lg font-semibold text-[#111318] dark:text-[#F1F5F9]">
                {etapa.etapa}
              </h3>
              <p className="text-sm text-[#525866] dark:text-[#9CA3AF]">
                {etapa.objetivo}
              </p>
            </div>

            {/* Intensity indicator with explicit text + visual bars (never color alone) */}
            <div className="flex items-center gap-3 self-start sm:self-center">
              <span className="font-mono text-xs text-[#525866] dark:text-[#94A3B8]">
                Intensidade: <strong className={profile.colors.text}>{etapa.intensidade}</strong>
              </span>
              <div className="flex items-center gap-1" aria-hidden="true">
                {[1, 2, 3].map((lvl) => (
                  <span
                    key={lvl}
                    className={`h-2 w-4 rounded-xs transition-colors duration-150 ${
                      lvl <= etapa.nivelNumerico
                        ? profile.colors.barFill
                        : 'bg-[#E2E5EC] dark:bg-[#2B313D]'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Recommended Question Surface + Pitfall */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Recommended Question */}
            <div className="flex flex-col justify-between gap-4 rounded-xl bg-[#F4F6F9] p-5 dark:bg-[#1C2029] lg:col-span-7">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold tracking-wide text-[#525866] dark:text-[#94A3B8]">
                    Pergunta recomendada ({(variationIndex % allQuestions.length) + 1}/{allQuestions.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setVariationIndex((v) => (v + 1) % allQuestions.length)}
                    className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-[#525866] transition-colors hover:bg-black/5 hover:text-[#111318] dark:text-[#9CA3AF] dark:hover:bg-white/5 dark:hover:text-white whitespace-nowrap shrink-0"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Outra variação
                  </button>
                </div>
                <blockquote className="text-base font-medium italic leading-relaxed text-[#111318] dark:text-[#F8FAFC] sm:text-lg">
                  “{currentQuestion}”
                </blockquote>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleCopyQuestion}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#D8DCE4] bg-white px-3.5 py-2 text-xs font-medium text-[#111318] transition-colors hover:bg-[#F1F3F6] dark:border-[#313846] dark:bg-[#15181E] dark:text-[#F1F5F9] dark:hover:bg-[#222733] whitespace-nowrap shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#0E8A58] dark:text-[#34D399]" />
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
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#D8DCE4] bg-white px-3.5 py-2 text-xs font-medium text-[#111318] transition-colors hover:bg-[#F1F3F6] dark:border-[#313846] dark:bg-[#15181E] dark:text-[#F1F5F9] dark:hover:bg-[#222733] whitespace-nowrap shrink-0"
                >
                  <ListPlus className="h-3.5 w-3.5" />
                  Adicionar ao roteiro
                </button>
              </div>
            </div>

            {/* Pitfall to Avoid */}
            <div className="flex flex-col justify-between gap-4 rounded-xl bg-[#FDF2F2] p-5 dark:bg-[#2A1618] lg:col-span-5">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#B91C1C] dark:text-[#FCA5A5]">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  <span>Erro a evitar nesta etapa</span>
                </div>
                <p className="text-[15px] leading-relaxed text-[#3F1518] dark:text-[#FDE8E8]">
                  {etapa.evitar}
                </p>
              </div>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onOpenPlaybook(selectedProfile)}
                  className="text-xs font-medium text-[#991B1B] underline decoration-[#991B1B]/40 underline-offset-4 transition-colors hover:text-[#7F1D1D] dark:text-[#FCA5A5] dark:decoration-[#FCA5A5]/40 dark:hover:text-white"
                >
                  Abrir roteiro completo de {profile.nomeCurto} →
                </button>
              </div>
            </div>
          </div>

          {/* Step Navigation Footer */}
          <div className="flex items-center justify-between gap-4 pt-2">
            <button
              type="button"
              disabled={activeStepIdx === 0}
              onClick={() => handleStepChange(Math.max(0, activeStepIdx - 1))}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[#D8DCE4] bg-white px-4 py-2 text-sm font-medium text-[#111318] transition-colors hover:bg-[#F1F3F6] disabled:opacity-40 dark:border-[#2E3442] dark:bg-[#1B1F28] dark:text-[#F1F5F9] dark:hover:bg-[#232834] whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="h-4 w-4" />
              Anterior
            </button>

            <div className="hidden items-center gap-2 font-mono text-xs text-[#64748B] dark:text-[#94A3B8] sm:flex">
              {profile.etapas.map((st, idx) => (
                <button
                  key={st.codigo}
                  type="button"
                  onClick={() => handleStepChange(idx)}
                  className={`rounded px-2 py-1 transition-colors ${
                    idx === activeStepIdx
                      ? 'font-semibold text-[#111318] underline underline-offset-4 dark:text-white'
                      : 'hover:text-[#111318] dark:hover:text-white'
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
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#111318] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#272B36] disabled:opacity-40 dark:bg-[#F1F5F9] dark:text-[#111318] dark:hover:bg-white whitespace-nowrap shrink-0"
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
