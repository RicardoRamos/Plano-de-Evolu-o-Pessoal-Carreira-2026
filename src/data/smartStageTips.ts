import type { DiscKey, SpinCode } from '../types/discSpin';
import type { AppMode } from '../types/strategy';

export interface SmartTipInput {
  mode?: AppMode;
  profileKey: DiscKey;
  stageCode: SpinCode;
  clientName?: string;
  company?: string;
  selectedQuestionsCount: number;
  hasCustomQuestion: boolean;
}

export interface ContextualSmartTip {
  alertaContexto?: string;
  tomDeVoz: string;
  trocaDeLinguagem: {
    evitarFrase: string;
    usarFrase: string;
  };
  aberturaSugerida: string;
  palavrasChave: string[];
  sinalDeAjuste: string;
}

interface BaseStageTip {
  tomDeVoz: string;
  evitarFrase: string;
  usarFrase: string;
  aberturaTemplate: string;
  palavrasChave: string[];
  sinalDeAjuste: string;
}

const SMART_TIPS_MATRIX: Record<DiscKey, Record<SpinCode, BaseStageTip>> = {
  D: {
    S: {
      tomDeVoz: 'Objetivo, firme e conciso (máximo 2 minutos nesta etapa).',
      evitarFrase: 'Pode me contar toda a história de como vocês chegaram nesse processo atual?',
      usarFrase:
        'Para ir direto ao que importa: hoje o indicador prioritário da operação continua sendo margem ou velocidade de entrega?',
      aberturaTemplate:
        '{nome}, pesquisei o momento da {empresa} para não tomar seu tempo — posso validar só um ponto de contexto antes de irmos ao gargalo?',
      palavrasChave: ['meta', 'prioridade', 'velocidade', 'resultado'],
      sinalDeAjuste:
        'Se o cliente olhar o relógio ou responder em monossílabos, pule imediatamente para Problema (P).',
    },
    P: {
      tomDeVoz: 'Direto e desafiador na medida certa, focado em perda de desempenho.',
      evitarFrase: 'Vocês têm sentido algum desconforto ou dificuldade pequena nessa rotina?',
      usarFrase:
        'Qual é o único gargalo que, se resolvido agora, destrava o maior salto de receita ou produtividade?',
      aberturaTemplate:
        '{nome}, olhando para as metas da {empresa}, onde está o principal freio que hoje atrasa o resultado?',
      palavrasChave: ['gargalo', 'performance', 'escala', 'eficiência'],
      sinalDeAjuste:
        'Quando o D nomear a dor principal, valide o número em jogo e avance sem rodeios.',
    },
    I: {
      tomDeVoz: 'Analítico-executivo, ancorado em custo de oportunidade e prazo.',
      evitarFrase: 'Isso não deixa a equipe um pouco chateada no dia a dia?',
      usarFrase:
        'Mantendo esse cenário por mais um trimestre, quanto de receita ou vantagem competitiva fica na mesa?',
      aberturaTemplate:
        'Traduzindo isso em impacto para a {empresa}: quanto esse atraso representa hoje no resultado trimestral?',
      palavrasChave: ['ROI', 'custo de oportunidade', 'margem', 'competitividade'],
      sinalDeAjuste:
        'Não estenda demais a Implicação; assim que o impacto financeiro ficar explícito, vá para Solução (N).',
    },
    N: {
      tomDeVoz: 'Confiante, conciso e oferecendo poder de decisão entre 2 opções claras.',
      evitarFrase: 'Nós temos um método padronizado que você precisa seguir etapa por etapa.',
      usarFrase:
        'Se reduzirmos esse ciclo em 30% nos próximos 60 dias, faz mais sentido começar por um piloto focado ou implantação total?',
      aberturaTemplate:
        '{nome}, para destravar isso rápido na {empresa}, qual resultado em 90 dias define sucesso para você?',
      palavrasChave: ['autonomia', 'retorno rápido', 'opções', 'impacto'],
      sinalDeAjuste:
        'Se ele pedir proposta na hora, alinhe os 2 critérios de decisão e feche a data do retorno.',
    },
  },
  I: {
    S: {
      tomDeVoz: 'Entusiasmado, caloroso e conversacional, valorizando conquistas recentes.',
      evitarFrase: 'Preciso preencher um formulário de diagnóstico com dez perguntas rápidas.',
      usarFrase:
        'Quais projetos da área mais têm gerado energia e orgulho para você e o time neste ano?',
      aberturaTemplate:
        '{nome}, adorei acompanhar a movimentação recente da {empresa} — o que mais tem empolgado vocês hoje?',
      palavrasChave: ['visão', 'energia', 'pessoas', 'inovação'],
      sinalDeAjuste:
        'Deixe espaço para histórias, mas conduza gentilmente com uma síntese antes de mudar de etapa.',
    },
    P: {
      tomDeVoz: 'Empático e positivo, conectando a dor ao potencial travado do time.',
      evitarFrase: 'Onde vocês estão errando e falhando no processo interno?',
      usarFrase:
        'Qual parte da rotina atual mais drena o tempo criativo da equipe e impede vocês de brilharem ainda mais?',
      aberturaTemplate:
        'Falando na rotina da {empresa}, o que hoje mais tira o brilho e a fluidez do trabalho do seu time?',
      palavrasChave: ['fluidez', 'engajamento', 'experiência', 'agilidade'],
      sinalDeAjuste:
        'Se ele minimizar o problema com otimismo, peça um exemplo recente vivido pela equipe.',
    },
    I: {
      tomDeVoz: 'Expressivo e conectado a impacto humano, reputação e protagonismo.',
      evitarFrase: 'Segundo a tabela de custos, há uma ineficiência de 4,2% no processo.',
      usarFrase:
        'Como esse atrito afeta o entusiasmo da equipe e a percepção dos clientes sobre a marca de vocês?',
      aberturaTemplate:
        '{nome}, se esse ruído continuar na {empresa}, como isso impacta a energia do time e a percepção dos clientes?',
      palavrasChave: ['reputação', 'reconhecimento', 'clima', 'protagonismo'],
      sinalDeAjuste:
        'Ajude o I a conectar o entusiasmo com um compromisso concreto; anote os impactos citados.',
    },
    N: {
      tomDeVoz: 'Inspirador e colaborativo, cocriando o cenário futuro com próximos passos escritos.',
      evitarFrase: 'Vou enviar o contrato técnico de 18 páginas para você revisar sozinho.',
      usarFrase:
        'Imagina apresentar esse ganho já no próximo mês — quem do seu time vale envolver para celebrar e acelerar a adoção?',
      aberturaTemplate:
        '{nome}, como seria o cenário ideal na {empresa} daqui a 60 dias com o time operando com essa leveza?',
      palavrasChave: ['transformação', 'colaboração', 'destaque', 'facilidade'],
      sinalDeAjuste:
        'Antes de encerrar, confirme data e horário do próximo encontro no calendário para não perder o momentum.',
    },
  },
  S: {
    S: {
      tomDeVoz: 'Calmo, acolhedor e respeitoso com o ritmo da conversa.',
      evitarFrase: 'Precisamos resolver isso rápido para não ficarem para trás.',
      usarFrase:
        'Como funciona hoje a rotina da equipe nessa frente e o que vocês fazem questão de preservar?',
      aberturaTemplate:
        '{nome}, quero entender com calma como a rotina da {empresa} funciona hoje para respeitar o que já dá certo.',
      palavrasChave: ['continuidade', 'equipe', 'rotina', 'cuidado'],
      sinalDeAjuste:
        'Faça pausas reais após perguntar; o perfil S elabora melhor quando não sente pressão.',
    },
    P: {
      tomDeVoz: 'Gentil e não confrontativo, explorando sobrecarga e atritos operacionais.',
      evitarFrase: 'Por que vocês ainda aceitam um processo tão lento e ultrapassado?',
      usarFrase:
        'Em quais momentos da semana essa rotina gera mais desgaste ou retrabalho para as pessoas envolvidas?',
      aberturaTemplate:
        'Sem mudar o que já funciona bem na {empresa}, onde você sente que o time carrega mais peso hoje?',
      palavrasChave: ['tranquilidade', 'sobrecarga', 'previsibilidade', 'apoio'],
      sinalDeAjuste:
        'Se ele responder "está tudo bem", investigue períodos de pico ou ausência de alguém da equipe.',
    },
    I: {
      tomDeVoz: 'Acolhedor e protetor, mostrando o risco de não cuidar da sobrecarga atual.',
      evitarFrase: 'Se não mudarem agora, a operação vai entrar em colapso.',
      usarFrase:
        'Se esse volume continuar crescendo, como fica o equilíbrio da equipe e a qualidade entregue aos clientes antigos?',
      aberturaTemplate:
        '{nome}, pensando no bem-estar do time da {empresa} nos próximos meses, qual o efeito se essa sobrecarga seguir?',
      palavrasChave: ['segurança', 'estabilidade', 'confiança', 'longo prazo'],
      sinalDeAjuste:
        'Reforce que melhorar não significa ruptura brusca, mas proteger a equipe no médio prazo.',
    },
    N: {
      tomDeVoz: 'Seguro, paciente e transparente sobre transição gradual e acompanhamento.',
      evitarFrase: 'Essa condição especial vale só se fecharmos até as 18h de hoje.',
      usarFrase:
        'Se desenharmos uma transição em fases, com treinamento próximo e suporte dedicado, o que traria mais tranquilidade ao seu time?',
      aberturaTemplate:
        '{nome}, se pudéssemos implantar isso de forma gradual e assistida na {empresa}, o que deixaria todos confortáveis?',
      palavrasChave: ['transição suave', 'suporte próximo', 'garantia', 'parceria'],
      sinalDeAjuste:
        'Ofereça material claro para ele alinhar com os pares sem pressão e combine uma data serena de retorno.',
    },
  },
  C: {
    S: {
      tomDeVoz: 'Estruturado, preciso e respeitoso ao rigor técnico e metodológico.',
      evitarFrase: 'Vamos bater um papo solto para sentir o clima da operação.',
      usarFrase:
        'Quais indicadores, controles e critérios de conformidade regem hoje esse processo de ponta a ponta?',
      aberturaTemplate:
        '{nome}, preparei uma sequência objetiva para mapear os critérios técnicos e controles atuais da {empresa}.',
      palavrasChave: ['critérios', 'governança', 'indicadores', 'processo'],
      sinalDeAjuste:
        'Se o C trouxer um detalhe técnico específico, anote literalmente e demonstre precisão no retorno.',
    },
    P: {
      tomDeVoz: 'Analítico e factual, focado em desvios, erros mensuráveis e gargalos de dados.',
      evitarFrase: 'Você sente no coração que a operação poderia ser mais legal?',
      usarFrase:
        'Onde ocorrem hoje as maiores inconsistências de dados, desvios de padrão ou falhas de rastreabilidade?',
      aberturaTemplate:
        'Olhando para os controles da {empresa}, quais desvios ou gargalos de precisão mais preocupam sua análise?',
      palavrasChave: ['precisão', 'rastreabilidade', 'desvio', 'qualidade'],
      sinalDeAjuste:
        'Evite generalizações; peça sempre a frequência, o volume ou a causa-raiz do problema.',
    },
    I: {
      tomDeVoz: 'Lógico e transparente nas premissas, quantificando risco e retrabalho acumulado.',
      evitarFrase: 'Todo mundo sabe que isso gera um prejuízo enorme para qualquer empresa.',
      usarFrase:
        'Considerando a frequência dessas falhas, qual o custo técnico e o nível de exposição a risco acumulado em 12 meses?',
      aberturaTemplate:
        'Consolidando essas premissas na {empresa}: qual o impacto anual em horas técnicas e margem de erro?',
      palavrasChave: ['risco', 'auditoria', 'confiabilidade', 'evidência'],
      sinalDeAjuste:
        'Valide cada premissa de cálculo junto com o C; se ele corrigir um número, agradeça e recalcule na hora.',
    },
    N: {
      tomDeVoz: 'Sereno, factual e orientado a critérios verificáveis de validação.',
      evitarFrase: 'Confie em mim, nossos clientes adoram e você não vai se arrepender.',
      usarFrase:
        'Quais requisitos técnicos e provas objetivas precisam constar na nossa documentação para validar a decisão com segurança?',
      aberturaTemplate:
        '{nome}, quais critérios mensuráveis na {empresa} precisam ser comprovados para avançarmos com segurança técnica?',
      palavrasChave: ['validação', 'SLA', 'documentação', 'prova técnica'],
      sinalDeAjuste:
        'Respeite o tempo de análise pós-reunião e envie exatamente os dados prometidos no prazo combinado.',
    },
  },
};

const PERSONAL_SMART_TIPS_MATRIX: Record<DiscKey, Record<SpinCode, BaseStageTip>> = {
  D: {
    S: {
      tomDeVoz: 'Direto e objetivo — foque nos 2 ou 3 fatos reais que hoje definem seu momento.',
      evitarFrase: 'Preciso escrever um relatório enorme sobre toda a minha trajetória antes de agir.',
      usarFrase:
        'Olhando para os últimos 90 dias, qual foi minha maior vitória prática e o que mais drenou meu tempo?',
      aberturaTemplate:
        '{nome}, olhando com franqueza para {empresa}: quais 2 números ou fatos resumem seu ponto de partida hoje?',
      palavrasChave: ['foco', 'alavanca', 'resultado', 'prioridade'],
      sinalDeAjuste:
        'Se você estiver com pressa para pular a reflexão, escreva pelo menos 2 bullets objetivos antes de seguir.',
    },
    P: {
      tomDeVoz: 'Honesto e sem filtro, mirando o gargalo que realmente limita sua performance.',
      evitarFrase: 'O problema é só falta de tempo ou lentidão das outras pessoas.',
      usarFrase:
        'Qual hábito meu — como centralizar demais ou acelerar sem revisar — está criando o maior gargalo hoje?',
      aberturaTemplate:
        '{nome}, em {empresa}, qual trava recorrente você precisa enfrentar de frente neste ciclo?',
      palavrasChave: ['gargalo', 'delegação', 'autocrítica prática', 'eficiência'],
      sinalDeAjuste:
        'Transforme cada trava anotada aqui em um item claro de Fraqueza na sua Matriz SWOT Pessoal.',
    },
    I: {
      tomDeVoz: 'Pragmático — meça o custo de oportunidade real se esse padrão continuar.',
      evitarFrase: 'Eu dou conta de empurrar tudo no esforço bruto, não tem tanto impacto assim.',
      usarFrase:
        'Se eu mantiver esse ritmo sem ajustes por 6 meses, qual meta importante ou relação de valor vai pagar a conta?',
      aberturaTemplate:
        'Qual é o custo real em energia, resultados ou liderança em {empresa} se você não corrigir essa trava agora?',
      palavrasChave: ['custo de oportunidade', 'energia', 'sustentabilidade', 'impacto'],
      sinalDeAjuste:
        'As implicações que mais doem devem virar Ameaças na SWOT para proteger seu ritmo no PDCA.',
    },
    N: {
      tomDeVoz: 'Decisivo — transforme clareza em no máximo 3 metas de alto retorno para 90 dias.',
      evitarFrase: 'Vou mudar 12 hábitos de uma vez a partir de segunda-feira.',
      usarFrase:
        'Qual única mudança estrutural nos próximos 60 dias multiplicaria meus resultados com menos desgaste?',
      aberturaTemplate:
        '{nome}, qual conquista concreta em {empresa} tornaria este trimestre indiscutivelmente vitorioso?',
      palavrasChave: ['meta 90 dias', 'autonomia', 'sprint', 'ROI pessoal'],
      sinalDeAjuste:
        'Use o botão "Otimizar SWOT + 5W2H + PDCA" para converter sua visão em sprints mensuráveis.',
    },
  },
  I: {
    S: {
      tomDeVoz: 'Positivo e construtivo — reconheça o que já te dá brilho nos olhos e boas conexões.',
      evitarFrase: 'Sou desorganizado demais, não sei nem por onde começar minha análise.',
      usarFrase:
        'Quais projetos e interações recentes me energizaram mais e mostraram o meu melhor em ação?',
      aberturaTemplate:
        '{nome}, olhando para {empresa}: o que hoje traz entusiasmo genuíno e merece ser potencializado?',
      palavrasChave: ['energia', 'conexões', 'criatividade', 'protagonismo'],
      sinalDeAjuste:
        'Anote também quantas frentes paralelas estão abertas hoje para ganhar clareza imediata.',
    },
    P: {
      tomDeVoz: 'Gentil porém firme, iluminando onde o excesso de ideias quebra o acabamento.',
      evitarFrase: 'Preciso apenas de mais motivação para fazer tudo o que prometi.',
      usarFrase:
        'Qual projeto importante começou com muita empolgação, mas travou por falta de rotina simples de acompanhamento?',
      aberturaTemplate:
        '{nome}, onde em {empresa} a dispersão ou dizer "sim" demais tem diluído sua força principal?',
      palavrasChave: ['foco', 'acabamento', 'limites', 'priorização'],
      sinalDeAjuste:
        'Escolha as 2 travas mais recorrentes — menos itens bem resolvidos valem mais que uma lista longa.',
    },
    I: {
      tomDeVoz: 'Consciente — conecte a falta de foco ao impacto na sua credibilidade e realização.',
      evitarFrase: 'Depois eu corro atrás e compenso no improviso.',
      usarFrase:
        'Se eu continuar dividindo atenção em tantas direções, qual conquista marcante corre risco de não sair do papel?',
      aberturaTemplate:
        'Como manter essas pendências em aberto afeta sua confiança e o impacto que você quer gerar em {empresa}?',
      palavrasChave: ['credibilidade', 'realização', 'clareza', 'urgência positiva'],
      sinalDeAjuste:
        'Dar nome claro ao custo emocional e profissional cria o combustível para manter consistência no 5W2H.',
    },
    N: {
      tomDeVoz: 'Inspirador e concreto — una visão vibrante a marcos semanais visíveis.',
      evitarFrase: 'Vou criar uma planilha super rígida e chata para tentar me controlar.',
      usarFrase:
        'Como seria minha rotina se eu concluísse 2 grandes prioridades com leveza e celebrasse marcos toda semana?',
      aberturaTemplate:
        '{nome}, qual conquista em {empresa} você teria orgulho real de compartilhar ao final dos próximos 90 dias?',
      palavrasChave: ['visão', 'marcos visuais', 'parceria', 'celebração'],
      sinalDeAjuste:
        'Inclua no seu 5W2H um check-in semanal com alguém de confiança para sustentar ritmo e entusiasmo.',
    },
  },
  S: {
    S: {
      tomDeVoz: 'Sereno e estruturado — valorize a base estável e a consistência que você já construiu.',
      evitarFrase: 'Preciso virar minha vida inteira do avesso para conseguir evoluir.',
      usarFrase:
        'Quais rotinas, valores e relações hoje sustentam meu equilíbrio e devem ser preservados enquanto cresço?',
      aberturaTemplate:
        '{nome}, em {empresa}, o que já funciona de forma sólida e serve de alicerce para o seu próximo passo?',
      palavrasChave: ['equilíbrio', 'consistência', 'alicerce', 'confiança'],
      sinalDeAjuste:
        'Reconhecer o que permanece estável reduz ansiedade e abre espaço seguro para melhorias reais.',
    },
    P: {
      tomDeVoz: 'Acolhedor e claro — traga à tona incômodos silenciosos sem se culpar.',
      evitarFrase: 'Está tudo bem assim, melhor não mexer para não causar desconforto.',
      usarFrase:
        'Onde hoje estou absorvendo demandas demais ou adiando um limite necessário em prejuízo das minhas metas?',
      aberturaTemplate:
        '{nome}, qual ponto em {empresa} vem gerando desgaste silencioso e merece atenção cuidadosa agora?',
      palavrasChave: ['limites saudáveis', 'assertividade', 'clareza', 'alívio'],
      sinalDeAjuste:
        'Nomear 1 conversa ou 1 limite pendente já destrava enorme espaço na sua Matriz SWOT Pessoal.',
    },
    I: {
      tomDeVoz: 'Realista sem pressão agressiva — enxergue o valor de agir antes do esgotamento.',
      evitarFrase: 'Se eu não mudar hoje mesmo, tudo vai dar errado.',
      usarFrase:
        'Se eu adiar esse ajuste por mais um ano, quanto da minha paz mental e do meu crescimento vai ficar represado?',
      aberturaTemplate:
        'O que acontece com seu bem-estar e seus planos em {empresa} se você continuar deixando suas prioridades por último?',
      palavrasChave: ['paz mental', 'sustentabilidade', 'autonomia', 'futuro'],
      sinalDeAjuste:
        'Use essa clareza como proteção para sua agenda, não como autocobrança pesada.',
    },
    N: {
      tomDeVoz: 'Gradual e seguro — desenhe passos pequenos, previsíveis e fáceis de repetir.',
      evitarFrase: 'Vou mudar radicalmente minha agenda a partir de amanhã.',
      usarFrase:
        'Qual pequeno hábito sustentável, encaixado em um horário fixo semanal, traria evolução constante nos próximos 90 dias?',
      aberturaTemplate:
        '{nome}, como seria uma evolução tranquila e consistente em {empresa} respeitando seu ritmo?',
      palavrasChave: ['passo a passo', 'previsibilidade', 'constância', 'bem-estar'],
      sinalDeAjuste:
        'Ao gerar seu 5W2H, prefira metas graduais semanais que você consegue cumprir com tranquilidade.',
    },
  },
  C: {
    S: {
      tomDeVoz: 'Analítico e objetivo — apoie-se em fatos, métricas e evidências da sua rotina.',
      evitarFrase: 'Tenho uma impressão vaga de que preciso melhorar em várias áreas.',
      usarFrase:
        'Quais dados concretos da minha rotina (horas, entregas, energia) mostram onde gero mais valor hoje?',
      aberturaTemplate:
        '{nome}, olhando os fatos reais de {empresa}: quais 3 evidências definem sua situação atual?',
      palavrasChave: ['evidências', 'métricas', 'clareza', 'padrão'],
      sinalDeAjuste:
        'Limite-se aos 3 fatos mais relevantes para evitar excesso de diagnóstico antes de avançar.',
    },
    P: {
      tomDeVoz: 'Cirúrgico — diferencie problemas estruturais de busca por perfeição improdutiva.',
      evitarFrase: 'Só posso avançar quando corrigir absolutamente todas as imperfeições.',
      usarFrase:
        'Onde o perfeccionismo ou a análise prolongada tem atrasado decisões e entregas importantes na minha semana?',
      aberturaTemplate:
        '{nome}, em {empresa}, qual gargalo recorrente nasce de retrabalho ou espera pelo cenário perfeito?',
      palavrasChave: ['regra 80/20', 'gargalo real', 'desbloqueio', 'foco'],
      sinalDeAjuste:
        'Anote tanto falhas de processo quanto pontos onde simplificar já resolve 80% do problema.',
    },
    I: {
      tomDeVoz: 'Baseado em custo de oportunidade — mensure o preço real de esperar demais.',
      evitarFrase: 'Revisar mais cinco vezes não faz mal nenhum.',
      usarFrase:
        'Quantas horas úteis e oportunidades de evolução se perdem quando gasto energia extra nos últimos 5% de detalhe?',
      aberturaTemplate:
        'Qual é o custo acumulado em {empresa} de adiar testes reais esperando 100% de certeza?',
      palavrasChave: ['custo de oportunidade', 'tempo', 'cadência', 'impacto'],
      sinalDeAjuste:
        'Lembre que o Ciclo PDCA existe justamente para aprimorar no Check/Act após colocar em prática no Do.',
    },
    N: {
      tomDeVoz: 'Metódico e iterativo — defina critérios objetivos de pronto e ciclos curtos de revisão.',
      evitarFrase: 'Vou desenhar o plano perfeito de 40 tarefas antes de executar a primeira.',
      usarFrase:
        'Se eu definir um critério objetivo de versão 80/20 com revisão semanal no PDCA, qual entrega destrava primeiro?',
      aberturaTemplate:
        '{nome}, qual indicador objetivo em {empresa} comprovará sua evolução mantendo alto padrão sem paralisia?',
      palavrasChave: ['iteração', 'critério de pronto', 'PDCA', 'excelência ágil'],
      sinalDeAjuste:
        'Gere o plano SWOT + 5W2H e comprometa-se a testar a primeira versão em até 7 dias.',
    },
  },
};

export function getContextualSmartTip(input: SmartTipInput): ContextualSmartTip {
  const isPersonal = input.mode === 'personal';
  const matrix = isPersonal ? PERSONAL_SMART_TIPS_MATRIX : SMART_TIPS_MATRIX;
  const base = matrix[input.profileKey][input.stageCode];
  const nome = input.clientName?.trim() || (isPersonal ? 'você' : 'decisor');
  const empresa =
    input.company?.trim() || (isPersonal ? 'seu momento atual' : 'sua empresa');

  const aberturaSugerida = base.aberturaTemplate
    .replaceAll('{nome}', nome)
    .replaceAll('{empresa}', empresa);

  let alertaContexto: string | undefined;
  if (input.selectedQuestionsCount === 0 && !input.hasCustomQuestion) {
    alertaContexto = isPersonal
      ? 'Você ainda não selecionou perguntas de reflexão nesta etapa. Escolha pelo menos 1 abaixo ou aplique a sugestão.'
      : 'Você ainda não marcou perguntas nesta etapa. Selecione pelo menos 1 pergunta abaixo ou aplique a frase sugerida.';
  } else if (input.selectedQuestionsCount >= 4 && input.profileKey === 'D') {
    alertaContexto = isPersonal
      ? 'No perfil Dominante (D), mantenha a reflexão enxuta: 1 ou 2 perguntas diretas geram mais clareza e ação.'
      : 'Para o perfil Dominante (D), evite levar mais de 2 perguntas na mesma etapa — priorize apenas as mais diretas.';
  } else if (input.hasCustomQuestion) {
    alertaContexto = isPersonal
      ? 'Ótimo: você personalizou sua reflexão nesta etapa. Registre sua resposta honesta para alimentar a Matriz SWOT.'
      : 'Ótimo: você já tem uma pergunta personalizada nesta etapa. Revise o tom abaixo para calibrar a entrega ao vivo.';
  }

  return {
    alertaContexto,
    tomDeVoz: base.tomDeVoz,
    trocaDeLinguagem: {
      evitarFrase: base.evitarFrase,
      usarFrase: base.usarFrase,
    },
    aberturaSugerida,
    palavrasChave: base.palavrasChave,
    sinalDeAjuste: base.sinalDeAjuste,
  };
}
