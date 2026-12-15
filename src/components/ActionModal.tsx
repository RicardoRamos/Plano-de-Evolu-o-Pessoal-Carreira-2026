import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import {
  SWOT_META,
  SWOT_QUADRANTS,
  type Action5W2H,
  type ActionStatus,
  type PdcaPhase,
  type StrategyState,
  type SwotQuadrant,
} from '../types/strategy';

export interface ActionFormData {
  swotId: string;
  swotType: SwotQuadrant | '';
  what: string;
  why: string;
  where: string;
  when: string;
  who: string;
  how: string;
  howMuch: number;
  status: ActionStatus;
  phase: PdcaPhase;
}

interface ActionModalProps {
  isOpen: boolean;
  swot: StrategyState['swot'];
  editingAction: Action5W2H | null;
  prefillSwot: { swotType: SwotQuadrant; swotId: string } | null;
  onClose: () => void;
  onSave: (data: ActionFormData, existingId?: string) => void;
}

export function ActionModal({
  isOpen,
  swot,
  editingAction,
  prefillSwot,
  onClose,
  onSave,
}: ActionModalProps) {
  const [swotSelection, setSwotSelection] = useState('');
  const [what, setWhat] = useState('');
  const [why, setWhy] = useState('');
  const [where, setWhere] = useState('');
  const [when, setWhen] = useState('');
  const [who, setWho] = useState('');
  const [how, setHow] = useState('');
  const [howMuch, setHowMuch] = useState('');
  const [status, setStatus] = useState<ActionStatus>('Não iniciado');
  const [phase, setPhase] = useState<PdcaPhase>('Plan');

  useEffect(() => {
    if (!isOpen) return;

    if (editingAction) {
      setSwotSelection(
        editingAction.swotId && editingAction.swotType
          ? `${editingAction.swotType}|${editingAction.swotId}`
          : ''
      );
      setWhat(editingAction.what);
      setWhy(editingAction.why);
      setWhere(editingAction.where);
      setWhen(editingAction.when);
      setWho(editingAction.who);
      setHow(editingAction.how);
      setHowMuch(String(editingAction.howMuch ?? 0));
      setStatus(editingAction.status);
      setPhase(editingAction.phase);
    } else {
      setSwotSelection(
        prefillSwot ? `${prefillSwot.swotType}|${prefillSwot.swotId}` : ''
      );
      setWhat('');
      setWhy('');
      setWhere('');
      setWhen('');
      setWho('');
      setHow('');
      setHowMuch('');
      setStatus('Não iniciado');
      setPhase('Plan');
    }
  }, [isOpen, editingAction, prefillSwot]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const [rawType, rawId] = swotSelection ? swotSelection.split('|') : ['', ''];
    onSave(
      {
        swotType: (rawType as SwotQuadrant) || '',
        swotId: rawId || '',
        what: what.trim(),
        why: why.trim(),
        where: where.trim(),
        when,
        who: who.trim(),
        how: how.trim(),
        howMuch: parseFloat(howMuch) || 0,
        status,
        phase,
      },
      editingAction?.id
    );
  };

  const fieldClasses =
    'w-full text-sm px-3 py-2 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500';

  return (
    <div
      className="fixed inset-0 bg-slate-900/60 dark:bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4 no-print"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-action-title"
    >
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <h3
            id="modal-action-title"
            className="text-base font-bold text-slate-900 dark:text-slate-100"
          >
            {editingAction ? 'Editar Ação 5W2H' : 'Nova Ação 5W2H'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="action-swot"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Origem SWOT (Item vinculado ou ação livre)
              </label>
              <select
                id="action-swot"
                value={swotSelection}
                onChange={(e) => setSwotSelection(e.target.value)}
                className={fieldClasses}
              >
                <option value="">Sem vínculo direto (Ação livre)</option>
                {SWOT_QUADRANTS.map((quadrant) =>
                  swot[quadrant].length > 0 ? (
                    <optgroup key={quadrant} label={SWOT_META[quadrant].plural}>
                      {swot[quadrant].map((item) => (
                        <option key={item.id} value={`${quadrant}|${item.id}`}>
                          [{SWOT_META[quadrant].label}] {item.text}
                        </option>
                      ))}
                    </optgroup>
                  ) : null
                )}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="action-what"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                What (O quê?) *
              </label>
              <input
                id="action-what"
                type="text"
                required
                value={what}
                onChange={(e) => setWhat(e.target.value)}
                placeholder="Ex: Implantar triagem automática no WhatsApp"
                className={fieldClasses}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="action-why"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Why (Por quê? / Meta) *
              </label>
              <input
                id="action-why"
                type="text"
                required
                value={why}
                onChange={(e) => setWhy(e.target.value)}
                placeholder="Ex: Reduzir tempo de resposta de 2h para menos de 2 min"
                className={fieldClasses}
              />
            </div>

            <div>
              <label
                htmlFor="action-where"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Where (Onde?)
              </label>
              <input
                id="action-where"
                type="text"
                value={where}
                onChange={(e) => setWhere(e.target.value)}
                placeholder="Ex: WhatsApp Business / CRM"
                className={fieldClasses}
              />
            </div>

            <div>
              <label
                htmlFor="action-when"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                When (Quando? / Prazo)
              </label>
              <input
                id="action-when"
                type="date"
                value={when}
                onChange={(e) => setWhen(e.target.value)}
                className={`${fieldClasses} font-mono`}
              />
            </div>

            <div>
              <label
                htmlFor="action-who"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Who (Quem? / Responsável)
              </label>
              <input
                id="action-who"
                type="text"
                value={who}
                onChange={(e) => setWho(e.target.value)}
                placeholder="Ex: Ana Paula (Comercial)"
                className={fieldClasses}
              />
            </div>

            <div>
              <label
                htmlFor="action-howMuch"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                How Much (Quanto custa? R$)
              </label>
              <input
                id="action-howMuch"
                type="number"
                step="0.01"
                min="0"
                value={howMuch}
                onChange={(e) => setHowMuch(e.target.value)}
                placeholder="0.00"
                className={`${fieldClasses} font-mono`}
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="action-how"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                How (Como?)
              </label>
              <textarea
                id="action-how"
                rows={2}
                value={how}
                onChange={(e) => setHow(e.target.value)}
                placeholder="Etapas, ferramentas ou método de execução..."
                className={fieldClasses}
              />
            </div>

            <div>
              <label
                htmlFor="action-status"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Status
              </label>
              <select
                id="action-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ActionStatus)}
                className={fieldClasses}
              >
                <option value="Não iniciado">Não iniciado</option>
                <option value="Em andamento">Em andamento</option>
                <option value="Concluído">Concluído</option>
                <option value="Atrasado">Atrasado</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="action-phase"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Fase PDCA
              </label>
              <select
                id="action-phase"
                value={phase}
                onChange={(e) => setPhase(e.target.value as PdcaPhase)}
                className={fieldClasses}
              >
                <option value="Plan">Plan (Planejar)</option>
                <option value="Do">Do (Executar)</option>
                <option value="Check">Check (Checar)</option>
                <option value="Act">Act (Agir)</option>
              </select>
            </div>
          </div>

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
              Salvar Ação
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
