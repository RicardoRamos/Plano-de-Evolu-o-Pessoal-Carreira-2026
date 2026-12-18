import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Copy,
  Download,
  FileDown,
  HelpCircle,
  Lightbulb,
  Plus,
  Printer,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { DISC_ORDER } from '../../data/discSpinData';
import { getDiscProfilesByMode } from '../../data/personalDiscSpinData';
import { getContextualSmartTip } from '../../data/smartStageTips';
import type { DiscKey, SavedPlaybook, SpinCode } from '../../types/discSpin';
import type { AppMode } from '../../types/strategy';
import { copyToClipboard } from '../../utils/clipboard';
import { exportPlaybookToPdf } from '../../utils/exportPlaybookPdf';

interface PlaybookViewProps {
  mode?: AppMode;
  canExport?: boolean;
  onRequireExportAccess?: () => void;
  playbooks: SavedPlaybook[];
  activePlaybookId: string;
  onSelectPlaybook: (id: string) => void;
  onCreatePlaybook: (profile?: DiscKey) => void;
  onUpdatePlaybook: (updated: SavedPlaybook) => void;
  onDeletePlaybook: (id: string) => void;
  onSendPlaybookTo5W2H?: (playbook: SavedPlaybook) => void;
  onOptimizeStrategyFromPlaybook?: (playbook: SavedPlaybook) => void;
  onNotify?: (msg: string) => void;
}

const PERSONAL_SWOT_LINK_LABEL: Record<SpinCode, string> = {
  S: 'Alimenta Forças (SWOT)',
  P: 'Alimenta Fraquezas (SWOT)',
  I: 'Alimenta Ameaças (SWOT)',
  N: 'Alimenta Oportunidades (SWOT)',
};

export const PlaybookView: React.FC<PlaybookViewProps> = ({
  mode = 'commercial',
  canExport = true,
  onRequireExportAccess,
  playbooks,
  activePlaybookId,
  onSelectPlaybook,
  onCreatePlaybook,
  onUpdatePlaybook,
  onDeletePlaybook,
  onSendPlaybookTo5W2H,
  onOptimizeStrategyFromPlaybook,
  onNotify,
}) => {
  const isPersonal = mode === 'personal';
  const profiles = getDiscProfilesByMode(mode);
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

  const profile = profiles[active.profile];
  const completedStages = (['S', 'P', 'I', 'N'] as SpinCode[]).filter(
    (code) => active.stages[code]?.checked,
  ).length;

  const handleProfileChange = (nextProfile: DiscKey) => {
    const nextData = profiles[nextProfile];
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
      isPersonal
        ? `REFLEXÃO PESSOAL GUIADA — DISC × SPIN`
        : `ROTEIRO DE REUNIÃO — DISC × SPIN`,
      `${isPersonal ? 'Análise' : 'Cliente'}: ${active.clientName || 'Sem nome'}`,
      `${isPersonal ? 'Área / Foco' : 'Empresa'}: ${active.company || 'Não informada'}`,
      `Perfil DISC: ${profile.nomeCompleto} (${profile.eixo})`,
      `Ritmo recomendado: ${profile.ritmo_geral}`,
      `${isPersonal ? 'Como potencializar' : 'Como lidar'}: ${profile.comoLidar}`,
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
      lines.push(`${isPersonal ? 'Armadilha a evitar' : 'Erro a evitar'}: ${et.evitar}`);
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
        lines.push(
          `${isPersonal ? 'Minhas reflexões' : 'Anotações da reunião'}: ${st.notes.trim()}`,
        );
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
    if (!canExport) {
      onRequireExportAccess?.();
      return;
    }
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
    if (!canExport) {
      onRequireExportAccess?.();
      return;
    }
    try {
      const filename = exportPlaybookToPdf(active, mode);
      setExportedPdf(true);
      onNotify?.(`PDF exportado: ${filename}`);
      window.setTimeout(() => setExportedPdf(false), 1800);
    } catch {
      onNotify?.('Não foi possível gerar o arquivo PDF.');
    }
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
            {isPersonal
              ? '2. Reflexão Guiada SPIN Pessoal'
              : 'Roteiro de Reunião Consultiva'}
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            {isPersonal
              ? 'Responda às 4 etapas SPIN calibradas ao seu perfil DISC e converta suas reflexões em Matriz SWOT, Plano 5W2H e Ciclo PDCA otimizados.'
              : 'Prepare perguntas sob medida para o perfil DISC do decisor, registre anotações durante a chamada, exporte ou envie direto para o Plano de Ação 5W2H.'}
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          {isPersonal && onOptimizeStrategyFromPlaybook ? (
            <button
              type="button"
              onClick={() => onOptimizeStrategyFromPlaybook(active)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Otimizar SWOT + 5W2H + PDCA
            </button>
          ) : (
            onSendPlaybookTo5W2H && (
              <button
                type="button"
                onClick={() => onSendPlaybookTo5W2H(active)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Enviar para 5W2H
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            )
          )}
          <button
            type="button"
            onClick={handleExportPdf}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {exportedPdf ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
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
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedScript ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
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
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar .txt
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5" />
            Imprimir
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <aside className="no-print space-y-4 lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {isPersonal
                  ? `Reflexões salvas (${playbooks.length})`
                  : `Roteiros salvos (${playbooks.length})`}
              </h2>
              <button
                type="button"
                onClick={() => onCreatePlaybook()}
                className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                {isPersonal ? 'Nova' : 'Novo'}
              </button>
            </div>

            <ul className="space-y-1.5">
              {playbooks.map((pb) => {
                const pbProfile = profiles[pb.profile];
                const isCurrent = pb.id === active.id;
                const doneCount = (['S', 'P', 'I', 'N'] as SpinCode[]).filter(
                  (c) => pb.stages[c]?.checked,
                ).length;

                return (
                  <li key={pb.id} className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectPlaybook(pb.id)}
                      className={`flex min-w-0 flex-1 items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left transition-colors cursor-pointer ${
                        isCurrent
                          ? 'bg-indigo-50 text-indigo-950 dark:bg-indigo-950/60 dark:text-indigo-100'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-sm font-medium">
                          {pb.clientName || (isPersonal ? 'Nova reflexão' : 'Novo cliente')}
                        </div>
                        <div className="mt-0.5 truncate font-mono text-xs text-slate-500 dark:text-slate-400">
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
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
            <div className="space-y-3">
              <div className="font-mono text-xs text-slate-500 dark:text-slate-400">
                Lembrete comportamental · {profile.eixo}
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {profile.nomeCompleto}
              </h3>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {profile.comoLidar}
              </p>
              <div className="h-px bg-slate-200 dark:bg-slate-800" />
              <div className="text-xs text-slate-500 dark:text-slate-400">
                <strong className="font-semibold text-slate-900 dark:text-slate-200">
                  Comunicação:
                </strong>{' '}
                {profile.estiloComunicacao}
              </div>
            </div>
          </div>
        </aside>

        <div className="space-y-5 lg:col-span-8">
          <section className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <label className="space-y-1.5">
                <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  {isPersonal ? 'Título da análise / seu nome' : 'Nome do decisor / cliente'}
                </span>
                <input
                  type="text"
                  value={active.clientName}
                  placeholder={isPersonal ? 'Ex.: Minha Evolução Q1' : 'Ex.: Mariana Costa'}
                  onChange={(e) =>
                    onUpdatePlaybook({
                      ...active,
                      clientName: e.target.value,
                      updatedAt: new Date().toISOString(),
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:bg-slate-900"
                />
              </label>

              <label className="space-y-1.5">
                <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  {isPersonal ? 'Área de foco (carreira, rotina, saúde...)' : 'Empresa / conta'}
                </span>
                <input
                  type="text"
                  value={active.company}
                  placeholder={isPersonal ? 'Ex.: Liderança e Equilíbrio' : 'Ex.: Grupo Horizonte'}
                  onChange={(e) =>
                    onUpdatePlaybook({
                      ...active,
                      company: e.target.value,
                      updatedAt: new Date().toISOString(),
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:bg-slate-900"
                />
              </label>
            </div>

            <div className="mt-5 space-y-2">
              <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                {isPersonal ? 'Seu perfil DISC predominante' : 'Perfil DISC do decisor'}
              </span>
              <div
                role="radiogroup"
                aria-label="Selecionar perfil DISC do roteiro"
                className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-slate-800 sm:grid-cols-4"
              >
                {DISC_ORDER.map((k) => {
                  const p = profiles[k];
                  const selected = k === active.profile;
                  return (
                    <button
                      key={k}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleProfileChange(k)}
                      className={`flex min-h-[38px] items-center justify-center gap-2 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        selected
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-white'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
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

            <div className="mt-6 space-y-2 border-t border-slate-200 pt-5 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600 dark:text-slate-400">
                  {isPersonal
                    ? 'Progresso da reflexão pessoal SPIN'
                    : 'Progresso da reunião de descoberta'}
                </span>
                <span className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {completedStages} de 4 etapas concluídas
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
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
                  mode,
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
                className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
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
                      className="mt-1 h-4 w-4 rounded border-slate-300 accent-indigo-600 dark:accent-indigo-400"
                    />
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3
                          className={`text-base font-semibold transition-colors ${
                            stageState.checked
                              ? 'text-slate-400 line-through dark:text-slate-500'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {etapa.etapa}
                        </h3>
                        {isPersonal && (
                          <span className="font-mono text-[11px] text-indigo-700 dark:text-indigo-400">
                            · {PERSONAL_SWOT_LINK_LABEL[etapa.codigo]}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                        {etapa.objetivo}
                      </p>
                    </div>
                  </label>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <div className="flex items-center gap-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                      <span>Intensidade: {etapa.intensidade}</span>
                      <span className="flex items-center gap-0.5" aria-hidden="true">
                        {[1, 2, 3].map((lvl) => (
                          <span
                            key={lvl}
                            className={`h-1.5 w-3 rounded-xs ${
                              lvl <= etapa.nivelNumerico
                                ? profile.colors.barFill
                                : 'bg-slate-200 dark:bg-slate-700'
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
                      className={`no-print inline-flex min-h-[32px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isTipOpen
                          ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-400 dark:bg-indigo-500'
                          : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                      }`}
                    >
                      <HelpCircle className="h-3.5 w-3.5" />
                      Dicas inteligentes
                    </button>
                  </div>
                </div>

                {isTipOpen && smartTip && (
                  <div
                    id={tipPanelId}
                    role="region"
                    aria-label={`Dicas inteligentes para ${profile.nomeCompleto} na etapa ${etapa.etapa}`}
                    className="no-print mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/70"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <Lightbulb className={`h-4 w-4 shrink-0 ${profile.colors.text}`} />
                        <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                          Dicas Inteligentes · Adaptação para {profile.nomeCompleto}
                        </span>
                      </div>
                      <button
                        type="button"
                        aria-label="Fechar dicas inteligentes"
                        onClick={() => toggleStageTip(etapa.codigo)}
                        className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {smartTip.alertaContexto && (
                      <p className="mt-2.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                        <strong className={`font-semibold ${profile.colors.text}`}>
                          Ajuste no roteiro:{' '}
                        </strong>
                        {smartTip.alertaContexto}
                      </p>
                    )}

                    <div className="mt-3 space-y-3.5 text-xs">
                      <div>
                        <span className="font-semibold text-slate-600 dark:text-slate-400">
                          Tom e cadência recomendados:
                        </span>{' '}
                        <span className="leading-relaxed text-slate-900 dark:text-slate-200">
                          {smartTip.tomDeVoz}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div className="rounded-lg border border-slate-200 bg-white/80 p-3 dark:border-slate-700 dark:bg-slate-900/70">
                          <div className="font-mono text-[11px] font-medium text-rose-700 dark:text-rose-400">
                            {isPersonal ? 'Em vez de pensar' : 'Em vez de dizer'}
                          </div>
                          <p className="mt-1 italic leading-relaxed text-slate-600 dark:text-slate-400">
                            “{smartTip.trocaDeLinguagem.evitarFrase}”
                          </p>
                        </div>

                        <div className="flex flex-col justify-between gap-2 rounded-lg border border-slate-300 bg-white p-3 dark:border-slate-600 dark:bg-slate-900">
                          <div>
                            <div className={`font-mono text-[11px] font-semibold ${profile.colors.text}`}>
                              {isPersonal
                                ? `Prefira se perguntar (${profile.letra})`
                                : `Prefira dizer (${profile.letra})`}
                            </div>
                            <p className="mt-1 italic leading-relaxed text-slate-900 dark:text-slate-100">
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
                              className="text-[11px] font-medium text-indigo-700 underline decoration-indigo-400/60 underline-offset-4 transition-colors hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-200 cursor-pointer"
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
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                            >
                              {copiedTipKey === `${etapa.codigo}-usar` ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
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

                      <div className="flex flex-col justify-between gap-2 rounded-lg border border-slate-200 bg-white/80 p-3 dark:border-slate-700 dark:bg-slate-900/70 sm:flex-row sm:items-center">
                        <div className="space-y-0.5">
                          <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            Ponte sugerida para abrir esta etapa
                          </div>
                          <p className="italic leading-relaxed text-slate-900 dark:text-slate-200">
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
                          className="inline-flex min-h-[30px] items-center gap-1.5 self-start rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-800 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 whitespace-nowrap shrink-0 sm:self-center cursor-pointer"
                        >
                          {copiedTipKey === `${etapa.codigo}-abertura` ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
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

                      <div className="flex flex-col gap-1.5 border-t border-slate-200 pt-2.5 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-400">
                        <div>
                          <strong className="font-semibold text-slate-900 dark:text-slate-200">
                            Termos que geram conexão:{' '}
                          </strong>
                          <span className="font-mono text-[11.5px] text-slate-700 dark:text-slate-300">
                            {smartTip.palavrasChave.join(' · ')}
                          </span>
                        </div>
                        <div>
                          <strong className="font-semibold text-slate-900 dark:text-slate-200">
                            Sinal de ajuste ao vivo:{' '}
                          </strong>
                          <span>{smartTip.sinalDeAjuste}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-5 space-y-2">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {isPersonal
                      ? 'Selecione as perguntas de reflexão para responder'
                      : 'Selecione as perguntas para levar à reunião'}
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
                          className={`flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${
                            picked
                              ? 'border-indigo-500 bg-indigo-50/50 text-slate-900 dark:border-indigo-400 dark:bg-indigo-950/35 dark:text-white'
                              : 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:text-slate-400 dark:hover:border-slate-700'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border text-[10px] ${
                              picked
                                ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-400 dark:bg-indigo-500'
                                : 'border-slate-300 dark:border-slate-600'
                            }`}
                          >
                            {picked && <Check className="h-3 w-3" />}
                          </span>
                          <span className="flex-1 italic leading-relaxed">
                            “{qText}”
                            {isImported && (
                              <span className="ml-2 font-mono text-[11px] not-italic text-slate-500 dark:text-slate-400">
                                · adicionada do guia
                              </span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="space-y-1.5">
                    <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                      Pergunta personalizada (opcional)
                    </span>
                    <input
                      type="text"
                      value={stageState.customQuestion}
                      placeholder={
                        isPersonal
                          ? 'Adapte para o seu momento atual...'
                          : 'Adapte ao setor do cliente...'
                      }
                      onChange={(e) =>
                        updateStageField(etapa.codigo, {
                          customQuestion: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:bg-slate-900"
                    />
                  </label>

                  <label className="space-y-1.5">
                    <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                      {isPersonal
                        ? `Suas respostas e insights (${PERSONAL_SWOT_LINK_LABEL[etapa.codigo]})`
                        : 'Respostas e anotações do cliente'}
                    </span>
                    <textarea
                      rows={2}
                      value={stageState.notes}
                      placeholder={
                        isPersonal
                          ? 'Escreva seus insights reais — eles serão integrados à sua Matriz SWOT...'
                          : 'Registre dores, números e gatilhos ouvidos...'
                      }
                      onChange={(e) =>
                        updateStageField(etapa.codigo, { notes: e.target.value })
                      }
                      className="w-full resize-y rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 outline-none transition-colors focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-indigo-400 dark:focus:bg-slate-900"
                    />
                  </label>
                </div>

                <div className="mt-4 flex items-start gap-2 border-t border-slate-200 pt-3.5 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-600 dark:text-rose-400" />
                  <span>
                    <strong className="font-semibold text-rose-700 dark:text-rose-400">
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
