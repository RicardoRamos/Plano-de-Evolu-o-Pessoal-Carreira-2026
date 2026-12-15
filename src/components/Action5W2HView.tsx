import { useMemo, useState } from 'react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import {
  findSwotItem,
  formatBRL,
  formatDateBR,
  PHASE_META,
  PHASE_ORDER,
  STATUS_META,
  SWOT_META,
  type Action5W2H,
  type ActionStatus,
  type AppMode,
  type PdcaPhase,
  type StrategyState,
} from '../types/strategy';

interface Action5W2HViewProps {
  mode?: AppMode;
  state: StrategyState;
  onCreateAction: () => void;
  onEditAction: (action: Action5W2H) => void;
  onDeleteAction: (id: string) => void;
  onQuickStatusChange: (id: string, status: ActionStatus) => void;
}

export function Action5W2HView({
  mode = 'commercial',
  state,
  onCreateAction,
  onEditAction,
  onDeleteAction,
  onQuickStatusChange,
}: Action5W2HViewProps) {
  const isPersonal = mode === 'personal';
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ActionStatus>('all');
  const [phaseFilter, setPhaseFilter] = useState<'all' | PdcaPhase>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.actions.filter((a) => {
      const matchText =
        !q ||
        a.what.toLowerCase().includes(q) ||
        a.why.toLowerCase().includes(q) ||
        a.who.toLowerCase().includes(q) ||
        a.where.toLowerCase().includes(q) ||
        a.how.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'all' || a.status === statusFilter;
      const matchPhase = phaseFilter === 'all' || a.phase === phaseFilter;
      return matchText && matchStatus && matchPhase;
    });
  }, [state.actions, search, statusFilter, phaseFilter]);

  const filteredBudget = useMemo(
    () => filtered.reduce((sum, a) => sum + (Number(a.howMuch) || 0), 0),
    [filtered]
  );

  const hasActiveFilters = search.trim() !== '' || statusFilter !== 'all' || phaseFilter !== 'all';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {isPersonal ? '4. Plano de Ação 5W2H Pessoal' : '2. Plano de Ação 5W2H'}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Gerencie entregas, prazos, responsáveis, orçamento e status em tempo real.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateAction}
          className="no-print inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Nova Ação 5W2H
        </button>
      </div>

      {/* Barra de Filtros e Totalizador */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between no-print">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por ação, meta, responsável ou local..."
            aria-label="Buscar ações 5W2H"
            className="w-full pl-10 pr-4 py-2 text-sm bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | ActionStatus)}
            aria-label="Filtrar por status"
            className="text-sm px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">Todos os Status</option>
            <option value="Não iniciado">Não iniciado</option>
            <option value="Em andamento">Em andamento</option>
            <option value="Concluído">Concluído</option>
            <option value="Atrasado">Atrasado</option>
          </select>

          <select
            value={phaseFilter}
            onChange={(e) => setPhaseFilter(e.target.value as 'all' | PdcaPhase)}
            aria-label="Filtrar por fase PDCA"
            className="text-sm px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="all">Todas as Fases PDCA</option>
            {PHASE_ORDER.map((phase) => (
              <option key={phase} value={phase}>
                {PHASE_META[phase].letter} - {phase}
              </option>
            ))}
          </select>

          <div className="pl-2 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
            Total filtrado:{' '}
            <span className="font-mono font-bold text-indigo-700 dark:text-indigo-400 tabular-nums">
              {formatBRL(filteredBudget)}
            </span>
          </div>
        </div>
      </div>

      {/* Estado Vazio */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-10 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {hasActiveFilters
              ? 'Nenhuma ação encontrada com os filtros atuais.'
              : 'Nenhuma ação 5W2H cadastrada ainda.'}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {hasActiveFilters
              ? 'Tente ajustar a busca ou limpar os filtros selecionados.'
              : 'Crie uma ação diretamente aqui ou gere a partir de um item da Matriz SWOT.'}
          </p>
          <div className="pt-1 flex justify-center gap-2 no-print">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('all');
                  setPhaseFilter('all');
                }}
                className="px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
              >
                Limpar filtros
              </button>
            ) : (
              <button
                type="button"
                onClick={onCreateAction}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Criar primeira ação
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Tabela Desktop */}
          <div className="hidden md:block bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900/90 border-b border-slate-200 dark:border-slate-800 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <th className="py-3.5 px-4">What / Why &amp; Origem SWOT</th>
                    <th className="py-3.5 px-3">Who / Where</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">When</th>
                    <th className="py-3.5 px-3">How (Como)</th>
                    <th className="py-3.5 px-3 text-right whitespace-nowrap">How Much</th>
                    <th className="py-3.5 px-3 whitespace-nowrap">PDCA</th>
                    <th className="py-3.5 px-3">Status</th>
                    <th className="py-3.5 px-4 text-right no-print">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                  {filtered.map((action) => {
                    const swot = findSwotItem(state.swot, action.swotId);
                    const phaseMeta = PHASE_META[action.phase];

                    return (
                      <tr
                        key={action.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors align-top"
                      >
                        <td className="py-3.5 px-4 max-w-xs">
                          {swot && (
                            <p
                              className={`text-xs font-medium mb-1 leading-snug ${SWOT_META[swot.type].textColor}`}
                            >
                              {SWOT_META[swot.type].label}: {swot.text}
                            </p>
                          )}
                          <p className="font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                            {action.what}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                            <span className="font-medium text-slate-600 dark:text-slate-300">
                              Meta:
                            </span>{' '}
                            {action.why}
                          </p>
                        </td>

                        <td className="py-3.5 px-3 text-xs">
                          <p className="font-semibold text-slate-800 dark:text-slate-200">
                            {action.who || '—'}
                          </p>
                          <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                            {action.where || '—'}
                          </p>
                        </td>

                        <td className="py-3.5 px-3 text-xs font-mono text-slate-700 dark:text-slate-300 whitespace-nowrap tabular-nums">
                          {formatDateBR(action.when)}
                        </td>

                        <td className="py-3.5 px-3 text-xs text-slate-600 dark:text-slate-400 max-w-[220px] leading-relaxed">
                          {action.how || '—'}
                        </td>

                        <td className="py-3.5 px-3 text-xs font-mono font-semibold text-slate-900 dark:text-slate-100 text-right whitespace-nowrap tabular-nums">
                          {formatBRL(action.howMuch)}
                        </td>

                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <span className={`text-xs font-semibold ${phaseMeta.accentText}`}>
                            {action.phase}
                          </span>
                          <span className="text-xs text-slate-400 dark:text-slate-500 font-mono ml-1 tabular-nums">
                            #{action.cycle || 1}
                          </span>
                        </td>

                        <td className="py-3.5 px-3">
                          <select
                            value={action.status}
                            onChange={(e) =>
                              onQuickStatusChange(action.id, e.target.value as ActionStatus)
                            }
                            aria-label={`Status de ${action.what}`}
                            className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500 ${STATUS_META[action.status].selectBg}`}
                          >
                            <option value="Não iniciado">Não iniciado</option>
                            <option value="Em andamento">Em andamento</option>
                            <option value="Concluído">Concluído</option>
                            <option value="Atrasado">Atrasado</option>
                          </select>
                        </td>

                        <td className="py-3.5 px-4 text-right whitespace-nowrap no-print">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onEditAction(action)}
                              title="Editar ação"
                              aria-label="Editar ação"
                              className="p-2 text-slate-400 hover:text-indigo-700 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-lg transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteAction(action.id)}
                              title="Excluir ação"
                              aria-label="Excluir ação"
                              className="p-2 text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="bg-slate-50 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-800">
                  <tr>
                    <td
                      colSpan={4}
                      className="py-3 px-4 text-xs font-semibold text-slate-600 dark:text-slate-400 text-right"
                    >
                      Custo Total dos Itens Exibidos:
                    </td>
                    <td className="py-3 px-3 text-sm font-mono font-bold text-indigo-700 dark:text-indigo-400 text-right whitespace-nowrap tabular-nums">
                      {formatBRL(filteredBudget)}
                    </td>
                    <td colSpan={3} />
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Lista Mobile */}
          <div className="md:hidden space-y-4">
            {filtered.map((action) => {
              const swot = findSwotItem(state.swot, action.swotId);
              const phaseMeta = PHASE_META[action.phase];

              return (
                <article
                  key={action.id}
                  className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      {swot && (
                        <p
                          className={`text-xs font-medium mb-1 ${SWOT_META[swot.type].textColor}`}
                        >
                          {SWOT_META[swot.type].label} · {swot.text}
                        </p>
                      )}
                      <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                        {action.what}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        {action.why}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold whitespace-nowrap shrink-0 ${phaseMeta.accentText}`}
                    >
                      {action.phase} #{action.cycle || 1}
                    </span>
                  </div>

                  <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      <dt className="text-slate-400 dark:text-slate-500">Quem</dt>
                      <dd className="font-medium text-slate-800 dark:text-slate-200">
                        {action.who || '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-400 dark:text-slate-500">Prazo</dt>
                      <dd className="font-mono font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                        {formatDateBR(action.when)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-400 dark:text-slate-500">Onde</dt>
                      <dd className="text-slate-700 dark:text-slate-300">{action.where || '—'}</dd>
                    </div>
                    <div>
                      <dt className="text-slate-400 dark:text-slate-500">Custo</dt>
                      <dd className="font-mono font-semibold text-indigo-700 dark:text-indigo-400 tabular-nums">
                        {formatBRL(action.howMuch)}
                      </dd>
                    </div>
                  </dl>

                  {action.how && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <span className="font-medium text-slate-700 dark:text-slate-300">Como:</span>{' '}
                      {action.how}
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 no-print">
                    <select
                      value={action.status}
                      onChange={(e) =>
                        onQuickStatusChange(action.id, e.target.value as ActionStatus)
                      }
                      aria-label={`Status de ${action.what}`}
                      className={`text-xs font-semibold px-2.5 py-2 rounded-lg border ${STATUS_META[action.status].selectBg}`}
                    >
                      <option value="Não iniciado">Não iniciado</option>
                      <option value="Em andamento">Em andamento</option>
                      <option value="Concluído">Concluído</option>
                      <option value="Atrasado">Atrasado</option>
                    </select>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditAction(action)}
                        className="px-3 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 rounded-lg transition-colors cursor-pointer"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteAction(action.id)}
                        className="px-3 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60 rounded-lg transition-colors cursor-pointer"
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
