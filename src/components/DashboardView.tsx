import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight } from 'lucide-react';
import { getDiscProfilesByMode } from '../data/personalDiscSpinData';
import type { DiscKey, SavedPlaybook, SpinCode } from '../types/discSpin';
import {
  formatBRL,
  PHASE_META,
  PHASE_ORDER,
  STATUS_LIST,
  STATUS_META,
  SWOT_META,
  SWOT_QUADRANTS,
  type AppMode,
  type StrategyState,
  type TabId,
} from '../types/strategy';

interface DashboardViewProps {
  mode?: AppMode;
  state: StrategyState;
  playbooks?: SavedPlaybook[];
  diagnosticPrimary?: DiscKey | null;
  isDark: boolean;
  chartsVisible?: boolean;
  onNavigate: (tab: TabId) => void;
}

type BudgetChartMode = 'status' | 'swot';

export function DashboardView({
  mode = 'commercial',
  state,
  playbooks = [],
  diagnosticPrimary = null,
  isDark,
  chartsVisible = true,
  onNavigate,
}: DashboardViewProps) {
  const isPersonal = mode === 'personal';
  const profiles = getDiscProfilesByMode(mode);
  const [budgetMode, setBudgetMode] = useState<BudgetChartMode>('status');

  const stats = useMemo(() => {
    const actions = state.actions;
    const total = actions.length;
    const done = actions.filter((a) => a.status === 'Concluído').length;
    const late = actions.filter((a) => a.status === 'Atrasado').length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    const totalBudget = actions.reduce((sum, a) => sum + (Number(a.howMuch) || 0), 0);
    const totalSwot = SWOT_QUADRANTS.reduce((sum, q) => sum + state.swot[q].length, 0);

    return { total, done, late, pct, totalBudget, totalSwot };
  }, [state]);

  const discStats = useMemo(() => {
    const totalPlaybooks = playbooks.length;
    const spinCodes: SpinCode[] = ['S', 'P', 'I', 'N'];
    const totalStages = totalPlaybooks * 4;
    const completedStages = playbooks.reduce(
      (sum, pb) => sum + spinCodes.filter((c) => pb.stages[c]?.checked).length,
      0,
    );
    const completionPct =
      totalStages > 0 ? Math.round((completedStages / totalStages) * 100) : 0;
    return { totalPlaybooks, completedStages, totalStages, completionPct };
  }, [playbooks]);

  const statusData = useMemo(() => {
    return STATUS_LIST.map((status) => ({
      name: status,
      value: state.actions.filter((a) => a.status === status).length,
      color: STATUS_META[status].chartColor,
    }));
  }, [state.actions]);

  const hasStatusData = statusData.some((d) => d.value > 0);

  const pdcaData = useMemo(() => {
    return PHASE_ORDER.map((phase) => ({
      name: phase,
      count: state.actions.filter((a) => a.phase === phase).length,
      color: PHASE_META[phase].chartColor,
    }));
  }, [state.actions]);

  const budgetData = useMemo(() => {
    if (budgetMode === 'status') {
      return STATUS_LIST.map((status) => ({
        name: status,
        value: state.actions
          .filter((a) => a.status === status)
          .reduce((acc, a) => acc + (Number(a.howMuch) || 0), 0),
        color: STATUS_META[status].chartColor,
      }));
    }

    const groups: Array<{ key: string; name: string; color: string }> = [
      { key: 'strengths', name: 'Forças', color: SWOT_META.strengths.chartColor },
      { key: 'weaknesses', name: 'Fraquezas', color: SWOT_META.weaknesses.chartColor },
      { key: 'opportunities', name: 'Oportunidades', color: SWOT_META.opportunities.chartColor },
      { key: 'threats', name: 'Ameaças', color: SWOT_META.threats.chartColor },
      { key: '', name: 'Livre', color: '#64748B' },
    ];

    return groups.map((g) => ({
      name: g.name,
      value: state.actions
        .filter((a) => (a.swotType || '') === g.key)
        .reduce((acc, a) => acc + (Number(a.howMuch) || 0), 0),
      color: g.color,
    }));
  }, [state.actions, budgetMode]);

  const chartTheme = {
    grid: isDark ? '#1e293b' : '#f1f5f9',
    tickPrimary: isDark ? '#cbd5e1' : '#475569',
    tickSecondary: isDark ? '#94a3b8' : '#64748b',
    pieStroke: isDark ? '#0f172a' : '#ffffff',
    cursorFill: isDark ? 'rgba(148, 163, 184, 0.08)' : '#f8fafc',
    tooltipStyle: {
      borderRadius: '8px',
      border: isDark ? '1px solid #334155' : '1px solid #e2e8f0',
      backgroundColor: isDark ? '#0f172a' : '#ffffff',
      color: isDark ? '#f1f5f9' : '#0f172a',
      fontSize: '12px',
    },
    tooltipItemStyle: {
      color: isDark ? '#e2e8f0' : '#1e293b',
    },
  };

  return (
    <div className="space-y-6">
      {/* Cabeçalho da Seção */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {isPersonal ? 'Dashboard Pessoal' : 'Dashboard & Gráficos'}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {isPersonal
              ? 'Visão consolidada da sua jornada DISC + SPIN integrada à SWOT, 5W2H e PDCA.'
              : 'Visão consolidada do diagnóstico SWOT, execução 5W2H e fluxo PDCA.'}
          </p>
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
          {stats.done}/{stats.total} entregas concluídas
        </div>
      </div>

      {/* Faixa de 5 KPIs sem aninhamento de cards */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800 print-avoid-break">
        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Ações 5W2H</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1.5 font-mono tabular-nums">
            {stats.total}
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Total planejado</p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Conclusão</p>
          <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1.5 font-mono tabular-nums">
            {stats.pct}%
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 tabular-nums">
            {stats.done} de {stats.total} concluídas
          </p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Investimento</p>
          <p className="text-xl sm:text-2xl font-bold text-indigo-700 dark:text-indigo-400 mt-1.5 font-mono tabular-nums truncate">
            {formatBRL(stats.totalBudget)}
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Orçamento total</p>
        </div>

        <div className="p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Em Atraso</p>
          <p
            className={`text-2xl font-bold mt-1.5 font-mono tabular-nums ${
              stats.late > 0
                ? 'text-rose-600 dark:text-rose-400'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {stats.late}
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
            {stats.late > 0 ? 'Requer atenção' : 'Dentro do prazo'}
          </p>
        </div>

        <div className="p-5 col-span-2 md:col-span-1">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Itens SWOT</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1.5 font-mono tabular-nums">
            {stats.totalSwot}
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Pontos mapeados</p>
        </div>
      </div>

      {/* Barra de Progresso Geral */}
      <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 print-avoid-break">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Progresso Geral do Plano de Ação
          </span>
          <span className="text-sm font-bold text-indigo-700 dark:text-indigo-400 font-mono tabular-nums">
            {stats.pct}%
          </span>
        </div>
        <div
          className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={stats.pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Progresso geral do plano de ação"
        >
          <div
            className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-300"
            style={{ width: `${stats.pct}%` }}
          />
        </div>
      </div>

      {/* 3 Gráficos Interativos */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Gráfico 1: Rosca por Status */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col print-avoid-break">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Progresso por Status
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Distribuição das ações 5W2H
            </p>
          </div>

          <div className="h-56 w-full">
            {hasStatusData && chartsVisible ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={80}
                    paddingAngle={2}
                    stroke={chartTheme.pieStroke}
                    strokeWidth={2}
                  >
                    {statusData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => [`${value} ações`, 'Quantidade']}
                    contentStyle={chartTheme.tooltipStyle}
                    itemStyle={chartTheme.tooltipItemStyle}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : !hasStatusData ? (
              <div className="h-full flex items-center justify-center text-xs text-slate-400 dark:text-slate-500">
                Sem ações cadastradas
              </div>
            ) : null}
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
            {statusData.map((item) => (
              <div key={item.name} className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400 truncate">
                  <span
                    className="w-2.5 h-2.5 rounded-xs shrink-0"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Gráfico 2: Barras por Fase PDCA */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col print-avoid-break">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Ações por Fase PDCA
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Fluxo de execução contínua
            </p>
          </div>

          <div className="h-64 w-full flex-1">
            {chartsVisible && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pdcaData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartTheme.grid} />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: chartTheme.tickPrimary }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: chartTheme.tickSecondary }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: chartTheme.cursorFill }}
                    formatter={(value) => [`${value} ações`, 'Total']}
                    contentStyle={chartTheme.tooltipStyle}
                    itemStyle={chartTheme.tooltipItemStyle}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={44}>
                    {pdcaData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Gráfico 3: Barras Horizontais de Orçamento */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col print-avoid-break">
          <div className="flex items-start justify-between gap-2 mb-4">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Orçamento Alocado (R$)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Distribuição financeira das ações
              </p>
            </div>
            <div className="flex items-center p-0.5 bg-slate-100 dark:bg-slate-800 rounded-lg no-print shrink-0">
              <button
                type="button"
                onClick={() => setBudgetMode('status')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  budgetMode === 'status'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                Status
              </button>
              <button
                type="button"
                onClick={() => setBudgetMode('swot')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  budgetMode === 'swot'
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                SWOT
              </button>
            </div>
          </div>

          <div className="h-64 w-full flex-1">
            {chartsVisible && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={budgetData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={chartTheme.grid} />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11, fill: chartTheme.tickSecondary }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `R$ ${v}`}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={90}
                    tick={{ fontSize: 11, fill: chartTheme.tickPrimary }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: chartTheme.cursorFill }}
                    formatter={(value) => [formatBRL(Number(value)), 'Orçamento']}
                    contentStyle={chartTheme.tooltipStyle}
                    itemStyle={chartTheme.tooltipItemStyle}
                  />
                  <Bar dataKey="value" radius={[0, 6, 6, 0]} maxBarSize={26}>
                    {budgetData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Resumo Rápido da Matriz SWOT */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden print-avoid-break">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Resumo Rápido da Matriz SWOT
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Contagem de fatores estratégicos mapeados por quadrante
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('swot')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300 transition-colors cursor-pointer whitespace-nowrap shrink-0 no-print"
          >
            Ir para SWOT
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
          {SWOT_QUADRANTS.map((quadrant) => {
            const meta = SWOT_META[quadrant];
            const count = state.swot[quadrant].length;
            const highCount = state.swot[quadrant].filter((i) => i.impact === 'Alto').length;
            return (
              <button
                key={quadrant}
                type="button"
                onClick={() => onNavigate('swot')}
                className="p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className={`text-sm font-bold ${meta.textColor}`}>{meta.plural}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{meta.scope}</p>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 tabular-nums">
                    {highCount} impacto alto
                  </p>
                </div>
                <span className="text-2xl font-bold text-slate-900 dark:text-slate-100 font-mono tabular-nums shrink-0">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Resumo Integrado de DISC x SPIN */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden print-avoid-break">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {isPersonal
                ? 'Autoconhecimento · DISC × SPIN'
                : 'Vendas Consultivas · DISC × SPIN'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {isPersonal
                ? 'Seu perfil comportamental e progresso nas reflexões que alimentam a SWOT'
                : 'Roteiros de descoberta ativos e perfil comportamental diagnosticado'}
            </p>
          </div>
          <div className="flex items-center gap-4 no-print">
            <button
              type="button"
              onClick={() => onNavigate('disc-diagnostic')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-indigo-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isPersonal ? '1. Autodiagnóstico' : 'Diagnóstico DISC'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('disc-playbook')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {isPersonal ? '2. Reflexão SPIN' : 'Abrir Roteiros SPIN'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-slate-800">
          <button
            type="button"
            onClick={() => onNavigate('disc-playbook')}
            className="p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {isPersonal ? 'Reflexões SPIN salvas' : 'Roteiros SPIN salvos'}
            </p>
            <p className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1.5 font-mono tabular-nums">
              {discStats.totalPlaybooks}
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
              {isPersonal
                ? 'Prontas para otimizar SWOT e 5W2H'
                : 'Prontos para reunião ou envio ao 5W2H'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('disc-playbook')}
            className="p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Etapas SPIN concluídas</p>
            <p className="text-2xl font-bold text-indigo-700 dark:text-indigo-400 mt-1.5 font-mono tabular-nums">
              {discStats.completionPct}%
            </p>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 tabular-nums">
              {discStats.completedStages} de {discStats.totalStages} etapas marcadas
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigate(diagnosticPrimary ? 'disc-explorer' : 'disc-diagnostic')}
            className="p-5 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors cursor-pointer"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {isPersonal ? 'Seu Perfil DISC' : 'Último Diagnóstico DISC'}
            </p>
            {diagnosticPrimary ? (
              <>
                <p className={`text-xl font-bold mt-1.5 ${profiles[diagnosticPrimary].colors.text}`}>
                  {profiles[diagnosticPrimary].nomeCompleto}
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                  {profiles[diagnosticPrimary].eixo}
                </p>
              </>
            ) : (
              <>
                <p className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-1.5">
                  Não iniciado
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">
                  {isPersonal
                    ? 'Clique para fazer seu autodiagnóstico'
                    : 'Clique para mapear um decisor'}
                </p>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
