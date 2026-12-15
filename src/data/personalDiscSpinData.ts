import {
  DIAGNOSTIC_QUESTIONS,
  DISC_PROFILES,
  SPIN_META,
} from './discSpinData';
import type {
  DiagnosticQuestion,
  DiscKey,
  DiscProfile,
  SpinCode,
} from '../types/discSpin';
import type { AppMode } from '../types/strategy';

export const PERSONAL_SPIN_META: Record<
  SpinCode,
  { code: SpinCode; shortName: string; fullName: string; description: string }
> = {
  S: {
    code: 'S',
    shortName: 'Situação',
    fullName: 'Situação Atual',
    description:
      'Mapear sua rotina, energia, resultados atuais e pontos fortes já ativos no seu momento de vida ou carreira.',
  },
  P: {
    code: 'P',
    shortName: 'Problema',
    fullName: 'Problemas e Travas',
    description:
      'Identificar gargalos reais, hábitos que drenam energia e pontos cegos que impedem seu próximo nível.',
  },
  I: {
    code: 'I',
    shortName: 'Implicação',
    fullName: 'Implicações',
    description:
      'Enxergar o custo emocional, profissional ou financeiro de manter esses bloqueios nos próximos 6 a 12 meses.',
  },
  N: {
    code: 'N',
    shortName: 'Solução',
    fullName: 'Necessidade de Evolução',
    description:
      'Desenhar o cenário ideal desejado e traduzir clareza em prioridades concretas para SWOT, 5W2H e PDCA.',
  },
};

export interface PersonalProfileSwotSeed {
  strength: string;
  weakness: string;
  opportunity: string;
  threat: string;
  cadenceTip: string;
  actionPrefix: string;
  kpiStyle: string;
}

export const PERSONAL_PROFILE_SWOT_SEEDS: Record<DiscKey, PersonalProfileSwotSeed> = {
  D: {
    strength:
      'Alta capacidade de decisão, foco em metas desafiadoras e coragem para assumir responsabilidade por resultados',
    weakness:
      'Tendência à impaciência com processos longos, sobrecarga por centralização e pouca pausa para revisar detalhes',
    opportunity:
      'Liderar projetos de alto impacto delegando rotinas operacionais para multiplicar alavancagem pessoal',
    threat:
      'Desgaste acelerado (burnout) ou atritos de comunicação ao acelerar sem alinhar expectativas ao redor',
    cadenceTip: 'Sprints curtos de 14 dias com indicadores claros e revisão objetiva toda sexta-feira',
    actionPrefix: 'Executar sprint focado',
    kpiStyle: 'Meta objetiva e mensurável em ciclos quinzenais',
  },
  I: {
    strength:
      'Facilidade para engajar pessoas, comunicar ideias com clareza, criar conexões estratégicas e gerar otimismo',
    weakness:
      'Dispersão com múltiplas iniciativas simultâneas e dificuldade de manter constância após a fase inicial de empolgação',
    opportunity:
      'Construir rede de parcerias, visibilidade profissional e projetos colaborativos de alto reconhecimento',
    threat:
      'Comprometer credibilidade ao assumir promessas demais sem um sistema visual de acompanhamento e fechamento',
    cadenceTip: 'Blocos curtos com check-in semanal junto a um parceiro de prestação de contas e quadro visual',
    actionPrefix: 'Estruturar rotina com marco visível',
    kpiStyle: 'Entregas semanais concluídas e celebradas com visibilidade clara',
  },
  S: {
    strength:
      'Consistência exemplar, escuta ativa, inteligência relacional e capacidade de sustentar rotinas confiáveis no longo prazo',
    weakness:
      'Resistência a mudanças bruscas, dificuldade em dizer não e adiamento de conversas ou decisões desconfortáveis',
    opportunity:
      'Evoluir em transições planejadas passo a passo, consolidando autoridade serena e confiança duradoura',
    threat:
      'Estagnação na zona de conforto ou absorção silenciosa de demandas alheias que atrasam suas próprias prioridades',
    cadenceTip: 'Passos incrementais e previsíveis em agenda fixa semanal, evitando rupturas bruscas',
    actionPrefix: 'Implementar evolução gradual',
    kpiStyle: 'Constância semanal sustentável com proteção de blocos pessoais',
  },
  C: {
    strength:
      'Rigor analítico, alto padrão de qualidade, organização sistêmica e tomada de decisão baseada em fatos',
    weakness:
      'Perfeccionismo excessivo que atrasa entregas (paralisia por análise) e autocrítica elevada diante de imperfeições',
    opportunity:
      'Transformar domínio técnico e método estruturado em diferencial competitivo com entregas iterativas mais rápidas',
    threat:
      'Perder janelas de oportunidade esperando o cenário 100% perfeito ou se esgotar revisando detalhes de baixo impacto',
    cadenceTip: 'Critério explícito de "pronto suficiente" (regra 80/20) com checklist enxuto e prazo fechado',
    actionPrefix: 'Validar versão 80/20 estruturada',
    kpiStyle: 'Indicador objetivo de qualidade aliado a prazo firme de publicação',
  },
};

export const PERSONAL_DISC_PROFILES: Record<DiscKey, DiscProfile> = {
  D: {
    ...DISC_PROFILES.D,
    ritmo_geral: 'Rápido, assertivo e orientado a desafios',
    resumo:
      'Você ganha energia vencendo metas difíceis, resolvendo gargalos de frente e tendo autonomia para agir rápido. Seu maior ganho vem de canalizar intensidade em poucas alavancas de alto retorno.',
    motivadores: [
      'Autonomia e controle da própria rota',
      'Desafios concretos com resultado mensurável',
      'Velocidade de progresso e superação',
    ],
    estiloComunicacao:
      'Objetivo, frontal e pragmático; prefere conversas francas que terminam em decisão clara.',
    comoLidar:
      'Defina 1 a 3 prioridades máximas por ciclo, use metas numéricas curtas e reserve pausas intencionais de revisão (Check) para não sacrificar qualidade nem relações pela pressa.',
    sinaisObservaveis: [
      'Toma a frente rapidamente quando percebe lentidão ou falta de dono',
      'Prefere agir e ajustar no caminho do que planejar indefinidamente',
      'Se frustra quando perde tempo em reuniões ou tarefas sem objetivo claro',
    ],
    etapas: [
      {
        codigo: 'S',
        etapa: 'S · Situação Atual',
        tituloCurto: 'Situação',
        intensidade: 'Baixa',
        nivelNumerico: 1,
        objetivo:
          'Fazer um retrato direto e sem rodeios de onde está sua energia e quais resultados você já domina hoje.',
        pergunta_exemplo:
          'Quais são os 2 resultados mais relevantes que você entregou recentemente e o que hoje consome mais da sua semana?',
        perguntas_extras: [
          'Em qual área da sua vida ou carreira você sente que está operando abaixo do seu potencial máximo?',
          'Que metas você definiu nos últimos 90 dias e qual foi a taxa real de execução?',
        ],
        evitar:
          'Transformar o diagnóstico em uma lista infinita de detalhes irrelevantes — vá direto aos fatos que movem o ponteiro.',
      },
      {
        codigo: 'P',
        etapa: 'P · Problemas e Travas',
        tituloCurto: 'Problema',
        intensidade: 'Alta',
        nivelNumerico: 3,
        objetivo:
          'Isolar o gargalo principal que trava seu avanço, sua autonomia ou sua eficiência pessoal.',
        pergunta_exemplo:
          'Qual é o principal gargalo na sua rotina ou postura hoje que mais freia o próximo salto que você quer dar?',
        perguntas_extras: [
          'Onde a sua pressa ou centralização tem gerado retrabalho ou desgaste desnecessário?',
          'Que decisão difícil você vem adiando mesmo sabendo que ela destravaria sua agenda?',
        ],
        evitar:
          'Culpar apenas fatores externos e ignorar pontos cegos de delegação, escuta ou priorização.',
      },
      {
        codigo: 'I',
        etapa: 'I · Implicações',
        tituloCurto: 'Implicação',
        intensidade: 'Moderada',
        nivelNumerico: 2,
        objetivo:
          'Mensurar o custo real (em tempo, saúde, carreira ou liderança) de continuar operando no piloto automático.',
        pergunta_exemplo:
          'Se você mantiver exatamente esse ritmo pelos próximos 6 meses, qual meta importante ficará pelo caminho?',
        perguntas_extras: [
          'Quanto da sua energia estratégica está sendo drenada por batalhas pequenas que não trazem retorno?',
          'Que impacto esse padrão de cobrança tem gerado na sua saúde ou nas pessoas-chave ao seu redor?',
        ],
        evitar:
          'Minimizar sinais de sobrecarga achando que basta trabalhar ainda mais horas para compensar.',
      },
      {
        codigo: 'N',
        etapa: 'N · Necessidade de Evolução',
        tituloCurto: 'Solução',
        intensidade: 'Alta',
        nivelNumerico: 3,
        objetivo:
          'Definir o resultado concreto de 90 dias que fará sua SWOT e seu 5W2H valerem o esforço.',
        pergunta_exemplo:
          'Se em 90 dias você destravar esse ponto e ganhar 5 horas estratégicas por semana, qual conquista concreta quer celebrar?',
        perguntas_extras: [
          'Qual única mudança de hábito geraria o maior ROI na sua carreira ou vida pessoal neste trimestre?',
          'Que indicador semanal simples vai provar que você está avançando na direção certa?',
        ],
        evitar:
          'Criar 15 metas paralelas — escolha 2 ou 3 frentes de alto impacto e execute com disciplina no PDCA.',
      },
    ],
  },
  I: {
    ...DISC_PROFILES.I,
    ritmo_geral: 'Energético, criativo e orientado a pessoas',
    resumo:
      'Você prospera em ambientes vivos, trocas inspiradoras, variedade e propósito compartilhado. Seu maior salto acontece quando você combina criatividade e carisma com rituais simples de foco e fechamento.',
    motivadores: [
      'Conexões autênticas e colaboração',
      'Reconhecimento e impacto visível',
      'Liberdade criativa e novas possibilidades',
    ],
    estiloComunicacao:
      'Expressivo, inspirador e espontâneo; pensa em voz alta e motiva quem está por perto.',
    comoLidar:
      'Transforme grandes ideias em marcos visuais curtos, compartilhe compromissos com alguém de confiança e use o 5W2H para limitar iniciativas em paralelo até concluir o que começou.',
    sinaisObservaveis: [
      'Ganha muita energia ao começar projetos novos ou trocar ideias com pessoas',
      'Tende a subestimar prazos por otimismo ou acumular compromissos simultâneos',
      'Se desmotiva rapidamente em rotinas isoladas, rígidas ou sem feedback humano',
    ],
    etapas: [
      {
        codigo: 'S',
        etapa: 'S · Situação Atual',
        tituloCurto: 'Situação',
        intensidade: 'Moderada',
        nivelNumerico: 2,
        objetivo:
          'Reconhecer o que hoje te traz brilho nos olhos, boas conexões e realizações recentes.',
        pergunta_exemplo:
          'Quais projetos, conversas ou atividades dos últimos meses mais te deram energia e sensação de realização?',
        perguntas_extras: [
          'Quantas frentes ou ideias você está tentando tocar ao mesmo tempo nesta semana?',
          'Quem são as pessoas que hoje mais impulsionam ou inspiram o seu crescimento?',
        ],
        evitar:
          'Começar a autoanálise com autocrítica pesada — valorize primeiro suas forças naturais antes de ajustar o foco.',
      },
      {
        codigo: 'P',
        etapa: 'P · Problemas e Travas',
        tituloCurto: 'Problema',
        intensidade: 'Moderada',
        nivelNumerico: 2,
        objetivo:
          'Identificar onde a dispersão, a falta de acabamento ou o excesso de "sins" está diluindo seu potencial.',
        pergunta_exemplo:
          'Onde hoje você sente que começa com muita energia, mas perde tração antes de colher o resultado final?',
        perguntas_extras: [
          'Que compromissos você aceitou recentemente para agradar ou por empolgação e hoje pesam na sua agenda?',
          'Em qual parte da sua rotina falta estrutura simples para transformar ideias boas em entregas concluídas?',
        ],
        evitar:
          'Pular para a próxima ideia empolgante sem olhar com honestidade para o que ficou inacabado.',
      },
      {
        codigo: 'I',
        etapa: 'I · Implicações',
        tituloCurto: 'Implicação',
        intensidade: 'Alta',
        nivelNumerico: 3,
        objetivo:
          'Tornar concreto o impacto da falta de foco sobre sua credibilidade, paz mental e reconhecimento.',
        pergunta_exemplo:
          'Se você continuar dividindo sua atenção entre tantas frentes, qual grande sonho corre risco de não sair do papel este ano?',
        perguntas_extras: [
          'Como o acúmulo de pendências inacabadas tem afetado sua autoconfiança e a percepção das pessoas sobre você?',
          'Quanto da sua criatividade se perde apagando incêndios por falta de uma rotina mínima de acompanhamento?',
        ],
        evitar:
          'Ficar apenas no plano inspiracional sem sentir a urgência real de dizer não ao que distrai.',
      },
      {
        codigo: 'N',
        etapa: 'N · Necessidade de Evolução',
        tituloCurto: 'Solução',
        intensidade: 'Alta',
        nivelNumerico: 3,
        objetivo:
          'Visualizar o impacto positivo de concluir prioridades-chave e desenhar rituais leves que sustentem o ritmo.',
        pergunta_exemplo:
          'Como seria sua semana se você concluísse suas 2 entregas mais importantes com leveza e ainda sobrasse espaço para criar?',
        perguntas_extras: [
          'Quem pode ser seu parceiro de prestação de contas para revisar seu PDCA uma vez por semana?',
          'Que conquista visível nos próximos 60 dias deixaria você genuinamente orgulhoso de compartilhar?',
        ],
        evitar:
          'Criar um plano excessivamente rígido e burocrático que você vai abandonar na segunda semana.',
      },
    ],
  },
  S: {
    ...DISC_PROFILES.S,
    ritmo_geral: 'Constante, equilibrado e orientado à harmonia',
    resumo:
      'Você constrói resultados sólidos por meio de constância, lealdade, empatia e calma sob pressão. Seu maior avanço surge ao estabelecer limites saudáveis e abraçar mudanças em passos planejados.',
    motivadores: [
      'Segurança, equilíbrio e previsibilidade',
      'Relacionamentos genuínos e ambiente harmonioso',
      'Evolução constante sem rupturas destrutivas',
    ],
    estiloComunicacao:
      'Calmo, acolhedor e bom ouvinte; prefere diálogos respeitosos e acordos claros.',
    comoLidar:
      'Divida metas grandes em hábitos pequenos e previsíveis, proteja blocos fixos para suas prioridades pessoais e pratique conversas assertivas antes que pequenas insatisfações se acumulem.',
    sinaisObservaveis: [
      'Mantém a calma e a constância mesmo quando o ambiente ao redor oscila',
      'Costuma priorizar as necessidades dos outros antes das suas próprias metas',
      'Prefere transições graduais com clareza de passo a passo antes de mudar',
    ],
    etapas: [
      {
        codigo: 'S',
        etapa: 'S · Situação Atual',
        tituloCurto: 'Situação',
        intensidade: 'Alta',
        nivelNumerico: 3,
        objetivo:
          'Mapear com tranquilidade o que funciona bem na sua rotina e merece ser preservado durante sua evolução.',
        pergunta_exemplo:
          'Quais hábitos, valores e rotinas hoje trazem estabilidade e bem-estar para você e devem ser mantidos?',
        perguntas_extras: [
          'Como está hoje o equilíbrio entre cuidar das demandas dos outros e investir nos seus próprios objetivos?',
          'Em que áreas da sua vida você sente mais segurança e constância atualmente?',
        ],
        evitar:
          'Querer mudar tudo de uma vez e desestabilizar a base que já sustenta seu bem-estar.',
      },
      {
        codigo: 'P',
        etapa: 'P · Problemas e Travas',
        tituloCurto: 'Problema',
        intensidade: 'Moderada',
        nivelNumerico: 2,
        objetivo:
          'Trazer à luz, com gentileza e clareza, os incômodos silenciosos e limites que precisam ser ajustados.',
        pergunta_exemplo:
          'Onde hoje você sente que está aceitando demandas demais ou adiando uma mudança necessária para evitar desconforto?',
        perguntas_extras: [
          'Qual área da sua carreira ou rotina estagnou nos últimos meses por falta de um movimento mais firme?',
          'Que conversa ou decisão você vem postergando para manter a paz momentânea?',
        ],
        evitar:
          'Minimizar suas próprias dores pensando que "não é tão grave assim" e deixar tudo para depois.',
      },
      {
        codigo: 'I',
        etapa: 'I · Implicações',
        tituloCurto: 'Implicação',
        intensidade: 'Baixa',
        nivelNumerico: 1,
        objetivo:
          'Perceber sem alarmismo o preço de permanecer na inércia para o seu bem-estar e crescimento futuro.',
        pergunta_exemplo:
          'Se nada mudar nos próximos 12 meses, como você vai se sentir olhando para o espaço que deixou de ocupar?',
        perguntas_extras: [
          'Quanto da sua tranquilidade acaba sendo corroída silenciosamente quando você não estabelece limites claros?',
          'Que oportunidades importantes podem passar enquanto você espera o momento 100% confortável?',
        ],
        evitar:
          'Usar culpa ou pressão extrema — você evolui melhor com clareza serena e propósito firme.',
      },
      {
        codigo: 'N',
        etapa: 'N · Necessidade de Evolução',
        tituloCurto: 'Solução',
        intensidade: 'Alta',
        nivelNumerico: 3,
        objetivo:
          'Construir um caminho seguro, gradual e realista para conquistar mais autonomia e crescimento.',
        pergunta_exemplo:
          'Qual pequeno passo sustentável, repetido toda semana, traria mais paz, clareza e evolução nos próximos 3 meses?',
        perguntas_extras: [
          'Que limite saudável você pode combinar a partir desta semana para proteger suas prioridades pessoais?',
          'Que estrutura simples de acompanhamento te daria segurança para sustentar essa mudança?',
        ],
        evitar:
          'Adiar o primeiro passo esperando ter certeza absoluta de todas as etapas — comece pequeno e ajuste no PDCA.',
      },
    ],
  },
  C: {
    ...DISC_PROFILES.C,
    ritmo_geral: 'Metódico, analítico e orientado à excelência',
    resumo:
      'Você se destaca pela precisão, profundidade técnica, organização e senso crítico elevado. Seu maior salto acontece ao equilibrar excelência com velocidade de execução (princípio 80/20).',
    motivadores: [
      'Qualidade, precisão e domínio profundo',
      'Clareza lógica, critérios objetivos e autonomia intelectual',
      'Melhoria contínua baseada em evidências',
    ],
    estiloComunicacao:
      'Estruturado, preciso e reflexivo; valoriza argumentos sólidos e dados verificáveis.',
    comoLidar:
      'Defina critérios claros de "bom o suficiente" antes de começar, use prazos fechados para sair da pesquisa para a ação e encare o Ciclo PDCA como laboratório de iteração, não de perfeição inicial.',
    sinaisObservaveis: [
      'Analisa cenários, riscos e detalhes em profundidade antes de se comprometer',
      'Sente desconforto ao entregar algo que ainda não considera tecnicamente impecável',
      'Valoriza sistemas organizados, métricas claras e previsibilidade metodológica',
    ],
    etapas: [
      {
        codigo: 'S',
        etapa: 'S · Situação Atual',
        tituloCurto: 'Situação',
        intensidade: 'Alta',
        nivelNumerico: 3,
        objetivo:
          'Reunir fatos, indicadores reais e um diagnóstico estruturado da sua rotina, entregas e competências.',
        pergunta_exemplo:
          'Olhando para fatos e números reais da sua rotina hoje, o que está funcionando com alto padrão e o que tem desvio mensurável?',
        perguntas_extras: [
          'Quais competências técnicas ou analíticas já são seus diferenciais mais sólidos atualmente?',
          'Como você mede hoje se a sua semana foi realmente produtiva e alinhada às suas metas?',
        ],
        evitar:
          'Se perder coletando dados infinitos sem consolidar os 3 fatos principais que guiam sua decisão.',
      },
      {
        codigo: 'P',
        etapa: 'P · Problemas e Travas',
        tituloCurto: 'Problema',
        intensidade: 'Alta',
        nivelNumerico: 3,
        objetivo:
          'Diagnosticar com precisão onde o perfeccionismo, a sobrecarga analítica ou falhas de sistema travam seu avanço.',
        pergunta_exemplo:
          'Em qual projeto ou meta recente o excesso de análise ou busca por perfeição atrasou uma entrega importante?',
        perguntas_extras: [
          'Que gargalos repetitivos na sua rotina consomem horas de alto valor que poderiam ser sistematizadas?',
          'Onde sua autocrítica tem bloqueado visibilidade, delegação ou testes rápidos no mundo real?',
        ],
        evitar:
          'Tratar toda imperfeição como falha grave — diferencie erros críticos de detalhes de baixo retorno.',
      },
      {
        codigo: 'I',
        etapa: 'I · Implicações',
        tituloCurto: 'Implicação',
        intensidade: 'Moderada',
        nivelNumerico: 2,
        objetivo:
          'Quantificar o custo de oportunidade de adiar entregas ou não dar visibilidade ao seu trabalho.',
        pergunta_exemplo:
          'Quantas oportunidades de crescimento você perde por semestre esperando sentir-se 100% pronto antes de agir?',
        perguntas_extras: [
          'Qual o impacto na sua carreira se profissionais menos preparados, porém mais rápidos, ocuparem o espaço primeiro?',
          'Quanto tempo produtivo é gasto refinando os últimos 5% de tarefas que já estavam excelentes?',
        ],
        evitar:
          'Racionalizar a demora como "cautela necessária" quando na prática ela está custando resultados concretos.',
      },
      {
        codigo: 'N',
        etapa: 'N · Necessidade de Evolução',
        tituloCurto: 'Solução',
        intensidade: 'Alta',
        nivelNumerico: 3,
        objetivo:
          'Definir métricas objetivas de evolução que unam excelência técnica com cadência iterativa (PDCA).',
        pergunta_exemplo:
          'Se você adotar entregas iterativas (versão 80/20 no prazo + melhoria no ciclo Check/Act), qual projeto destrava primeiro?',
        perguntas_extras: [
          'Quais critérios objetivos definem que uma entrega sua já está pronta para ir ao mundo sem revisão infinita?',
          'Qual indicador de resultado (e não apenas de esforço) você vai acompanhar neste trimestre?',
        ],
        evitar:
          'Desenhar um plano 5W2H tão complexo que vire mais uma barreira para começar a executar hoje.',
      },
    ],
  },
};

export const PERSONAL_DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    id: 'pq1',
    contexto: 'Início de um novo desafio',
    pergunta: 'Quando você decide iniciar um projeto pessoal ou meta importante, qual é sua primeira reação?',
    opcoes: [
      {
        id: 'pq1_d',
        label: 'Defino a meta e já entro em ação',
        detail: 'Prefiro começar rápido, testar na prática e ajustar o curso pelo resultado.',
        profile: 'D',
      },
      {
        id: 'pq1_i',
        label: 'Compartilho a ideia e busco inspiração',
        detail: 'Converso com pessoas, visualizo o impacto positivo e ganho energia trocando ideias.',
        profile: 'I',
      },
      {
        id: 'pq1_s',
        label: 'Organizo uma transição calma na rotina',
        detail: 'Penso em como encaixar o novo hábito sem gerar caos para mim nem para quem convive comigo.',
        profile: 'S',
      },
      {
        id: 'pq1_c',
        label: 'Pesquiso a fundo e monto critérios claros',
        detail: 'Mapeio dados, etapas, riscos e referências antes de dar o primeiro passo.',
        profile: 'C',
      },
    ],
  },
  {
    id: 'pq2',
    contexto: 'Tomada de decisão pessoal',
    pergunta: 'Diante de uma escolha relevante na sua carreira ou vida, como você costuma decidir?',
    opcoes: [
      {
        id: 'pq2_d',
        label: 'Decido rápido pelo retorno e autonomia',
        detail: 'Avalio o ganho principal, assumo o risco e não fico remoendo depois de escolher.',
        profile: 'D',
      },
      {
        id: 'pq2_i',
        label: 'Decido por entusiasmo e propósito',
        detail: 'Confio na minha intuição, na visão de futuro e no quanto aquilo me energiza.',
        profile: 'I',
      },
      {
        id: 'pq2_s',
        label: 'Busco segurança e alinhamento com pessoas próximas',
        detail: 'Valorizo estabilidade, escuto quem eu confio e evito decisões precipitadas.',
        profile: 'S',
      },
      {
        id: 'pq2_c',
        label: 'Comparo prós, contras e evidências concretas',
        detail: 'Só decido com tranquilidade quando sinto que analisei bem as variáveis e riscos.',
        profile: 'C',
      },
    ],
  },
  {
    id: 'pq3',
    contexto: 'O que mais drena sua energia',
    pergunta: 'Qual situação no seu dia a dia costuma gerar mais desgaste ou frustração?',
    opcoes: [
      {
        id: 'pq3_d',
        label: 'Lentidão, indecisão ou falta de autonomia',
        detail: 'Fico impaciente quando as coisas se arrastam sem objetividade ou resultado prático.',
        profile: 'D',
      },
      {
        id: 'pq3_i',
        label: 'Rotina isolada, rígida ou burocrática demais',
        detail: 'Perco o ânimo quando passo muito tempo em tarefas repetitivas sem troca humana.',
        profile: 'I',
      },
      {
        id: 'pq3_s',
        label: 'Conflitos constantes e mudanças abruptas',
        detail: 'Me desgasta muito viver apagando incêndios sem previsibilidade ou harmonia.',
        profile: 'S',
      },
      {
        id: 'pq3_c',
        label: 'Improviso, desorganização e trabalho mal feito',
        detail: 'Me incomoda profundamente falta de padrão, metas vagas ou decisões sem base.',
        profile: 'C',
      },
    ],
  },
  {
    id: 'pq4',
    contexto: 'Comportamento sob pressão',
    pergunta: 'Quando surgem imprevistos ou cobranças fortes na sua semana, como você tende a reagir?',
    opcoes: [
      {
        id: 'pq4_d',
        label: 'Assumo o controle e acelero ainda mais',
        detail: 'Posso ficar mais incisivo e centralizador para resolver logo o problema.',
        profile: 'D',
      },
      {
        id: 'pq4_i',
        label: 'Tento animar o clima e buscar saídas criativas',
        detail: 'Converso bastante, mas posso me dispersar entre várias alternativas ao mesmo tempo.',
        profile: 'I',
      },
      {
        id: 'pq4_s',
        label: 'Absorvo em silêncio e mantenho a calma externa',
        detail: 'Evito confronto direto, mas às vezes acumulo sobrecarga sem pedir ajuda cedo.',
        profile: 'S',
      },
      {
        id: 'pq4_c',
        label: 'Me fecho para analisar tudo em detalhe',
        detail: 'Fico mais crítico e cauteloso, revisando cada ponto para evitar qualquer erro.',
        profile: 'C',
      },
    ],
  },
  {
    id: 'pq5',
    contexto: 'Senso de realização pessoal',
    pergunta: 'Ao final de um trimestre excelente, o que te faz sentir que realmente valeu a pena?',
    opcoes: [
      {
        id: 'pq5_d',
        label: 'Ter batido metas ambiciosas e superado limites',
        detail: 'Ver progresso tangível, conquistas concretas e evolução rápida nos indicadores.',
        profile: 'D',
      },
      {
        id: 'pq5_i',
        label: 'Ter inspirado pessoas e vivido experiências marcantes',
        detail: 'Sentir reconhecimento genuíno, boas conexões e orgulho do impacto criado.',
        profile: 'I',
      },
      {
        id: 'pq5_s',
        label: 'Ter evoluído com equilíbrio, saúde e paz mental',
        detail: 'Sustentar bons hábitos sem sacrificar relações nem a estabilidade da rotina.',
        profile: 'S',
      },
      {
        id: 'pq5_c',
        label: 'Ter elevado meu padrão técnico e domínio',
        detail: 'Olhar para entregas impecáveis, processos redondos e decisões bem fundamentadas.',
        profile: 'C',
      },
    ],
  },
  {
    id: 'pq6',
    contexto: 'Organização de metas e hábitos',
    pergunta: 'Qual formato de planejamento faz você realmente manter a disciplina no dia a dia?',
    opcoes: [
      {
        id: 'pq6_d',
        label: 'Painel enxuto com 3 metas fortes e prazo curto',
        detail: 'Poucas prioridades, autonomia para executar e foco no placar final.',
        profile: 'D',
      },
      {
        id: 'pq6_i',
        label: 'Metas visuais com check-ins e celebração de marcos',
        detail: 'Preciso de variedade, leveza e alguém para trocar progresso durante o caminho.',
        profile: 'I',
      },
      {
        id: 'pq6_s',
        label: 'Rotina previsível com blocos fixos e ritmo constante',
        detail: 'Funciono melhor com passos graduais e consistentes semana após semana.',
        profile: 'S',
      },
      {
        id: 'pq6_c',
        label: 'Plano estruturado com checklists, métricas e revisão',
        detail: 'Gosto de clareza metodológica, critérios objetivos e registro do que funcionou.',
        profile: 'C',
      },
    ],
  },
];

export function getDiscProfilesByMode(mode: AppMode): Record<DiscKey, DiscProfile> {
  return mode === 'personal' ? PERSONAL_DISC_PROFILES : DISC_PROFILES;
}

export function getDiagnosticQuestionsByMode(mode: AppMode): DiagnosticQuestion[] {
  return mode === 'personal' ? PERSONAL_DIAGNOSTIC_QUESTIONS : DIAGNOSTIC_QUESTIONS;
}

export function getSpinMetaByMode(mode: AppMode) {
  return mode === 'personal' ? PERSONAL_SPIN_META : SPIN_META;
}
