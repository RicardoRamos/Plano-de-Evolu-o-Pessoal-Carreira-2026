import type { DiagnosticQuestion, DiscKey, DiscProfile, SpinCode } from '../types/discSpin';

export const DISC_ORDER: DiscKey[] = ['D', 'I', 'S', 'C'];

export const SPIN_META: Record<SpinCode, { fullName: string; description: string }> = {
  S: {
    fullName: 'Situação',
    description:
      'Mapeia o cenário atual, estrutura e contexto operacional sem cansar o decisor com perguntas que já poderiam ter sido pesquisadas antes.',
  },
  P: {
    fullName: 'Problema',
    description:
      'Revela gargalos, insatisfações explícitas e fricções que impedem o cliente de atingir suas metas prioritárias.',
  },
  I: {
    fullName: 'Implicação',
    description:
      'Aprofunda o custo real da inação — financeiro, operacional, humano ou estratégico — para transformar uma dor latente em prioridade urgente.',
  },
  N: {
    fullName: 'Necessidade de Solução',
    description:
      'Conduz o próprio comprador a verbalizar o valor, os ganhos esperados e os critérios de sucesso da solução ideal.',
  },
};

export const DISC_PROFILES: Record<DiscKey, DiscProfile> = {
  D: {
    key: 'D',
    letra: 'D',
    nomeCurto: 'Dominância',
    nomeCompleto: 'D — Dominância',
    nomeSpin: 'perfil Dominante (D)',
    eixo: 'Ativo · Tarefas',
    eixoCurto: 'Ativo · Tarefas',
    ritmo_geral: 'Rápido, objetivo e orientado a ROI',
    resumo:
      'Decisor direto, competitivo e focado em metas mensuráveis. Valoriza autonomia, velocidade de decisão e clareza imediata sobre impacto no resultado.',
    motivadores: [
      'Resultados rápidos e mensuráveis',
      'Controle e autonomia na decisão',
      'Vantagem competitiva clara',
    ],
    estiloComunicacao:
      'Frases curtas, foco no "o quê" e no retorno financeiro, pouca paciência para rodeios ou detalhes operacionais excessivos.',
    comoLidar:
      'Vá direto ao ponto com agenda objetiva, apresente 2 ou 3 opções de alto impacto e deixe o decisor conduzir a escolha final.',
    sinaisObservaveis: [
      'Interrompe explicações longas perguntando "qual o ganho real?" ou "quanto custa?".',
      'Fala em ritmo acelerado, com foco em prazos agressivos, receita e metas.',
      'Rejeita abordagens excessivamente informais ou passo a passo burocrático.',
    ],
    colors: {
      hexLight: '#DC2626',
      hexDark: '#F87171',
      text: 'text-rose-600 dark:text-rose-400',
      barFill: 'bg-rose-600 dark:bg-rose-400',
    },
    etapas: [
      {
        codigo: 'S',
        etapa: 'S · Situação',
        tituloCurto: 'Situação',
        intensidade: 'Baixa',
        nivelNumerico: 1,
        objetivo: 'Validar apenas 1 ou 2 fatos críticos de contexto já pesquisados previamente.',
        pergunta_exemplo:
          'Pelo que mapeamos, sua meta principal neste trimestre é acelerar a margem comercial — esse ainda é o indicador nº 1 hoje?',
        perguntas_extras: [
          'Entre receita nova e eficiência operacional, qual dessas duas alavancas tem prioridade absoluta agora?',
          'Hoje o time comercial opera com metas semanais ou fechamento mensal como principal régua?',
        ],
        evitar:
          'Fazer um interrogatório básico sobre dados públicos da empresa ou desperdiçar os primeiros 10 minutos em contexto genérico.',
      },
      {
        codigo: 'P',
        etapa: 'P · Problema',
        tituloCurto: 'Problema',
        intensidade: 'Alta',
        nivelNumerico: 3,
        objetivo: 'Ir direto ao gargalo que trava velocidade, receita ou liderança de mercado.',
        pergunta_exemplo:
          'Qual é o principal gargalo que hoje impede sua operação de bater a meta com metade do esforço atual?',
        perguntas_extras: [
          'Onde você sente que o time perde velocidade ou deixa dinheiro na mesa com mais frequência?',
          'O que hoje frustra mais você na entrega atual e precisa ser resolvido ainda neste ciclo?',
        ],
        evitar:
          'Amenizar o problema com rodeios diplomáticos ou focar em desconfortos secundários sem ligação com resultado.',
      },
      {
        codigo: 'I',
        etapa: 'I · Implicação',
        tituloCurto: 'Implicação',
        intensidade: 'Moderada',
        nivelNumerico: 2,
        objetivo: 'Quantificar rapidamente o custo de oportunidade e a perda competitiva da inação.',
        pergunta_exemplo:
          'Se esse gargalo continuar por mais dois trimestres, quanto de receita ou participação de mercado fica comprometido?',
        perguntas_extras: [
          'Quanto tempo de liderança e margem operacional esse atraso consome hoje por mês?',
          'Qual o impacto direto na sua meta anual se essa decisão ficar para o próximo semestre?',
        ],
        evitar:
          'Dramatizar excessivamente ou alongar demais a exploração de consequências emocionais — o D já quer ver ação.',
      },
      {
        codigo: 'N',
        etapa: 'N · Necessidade de Solução',
        tituloCurto: 'Solução',
        intensidade: 'Alta',
        nivelNumerico: 3,
        objetivo: 'Conectar ganhos tangíveis, prazo curto de retorno e autonomia na escolha do plano.',
        pergunta_exemplo:
          'Se conseguirmos reduzir esse ciclo em 30% nos próximos 60 dias, qual impacto direto isso gera no seu resultado trimestral?',
        perguntas_extras: [
          'Entre começar por um piloto rápido de 30 dias ou implantação completa na área comercial, qual formato acelera mais sua meta?',
          'Que resultado concreto em 90 dias faria você considerar esse investimento uma vitória inequívoca?',
        ],
        evitar:
          'Impor um único caminho engessado ou prometer benefícios vagos sem prazo e indicador objetivo.',
      },
    ],
  },
  I: {
    key: 'I',
    letra: 'I',
    nomeCurto: 'Influência',
    nomeCompleto: 'I — Influência',
    nomeSpin: 'perfil Influente (I)',
    eixo: 'Ativo · Pessoas',
    eixoCurto: 'Ativo · Pessoas',
    ritmo_geral: 'Energético, colaborativo e orientado a visão',
    resumo:
      'Decisor entusiasmado, comunicativo e movido por relacionamento, reconhecimento e inovação. Decide bem quando enxerga impacto positivo nas pessoas e histórias inspiradoras.',
    motivadores: [
      'Reconhecimento e protagonismo',
      'Conexão genuína e colaboração',
      'Ideias inovadoras e visão de futuro',
    ],
    estiloComunicacao:
      'Expressivo, espontâneo e visual; gosta de trocar ideias, contar casos e construir soluções em conjunto.',
    comoLidar:
      'Crie rapport autêntico, use cases inspiradores de clientes parecidos e ajude a sintetizar próximos passos concretos por escrito ao final.',
    sinaisObservaveis: [
      'Abre a conversa com entusiasmo, histórias pessoais ou comentários sobre a equipe e o mercado.',
      'Demonstra interesse por novidades, diferenciação de marca e impacto na experiência do cliente.',
      'Pode dispersar em várias ideias se a reunião não tiver condução leve e síntese clara.',
    ],
    colors: {
      hexLight: '#D97706',
      hexDark: '#FBBF24',
      text: 'text-amber-600 dark:text-amber-400',
      barFill: 'bg-amber-500 dark:bg-amber-400',
    },
    etapas: [
      {
        codigo: 'S',
        etapa: 'S · Situação',
        tituloCurto: 'Situação',
        intensidade: 'Moderada',
        nivelNumerico: 2,
        objetivo: 'Construir conexão e ouvir a narrativa da empresa, equipe e projetos recentes.',
        pergunta_exemplo:
          'O que mais tem empolgado você e o seu time nos projetos estratégicos deste ano?',
        perguntas_extras: [
          'Como vocês têm estruturado hoje a jornada para encantar os clientes e engajar a equipe?',
          'Quais iniciativas recentes trouxeram mais orgulho e visibilidade para a sua área?',
        ],
        evitar:
          'Começar frio, excessivamente técnico ou com questionário rígido que quebra o clima de conversa.',
      },
      {
        codigo: 'P',
        etapa: 'P · Problema',
        tituloCurto: 'Problema',
        intensidade: 'Moderada',
        nivelNumerico: 2,
        objetivo: 'Identificar onde a falta de fluidez trava o engajamento da equipe ou a percepção de valor.',
        pergunta_exemplo:
          'Onde hoje o excesso de trabalho manual ou ruído de processo mais tira a energia do seu time?',
        perguntas_extras: [
          'Que parte da experiência atual ainda não reflete o nível de inovação que vocês querem entregar?',
          'O que mais tem gerado atrito entre as áreas quando vocês tentam lançar uma novidade?',
        ],
        evitar:
          'Focar apenas em planilhas negativas ou sobrecarregar a conversa com críticas técnicas secas.',
      },
      {
        codigo: 'I',
        etapa: 'I · Implicação',
        tituloCurto: 'Implicação',
        intensidade: 'Alta',
        nivelNumerico: 3,
        objetivo: 'Mostrar o impacto sobre a reputação, motivação do time e percepção dos clientes.',
        pergunta_exemplo:
          'Como esse desgaste tem afetado a motivação da equipe e a forma como os clientes enxergam a marca de vocês?',
        perguntas_extras: [
          'Se isso continuar, qual o risco de perder protagonismo frente a concorrentes mais ágeis?',
          'Quanto da sua agenda estratégica acaba sendo consumida apagando incêndios em vez de liderar novas frentes?',
        ],
        evitar:
          'Pular a etapa de implicação cedo demais — sem tangibilizar o impacto, o entusiasmo do perfil I não vira urgência.',
      },
      {
        codigo: 'N',
        etapa: 'N · Necessidade de Solução',
        tituloCurto: 'Solução',
        intensidade: 'Alta',
        nivelNumerico: 3,
        objetivo: 'Pintar a visão de futuro positiva, reconhecimento interno e facilidade de adoção pelo time.',
        pergunta_exemplo:
          'Como seria o dia a dia da equipe se vocês tivessem essa fluidez operando e gerando resultados visíveis já no próximo mês?',
        perguntas_extras: [
          'Que conquista esse projeto permitiria você apresentar para a diretoria e celebrar com o time?',
          'Quem mais do seu time ficaria animado em participar da validação inicial para garantir adesão rápida?',
        ],
        evitar:
          'Encerrar a reunião apenas com empolgação verbal sem registrar data, responsável e critério de avanço.',
      },
    ],
  },
  S: {
    key: 'S',
    letra: 'S',
    nomeCurto: 'Estabilidade',
    nomeCompleto: 'S — Estabilidade',
    nomeSpin: 'perfil Estável (S)',
    eixo: 'Reflexivo · Pessoas',
    eixoCurto: 'Reflexivo · Pessoas',
    ritmo_geral: 'Calmo, acolhedor e orientado a segurança',
    resumo:
      'Decisor leal, paciente e focado em harmonia, previsibilidade e bem-estar das pessoas. Precisa sentir confiança genuína e baixo risco na transição antes de mudar.',
    motivadores: [
      'Segurança e previsibilidade na mudança',
      'Harmonia e apoio real à equipe',
      'Relacionamento de longo prazo e suporte confiável',
    ],
    estiloComunicacao:
      'Cordial, pausado e cuidadoso; ouve com atenção, evita conflitos diretos e busca consenso com quem será impactado.',
    comoLidar:
      'Adote ritmo sereno, demonstre empatia com a rotina do time, explique a transição passo a passo e ofereça garantias claras de suporte.',
    sinaisObservaveis: [
      'Pergunta com frequência como a equipe vai se adaptar e como funciona o suporte pós-venda.',
      'Evita decisões impulsivas e costuma dizer que precisa alinhar com os pares antes de aprovar.',
      'Demonstra desconforto diante de pressão de urgência artificial ou promessas agressivas.',
    ],
    colors: {
      hexLight: '#0E8A58',
      hexDark: '#34D399',
      text: 'text-emerald-700 dark:text-emerald-400',
      barFill: 'bg-emerald-600 dark:bg-emerald-400',
    },
    etapas: [
      {
        codigo: 'S',
        etapa: 'S · Situação',
        tituloCurto: 'Situação',
        intensidade: 'Alta',
        nivelNumerico: 3,
        objetivo: 'Criar ambiente seguro e compreender com calma a rotina atual e as pessoas envolvidas.',
        pergunta_exemplo:
          'Como funciona hoje a rotina da equipe nesse processo e o que vocês consideram essencial preservar?',
        perguntas_extras: [
          'Quem são as pessoas que mais interagem com essa operação no dia a dia?',
          'O que já funciona bem hoje e não deveria ser desestabilizado em uma eventual melhoria?',
        ],
        evitar:
          'Apressar a conversa, criticar o modelo atual da equipe ou pressionar por decisão já no primeiro contato.',
      },
      {
        codigo: 'P',
        etapa: 'P · Problema',
        tituloCurto: 'Problema',
        intensidade: 'Moderada',
        nivelNumerico: 2,
        objetivo: 'Explorar suavemente onde a equipe sente sobrecarga, retrabalho ou insegurança.',
        pergunta_exemplo:
          'Em quais momentos da semana você percebe que o processo atual gera mais sobrecarga ou estresse para o time?',
        perguntas_extras: [
          'Existe alguma etapa que hoje depende muito de esforço manual e tira previsibilidade da rotina?',
          'Quando ocorre um imprevisto nessa frente, onde o time sente mais dificuldade para responder com tranquilidade?',
        ],
        evitar:
          'Fazer perguntas confrontativas que soem como crítica pessoal à gestão ou à competência do time.',
      },
      {
        codigo: 'I',
        etapa: 'I · Implicação',
        tituloCurto: 'Implicação',
        intensidade: 'Alta',
        nivelNumerico: 3,
        objetivo: 'Mostrar que manter o cenário atual traz mais risco de desgaste para o time do que mudar de forma guiada.',
        pergunta_exemplo:
          'Se essa sobrecarga persistir nos próximos meses, qual o impacto no clima interno e na retenção das pessoas-chave?',
        perguntas_extras: [
          'Como a falta de previsibilidade hoje afeta a tranquilidade da equipe nos períodos de pico?',
          'O que acontece com a qualidade do atendimento aos clientes antigos quando o time fica sobrecarregado?',
        ],
        evitar:
          'Criar alarmismo ou medo exagerado; conduza a implicação com empatia e foco em proteção da equipe.',
      },
      {
        codigo: 'N',
        etapa: 'N · Necessidade de Solução',
        tituloCurto: 'Solução',
        intensidade: 'Alta',
        nivelNumerico: 3,
        objetivo: 'Construir confiança na implantação gradual, treinamento acompanhado e estabilidade operacional.',
        pergunta_exemplo:
          'Se fizéssemos uma transição gradual, com acompanhamento próximo e sem interromper a rotina atual, como isso ajudaria seu time?',
        perguntas_extras: [
          'Que tipo de suporte e treinamento deixaria sua equipe totalmente confortável durante as primeiras semanas?',
          'Faz sentido alinharmos juntos um pequeno passo inicial para que os envolvidos validem com segurança?',
        ],
        evitar:
          'Usar gatilhos de escassez agressivos ("só até hoje") ou prometer mudanças radicais da noite para o dia.',
      },
    ],
  },
  C: {
    key: 'C',
    letra: 'C',
    nomeCurto: 'Conformidade',
    nomeCompleto: 'C — Conformidade',
    nomeSpin: 'perfil Analítico / Conforme (C)',
    eixo: 'Reflexivo · Tarefas',
    eixoCurto: 'Reflexivo · Tarefas',
    ritmo_geral: 'Metódico, estruturado e baseado em evidências',
    resumo:
      'Decisor criterioso, lógico e orientado a qualidade, precisão e mitigação de riscos. Decide com segurança quando tem dados verificáveis, metodologia clara e provas técnicas.',
    motivadores: [
      'Precisão, qualidade e rigor técnico',
      'Decisões embasadas em dados e fatos',
      'Redução de erros e riscos operacionais',
    ],
    estiloComunicacao:
      'Formal, analítico e detalhista; faz perguntas específicas sobre premissas, métricas, SLAs e integrações.',
    comoLidar:
      'Traga dados concretos, comparações objetivas e documentação estruturada; respeite o tempo de análise e nunca improvise respostas técnicas.',
    sinaisObservaveis: [
      'Anota números com precisão e questiona a origem ou metodologia por trás de cada estatística.',
      'Pede documentação técnica, cronograma detalhado, contrato ou comparativo de critérios.',
      'Desconfia imediatamente de adjetivos genéricos ("revolucionário", "melhor do mercado").',
    ],
    colors: {
      hexLight: '#2563EB',
      hexDark: '#60A5FA',
      text: 'text-blue-600 dark:text-blue-400',
      barFill: 'bg-blue-600 dark:bg-blue-400',
    },
    etapas: [
      {
        codigo: 'S',
        etapa: 'S · Situação',
        tituloCurto: 'Situação',
        intensidade: 'Alta',
        nivelNumerico: 3,
        objetivo: 'Mapear critérios técnicos, indicadores atuais, ferramentas e requisitos de governança.',
        pergunta_exemplo:
          'Quais indicadores e controles vocês utilizam hoje para auditar a eficiência e a qualidade desse processo?',
        perguntas_extras: [
          'Quais requisitos técnicos, de segurança ou conformidade são obrigatórios para qualquer ferramenta entrar aqui?',
          'Como os dados dessa operação são consolidados e reportados hoje entre os sistemas?',
        ],
        evitar:
          'Tratar o diagnóstico de forma superficial ou improvisar sobre requisitos técnicos sem checar os fatos.',
      },
      {
        codigo: 'P',
        etapa: 'P · Problema',
        tituloCurto: 'Problema',
        intensidade: 'Alta',
        nivelNumerico: 3,
        objetivo: 'Levantar inconsistências de dados, falhas de padrão, retrabalho mensurável e riscos.',
        pergunta_exemplo:
          'Onde hoje aparecem as maiores divergências de dados, falhas de padrão ou pontos cegos de controle?',
        perguntas_extras: [
          'Qual é a taxa estimada de retrabalho ou erro manual que vocês identificam nesse fluxo atualmente?',
          'Quais limitações da estrutura atual impedem uma análise mais confiável para tomada de decisão?',
        ],
        evitar:
          'Fazer suposições sem evidência ou usar argumentos puramente emocionais para apontar falhas.',
      },
      {
        codigo: 'I',
        etapa: 'I · Implicação',
        tituloCurto: 'Implicação',
        intensidade: 'Alta',
        nivelNumerico: 3,
        objetivo: 'Demonstrar com lógica clara o custo acumulado de erros, vulnerabilidades e decisões imprecisas.',
        pergunta_exemplo:
          'Qual o impacto financeiro e de risco operacional acumulado ao longo de 12 meses quando essas inconsistências não são corrigidas na raiz?',
        perguntas_extras: [
          'Como essa margem de erro afeta a confiabilidade das projeções que vocês levam para a diretoria?',
          'Qual o custo oculto de horas técnicas gastas auditando manualmente informações que deveriam estar padronizadas?',
        ],
        evitar:
          'Apresentar contas aproximadas sem explicar a premissa de cálculo ou exagerar projeções.',
      },
      {
        codigo: 'N',
        etapa: 'N · Necessidade de Solução',
        tituloCurto: 'Solução',
        intensidade: 'Moderada',
        nivelNumerico: 2,
        objetivo: 'Validar critérios objetivos de aprovação, prova de conceito e evidências verificáveis.',
        pergunta_exemplo:
          'Quais critérios técnicos e indicadores objetivos precisariam ser comprovados em uma validação para aprovar a solução com segurança?',
        perguntas_extras: [
          'Que evidências — como comparativo de SLA, arquitetura ou estudo de caso detalhado — ajudariam sua análise interna?',
          'Se estruturarmos um checklist de validação técnica com prazos claros, qual seria o próximo passo ideal para você?',
        ],
        evitar:
          'Forçar fechamento emocional na hora ou ignorar o pedido de análise documentada.',
      },
    ],
  },
};

export const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    id: 'q1_opening',
    contexto: 'Abertura da reunião',
    pergunta: 'Como o cliente inicia e conduz os primeiros minutos da conversa?',
    opcoes: [
      {
        id: 'q1_d',
        label: 'Vai direto ao ponto',
        detail: 'Pula formalidades e pergunta logo qual o objetivo, prazo ou retorno da reunião.',
        profile: 'D',
      },
      {
        id: 'q1_i',
        label: 'Cria clima leve e expansivo',
        detail: 'Conversa com energia, conta histórias recentes e busca conexão pessoal rápida.',
        profile: 'I',
      },
      {
        id: 'q1_s',
        label: 'Acolhedor e cauteloso',
        detail: 'Cumprimenta com cordialidade, ouve mais do que fala e evita pressa.',
        profile: 'S',
      },
      {
        id: 'q1_c',
        label: 'Formal e focado na pauta',
        detail: 'Confirma a agenda, anota pontos-chave e pede clareza sobre a estrutura da conversa.',
        profile: 'C',
      },
    ],
  },
  {
    id: 'q2_pace',
    contexto: 'Ritmo e tomada de decisão',
    pergunta: 'Como ele costuma reagir quando precisa tomar uma decisão de compra?',
    opcoes: [
      {
        id: 'q2_d',
        label: 'Decide rápido ao ver ganho claro',
        detail: 'Assume o risco se o ROI e a velocidade de entrega fizerem sentido.',
        profile: 'D',
      },
      {
        id: 'q2_i',
        label: 'Decide por visão e entusiasmo',
        detail: 'Se empolga com o potencial inovador e busca validar com quem confia.',
        profile: 'I',
      },
      {
        id: 'q2_s',
        label: 'Busca consenso e segurança',
        detail: 'Prefere ouvir a equipe impactada e evitar mudanças abruptas na rotina.',
        profile: 'S',
      },
      {
        id: 'q2_c',
        label: 'Analisa critérios e provas antes',
        detail: 'Compara alternativas em detalhe, valida riscos e revisa dados antes de assinar.',
        profile: 'C',
      },
    ],
  },
  {
    id: 'q3_questions',
    contexto: 'Tipo de pergunta que faz',
    pergunta: 'Qual pergunta aparece com mais frequência na fala desse decisor?',
    opcoes: [
      {
        id: 'q3_d',
        label: '“Qual o resultado prático e em quanto tempo?”',
        detail: 'Foco imediato em metas, margem, ganho de escala e impacto final.',
        profile: 'D',
      },
      {
        id: 'q3_i',
        label: '“Quem mais usa e como o mercado reage?”',
        detail: 'Interesse por histórias de sucesso, pessoas envolvidas e visibilidade.',
        profile: 'I',
      },
      {
        id: 'q3_s',
        label: '“Como o time vai se adaptar e qual o suporte?”',
        detail: 'Preocupação genuína com transição tranquila, treinamento e estabilidade.',
        profile: 'S',
      },
      {
        id: 'q3_c',
        label: '“Como funciona tecnicamente e quais os dados?”',
        detail: 'Cobra precisão metodológica, integrações, SLA e comprovação numérica.',
        profile: 'C',
      },
    ],
  },
  {
    id: 'q4_objection',
    contexto: 'Reação a objeções e pressão',
    pergunta: 'O que gera mais resistência ou desconforto nesse comprador?',
    opcoes: [
      {
        id: 'q4_d',
        label: 'Lentidão, rodeios ou falta de objetividade',
        detail: 'Perde a paciência rapidamente com apresentações longas e prolixas.',
        profile: 'D',
      },
      {
        id: 'q4_i',
        label: 'Reuniões rígidas, frias ou burocráticas',
        detail: 'Se desconecta diante de excesso de tecnicismo sem visão inspiradora.',
        profile: 'I',
      },
      {
        id: 'q4_s',
        label: 'Pressão agressiva ou ruptura brusca',
        detail: 'Recua quando sente urgência forçada ou risco de desgaste para a equipe.',
        profile: 'S',
      },
      {
        id: 'q4_c',
        label: 'Promessas vagas sem base comprovada',
        detail: 'Desconfia de exageros comerciais e respostas improvisadas sem evidência.',
        profile: 'C',
      },
    ],
  },
  {
    id: 'q5_value',
    contexto: 'Critério principal de valor',
    pergunta: 'O que mais pesa para ele considerar um projeto bem-sucedido?',
    opcoes: [
      {
        id: 'q5_d',
        label: 'Bater metas agressivas e superar concorrentes',
        detail: 'Crescimento rápido, eficiência e liderança visível em indicadores.',
        profile: 'D',
      },
      {
        id: 'q5_i',
        label: 'Engajar pessoas e gerar reconhecimento',
        detail: 'Experiência marcante, colaboração e impacto positivo na marca.',
        profile: 'I',
      },
      {
        id: 'q5_s',
        label: 'Manter a operação estável e a equipe tranquila',
        detail: 'Previsibilidade, parceria confiável e continuidade sem sobressaltos.',
        profile: 'S',
      },
      {
        id: 'q5_c',
        label: 'Zero falhas, padrão elevado e governança',
        detail: 'Processos auditáveis, qualidade consistente e redução comprovada de erros.',
        profile: 'C',
      },
    ],
  },
  {
    id: 'q6_followup',
    contexto: 'Formato ideal de próximo passo',
    pergunta: 'Como ele prefere receber a proposta ou resumo pós-reunião?',
    opcoes: [
      {
        id: 'q6_d',
        label: 'Resumo executivo de 1 página com opções',
        detail: 'Investimento, retorno esperado e prazo de implantação em tópicos diretos.',
        profile: 'D',
      },
      {
        id: 'q6_i',
        label: 'Apresentação visual com cases e impacto',
        detail: 'Narrativa envolvente mostrando a transformação na prática.',
        profile: 'I',
      },
      {
        id: 'q6_s',
        label: 'Plano de transição claro com cronograma calmo',
        detail: 'Passo a passo de onboarding, suporte dedicado e pontos de apoio ao time.',
        profile: 'S',
      },
      {
        id: 'q6_c',
        label: 'Documentação completa com métricas e SLA',
        detail: 'Especificações técnicas, premissas de cálculo e cláusulas transparentes.',
        profile: 'C',
      },
    ],
  },
];
