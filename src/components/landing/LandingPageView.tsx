import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Grid2x2,
  Lock,
  LogIn,
  LogOut,
  Menu,
  Moon,
  ShieldAlert,
  ShieldCheck,
  Sun,
  Unlock,
  User,
  X,
} from 'lucide-react';
import heroWorkspaceImg from '../../assets/images/hero_strategy_workspace_1797522283570.jpg';
import personalClarityImg from '../../assets/images/showcase_personal_clarity_1797522284272.jpg';
import consultativeSalesImg from '../../assets/images/showcase_consultative_sales_1797522285957.jpg';
import { useAuthAccess } from '../../contexts/AuthAccessContext';
import type { AppMode } from '../../types/strategy';
import {
  summarizeAccessPolicy,
  validateAccessRequestInput,
  type AccessInterest,
} from '../../utils/accessControl';

interface LandingPageViewProps {
  isDark: boolean;
  onToggleTheme: () => void;
  onEnterApp: (mode?: AppMode) => void;
  onOpenAdminPanel?: () => void;
}

const HOW_TO_USE_STEPS = [
  {
    number: '01',
    title: 'Escolha o ambiente certo na barra lateral',
    summary:
      'Alterne entre Análise Pessoal e Comercial & Vendas no seletor do topo da barra lateral. Cada modo mantém diagnósticos, roteiros, SWOT e ações completamente isolados.',
    tip: 'Comece no Modo Pessoal se quiser estruturar sua carreira ou rotina; use o Modo Comercial para preparar reuniões e contas de clientes.',
  },
  {
    number: '02',
    title: 'Identifique o perfil DISC e conduza o SPIN',
    summary:
      'Responda às 6 situações do Diagnóstico DISC para descobrir o perfil predominante (D, I, S ou C). Em seguida, avance para o Roteiro SPIN com perguntas calibradas e dicas específicas para cada perfil.',
    tip: 'Use a Matriz Comparativa 4×4 como consulta rápida para saber o que perguntar e o que evitar durante uma conversa.',
  },
  {
    number: '03',
    title: 'Converta descobertas em Matriz SWOT e 5W2H',
    summary:
      'No Modo Pessoal, clique em otimizar para enviar suas respostas DISC + SPIN direto para a SWOT. Depois, transforme cada ponto estratégico em ações 5W2H manualmente ou em segundos com IA (para contas liberadas).',
    tip: 'Classifique o impacto (Alto, Médio ou Baixo) na SWOT para priorizar primeiro as ações que movem o ponteiro.',
  },
  {
    number: '04',
    title: 'Acompanhe no PDCA e exporte os relatórios',
    summary:
      'No quadro PDCA, mova suas ações entre Planejar, Executar, Verificar e Agir, registrando metas e aprendizados. Com acesso liberado, exporte o pacote completo em Excel, CSV, Markdown ou PDF.',
    tip: 'Revise o Dashboard ao final de cada semana para enxergar itens sem ação vinculada e concluir ciclos PDCA.',
  },
] as const;

const METHODOLOGY_STEPS = [
  {
    number: '01',
    code: 'DISC',
    title: 'Diagnóstico Comportamental',
    role: 'Quem executa ou quem decide',
    input: '6 cenários práticos de decisão, ritmo e comunicação',
    output: 'Perfil dominante (D, I, S ou C), forças naturais e pontos cegos',
    description:
      'Mapeia o estilo de ação e comunicação — seja o seu próprio perfil na análise pessoal ou o perfil do cliente decisor em uma negociação consultiva.',
  },
  {
    number: '02',
    code: 'SPIN',
    title: 'Investigação Estruturada',
    role: 'O que realmente precisa mudar',
    input: 'Roteiro adaptado ao perfil DISC com dicas por etapa',
    output: 'Fatos da Situação, Problemas claros, Implicações e Necessidade de Solução',
    description:
      'Substitui perguntas genéricas por uma sequência lógica que traz clareza sobre o cenário atual, o custo de não agir e o ganho concreto da mudança.',
  },
  {
    number: '03',
    code: 'SWOT',
    title: 'Síntese Estratégica',
    role: 'Onde estão as alavancas e os riscos',
    input: 'Otimização direta das respostas DISC + SPIN ou cadastro manual',
    output: 'Forças, Fraquezas, Oportunidades e Ameaças classificadas por impacto',
    description:
      'Consolida tudo o que foi descoberto em uma matriz visual equilibrada entre fatores internos e externos, pronta para priorização.',
  },
  {
    number: '04',
    code: '5W2H',
    title: 'Plano de Ação Concreto',
    role: 'Como tirar a estratégia do papel',
    input: 'Itens da Matriz SWOT (cadastro manual ou geração automática com IA)',
    output: 'Ações com O quê, Por quê, Onde, Quando, Quem, Como e Quanto',
    description:
      'Transforma cada fator da SWOT em compromissos objetivos com prazo e critério claro — evitando que boas análises fiquem paradas.',
  },
  {
    number: '05',
    code: 'PDCA',
    title: 'Ciclo de Melhoria Contínua',
    role: 'Como garantir resultado sustentado',
    input: 'Ações ativas vinculadas ao plano 5W2H',
    output: 'Acompanhamento em Planejar, Executar, Verificar e Agir + novos ciclos',
    description:
      'Mantém o plano vivo após a primeira semana, registrando métricas de verificação, ajustes necessários e evolução real no dashboard.',
  },
] as const;

const MODE_SHOWCASE: Record<
  AppMode,
  {
    label: string;
    kicker: string;
    heading: string;
    summary: string;
    cta: string;
    image: string;
    imageAlt: string;
    caption: string;
    sequence: string[];
    highlights: string[];
  }
> = {
  personal: {
    label: 'Análise Pessoal & Carreira',
    kicker: 'Trilha guiada em 5 etapas conectadas',
    heading: 'Como usar para organizar carreira, rotina e metas individuais',
    summary:
      'Siga a barra de progresso no topo da tela: faça seu autodiagnóstico DISC, responda à reflexão SPIN e clique em otimizar para preencher SWOT, 5W2H e PDCA automaticamente.',
    cta: 'Abrir no Modo Pessoal',
    image: personalClarityImg,
    imageAlt: 'Ambiente organizado de planejamento pessoal com tablet e caderno estruturado',
    caption: 'Fluxo pessoal: 1. Autodiagnóstico DISC → 2. Reflexão SPIN → 3. SWOT → 4. 5W2H → 5. PDCA',
    sequence: ['1. Autodiagnóstico DISC', '2. Reflexão SPIN', '3. Matriz SWOT', '4. Plano 5W2H', '5. Ciclo PDCA'],
    highlights: [
      'Responda às 6 situações pessoais para descobrir seus pontos fortes e pontos de atenção.',
      'Anote fatos, gargalos e metas nas 4 etapas SPIN guiadas pelo seu perfil.',
      'Clique em otimizar para gerar automaticamente os fatores SWOT e ações iniciais.',
      'Acompanhe o avanço semanal no Dashboard Pessoal sem misturar com dados de clientes.',
    ],
  },
  commercial: {
    label: 'Comercial & Vendas Consultivas',
    kicker: 'Playbooks DISC × SPIN integrados à execução',
    heading: 'Como usar para preparar reuniões e conduzir contas B2B',
    summary:
      'Diagnostique rapidamente o perfil do decisor, selecione as melhores perguntas SPIN para a reunião, registre anotações ao vivo e transforme oportunidades em ações 5W2H.',
    cta: 'Abrir no Modo Comercial',
    image: consultativeSalesImg,
    imageAlt: 'Dois executivos analisando gráficos estratégicos em sala de reunião moderna',
    caption: 'Fluxo comercial: Diagnóstico do Cliente → Roteiro SPIN → Matriz 4×4 → SWOT & 5W2H → PDCA',
    sequence: ['Diagnóstico DISC', 'Roteiros SPIN', 'Matriz 4×4', 'SWOT & 5W2H', 'Dashboard Comercial'],
    highlights: [
      'Identifique o perfil comportamental do cliente e veja recomendações práticas de postura.',
      'Monte um roteiro SPIN individual por cliente com dicas contextuais por perfil × etapa.',
      'Consulte a Matriz Comparativa 4×4 antes de calls decisivas para evitar objeções comuns.',
      'Envie o roteiro direto para o plano 5W2H e acompanhe a execução comercial no PDCA.',
    ],
  },
};

const FAQ_ITEMS = [
  {
    q: 'Preciso criar conta para começar a usar a ferramenta?',
    a: 'Depende dos módulos liberados pelo administrador. No modo de trava parcial padrão, você explora o Diagnóstico DISC, Roteiros SPIN, Matriz SWOT e Dashboard sem cadastro; já o Plano 5W2H, Ciclo PDCA, IA e exportações exigem conta Google aprovada.',
  },
  {
    q: 'O que exige login e liberação do administrador?',
    a: 'Por padrão, Plano de Ação 5W2H, Ciclo PDCA, geração automática com IA e exportações (Excel, CSV, Markdown e PDF) exigem conta aprovada. O administrador também pode alterar quais módulos ficam livres ou travar todo o fluxo a qualquer momento.',
  },
  {
    q: 'Como peço a liberação do meu acesso completo?',
    a: 'Basta entrar com sua conta Google no formulário abaixo (ou direto dentro da ferramenta ao clicar em um módulo bloqueado) e enviar sua solicitação. Assim que o administrador aprovar, todos os recursos desbloqueiam automaticamente na tela.',
  },
  {
    q: 'Os dados do Modo Pessoal se misturam com os projetos Comerciais?',
    a: 'Não. Os dois modos funcionam de forma independente: diagnósticos, reflexões, roteiros de clientes, matriz SWOT e ações 5W2H/PDCA ficam salvos separadamente.',
  },
  {
    q: 'Onde ficam salvos os meus dados de planejamento?',
    a: 'Suas matrizes, ações e roteiros são salvos automaticamente no seu navegador conforme você trabalha. No Firebase ficam armazenados apenas os dados da sua conta e o status de liberação de acesso.',
  },
] as const;

export function LandingPageView({
  isDark,
  onToggleTheme,
  onEnterApp,
  onOpenAdminPanel,
}: LandingPageViewProps) {
  const {
    user,
    isAdmin,
    accessStatus,
    accessPolicy,
    myRequest,
    authBusy,
    authError,
    signInWithGoogle,
    signOutUser,
    submitAccessRequest,
  } = useAuthAccess();

  const policySummary = summarizeAccessPolicy(accessPolicy);

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState<AppMode>('personal');
  const [activeStepCode, setActiveStepCode] = useState<string>('DISC');
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [interest, setInterest] = useState<AccessInterest>('both');
  const [message, setMessage] = useState('');
  const [formErrors, setFormErrors] = useState<Record<string, string | undefined>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitFeedback, setSubmitFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (myRequest) {
      setName(myRequest.name || user?.displayName || '');
      setWhatsapp(myRequest.whatsapp || '');
      setInterest(myRequest.interest || 'both');
      setMessage(myRequest.message || '');
    } else if (user?.displayName && !name) {
      setName(user.displayName);
    }
  }, [myRequest, user?.displayName]);

  const currentShowcase = MODE_SHOWCASE[previewMode];
  const selectedStep =
    METHODOLOGY_STEPS.find((step) => step.code === activeStepCode) ?? METHODOLOGY_STEPS[0];

  const handleImageError = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  const handleAccessRequestSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validation = validateAccessRequestInput({ name, whatsapp, interest, message });
    setFormErrors(validation.errors);
    if (!validation.valid) return;

    setSubmitting(true);
    setSubmitFeedback(null);
    try {
      const res = await submitAccessRequest({ name, whatsapp, interest, message });
      if (!res.ok) {
        setFormErrors({ form: res.error || 'Não foi possível enviar sua solicitação.' });
      } else {
        setSubmitFeedback(
          'Solicitação enviada ao painel do administrador. Assim que for aprovada, a IA e as exportações serão liberadas automaticamente na sua conta.',
        );
      }
    } catch {
      setFormErrors({ form: 'Erro de comunicação ao registrar o pedido. Tente novamente.' });
    } finally {
      setSubmitting(false);
    }
  };

  const navLinks = [
    { href: '#como-usar', label: 'Como Usar' },
    { href: '#modos', label: 'Modos' },
    { href: '#metodologia', label: '5 Etapas' },
    { href: '#acesso', label: 'Acesso' },
    { href: '#contato', label: 'Solicitar' },
  ];

  return (
    <div
      id="inicio"
      className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-150"
    >
      {/* Top Bar Contract: strictly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-40 h-16 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-[1200px] mx-auto h-full px-5 sm:px-8 flex items-center justify-between gap-8">
          <a
            href="#inicio"
            className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            Hub Estratégico
          </a>

          <nav
            aria-label="Navegação do guia da ferramenta"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-slate-900 dark:hover:text-white underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {isAdmin && onOpenAdminPanel && (
              <button
                type="button"
                onClick={onOpenAdminPanel}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                Painel Admin
              </button>
            )}
            <button
              type="button"
              onClick={() => onEnterApp('personal')}
              className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Abrir Ferramenta
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={mobileNavOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'}
              aria-expanded={mobileNavOpen}
              className="md:hidden p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white rounded-lg border border-slate-200 dark:border-slate-800 cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="md:hidden bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-5 py-4 space-y-1 shadow-lg">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileNavOpen(false)}
                className="block py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400"
              >
                {link.label}
              </a>
            ))}
            {isAdmin && onOpenAdminPanel && (
              <button
                type="button"
                onClick={() => {
                  setMobileNavOpen(false);
                  onOpenAdminPanel();
                }}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 rounded-lg cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                Abrir Painel Admin
              </button>
            )}
          </div>
        )}
      </header>

      <main>
        {/* SECTION 1: HERO — Practical Overview */}
        <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-12 pb-16 lg:pt-18 lg:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-300 tracking-wide">
                Guia prático · DISC · SPIN · SWOT · 5W2H · PDCA
              </p>

              <h1
                className="font-display font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.08]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
              >
                Como usar o Hub Estratégico do diagnóstico à execução.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-[60ch]">
                Entenda em poucos minutos como conectar análise comportamental, investigação
                estruturada, matriz estratégica e plano de ação em um só fluxo — para sua carreira
                ou para atendimentos comerciais.
              </p>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={() => onEnterApp('personal')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Testar a Ferramenta Agora
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
                <a
                  href="#como-usar"
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white border border-slate-300 dark:border-slate-700 hover:border-slate-400 dark:hover:border-slate-600 rounded-lg transition-colors whitespace-nowrap"
                >
                  Ler o passo a passo
                </a>
              </div>

              <p className="pt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {policySummary.allManualLocked
                  ? 'Acesso exclusivo · Entre com Google e solicite aprovação do administrador'
                  : `Livre agora: ${policySummary.openItems.map((i) => i.shortLabel).join(', ')} · Sob aprovação: ${policySummary.lockedItems.map((i) => i.shortLabel).join(', ')}`}
              </p>
            </div>

            <div className="lg:col-span-6 flex">
              <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 min-h-[280px] sm:min-h-[360px] lg:h-full">
                {failedImages.hero ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950">
                    <Grid2x2 className="w-10 h-10 text-indigo-400 mb-3" />
                    <p className="font-display text-lg font-semibold text-white">
                      Hub Estratégico
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      DISC × SPIN + SWOT · 5W2H · PDCA
                    </p>
                  </div>
                ) : (
                  <img
                    src={heroWorkspaceImg}
                    alt="Mesa executiva moderna com notebook exibindo o painel analítico do Hub Estratégico"
                    referrerPolicy="no-referrer"
                    onError={() => handleImageError('hero')}
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/80 to-transparent pt-12 pb-5 px-5 sm:px-6">
                  <p className="text-xs font-semibold text-indigo-200">
                    Fluxo completo em um só painel
                  </p>
                  <p className="text-sm font-medium text-white mt-0.5">
                    Do perfil comportamental ao ciclo PDCA acompanhado em tempo real.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 4-column structural summary strip */}
          <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            <div>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                5 métodos
              </p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                DISC, SPIN, SWOT, 5W2H e PDCA operando em sequência
              </p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                2 ambientes
              </p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                Análise Pessoal e Comercial com históricos separados
              </p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                15 minutos
              </p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                Tempo médio para completar seu primeiro ciclo de análise
              </p>
            </div>
            <div>
              <p className="font-mono tabular-nums text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                4 formatos
              </p>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                Relatórios em Excel, CSV, Markdown e PDF para contas liberadas
              </p>
            </div>
          </div>
        </section>

        {/* SECTION 2: PRACTICAL STEP-BY-STEP HOW TO USE */}
        <section
          id="como-usar"
          className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-16 lg:py-24"
        >
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                Roteiro de primeiro uso
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                Como conduzir uma análise completa em 4 passos simples.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Você não precisa preencher tudo de uma vez. Siga esta ordem para aproveitar a
                integração automática entre as telas.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {HOW_TO_USE_STEPS.map((item) => (
                <article
                  key={item.number}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 p-6 sm:p-7 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <p className="font-mono tabular-nums text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      Passo {item.number}
                    </p>
                    <h3 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                  <p className="pt-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Dica prática · {item.tip}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 3: DUAL-MODE INTERACTIVE SHOWCASE */}
        <section
          id="modos"
          className="border-t border-slate-200 dark:border-slate-800 py-16 lg:py-24"
        >
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-slate-200 dark:border-slate-800">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  Dois modos de uso
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Escolha o contexto certo para cada momento.
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Explorar modos da plataforma"
                className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 self-start lg:self-auto shrink-0"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewMode === 'personal'}
                  onClick={() => setPreviewMode('personal')}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    previewMode === 'personal'
                      ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <User className="w-4 h-4 shrink-0" />
                  Análise Pessoal
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={previewMode === 'commercial'}
                  onClick={() => setPreviewMode('commercial')}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    previewMode === 'commercial'
                      ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Briefcase className="w-4 h-4 shrink-0" />
                  Comercial &amp; Vendas
                </button>
              </div>
            </div>

            <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {currentShowcase.kicker}
                  </p>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
                    {currentShowcase.heading}
                  </h3>
                  <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                    {currentShowcase.summary}
                  </p>

                  <ul className="space-y-3 pt-2">
                    {currentShowcase.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-200"
                      >
                        <Check
                          className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-500 dark:text-slate-400">
                    {currentShowcase.sequence.map((step, idx) => (
                      <span key={step} className="inline-flex items-center gap-2 whitespace-nowrap">
                        {idx > 0 && (
                          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                            →
                          </span>
                        )}
                        <span>{step}</span>
                      </span>
                    ))}
                  </div>
                  <div>
                    <button
                      type="button"
                      onClick={() => onEnterApp(previewMode)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 dark:bg-indigo-500 dark:hover:bg-indigo-400 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {currentShowcase.cta}
                      <ArrowUpRight className="w-4 h-4 shrink-0" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 flex">
                <div className="relative w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 min-h-[280px] sm:min-h-[340px] lg:h-full">
                  {failedImages[previewMode] ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-slate-900">
                      <p className="font-display text-lg font-semibold text-white">
                        {currentShowcase.label}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">{currentShowcase.caption}</p>
                    </div>
                  ) : (
                    <img
                      src={currentShowcase.image}
                      alt={currentShowcase.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() => handleImageError(previewMode)}
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/95 via-slate-950/65 to-transparent pt-10 pb-5 px-5">
                    <p className="text-xs font-medium text-slate-100">
                      {currentShowcase.caption}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 4: 5-STEP CONNECTED METHODOLOGY */}
        <section
          id="metodologia"
          className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-16 lg:py-24"
        >
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                Lógica das 5 etapas
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                Como cada metodologia alimenta a etapa seguinte.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                Clique em qualquer etapa abaixo para ver o que entra como informação e o que ela
                entrega pronta para o próximo módulo.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {METHODOLOGY_STEPS.map((step) => {
                const isSelected = step.code === selectedStep.code;
                return (
                  <button
                    key={step.code}
                    type="button"
                    onClick={() => setActiveStepCode(step.code)}
                    aria-pressed={isSelected}
                    className={`text-left p-5 rounded-xl border transition-colors cursor-pointer flex flex-col justify-between gap-4 ${
                      isSelected
                        ? 'bg-white dark:bg-slate-900 border-indigo-600 dark:border-indigo-400'
                        : 'bg-slate-50/70 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-mono tabular-nums text-xs font-semibold text-slate-400 dark:text-slate-500">
                          {step.number}.
                        </span>
                        <span
                          className={`font-mono text-xs font-bold ${
                            isSelected
                              ? 'text-indigo-600 dark:text-indigo-400'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {step.code}
                        </span>
                      </div>
                      <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        {step.title}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {step.role}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl bg-slate-50/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-2">
                <p className="font-mono text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  Etapa {selectedStep.number} · {selectedStep.code}
                </p>
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  {selectedStep.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {selectedStep.description}
                </p>
              </div>
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 lg:border-l lg:border-slate-200 lg:dark:border-slate-800 lg:pl-8">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    O que entra nesta etapa
                  </p>
                  <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {selectedStep.input}
                  </p>
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    O que alimenta a próxima etapa
                  </p>
                  <p className="text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                    {selectedStep.output}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 5: ACCESS LEVELS (NO PRICING — DYNAMIC LOCK TRANSPARENCY) */}
        <section
          id="acesso"
          className="border-t border-slate-200 dark:border-slate-800 py-16 lg:py-24"
        >
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 space-y-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                Níveis de acesso configurados
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                {policySummary.allManualLocked
                  ? 'Acesso controlado por conta Google aprovada.'
                  : 'Teste as etapas abertas e solicite liberação do fluxo completo.'}
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {policySummary.allManualLocked
                  ? 'O administrador ativou o bloqueio total do fluxo. Conecte sua conta Google abaixo para solicitar liberação imediata.'
                  : 'A plataforma opera com trava parcial gerenciada pelo administrador: você começa pelas etapas abertas no navegador e desbloqueia os demais módulos mediante aprovação.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <div className="flex items-center gap-2.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    <Unlock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {policySummary.allManualLocked
                        ? 'Modo fechado ativo no momento'
                        : 'Acesso aberto · sem cadastro obrigatório'}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      {policySummary.allManualLocked
                        ? 'Etapas abertas pausadas'
                        : 'Etapas liberadas para exploração'}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      {policySummary.allManualLocked
                        ? 'Todos os módulos do workspace estão protegidos até a aprovação da sua conta Google.'
                        : 'Disponível imediatamente ao abrir o Hub Estratégico nos modos Pessoal e Comercial.'}
                    </p>
                  </div>
                  <ul className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300">
                    {policySummary.openItems.length === 0 ? (
                      <li className="flex items-start gap-2.5 text-slate-500 dark:text-slate-400">
                        <Lock className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>
                          Guia de Uso público; acesso ao aplicativo liberado após aprovação do
                          administrador.
                        </span>
                      </li>
                    ) : (
                      policySummary.openItems.map((item) => (
                        <li key={item.key} className="flex items-start gap-2.5">
                          <Check
                            className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{item.label}</span>
                        </li>
                      ))
                    )}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => onEnterApp('personal')}
                  className="w-full py-2.5 px-4 rounded-lg text-sm font-semibold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white transition-colors cursor-pointer"
                >
                  {policySummary.allManualLocked
                    ? 'Abrir tela de acesso'
                    : 'Abrir ferramenta no modo aberto'}
                </button>
              </article>

              <article className="rounded-2xl border border-indigo-600 dark:border-indigo-400 bg-white dark:bg-slate-900 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="space-y-5">
                  <div className="flex items-center gap-2.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Acesso completo · conta Google aprovada pelo administrador</span>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                      Fluxo Estratégico Completo, IA e Exportações
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Desbloqueado automaticamente assim que o administrador aprova sua conta.
                    </p>
                  </div>
                  <ul className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800 text-sm text-slate-700 dark:text-slate-300">
                    {!policySummary.allManualLocked && (
                      <li className="flex items-start gap-2.5">
                        <Check
                          className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>Tudo do acesso aberto incluso</span>
                      </li>
                    )}
                    {policySummary.lockedItems.map((item) => (
                      <li key={item.key} className="flex items-start gap-2.5">
                        <Check
                          className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{item.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="#contato"
                  className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-lg text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white transition-colors"
                >
                  Solicitar liberação de acesso
                </a>
              </article>
            </div>
          </div>
        </section>

        {/* SECTION 6: USAGE FAQ + FIREBASE ACCESS REQUEST */}
        <section
          id="contato"
          className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-16 lg:py-24"
        >
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Left: Usage FAQ */}
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-2">
                <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                  Dúvidas sobre o uso
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Perguntas frequentes sobre acesso e funcionamento
                </h2>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 border-y border-slate-200 dark:border-slate-800">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div key={item.q} className="py-4">
                      <button
                        type="button"
                        onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="w-full flex items-center justify-between gap-4 text-left cursor-pointer py-1"
                      >
                        <span className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                          {item.q}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-150 ${
                            isOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-2.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed pr-6">
                          {item.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right: Firebase-backed Access Request Card */}
            <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900 p-6 sm:p-8 space-y-5">
              <div className="space-y-1.5">
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Solicitar liberação de IA e exportações
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Conecte sua conta Google para vincular o pedido diretamente ao painel de
                  aprovação do administrador.
                </p>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 px-4 py-3 text-xs text-rose-700 dark:text-rose-300"
                >
                  {authError}
                </div>
              )}

              {!user ? (
                <div className="space-y-4 pt-2">
                  <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950/60 p-4 space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    <p className="font-semibold text-slate-900 dark:text-white">
                      Etapa 1 de 2 · Identifique sua conta Google
                    </p>
                    <p>
                      Usamos seu login Google apenas para confirmar sua identidade e liberar os
                      recursos avançados assim que o administrador aprovar seu pedido.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void signInWithGoogle()}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <LogIn className="w-4 h-4 shrink-0" />
                    {authBusy ? 'Conectando com Google...' : 'Entrar com Google para solicitar acesso'}
                  </button>
                </div>
              ) : accessStatus === 'approved' ? (
                <div className="space-y-4 pt-1" role="status">
                  <div className="flex items-start gap-3 rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 p-4">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <div className="space-y-1 text-sm">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {isAdmin
                          ? 'Conta de Administrador ativa'
                          : 'Seu acesso completo já está liberado'}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {user.email} · Geração com IA e todas as exportações habilitadas.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onEnterApp('personal')}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Abrir Ferramenta
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>
                    {isAdmin && onOpenAdminPanel && (
                      <button
                        type="button"
                        onClick={onOpenAdminPanel}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <ShieldCheck className="w-4 h-4 shrink-0" />
                        Abrir Painel Admin
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void signOutUser()}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sair
                    </button>
                  </div>
                </div>
              ) : accessStatus === 'blocked' ? (
                <div className="space-y-4 pt-1">
                  <div className="flex items-start gap-3 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 p-4">
                    <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                    <div className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        Acesso suspenso pelo administrador
                      </p>
                      <p>
                        A conta <strong>{user.email}</strong> está bloqueada para IA e exportações.
                        O modo manual da ferramenta continua acessível normalmente.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void signOutUser()}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:underline cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Trocar de conta Google
                  </button>
                </div>
              ) : (
                <form onSubmit={handleAccessRequestSubmit} noValidate className="space-y-4">
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20 px-4 py-3 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                      <span className="text-slate-700 dark:text-slate-200 truncate">
                        Conectado como <strong>{user.email}</strong> · Aguardando aprovação
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void signOutUser()}
                      className="text-slate-500 hover:text-slate-900 dark:hover:text-white underline shrink-0 cursor-pointer"
                    >
                      Sair
                    </button>
                  </div>

                  {submitFeedback && (
                    <div
                      role="status"
                      className="rounded-lg border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-3 text-xs text-emerald-800 dark:text-emerald-300"
                    >
                      {submitFeedback}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="guide-name"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Nome completo
                    </label>
                    <input
                      id="guide-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (formErrors.name) setFormErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      placeholder="Ex.: Ana Paula Mendes"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 dark:focus:border-indigo-400"
                    />
                    {formErrors.name && (
                      <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {formErrors.name}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="guide-whatsapp"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        WhatsApp (opcional)
                      </label>
                      <input
                        id="guide-whatsapp"
                        type="tel"
                        value={whatsapp}
                        onChange={(e) => {
                          setWhatsapp(e.target.value);
                          if (formErrors.whatsapp)
                            setFormErrors((prev) => ({ ...prev, whatsapp: undefined }));
                        }}
                        placeholder="(11) 99999-9999"
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 dark:focus:border-indigo-400"
                      />
                      {formErrors.whatsapp && (
                        <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                          {formErrors.whatsapp}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="guide-interest"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Foco principal de uso
                      </label>
                      <select
                        id="guide-interest"
                        value={interest}
                        onChange={(e) => setInterest(e.target.value as AccessInterest)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 focus:outline-none focus:border-indigo-600 dark:focus:border-indigo-400"
                      >
                        <option value="both">Análise Pessoal + Comercial</option>
                        <option value="personal">Análise Pessoal &amp; Carreira</option>
                        <option value="commercial">Comercial &amp; Vendas Consultivas</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="guide-message"
                      className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                    >
                      Como pretende usar a ferramenta (opcional)
                    </label>
                    <textarea
                      id="guide-message"
                      rows={2}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Ex.: Planejamento pessoal, sessões de mentoria ou equipe de vendas"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-indigo-600 dark:focus:border-indigo-400"
                    />
                    {formErrors.message && (
                      <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                        {formErrors.message}
                      </p>
                    )}
                  </div>

                  {formErrors.form && (
                    <p role="alert" className="text-xs text-rose-600 dark:text-rose-400">
                      {formErrors.form}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3 px-5 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {submitting
                      ? 'Enviando solicitação...'
                      : myRequest?.status === 'pending'
                        ? 'Atualizar solicitação de acesso'
                        : 'Enviar solicitação de liberação'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>

        {/* FINAL CTA BAND */}
        <section className="border-t border-slate-200 dark:border-slate-800 py-14 lg:py-18">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl space-y-2">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Pronto para começar sua primeira análise guiada?
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300">
                Entre agora na ferramenta e explore os dois ambientes com exemplos interativos.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onEnterApp('personal')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Abrir o Hub Estratégico
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </section>
      </main>

      {/* QUIET FOOTER */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-8">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-display font-bold text-slate-900 dark:text-slate-100">
              Hub Estratégico
            </span>
            <span aria-hidden="true">·</span>
            <span>Guia Prático · DISC · SPIN · SWOT · 5W2H · PDCA</span>
          </div>

          <div className="flex flex-wrap items-center gap-5">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              {isDark ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  Modo Claro
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  Modo Escuro
                </>
              )}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
