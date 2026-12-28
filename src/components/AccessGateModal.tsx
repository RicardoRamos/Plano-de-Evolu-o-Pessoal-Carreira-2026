import { useEffect, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  Clock,
  Lock,
  LogIn,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useAuthAccess } from '../contexts/AuthAccessContext';
import {
  GATED_FEATURE_INFO,
  summarizeAccessPolicy,
  validateAccessRequestInput,
  type AccessInterest,
  type GatedFeature,
} from '../utils/accessControl';

interface AccessGateModalProps {
  isOpen: boolean;
  feature: GatedFeature | null;
  onClose: () => void;
  onOpenGuide: () => void;
  onOpenAdminPanel?: () => void;
}

export function AccessGateModal({
  isOpen,
  feature,
  onClose,
  onOpenGuide,
  onOpenAdminPanel,
}: AccessGateModalProps) {
  const {
    user,
    isAdmin,
    accessStatus,
    accessPolicy,
    permissions,
    hasCustomUserPolicy,
    myRequest,
    authBusy,
    authError,
    clearAuthError,
    signInWithGoogle,
    signOutUser,
    submitAccessRequest,
  } = useAuthAccess();

  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [interest, setInterest] = useState<AccessInterest>('both');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [requestSaved, setRequestSaved] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setFormError(null);
    setRequestSaved(false);
    clearAuthError();
  }, [isOpen, clearAuthError]);

  useEffect(() => {
    if (!isOpen) return;
    setName(myRequest?.name || user?.displayName || '');
    setWhatsapp(myRequest?.whatsapp || '');
    setInterest(myRequest?.interest || 'both');
    setMessage(myRequest?.message || '');
  }, [isOpen, myRequest, user?.uid, user?.displayName]);

  if (!isOpen) return null;

  const featureMeta = feature ? GATED_FEATURE_INFO[feature] : null;
  const effectivePolicySummary = summarizeAccessPolicy(
    hasCustomUserPolicy ? permissions : accessPolicy,
  );
  const policySummary = effectivePolicySummary;
  const openListText = policySummary.openItems.map((i) => i.shortLabel).join(', ');
  const lockedListText = policySummary.lockedItems.map((i) => i.shortLabel).join(', ');

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validation = validateAccessRequestInput({ name, whatsapp, interest, message });
    if (!validation.valid) {
      setFormError(Object.values(validation.errors)[0] ?? 'Revise os campos preenchidos.');
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      const result = await submitAccessRequest({ name, whatsapp, interest, message });
      if (!result.ok) {
        setFormError(result.error ?? 'Não foi possível enviar a solicitação.');
      } else {
        setRequestSaved(true);
      }
    } catch {
      setFormError('Erro ao salvar sua solicitação. Tente novamente em instantes.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="access-gate-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <Lock className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <h2
              id="access-gate-title"
              className="font-display text-base font-bold text-slate-900 dark:text-white truncate"
            >
              {featureMeta ? featureMeta.title : 'Conta e Liberação de Acesso'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de acesso"
            className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
          {featureMeta && (
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {featureMeta.description}
            </p>
          )}

          {authError && (
            <div
              role="alert"
              className="rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 px-4 py-3 text-xs text-rose-700 dark:text-rose-300"
            >
              {authError}
            </div>
          )}

          {/* Estado 1: Visitante não autenticado */}
          {accessStatus === 'guest' && (
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                <p className="font-semibold text-slate-900 dark:text-white">
                  {policySummary.allManualLocked
                    ? 'Acesso exclusivo para contas aprovadas'
                    : 'Como funciona o acesso configurado'}
                </p>
                {policySummary.allManualLocked ? (
                  <p>
                    O administrador configurou a plataforma no modo fechado. Entre com sua conta
                    Google e solicite a liberação para utilizar todo o fluxo estratégico.
                  </p>
                ) : (
                  <>
                    {openListText && <p>Livre agora · {openListText}.</p>}
                    {lockedListText && <p>Requer conta aprovada · {lockedListText}.</p>}
                  </>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void signInWithGoogle()}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LogIn className="w-4 h-4 shrink-0" />
                  {authBusy ? 'Conectando...' : 'Entrar com Google'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenGuide();
                  }}
                  className="px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Ver guia de uso
                </button>
              </div>
            </div>
          )}

          {/* Estado 2: Autenticado e Aprovado */}
          {accessStatus === 'approved' && user && (
            <div className="space-y-4">
              <div
                className={`flex items-start gap-3 rounded-xl border p-4 ${
                  hasCustomUserPolicy && !isAdmin
                    ? 'border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/70 dark:bg-indigo-950/30'
                    : 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30'
                }`}
              >
                {isAdmin ? (
                  <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                ) : hasCustomUserPolicy ? (
                  <Lock className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                ) : (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1 text-sm">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {isAdmin
                      ? 'Conta de Administrador ativa'
                      : hasCustomUserPolicy
                        ? 'Acesso personalizado pelo administrador'
                        : 'Acesso completo liberado'}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {user.email} ·{' '}
                    {isAdmin
                      ? 'Acesso total aos módulos e permissão para gerenciar pedidos, usuários e travas.'
                      : hasCustomUserPolicy
                        ? `${openListText ? `Liberado: ${openListText}.` : 'Nenhuma etapa liberada.'}${lockedListText ? ` Travado: ${lockedListText}.` : ''}`
                        : 'Todos os módulos (DISC, SPIN, SWOT, 5W2H, PDCA), IA e exportações ativos.'}
                  </p>
                </div>
              </div>

              {isAdmin && onOpenAdminPanel && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAdminPanel();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 rounded-lg transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  Abrir Painel Admin (Pedidos, Usuários e Travas)
                </button>
              )}

              <div className="flex items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sair da conta
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className={
                    isAdmin && onOpenAdminPanel
                      ? 'px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer'
                      : 'px-4 py-2 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors cursor-pointer'
                  }
                >
                  Continuar na ferramenta
                </button>
              </div>
            </div>
          )}

          {/* Estado 3: Autenticado e Bloqueado */}
          {accessStatus === 'blocked' && user && (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 p-4">
                <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Acesso suspenso pelo administrador
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    A conta <strong>{user.email}</strong> não está autorizada para acessar os
                    recursos protegidos no momento.
                    {!policySummary.allManualLocked &&
                      ' Os módulos abertos ao público continuam disponíveis.'}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Trocar de conta
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 rounded-lg cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            </div>
          )}

          {/* Estado 4: Autenticado e Aguardando Aprovação */}
          {accessStatus === 'pending' && user && (
            <div className="space-y-4">
              <div className="flex items-start gap-3 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-4">
                <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Aguardando liberação do administrador
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Conectado como <strong>{user.email}</strong>. Assim que o administrador aprovar
                    sua conta, todos os módulos bloqueados, IA e exportações são liberados
                    automaticamente nesta tela.
                  </p>
                </div>
              </div>

              {requestSaved || myRequest?.status === 'pending' ? (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <p className="font-semibold text-slate-900 dark:text-white">
                    Solicitação registrada no painel do administrador
                  </p>
                  <p>
                    Nome: {myRequest?.name || name} · Foco:{' '}
                    {myRequest?.interest === 'personal'
                      ? 'Análise Pessoal'
                      : myRequest?.interest === 'commercial'
                        ? 'Comercial & Vendas'
                        : 'Pessoal + Comercial'}
                  </p>
                  <p>Você pode continuar editando sua análise manualmente enquanto aguarda.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Enviar pedido de liberação para o administrador
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="gate-name"
                        className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                      >
                        Seu nome
                      </label>
                      <input
                        id="gate-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Nome completo"
                        className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="gate-whatsapp"
                        className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                      >
                        WhatsApp (opcional)
                      </label>
                      <input
                        id="gate-whatsapp"
                        type="tel"
                        value={whatsapp}
                        onChange={(e) => setWhatsapp(e.target.value)}
                        placeholder="(11) 99999-9999"
                        className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-600"
                      />
                    </div>
                  </div>
                  <div>
                    <label
                      htmlFor="gate-interest"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                    >
                      Como pretende usar a ferramenta
                    </label>
                    <select
                      id="gate-interest"
                      value={interest}
                      onChange={(e) => setInterest(e.target.value as AccessInterest)}
                      className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-600"
                    >
                      <option value="both">Análise Pessoal + Comercial</option>
                      <option value="personal">Análise Pessoal &amp; Carreira</option>
                      <option value="commercial">Comercial &amp; Vendas Consultivas</option>
                    </select>
                  </div>
                  <div>
                    <label
                      htmlFor="gate-message"
                      className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1"
                    >
                      Observação rápida (opcional)
                    </label>
                    <textarea
                      id="gate-message"
                      rows={2}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Ex.: Uso individual, mentoria ou equipe comercial"
                      className="w-full px-3 py-2 text-sm rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-600"
                    />
                  </div>
                  {formError && (
                    <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                      {formError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                  >
                    {submitting ? 'Enviando pedido...' : 'Enviar pedido de liberação'}
                  </button>
                </form>
              )}

              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sair da conta
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs font-medium text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
                >
                  Continuar no modo manual
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
