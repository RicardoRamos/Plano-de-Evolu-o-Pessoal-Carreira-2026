import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { Action5W2H, PdcaPhase } from '../types/strategy';

export interface PdcaUpdatePayload {
  phase: PdcaPhase;
  kpiTarget: string;
  kpiActual: string;
  checkNotes: string;
  actNotes: string;
}

interface PdcaModalProps {
  action: Action5W2H | null;
  onClose: () => void;
  onSave: (id: string, payload: PdcaUpdatePayload) => void;
}

export function PdcaModal({ action, onClose, onSave }: PdcaModalProps) {
  const [phase, setPhase] = useState<PdcaPhase>('Plan');
  const [kpiTarget, setKpiTarget] = useState('');
  const [kpiActual, setKpiActual] = useState('');
  const [checkNotes, setCheckNotes] = useState('');
  const [actNotes, setActNotes] = useState('');

  useEffect(() => {
    if (!action) return;
    setPhase(action.phase);
    setKpiTarget(action.kpiTarget || '');
    setKpiActual(action.kpiActual || '');
    setCheckNotes(action.checkNotes || '');
    setActNotes(action.actNotes || '');
  }, [action]);

  useEffect(() => {
    if (!action) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [action, onClose]);

  if (!action) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSave(action.id, {
      phase,
      kpiTarget: kpiTarget.trim(),
      kpiActual: kpiActual.trim(),
      checkNotes: checkNotes.trim(),
      actNotes: actNotes.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 dark:bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-pdca-title"
    >
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3
              id="modal-pdca-title"
              className="text-base font-bold text-slate-900 dark:text-slate-100"
            >
              Registro do Ciclo PDCA
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              {action.what}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="pdca-phase"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Fase Atual
              </label>
              <select
                id="pdca-phase"
                value={phase}
                onChange={(e) => setPhase(e.target.value as PdcaPhase)}
                className="w-full text-sm px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="Plan">Plan (Planejar)</option>
                <option value="Do">Do (Executar)</option>
                <option value="Check">Check (Checar)</option>
                <option value="Act">Act (Agir)</option>
              </select>
            </div>
            <div>
              <label
                htmlFor="pdca-cycle"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Ciclo Atual
              </label>
              <input
                id="pdca-cycle"
                type="text"
                readOnly
                value={`Ciclo #${action.cycle || 1}`}
                className="w-full text-sm px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-mono font-semibold"
              />
            </div>
          </div>

          <div className="p-4 rounded-lg bg-indigo-50/50 dark:bg-indigo-950/35 border border-indigo-100 dark:border-indigo-900/60 space-y-3">
            <p className="text-xs font-bold text-indigo-950 dark:text-indigo-200">
              Indicador / KPI (Meta vs. Resultado Atual)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="pdca-kpi-target"
                  className="block text-xs font-medium text-indigo-900 dark:text-indigo-300 mb-1"
                >
                  Meta do KPI
                </label>
                <input
                  id="pdca-kpi-target"
                  type="text"
                  value={kpiTarget}
                  onChange={(e) => setKpiTarget(e.target.value)}
                  placeholder="Ex: < 2 min de resposta"
                  className="w-full text-xs px-3 py-2 border border-indigo-200 dark:border-indigo-800/70 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label
                  htmlFor="pdca-kpi-actual"
                  className="block text-xs font-medium text-indigo-900 dark:text-indigo-300 mb-1"
                >
                  Resultado Atual
                </label>
                <input
                  id="pdca-kpi-actual"
                  type="text"
                  value={kpiActual}
                  onChange={(e) => setKpiActual(e.target.value)}
                  placeholder="Ex: 1 min 30s medidos"
                  className="w-full text-xs px-3 py-2 border border-indigo-200 dark:border-indigo-800/70 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-900/60">
            <label
              htmlFor="pdca-check"
              className="block text-xs font-bold text-amber-950 dark:text-amber-200 mb-1.5"
            >
              Check — O que funcionou / Desvios encontrados
            </label>
            <textarea
              id="pdca-check"
              rows={2}
              value={checkNotes}
              onChange={(e) => setCheckNotes(e.target.value)}
              placeholder="Registre evidências, gargalos ou desvios em relação à meta..."
              className="w-full text-xs px-3 py-2 border border-amber-200 dark:border-amber-800/70 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div className="p-4 rounded-lg bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200/70 dark:border-emerald-900/60">
            <label
              htmlFor="pdca-act"
              className="block text-xs font-bold text-emerald-950 dark:text-emerald-200 mb-1.5"
            >
              Act — Ação Corretiva ou Padronização
            </label>
            <textarea
              id="pdca-act"
              rows={2}
              value={actNotes}
              onChange={(e) => setActNotes(e.target.value)}
              placeholder="Descreva o que será padronizado ou corrigido no próximo ciclo..."
              className="w-full text-xs px-3 py-2 border border-emerald-200 dark:border-emerald-800/70 rounded-lg bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {action.history && action.history.length > 0 && (
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
              <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                Histórico de Ciclos Anteriores
              </p>
              <ul className="divide-y divide-slate-100 dark:divide-slate-800 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60">
                {action.history.map((h) => (
                  <li
                    key={`${h.cycle}-${h.date}`}
                    className="p-3 text-xs text-slate-600 dark:text-slate-400 space-y-0.5"
                  >
                    <p className="font-semibold text-slate-800 dark:text-slate-200 font-mono">
                      Ciclo #{h.cycle} · {h.date}
                    </p>
                    <p>
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        Resultado:
                      </span>{' '}
                      {h.kpiActual || '—'}
                    </p>
                    <p>
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        Aprendizado:
                      </span>{' '}
                      {h.actNotes || '—'}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 rounded-lg transition-colors cursor-pointer"
            >
              Salvar PDCA
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
