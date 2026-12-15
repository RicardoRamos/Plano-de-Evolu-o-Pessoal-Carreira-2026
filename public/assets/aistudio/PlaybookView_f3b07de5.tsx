import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileDown,
  HelpCircle,
  Lightbulb,
  Plus,
  Printer,
  Trash2,
  X,
} from 'lucide-react';
import { DISC_ORDER, DISC_PROFILES } from '../data/discSpinData';
import { getContextualSmartTip } from '../data/smartStageTips';
import { DiscKey, SavedPlaybook, SpinCode } from '../types';
import { copyToClipboard } from '../utils/clipboard';
import { exportPlaybookToPdf } from '../utils/exportPlaybookPdf';

interface PlaybookViewProps {
  playbooks: SavedPlaybook[];
  activePlaybookId: string;
  onSelectPlaybook: (id: string) => void;
  onCreatePlaybook: (profile?: DiscKey) => void;
  onUpdatePlaybook: (updated: SavedPlaybook) => void;
  onDeletePlaybook: (id: string) => void;
  onNotify?: (msg: string) => void;
}

export const PlaybookView: React.FC<PlaybookViewProps> = ({
  playbooks,
  activePlaybookId,
  onSelectPlaybook,
  onCreatePlaybook,
  onUpdatePlaybook,
  onDeletePlaybook,
  onNotify,
}) => {
  const [copiedScript, setCopiedScript] = useState(false);
  const [exportedPdf, setExportedPdf] = useState(false);
  const [openTips, setOpenTips] = useState<Partial<Record<SpinCode, boolean>>>({});
  const [copiedTipKey, setCopiedTipKey] = useState<string | null>(null);

  const active =
    playbooks.find((p) => p.id === activePlaybookId) ?? playbooks[0];

  useEffect(() => {
    setCopiedScript(false);
    setExportedPdf(false);
    setOpenTips({});
    setCopiedTipKey(null);
  }, [active?.id]);

  if (!active) return null;

  const toggleStageTip = (stageCode: SpinCode) => {
    setOpenTips((prev) => ({ ...prev, [stageCode]: !prev[stageCode] }));
  };

  const handleCopyTipPhrase = async (key: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedTipKey(key);
      window.setTimeout(() => {
        setCopiedTipKey((cur) => (cur === key ? null : cur));
      }, 1600);
    } else {
      onNotify?.('Não foi possível copiar automaticamente neste navegador.');
    }
  };

  const profile = DISC_PROFILES[active.profile];
  const completedStages = (['S', 'P', 'I', 'N'] as SpinCode[]).filter(
    (code) => active.stages[code]?.checked,
  ).length;

  const handleProfileChange = (nextProfile: DiscKey) => {
    const nextData = DISC_PROFILES[nextProfile];
    const nextStages = { ...active.stages };
    nextData.etapas.forEach((et) => {
      nextStages[et.codigo] = {
        ...nextStages[et.codigo],
        selectedQuestions: [et.pergunta_exemplo],
      };
    });
    onUpdatePlaybook({
      ...active,
      profile: nextProfile,
      updatedAt: new Date().toISOString(),
      stages: nextStages,
    });
  };

  const toggleQuestion = (stageCode: SpinCode, question: string) => {
    const current = active.stages[stageCode];
    const exists = current.selectedQuestions.includes(question);
    const updatedList = exists
      ? current.selectedQuestions.filter((q) => q !== question)
      : [...current.selectedQuestions, question];

    onUpdatePlaybook({
      ...active,
      updatedAt: new Date().toISOString(),
      stages: {
        ...active.stages,
        [stageCode]: {
          ...current,
          selectedQuestions: updatedList,
        },
      },
    });
  };

  const updateStageField = (
    stageCode: SpinCode,
    patch: Partial<SavedPlaybook['stages'][SpinCode]>,
  ) => {
    onUpdatePlaybook({
      ...active,
      updatedAt: new Date().toISOString(),
      stages: {
        ...active.stages,
        [stageCode]: {
          ...active.stages[stageCode],
          ...patch,
        },
      },
    });
  };

  const buildPlainTextScript = (): string => {
    const lines: string[] = [
      `ROTEIRO DE REUNIÃO — DISC × SPIN`,
      `Cliente: ${active.clientName || 'Sem nome'}`,
      `Empresa: ${active.company || 'Não informada'}`,
      `Perfil DISC: ${profile.nomeCompleto} (${profile.eixo})`,
      `Ritmo recomendado: ${profile.ritmo_geral}`,
      `Como lidar: ${profile.comoLidar}`,
      ``,
      `--------------------------------------------------`,
    ];

    profile.etapas.forEach((et) => {
      const st = active.stages[et.codigo];
      lines.push(``);
      lines.push(
        `[${st.checked ? 'X' : ' '}] ${et.etapa} — Intensidade: ${et.intensidade}`,
      );
      lines.push(`Objetivo: ${et.objetivo}`);
      lines.push(`Erro a evitar: ${et.evitar}`);
      lines.push(`Perguntas selecionadas:`);
      const combinedQuestions = [
        ...st.selectedQuestions,
        ...(st.customQuestion.trim() ? [st.customQuestion.trim()] : []),
      ];
      if (combinedQuestions.length > 0) {
        combinedQuestions.forEach((q) => lines.push(`  - "${q}"`));
      } else {
        lines.push(`  - (Nenhuma pergunta selecionada)`);
      }
      if (st.notes.trim()) {
        lines.push(`Anotações da reunião: ${st.notes.trim()}`);
      }
    });

    return lines.join('\n');
  };

  const handleCopyScript = async () => {
    const ok = await copyToClipboard(buildPlainTextScript());
    if (ok) {
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 1800);
    } else {
      onNotify?.('Não foi possível copiar automaticamente neste navegador.');
    }
  };

  const handleDownloadScript = () => {
    const content = buildPlainTextScript();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const normalized = (active.clientName || 'roteiro-disc-spin')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const safeName = normalized || 'roteiro-disc-spin';
    link.href = url;
    link.download = `${safeName}-${active.profile}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportPdf = () => {
    try {
      const filename = exportPlaybookToPdf(active);
      setExportedPdf(true);
      onNotify?.(`PDF exportado: ${filename}`);
      window.setTimeout(() => setExportedPdf(false), 1800);
    } catch {
      onNotify?.('Não foi possível gerar o arquivo PDF.');
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#111318] dark:text-[#F1F5F9] sm:text-3xl [text-wrap:balance]">
            Roteiro de Reunião Consultiva
          </h1>
          <p className="mt-1.5 max-w-2xl text-[15px] leading-relaxed text-[#525866] dark:text-[#9CA3AF]">
            Prepare perguntas sob medida para o perfil DISC do decisor, registre anotações durante a chamada e exporte o resumo estruturado.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#111318] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#272B36] dark:bg-[#F1F5F9] dark:text-[#111318] dark:hover:bg-white whitespace-nowrap shrink-0"
          >
            {exportedPdf ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#34D399] dark:text-[#0E8A58]" />
                PDF exportado
              </>
            ) : (
              <>
                <FileDown className="h-3.5 w-3.5" />
                Exportar PDF
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleCopyScript}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#D8DCE4] bg-white px-3.5 py-2 text-xs font-medium text-[#111318] transition-colors hover:bg-[#F1F3F6] dark:border-[#2E3442] dark:bg-[#15181E] dark:text-[#F1F5F9] dark:hover:bg-[#1E232E] whitespace-nowrap shrink-0"
          >
            {copiedScript ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#0E8A58] dark:text-[#34D399]" />
                Roteiro copiado
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copiar roteiro
              </>
            )}
          </button>
          <button
            type="button"
            onClick={handleDownloadScript}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#D8DCE4] bg-white px-3.5 py-2 text-xs font-medium text-[#111318] transition-colors hover:bg-[#F1F3F6] dark:border-[#2E3442] dark:bg-[#15181E] dark:text-[#F1F5F9] dark:hover:bg-[#1E232E] whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar .txt
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#D8DCE4] bg-white px-3.5 py-2 text-xs font-medium text-[#111318] transition-colors hover:bg-[#F1F3F6] dark:border-[#2E3442] dark:bg-[#15181E] dark:text-[#F1F5F9] dark:hover:bg-[#1E232E] whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5" />
            Imprimir
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Saved Playbooks Sidebar */}
        <aside className="no-print space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-[#E4E6EC] bg-white p-5 dark:border-[#242933] dark:bg-[#15181E]">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-[#111318] dark:text-[#F1F5F9]">
                Roteiros salvos ({playbooks.length})
              </h2>
              <button
                type="button"
                onClick={() => onCreatePlaybook()}
                className="inline-flex items-center gap-1 rounded-lg bg-[#111318] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#272B36] dark:bg-[#F1F5F9] dark:text-[#111318] dark:hover:bg-white whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" />
                Novo
              </button>
            </div>

            <ul className="space-y-1.5">
              {playbooks.map((pb) => {
                const pbProfile = DISC_PROFILES[pb.profile];
                const isCurrent = pb.id === active.id;
                const doneCount = (['S', 'P', 'I', 'N'] as SpinCode[]).filter(
                  (c) => pb.stages[c]?.checked,
                ).length;

                return (
                  <li key={pb.id} className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectPlaybook(pb.id)}
                      className={`flex min-w-0 flex-1 items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left transition-colors ${
                        isCurrent
                          ? 'bg-[#F1F4F9] text-[#111318] dark:bg-[#1F2532] dark:text-white'
                          : 'text-[#525866] hover:bg-[#F8FAFC] hover:text-[#111318] dark:text-[#9CA3AF] dark:hover:bg-[#1B1F29] dark:hover:text-white'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium">
                          {pb.clientName || 'Novo cliente'}
                        </div>
                        <div className="mt-0.5 truncate font-mono text-xs text-[#64748B] dark:text-[#94A3B8]">
                          <span className={`font-semibold ${pbProfile.colors.text}`}>
                            {pbProfile.letra}
                          </span>
                          {' · '}
                          {pb.company || pbProfile.nomeCurto}
                          {' · '}
                          <span className="tabular-nums">{doneCount}/4</span>
                        </div>
                      </div>
                    </button>
                    {playbooks.length > 1 && (
                      <button
                        type="button"
                        aria-label={`Excluir roteiro ${pb.clientName || 'sem nome'}`}
                        onClick={() => onDeletePlaybook(pb.id)}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#94A3B8] transition-colors hover:bg-[#FDF2F2] hover:text-[#DC2626] dark:hover:bg-[#2A1618] dark:hover:text-[#FCA5A5]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Behavioral Briefing Card for Active Profile */}
          <div className="rounded-2xl border border-[#E4E6EC] bg-white p-5 dark:border-[#242933] dark:bg-[#15181E]">
            <div className="space-y-3">
              <div className="font-mono text-xs text-[#64748B] dark:text-[#94A3B8]">
                Lembrete comportamental · {profile.eixo}
              </div>
              <h3 className="text-base font-semibold text-[#111318] dark:text-[#F1F5F9]">
                {profile.nomeCompleto}
              </h3>
              <p className="text-sm leading-relaxed text-[#333842] dark:text-[#CBD5E1]">
                {profile.comoLidar}
              </p>
              <div className="h-px bg-[#E4E6EC] dark:bg-[#242933]" />
              <div className="text-xs text-[#525866] dark:text-[#94A3B8]">
                <strong className="font-semibold text-[#111318] dark:text-[#E2E8F0]">
                  Comunicação:
                </strong>{' '}
                {profile.estiloComunicacao}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Playbook Editor */}
        <div className="space-y-6 lg:col-span-8">
          {/* Client Metadata & Profile Selector */}
          <section className="rounded-2xl border border-[#E4E6EC] bg-white p-6 dark:border-[#242933] dark:bg-[#15181E]">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="space-y-1.5">
                <span className="block text-xs font-medium text-[#525866] dark:text-[#94A3B8]">
                  Nome do decisor / cliente
                </span>
                <input
                  type="text"
                  value={active.clientName}
                  placeholder="Ex.: Mariana Costa"
                  onChange={(e) =>
                    onUpdatePlaybook({
                      ...active,
                      clientName: e.target.value,
                      updatedAt: new Date().toISOString(),
                    })
                  }
                  className="w-full rounded-xl border border-[#D8DCE4] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#111318] outline-none transition-colors focus:border-[#111318] focus:bg-white dark:border-[#2E3442] dark:bg-[#1B1F28] dark:text-[#F1F5F9] dark:focus:border-[#94A3B8] dark:focus:bg-[#222836]"
                />
              </label>

              <label className="space-y-1.5">
                <span className="block text-xs font-medium text-[#525866] dark:text-[#94A3B8]">
                  Empresa / conta
                </span>
                <input
                  type="text"
                  value={active.company}
                  placeholder="Ex.: Grupo Horizonte"
                  onChange={(e) =>
                    onUpdatePlaybook({
                      ...active,
                      company: e.target.value,
                      updatedAt: new Date().toISOString(),
                    })
                  }
                  className="w-full rounded-xl border border-[#D8DCE4] bg-[#FAFBFD] px-3.5 py-2.5 text-sm text-[#111318] outline-none transition-colors focus:border-[#111318] focus:bg-white dark:border-[#2E3442] dark:bg-[#1B1F28] dark:text-[#F1F5F9] dark:focus:border-[#94A3B8] dark:focus:bg-[#222836]"
                />
              </label>
            </div>

            <div className="mt-5 space-y-2">
              <span className="block text-xs font-medium text-[#525866] dark:text-[#94A3B8]">
                Perfil DISC do decisor
              </span>
              <div
                role="radiogroup"
                aria-label="Selecionar perfil DISC do roteiro"
                className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#ECEEF2] p-1 dark:bg-[#1B1F28] sm:grid-cols-4"
              >
                {DISC_ORDER.map((k) => {
                  const p = DISC_PROFILES[k];
                  const selected = k === active.profile;
                  return (
                    <button
                      key={k}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleProfileChange(k)}
                      className={`flex min-h-[38px] items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                        selected
                          ? 'bg-white text-[#111318] shadow-xs dark:bg-[#272D3B] dark:text-white'
                          : 'text-[#525866] hover:text-[#111318] dark:text-[#94A3B8] dark:hover:text-white'
                      }`}
                    >
                      <span className={`font-mono font-semibold ${p.colors.text}`}>
                        {p.letra}
                      </span>
                      <span>{p.nomeCurto}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Call Progress */}
            <div className="mt-6 space-y-2 border-t border-[#E4E6EC] pt-5 dark:border-[#242933]">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#525866] dark:text-[#94A3B8]">
                  Progresso da reunião de descoberta
                </span>
                <span className="font-mono tabular-nums text-[#111318] dark:text-[#F1F5F9]">
                  {completedStages} de 4 etapas concluídas
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#ECEEF2] dark:bg-[#232834]">
                <div
                  className={`h-full rounded-full ${profile.colors.barFill}`}
                  style={{
                    width: `${(completedStages / 4) * 100}%`,
                    transition: 'width 200ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                />
              </div>
            </div>
          </section>

          {/* 4 SPIN Stage Cards */}
          {profile.etapas.map((etapa) => {
            const stageState = active.stages[etapa.codigo];
            const libraryQuestions = [
              etapa.pergunta_exemplo,
              ...etapa.perguntas_extras,
            ];
            const extraAddedQuestions = stageState.selectedQuestions.filter(
              (q) => !libraryQuestions.includes(q),
            );
            const displayedQuestions = [...libraryQuestions, ...extraAddedQuestions];
            const isTipOpen = Boolean(openTips[etapa.codigo]);
            const smartTip = isTipOpen
              ? getContextualSmartTip({
                  profileKey: active.profile,
                  stageCode: etapa.codigo,
                  clientName: active.clientName,
                  company: active.company,
                  selectedQuestionsCount: stageState.selectedQuestions.length,
                  hasCustomQuestion: stageState.customQuestion.trim().length > 0,
                })
              : null;
            const tipPanelId = `smart-tip-${active.id}-${etapa.codigo}`;

            return (
              <section
                key={etapa.codigo}
                className="rounded-2xl border border-[#E4E6EC] bg-white p-6 dark:border-[#242933] dark:bg-[#15181E]"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={stageState.checked}
                      onChange={(e) =>
                        updateStageField(etapa.codigo, {
                          checked: e.target.checked,
                        })
                      }
                      className="mt-1 h-4 w-4 rounded border-[#CBD5E1] accent-[#111318] dark:accent-[#F1F5F9]"
                    />
                    <div>
                      <h3
                        className={`text-base font-semibold transition-colors ${
                          stageState.checked
                            ? 'text-[#64748B] line-through dark:text-[#64748B]'
                            : 'text-[#111318] dark:text-[#F1F5F9]'
                        }`}
                      >
                        {etapa.etapa}
                      </h3>
                      <p className="mt-0.5 text-sm text-[#525866] dark:text-[#9CA3AF]">
                        {etapa.objetivo}
                      </p>
                    </div>
                  </label>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <div className="flex items-center gap-2 font-mono text-xs text-[#525866] dark:text-[#94A3B8]">
                      <span>Intensidade: {etapa.intensidade}</span>
                      <span className="flex items-center gap-0.5" aria-hidden="true">
                        {[1, 2, 3].map((lvl) => (
                          <span
                            key={lvl}
                            className={`h-1.5 w-3 rounded-xs ${
                              lvl <= etapa.nivelNumerico
                                ? profile.colors.barFill
                                : 'bg-[#E2E5EC] dark:bg-[#2B313D]'
                            }`}
                          />
                        ))}
                      </span>
                    </div>

                    <button
                      type="button"
                      aria-expanded={isTipOpen}
                      aria-controls={tipPanelId}
                      onClick={() => toggleStageTip(etapa.codigo)}
                      className={`no-print inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isTipOpen
                          ? 'border-[#111318] bg-[#111318] text-white dark:border-[#F1F5F9] dark:bg-[#F1F5F9] dark:text-[#111318]'
                          : 'border-[#D8DCE4] bg-white text-[#111318] hover:bg-[#F4F6FA] dark:border-[#2E3442] dark:bg-[#1B1F28] dark:text-[#E2E8F0] dark:hover:bg-[#232834]'
                      }`}
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      Dicas inteligentes
                    </button>
                  </div>
                </div>

                {/* Collapsible Smart Tips Panel tailored to active DISC x SPIN context */}
                {isTipOpen && smartTip && (
                  <div
                    id={tipPanelId}
                    role="region"
                    aria-label={`Dicas inteligentes para ${profile.nomeCompleto} na etapa ${etapa.etapa}`}
                    className="no-print mt-4 rounded-xl border border-[#DCE1EA] bg-[#F7F9FC] p-4 dark:border-[#2B3344] dark:bg-[#1A202C]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Lightbulb className={`h-4 w-4 shrink-0 ${profile.colors.text}`} />
                        <span className="text-xs font-semibold text-[#111318] dark:text-[#F1F5F9]">
                          Dicas Inteligentes · Adaptação para {profile.nomeCompleto}
                        </span>
                      </div>
                      <button
                        type="button"
                        aria-label="Fechar dicas inteligentes"
                        onClick={() => toggleStageTip(etapa.codigo)}
                        className="rounded-md p-1 text-[#64748B] transition-colors hover:bg-black/5 hover:text-[#111318] dark:text-[#94A3B8] dark:hover:bg-white/10 dark:hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {smartTip.alertaContexto && (
                      <p className="mt-2.5 rounded-lg bg-white px-3 py-2 text-xs leading-relaxed text-[#333842] border border-[#E4E6EC] dark:border-[#2A3140] dark:bg-[#151922] dark:text-[#E2E8F0]">
                        <strong className={`font-semibold ${profile.colors.text}`}>
                          Ajuste no roteiro:{' '}
                        </strong>
                        {smartTip.alertaContexto}
                      </p>
                    )}

                    <div className="mt-3 space-y-3.5 text-xs">
                      {/* Tone & Cadence */}
                      <div>
                        <span className="font-semibold text-[#525866] dark:text-[#94A3B8]">
                          Tom e cadência recomendados:
                        </span>{' '}
                        <span className="leading-relaxed text-[#111318] dark:text-[#E2E8F0]">
                          {smartTip.tomDeVoz}
                        </span>
                      </div>

                      {/* Language Adaptation: Instead of -> Prefer */}
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div className="rounded-lg bg-white/80 p-3 border border-[#E4E6EC] dark:border-[#2A3140] dark:bg-[#151922]/80">
                          <div className="font-mono text-[11px] font-medium text-[#B91C1C] dark:text-[#FCA5A5]">
                            Em vez de dizer
                          </div>
                          <p className="mt-1 italic leading-relaxed text-[#525866] dark:text-[#9CA3AF]">
                            “{smartTip.trocaDeLinguagem.evitarFrase}”
                          </p>
                        </div>

                        <div className="flex flex-col justify-between gap-2 rounded-lg bg-white p-3 border border-[#D8DCE4] dark:border-[#333C4F] dark:bg-[#151922]">
                          <div>
                            <div className={`font-mono text-[11px] font-semibold ${profile.colors.text}`}>
                              Prefira dizer ({profile.letra})
                            </div>
                            <p className="mt-1 italic leading-relaxed text-[#111318] dark:text-[#F1F5F9]">
                              “{smartTip.trocaDeLinguagem.usarFrase}”
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-3 pt-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                updateStageField(etapa.codigo, {
                                  customQuestion: smartTip.trocaDeLinguagem.usarFrase,
                                });
                                onNotify?.(`Frase aplicada na pergunta personalizada da etapa ${etapa.codigo}.`);
                              }}
                              className="text-[11px] font-medium text-[#111318] underline decoration-[#94A3B8]/60 underline-offset-4 transition-colors hover:decoration-[#111318] dark:text-[#E2E8F0] dark:hover:text-white"
                            >
                              Usar na pergunta personalizada
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopyTipPhrase(
                                  `${etapa.codigo}-usar`,
                                  smartTip.trocaDeLinguagem.usarFrase,
                                )
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-[#525866] transition-colors hover:text-[#111318] dark:text-[#94A3B8] dark:hover:text-white"
                            >
                              {copiedTipKey === `${etapa.codigo}-usar` ? (
                                <>
                                  <Check className="h-3 w-3 text-[#0E8A58] dark:text-[#34D399]" />
                                  Copiada
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  Copiar
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Personalized Stage Transition Bridge */}
                      <div className="flex flex-col justify-between gap-2 rounded-lg border border-[#E4E6EC] bg-white/80 p-3 dark:border-[#2A3140] dark:bg-[#151922]/80 sm:flex-row sm:items-center">
                        <div className="space-y-0.5">
                          <div className="font-mono text-[11px] text-[#64748B] dark:text-[#94A3B8]">
                            Ponte sugerida para abrir esta etapa
                          </div>
                          <p className="italic leading-relaxed text-[#111318] dark:text-[#E2E8F0]">
                            “{smartTip.aberturaSugerida}”
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyTipPhrase(
                              `${etapa.codigo}-abertura`,
                              smartTip.aberturaSugerida,
                            )
                          }
                          className="inline-flex min-h-[30px] items-center gap-1.5 self-start rounded-md border border-[#D8DCE4] bg-white px-2.5 py-1 text-[11px] font-medium text-[#111318] transition-colors hover:bg-[#F1F3F6] dark:border-[#313846] dark:bg-[#1B1F28] dark:text-[#E2E8F0] dark:hover:bg-[#232834] whitespace-nowrap shrink-0 sm:self-center"
                        >
                          {copiedTipKey === `${etapa.codigo}-abertura` ? (
                            <>
                              <Check className="h-3 w-3 text-[#0E8A58] dark:text-[#34D399]" />
                              Copiada
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              Copiar ponte
                            </>
                          )}
                        </button>
                      </div>

                      {/* Keywords (unboxed typographic separators) + Live Cue */}
                      <div className="flex flex-col gap-1.5 border-t border-[#E4E6EC] pt-2.5 text-xs text-[#525866] dark:border-[#2A3140] dark:text-[#94A3B8]">
                        <div>
                          <strong className="font-semibold text-[#111318] dark:text-[#E2E8F0]">
                            Termos que geram conexão:{' '}
                          </strong>
                          <span className="font-mono text-[11.5px] text-[#333842] dark:text-[#CBD5E1]">
                            {smartTip.palavrasChave.join(' · ')}
                          </span>
                        </div>
                        <div>
                          <strong className="font-semibold text-[#111318] dark:text-[#E2E8F0]">
                            Sinal de ajuste ao vivo:{' '}
                          </strong>
                          <span>{smartTip.sinalDeAjuste}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Curated Questions Picker */}
                <div className="mt-5 space-y-2">
                  <p className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                    Selecione as perguntas para levar à reunião
                  </p>
                  <div className="space-y-2">
                    {displayedQuestions.map((qText) => {
                      const picked = stageState.selectedQuestions.includes(qText);
                      const isImported = !libraryQuestions.includes(qText);
                      return (
                        <button
                          key={qText}
                          type="button"
                          aria-pressed={picked}
                          onClick={() => toggleQuestion(etapa.codigo, qText)}
                          className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                            picked
                              ? 'border-[#111318] bg-[#F4F6FA] text-[#111318] dark:border-[#94A3B8] dark:bg-[#1E2430] dark:text-white'
                              : 'border-[#E4E6EC] text-[#525866] hover:border-[#CBD5E1] dark:border-[#242933] dark:text-[#9CA3AF] dark:hover:border-[#374151]'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] ${
                              picked
                                ? 'border-[#111318] bg-[#111318] text-white dark:border-[#F1F5F9] dark:bg-[#F1F5F9] dark:text-[#111318]'
                                : 'border-[#CBD5E1] dark:border-[#475569]'
                            }`}
                          >
                            {picked && <Check className="h-3 w-3" />}
                          </span>
                          <span className="flex-1 italic leading-relaxed">
                            “{qText}”
                            {isImported && (
                              <span className="ml-2 font-mono text-[11px] not-italic text-[#64748B] dark:text-[#94A3B8]">
                                · adicionada do explorador
                              </span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Question + Live Notes */}
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="space-y-1.5">
                    <span className="block text-xs font-medium text-[#525866] dark:text-[#94A3B8]">
                      Pergunta personalizada (opcional)
                    </span>
                    <input
                      type="text"
                      value={stageState.customQuestion}
                      placeholder="Adapte ao setor do cliente..."
                      onChange={(e) =>
                        updateStageField(etapa.codigo, {
                          customQuestion: e.target.value,
                        })
                      }
                      className="w-full rounded-xl border border-[#D8DCE4] bg-[#FAFBFD] px-3.5 py-2 text-sm text-[#111318] outline-none transition-colors focus:border-[#111318] focus:bg-white dark:border-[#2E3442] dark:bg-[#1B1F28] dark:text-[#F1F5F9] dark:focus:border-[#94A3B8] dark:focus:bg-[#222836]"
                    />
                  </label>

                  <label className="space-y-1.5">
                    <span className="block text-xs font-medium text-[#525866] dark:text-[#94A3B8]">
                      Respostas e anotações do cliente
                    </span>
                    <textarea
                      rows={2}
                      value={stageState.notes}
                      placeholder="Registre dores, números e gatilhos ouvidos..."
                      onChange={(e) =>
                        updateStageField(etapa.codigo, { notes: e.target.value })
                      }
                      className="w-full resize-y rounded-xl border border-[#D8DCE4] bg-[#FAFBFD] px-3.5 py-2 text-sm text-[#111318] outline-none transition-colors focus:border-[#111318] focus:bg-white dark:border-[#2E3442] dark:bg-[#1B1F28] dark:text-[#F1F5F9] dark:focus:border-[#94A3B8] dark:focus:bg-[#222836]"
                    />
                  </label>
                </div>

                {/* Pitfall Reminder */}
                <div className="mt-4 flex items-start gap-2 border-t border-[#E4E6EC] pt-3.5 text-xs text-[#525866] dark:border-[#242933] dark:text-[#94A3B8]">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B91C1C] dark:text-[#FCA5A5]" />
                  <span>
                    <strong className="font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">
                      Evitar:{' '}
                    </strong>
                    {etapa.evitar}
                  </span>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
};
