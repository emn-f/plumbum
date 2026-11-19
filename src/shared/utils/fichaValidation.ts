import { FichaPlanejamento, GeneroTextual } from '../types/models';

export type EtapaPlanejamento =
  | 'assunto'
  | 'tema'
  | 'textos-motivadores'
  | 'palavras-chave'
  | 'tese'
  | 'argumentos'
  | 'lista-ideias'
  | 'intervencao'
  | 'resumo'
  | 'producao-textual';

export interface GeneroConfig {
  id: GeneroTextual;
  label: string;
  description: string;
  requerIntervencao: boolean;
  dicasEtapas: Partial<Record<EtapaPlanejamento, string>>;
  camposExtras?: Array<{
    key: string;
    label: string;
    placeholder: string;
    hint: string;
  }>;
}

export interface DicaPedagogica {
  etapa: EtapaPlanejamento;
  titulo: string;
  descricao: string;
  dicaPrincipal: string;
  exemplos: string[];
  checklist: string[];
}

export interface AnalisePlanejamentoResult {
  score: number;
  aprovado: boolean;
  pendencias: string[];
  pontosFortes: string[];
}

export const GENEROS_CONFIG: Record<GeneroTextual, GeneroConfig> = {
  'dissertativo-argumentativo': {
    id: 'dissertativo-argumentativo',
    label: 'Dissertativo-Argumentativo (ENEM)',
    description:
      'Texto em prosa na 3ª pessoa que defende um ponto de vista com argumentos consistentes e apresenta proposta de intervenção social.',
    requerIntervencao: true,
    dicasEtapas: {
      tese: 'Formule uma tese clara em 3ª pessoa, indicando o posicionamento e as causas/consequências do problema.',
      argumentos:
        'Selecione dois argumentos principais (D1 e D2) sustentados por repertório sociocultural produtivo.',
      intervencao:
        'Detalhe os elementos obrigatórios (Agente, Ação, Meio/Modo e Finalidade) respeitando os direitos humanos.',
      'producao-textual':
        'Estruture em 4 parágrafos: Introdução (contexto + tese), D1, D2 e Conclusão (retomada + intervenção).',
    },
  },
  'artigo-opiniao': {
    id: 'artigo-opiniao',
    label: 'Artigo de Opinião',
    description:
      'Texto jornalístico-argumentativo em que o autor assina e defende explicitamente sua visão sobre um tema atual e polêmico.',
    requerIntervencao: false,
    dicasEtapas: {
      tese: 'Assuma um posicionamento explícito (pode usar 1ª pessoa do singular ou do plural) diante da polêmica.',
      argumentos:
        'Combine dados atuais, exemplos concretos e contra-argumentação para persuadir o leitor.',
      intervencao:
        'Etapa opcional neste gênero: você pode concluir com uma reflexão crítica ou encaminhamento.',
      'producao-textual':
        'Crie um título atrativo e mantenha diálogo direto com o público-alvo do veículo de comunicação.',
    },
    camposExtras: [
      {
        key: 'veiculo_publicacao',
        label: 'Veículo de publicação pretendido',
        placeholder: 'Ex.: Jornal escolar, portal de notícias, revista jovem',
        hint: 'Define o grau de formalidade e o perfil dos leitores.',
      },
    ],
  },
  cronica: {
    id: 'cronica',
    label: 'Crônica',
    description:
      'Texto narrativo-reflexivo breve que parte de uma cena ou acontecimento do cotidiano com olhar sensível, irônico ou poético.',
    requerIntervencao: false,
    dicasEtapas: {
      tese: 'Defina a ideia central ou reflexão sobre o cotidiano que a narrativa vai revelar ao leitor.',
      argumentos:
        'Descreva os momentos-chave, personagens ou conflitos cotidianos que sustentam o olhar da crônica.',
      intervencao:
        'Não há proposta de intervenção formal; o desfecho deve provocar reflexão, surpresa ou empatia.',
      'producao-textual':
        'Valorize diálogos naturais, ritmo leve e detalhes sensoriais do dia a dia.',
    },
    camposExtras: [
      {
        key: 'foco_narrativo',
        label: 'Foco narrativo',
        placeholder: 'Ex.: 1ª pessoa (narrador-personagem) ou 3ª pessoa (observador)',
        hint: 'Escolha quem conta a cena cotidiana.',
      },
    ],
  },
  'carta-argumentativa': {
    id: 'carta-argumentativa',
    label: 'Carta Argumentativa',
    description:
      'Texto epistolar dirigido a um interlocutor específico com o objetivo de convencê-lo ou reivindicar uma mudança.',
    requerIntervencao: false,
    dicasEtapas: {
      tese: 'Deixe claro o pedido, a reivindicação ou a posição defendida logo após a saudação inicial.',
      argumentos:
        'Adapte os argumentos aos interesses e responsabilidades do destinatário escolhido.',
      intervencao:
        'Mesmo sem o formato ENEM obrigatório, vale indicar ações práticas que o destinatário pode adotar.',
      'producao-textual':
        'Inclua local e data, vocativo adequado, corpo argumentativo, despedida cordial e assinatura.',
    },
    camposExtras: [
      {
        key: 'destinatario',
        label: 'Destinatário (Interlocutor)',
        placeholder: 'Ex.: Secretário(a) de Educação, Direção da Escola',
        hint: 'Define o nível de formalidade e os pronomes de tratamento.',
      },
      {
        key: 'remetente',
        label: 'Remetente (Papel social)',
        placeholder: 'Ex.: Estudante do Ensino Médio, Representante de Turma',
        hint: 'Identifica quem assina a carta.',
      },
    ],
  },
  'resumo-academico': {
    id: 'resumo-academico',
    label: 'Resumo Acadêmico',
    description:
      'Síntese fiel, objetiva e concisa das ideias principais de um texto-base, sem emitir opiniões pessoais.',
    requerIntervencao: false,
    dicasEtapas: {
      tese: 'Identifique a tese ou objetivo central do autor do texto-base (sem inserir opinião própria).',
      argumentos:
        'Liste os principais tópicos, métodos ou evidências apresentados no texto original na ordem lógica.',
      intervencao:
        'Não se aplica ao resumo acadêmico; finalize sintetizando a conclusão do texto-base.',
      'producao-textual':
        'Use verbos de atribuição ("o autor afirma", "a pesquisa demonstra") e mantenha objetividade total.',
    },
    camposExtras: [
      {
        key: 'referencia_texto_base',
        label: 'Referência do texto-base',
        placeholder: 'Ex.: Autor, título da obra/artigo e ano de publicação',
        hint: 'Fundamental para situar a fonte resumida.',
      },
    ],
  },
};

export const DICAS_PEDAGOGICAS: Record<EtapaPlanejamento, DicaPedagogica> = {
  assunto: {
    etapa: 'assunto',
    titulo: '1. Definição do Assunto',
    descricao:
      'O assunto é o campo amplo do conhecimento ao qual a proposta pertence (ex.: Educação, Meio Ambiente, Saúde Pública).',
    dicaPrincipal:
      'Identifique a grande área antes de afunilar para o recorte específico do tema.',
    exemplos: [
      'Educação e inclusão digital',
      'Saúde mental na adolescência',
      'Sustentabilidade e consumo urbano',
    ],
    checklist: [
      'O assunto está claro e delimitado em poucas palavras?',
      'Ele dialoga com a área temática proposta?',
    ],
  },
  tema: {
    etapa: 'tema',
    titulo: '2. Escolha ou Recorte do Tema',
    descricao:
      'O tema é o recorte específico dentro do assunto, geralmente formulado como um problema ou questão social a ser discutida.',
    dicaPrincipal:
      'Leia cada palavra do recorte temático para não tangenciar nem fugir do tema.',
    exemplos: [
      'Os desafios da democratização do acesso à internet no Brasil',
      'O impacto das redes sociais na saúde mental dos jovens',
    ],
    checklist: [
      'Você selecionou um tema da plataforma ou definiu um tema personalizado completo?',
      'Identificou todas as palavras-chave do enunciado temático?',
    ],
  },
  'textos-motivadores': {
    etapa: 'textos-motivadores',
    titulo: '3. Leitura dos Textos Motivadores',
    descricao:
      'Os textos motivadores trazem dados, conceitos e perspectivas iniciais para contextualizar o debate.',
    dicaPrincipal:
      'Nunca copie trechos dos textos motivadores; extraia ideias, dados e direcionamentos para construir sua própria análise.',
    exemplos: [
      'Anotar um dado estatístico para usar como ponto de partida sem plágio',
      'Identificar se o texto motivador aponta uma causa histórica ou social',
    ],
    checklist: [
      'Leu todos os textos motivadores com atenção?',
      'Sublinhou os dados e conceitos centrais sem copiar frases prontas?',
    ],
  },
  'palavras-chave': {
    etapa: 'palavras-chave',
    titulo: '4. Seleção de Palavras-Chave',
    descricao:
      'São os termos nucleares do tema que precisam aparecer e ser retomados ao longo da redação para garantir foco temático.',
    dicaPrincipal:
      'Defina pelo menos 2 ou 3 palavras-chave e pense em sinônimos para evitar repetições excessivas.',
    exemplos: [
      'Palavra-chave 1: Inclusão digital | Palavra-chave 2: Desigualdade | Palavra-chave 3: Cidadania',
    ],
    checklist: [
      'Preencheu pelo menos 2 palavras-chave diretamente ligadas ao tema?',
      'Pensou em sinônimos ou expressões equivalentes para cada uma?',
    ],
  },
  tese: {
    etapa: 'tese',
    titulo: '5. Construção da Tese',
    descricao:
      'A tese é a ideia central que você vai defender do início ao fim do texto, respondendo diretamente ao problema do tema.',
    dicaPrincipal:
      'Uma boa tese é clara, afirmativa e antecipa os dois caminhos argumentativos que serão desenvolvidos.',
    exemplos: [
      'A persistência da desigualdade digital no Brasil decorre tanto da omissão estatal na infraestrutura quanto da baixa capacitação tecnológica escolar.',
    ],
    checklist: [
      'Sua tese tem pelo menos 15 caracteres e expressa uma posição clara?',
      'Ela responde diretamente ao recorte do tema sem ficar vaga?',
    ],
  },
  argumentos: {
    etapa: 'argumentos',
    titulo: '6. Planejamento dos Argumentos',
    descricao:
      'Os argumentos sustentam a tese por meio de causas, consequências, dados, exemplos históricos ou referências socioculturais.',
    dicaPrincipal:
      'Organize ao menos dois blocos argumentativos distintos (D1 e D2) com repertório pertinente e produtivo.',
    exemplos: [
      'Argumento 1 (Causas): Negligência estrutural e falta de investimento público em áreas rurais.',
      'Argumento 2 (Consequências): Exclusão educacional e ampliação da vulnerabilidade socioeconômica.',
    ],
    checklist: [
      'Definiu argumentos consistentes com mais de 20 caracteres?',
      'Cada argumento se conecta diretamente à tese defendida?',
    ],
  },
  'lista-ideias': {
    etapa: 'lista-ideias',
    titulo: '7. Lista de Ideias e Repertório',
    descricao:
      'Espaço livre de brainstorming para registrar citações, filmes, fatos históricos, leis ou exemplos que podem enriquecer o texto.',
    dicaPrincipal:
      'Anote referências que você realmente domina e sabe conectar ao tema de forma natural.',
    exemplos: [
      'Constituição Federal de 1988 (Art. 205 - direito à educação)',
      'Conceito de "Cidadania de Papel" de Gilberto Dimenstein',
    ],
    checklist: [
      'Registrou repertórios ou exemplos que reforçam seus argumentos?',
      'Verificou se as referências têm relação real com o tema?',
    ],
  },
  intervencao: {
    etapa: 'intervencao',
    titulo: '8. Proposta de Intervenção',
    descricao:
      'Solução concreta para o problema discutido, estruturada nos elementos: O quê (Ação), Quem (Agente), Como (Meio/Modo), Onde e Objetivo (Finalidade).',
    dicaPrincipal:
      'Para o gênero Dissertativo-Argumentativo (ENEM), todos os elementos principais devem estar explícitos e articulados aos argumentos.',
    exemplos: [
      'Quem: Ministério das Comunicações | O quê: Ampliar pontos de internet gratuita | Como: Por meio de parcerias com escolas públicas | Objetivo: Garantir acesso igualitário à informação.',
    ],
    checklist: [
      'Definiu claramente Ação (O quê), Agente (Quem), Meio/Modo (Como) e Finalidade (Objetivo)?',
      'A proposta respeita os direitos humanos e resolve os problemas apontados na tese?',
    ],
  },
  resumo: {
    etapa: 'resumo',
    titulo: '9. Revisão e Análise do Plano',
    descricao:
      'Visão consolidada de todas as etapas do planejamento antes de iniciar a escrita definitiva.',
    dicaPrincipal:
      'Leia seu plano em voz alta para checar se Assunto, Tema, Tese, Argumentos e Conclusão formam uma linha lógica contínua.',
    exemplos: [
      'Conferir se o Argumento 1 e o Argumento 2 aparecem retomados na Proposta de Intervenção',
    ],
    checklist: [
      'Todos os campos obrigatórios do gênero estão preenchidos?',
      'Há coerência lógica entre tese, argumentos e conclusão?',
    ],
  },
  'producao-textual': {
    etapa: 'producao-textual',
    titulo: '10. Produção Textual',
    descricao:
      'Momento de transformar o planejamento estruturado em texto completo, cuidando da coesão, coerência e norma culta.',
    dicaPrincipal:
      'Use conectivos adequados entre parágrafos e períodos, revise repetições e confira os alertas mecânicos ao finalizar.',
    exemplos: [
      'Conectivos de introdução de argumento: "Em primeira análise", "Sob essa ótica", "Ademais"',
      'Conectivos de conclusão: "Portanto", "Logo", "Diante do exposto"',
    ],
    checklist: [
      'Seguiu a estrutura esperada para o gênero textual escolhido?',
      'Revisou ortografia, pontuação e tamanho dos períodos após escrever?',
    ],
  },
};

/**
 * Validates a FichaPlanejamento against mandatory pedagogical criteria
 * and returns a 0-100 score, approval status, pending items, and strengths.
 */
export function analisarPlanejamento(
  ficha: FichaPlanejamento
): AnalisePlanejamentoResult {
  const pendencias: string[] = [];
  const pontosFortes: string[] = [];

  const generoConfig =
    GENEROS_CONFIG[ficha.fp_genero] ?? GENEROS_CONFIG['dissertativo-argumentativo'];
  const requerIntervencao = generoConfig.requerIntervencao;

  const weights = requerIntervencao
    ? {
        assunto: 10,
        tema: 10,
        palavrasChave: 15,
        tese: 20,
        argumentos: 20,
        intervencaoItem: 5,
        bonus: 5,
      }
    : {
        assunto: 15,
        tema: 15,
        palavrasChave: 20,
        tese: 25,
        argumentos: 25,
        intervencaoItem: 0,
        bonus: 0,
      };

  let score = 0;

  // 1. Assunto
  if (ficha.fp_assunto.trim().length > 0) {
    score += weights.assunto;
    pontosFortes.push('Assunto definido com clareza.');
  } else {
    pendencias.push('Defina o assunto principal do planejamento.');
  }

  // 2. Tema
  const hasTemaPersonalizado =
    ficha.fp_flag_tema_personalizado === 'S' &&
    ficha.fp_tema_personalizado.trim().length > 0;
  const hasTemaPlataforma =
    (ficha.fp_id_tema !== null && ficha.fp_id_tema > 0) ||
    (ficha.fp_tema_titulo?.trim().length ?? 0) > 0;

  if (hasTemaPersonalizado || hasTemaPlataforma) {
    score += weights.tema;
    pontosFortes.push('Tema selecionado corretamente.');
  } else {
    pendencias.push('Selecione um tema da plataforma ou informe um tema personalizado.');
  }

  // 3. Palavras-chave (>= 2)
  const palavrasChave = [ficha.fp_pc1, ficha.fp_pc2, ficha.fp_pc3]
    .map((pc) => pc.trim())
    .filter((pc) => pc.length > 0);

  if (palavrasChave.length >= 2) {
    score += weights.palavrasChave;
    if (palavrasChave.length === 3) {
      pontosFortes.push('Todas as 3 palavras-chave preenchidas.');
    } else {
      pontosFortes.push('Palavras-chave essenciais definidas.');
    }
  } else {
    pendencias.push('Informe pelo menos 2 palavras-chave relacionadas ao tema.');
  }

  // 4. Tese (>= 15 chars)
  const teseTrimmed = ficha.fp_tese.trim();
  if (teseTrimmed.length >= 15) {
    score += weights.tese;
    pontosFortes.push('Tese estruturada com tamanho adequado.');
  } else {
    pendencias.push('Elabore uma tese com pelo menos 15 caracteres.');
  }

  // 5. Argumentos (>= 20 chars)
  const argumentosTrimmed = ficha.fp_argumentos.trim();
  if (argumentosTrimmed.length >= 20) {
    score += weights.argumentos;
    pontosFortes.push('Argumentação inicial consistente.');
  } else {
    pendencias.push('Desenvolva seus argumentos com pelo menos 20 caracteres.');
  }

  // 6. Proposta de Intervenção (4 elementos obrigatórios quando exigido pelo gênero)
  if (requerIntervencao) {
    const pi = ficha.proposta_intervencao;
    const elementosObrigatorios: Array<{
      value: string;
      label: string;
    }> = [
      { value: pi?.pi_que ?? '', label: 'Ação (O quê)' },
      { value: pi?.pi_quem ?? '', label: 'Agente (Quem)' },
      { value: pi?.pi_como ?? '', label: 'Meio/Modo (Como)' },
      { value: pi?.pi_obj ?? '', label: 'Finalidade (Objetivo)' },
    ];

    let preenchidos = 0;
    for (const elem of elementosObrigatorios) {
      if (elem.value.trim().length > 0) {
        score += weights.intervencaoItem;
        preenchidos += 1;
      } else {
        pendencias.push(
          `Preencha o elemento "${elem.label}" da Proposta de Intervenção.`
        );
      }
    }

    if (preenchidos === 4) {
      pontosFortes.push('Proposta de Intervenção completa com os 4 elementos essenciais.');
    }

    if (
      (pi?.pi_onde ?? '').trim().length > 0 ||
      ficha.fp_ideias_soltas.trim().length > 0
    ) {
      score += weights.bonus;
    }
  }

  const finalScore = Math.min(100, Math.max(0, score));
  const aprovado = pendencias.length === 0 && finalScore >= 70;

  return {
    score: finalScore,
    aprovado,
    pendencias,
    pontosFortes,
  };
}
