import { TextMetrics } from '../types/models';

/**
 * Common Portuguese irregular and auxiliary verb forms (lowercased, normalized).
 */
const IRREGULAR_AND_AUXILIARY_VERBS = new Set<string>([
  // ser
  'ser', 'sou', 'és', 'é', 'somos', 'sois', 'são', 'era', 'eras', 'éramos', 'eram',
  'fui', 'foste', 'foi', 'fomos', 'foram', 'fora', 'foras', 'fôramos', 'foram',
  'serei', 'serás', 'será', 'seremos', 'serão', 'seria', 'serias', 'seríamos', 'seriam',
  'seja', 'sejas', 'sejamos', 'sejam', 'fosse', 'fosses', 'fôssemos', 'fossem',
  'for', 'fores', 'formos', 'forem', 'sendo', 'sido',
  // estar
  'estar', 'estou', 'estás', 'está', 'estamos', 'estão', 'estava', 'estavas',
  'estávamos', 'estavam', 'estive', 'estiveste', 'esteve', 'estivemos', 'estiveram',
  'estarei', 'estarás', 'estará', 'estaremos', 'estarão', 'estaria', 'estariam',
  'esteja', 'estejas', 'estejamos', 'estejam', 'estivesse', 'estivéssemos', 'estivessem',
  'estiver', 'estivermos', 'estiverem', 'estando', 'estado',
  // ter
  'ter', 'tenho', 'tens', 'tem', 'temos', 'tendes', 'têm', 'tinha', 'tinhas',
  'tínhamos', 'tinham', 'tive', 'tiveste', 'teve', 'tivemos', 'tiveram',
  'terei', 'terás', 'terá', 'teremos', 'terão', 'teria', 'teríamos', 'teriam',
  'tenha', 'tenhas', 'tenhamos', 'tenham', 'tivesse', 'tivéssemos', 'tivessem',
  'tiver', 'tivermos', 'tiverem', 'tendo', 'tido',
  // haver
  'haver', 'hei', 'hás', 'há', 'havemos', 'hão', 'havia', 'havíamos', 'haviam',
  'houve', 'houvemos', 'houveram', 'haverei', 'haverá', 'haveremos', 'haverão',
  'haveria', 'haveriam', 'haja', 'hajamos', 'hajam', 'houvesse', 'houvéssemos',
  'houvessem', 'houver', 'houvermos', 'houverem', 'havendo', 'havido',
  // fazer
  'fazer', 'faço', 'fazes', 'faz', 'fazemos', 'fazem', 'fazia', 'fazíamos', 'faziam',
  'fiz', 'fizeste', 'fez', 'fizemos', 'fizeram', 'farei', 'fará', 'faremos', 'farão',
  'faria', 'faríamos', 'fariam', 'faça', 'faças', 'façamos', 'façam',
  'fizesse', 'fizéssemos', 'fizessem', 'fizer', 'fizermos', 'fizerem', 'fazendo', 'feito',
  // ir
  'ir', 'vou', 'vais', 'vai', 'vamos', 'ides', 'vão', 'ia', 'ias', 'íamos', 'iam',
  'irei', 'irás', 'irá', 'iremos', 'irão', 'iria', 'iríamos', 'iriam',
  'vá', 'vás', 'vamos', 'vão', 'indo', 'ido',
  // vir
  'vir', 'venho', 'vens', 'vem', 'vimos', 'vindes', 'vêm', 'vinha', 'vínhamos', 'vinham',
  'vim', 'vieste', 'veio', 'viemos', 'vieram', 'virei', 'virá', 'viremos', 'virão',
  'viria', 'viriam', 'venha', 'venhamos', 'venham', 'viesse', 'viéssemos', 'viessem',
  'vier', 'viermos', 'vierem', 'vindo',
  // poder
  'poder', 'posso', 'podes', 'pode', 'podemos', 'podem', 'podia', 'podíamos', 'podiam',
  'pude', 'pudeste', 'pôde', 'pudemos', 'puderam', 'poderei', 'poderá', 'poderemos',
  'poderão', 'poderia', 'poderíamos', 'poderiam', 'possa', 'possamos', 'possam',
  'pudesse', 'pudéssemos', 'pudessem', 'puder', 'pudermos', 'puderem', 'podendo', 'podido',
  // dever
  'dever', 'devo', 'deves', 'deve', 'devemos', 'devem', 'devia', 'devíamos', 'deviam',
  'devi', 'deveu', 'devemos', 'deveram', 'deverei', 'deverá', 'deveremos', 'deverão',
  'deveria', 'deveríamos', 'deveriam', 'deva', 'devamos', 'devam', 'devesse', 'devendo', 'devido',
  // querer
  'querer', 'quero', 'queres', 'quer', 'queremos', 'querem', 'queria', 'queríamos', 'queriam',
  'quis', 'quiseste', 'quisemos', 'quiseram', 'quererei', 'quererá', 'quererão',
  'quereria', 'quereriam', 'queira', 'queiramos', 'queiram', 'quisesse', 'quiséssemos',
  'quisessem', 'quiser', 'quisermos', 'quiserem', 'querendo', 'querido',
  // saber
  'saber', 'sei', 'sabes', 'sabe', 'sabemos', 'sabem', 'sabia', 'sabíamos', 'sabiam',
  'soube', 'soubeste', 'soubemos', 'souberam', 'saberei', 'saberá', 'saberemos', 'saberão',
  'saberia', 'saberiam', 'saiba', 'saibamos', 'saibam', 'soubesse', 'soubéssemos',
  'soubessem', 'souber', 'soubermos', 'souberem', 'sabendo', 'sabido',
  // dizer
  'dizer', 'digo', 'dizes', 'diz', 'dizemos', 'dizem', 'dizia', 'dizíamos', 'diziam',
  'disse', 'disseste', 'dissemos', 'disseram', 'direi', 'dirá', 'diremos', 'dirão',
  'diria', 'diríamos', 'diriam', 'diga', 'digamos', 'digam', 'dissesse', 'disséssemos',
  'dissessem', 'disser', 'dissermos', 'disserem', 'dizendo', 'dito',
  // dar
  'dar', 'dou', 'dás', 'dá', 'damos', 'dão', 'dava', 'dávamos', 'davam',
  'dei', 'deste', 'deu', 'demos', 'deram', 'darei', 'dará', 'daremos', 'darão',
  'daria', 'daríamos', 'dariam', 'dê', 'dêmos', 'deem', 'desse', 'déssemos', 'dessem',
  'der', 'dermos', 'derem', 'dando', 'dado',
  // ver
  'ver', 'vejo', 'vês', 'vê', 'vemos', 'veem', 'vêem', 'via', 'víamos', 'viam',
  'vi', 'viste', 'viu', 'vimos', 'viram', 'verei', 'verá', 'veremos', 'verão',
  'veria', 'veríamos', 'veriam', 'veja', 'vejamos', 'vejam', 'visse', 'víssemos', 'vissem',
  'vir', 'virmos', 'virem', 'vendo', 'visto',
  // pôr
  'pôr', 'ponho', 'pões', 'põe', 'pomos', 'põem', 'punha', 'púnhamos', 'punham',
  'pus', 'puseste', 'pôs', 'pusemos', 'puseram', 'porei', 'porá', 'poremos', 'porão',
  'poria', 'poríamos', 'poriam', 'ponha', 'ponhamos', 'ponham', 'pusesse', 'puséssemos',
  'pusessem', 'puser', 'pusermos', 'puserem', 'pondo', 'posto',
]);

/**
 * Common Portuguese nouns, adjectives, prepositions, adverbs, and pronouns
 * that end like verb inflections and should NOT be counted as verbs.
 */
const NON_VERB_EXCLUSIONS = new Set<string>([
  // Prepositions / conjunctions / adverbs / pronouns
  'para', 'por', 'sem', 'nem', 'com', 'entre', 'sobre', 'após', 'até', 'desde',
  'contra', 'ante', 'sob', 'perante', 'quando', 'onde', 'como', 'porque', 'porquê',
  'embora', 'portanto', 'contudo', 'todavia', 'entretanto', 'porém', 'além', 'também',
  'ainda', 'sempre', 'nunca', 'jamais', 'muito', 'pouco', 'mais', 'menos', 'melhor',
  'pior', 'maior', 'menor', 'antes', 'depois', 'agora', 'hoje', 'ontem', 'amanhã',
  'eu', 'tu', 'ele', 'ela', 'nós', 'vós', 'eles', 'elas', 'meu', 'minha', 'seu', 'sua',
  'teu', 'tua', 'nosso', 'nossa', 'isto', 'isso', 'aquilo', 'este', 'esta', 'esse', 'essa',
  'aquele', 'aquela', 'quem', 'qual', 'quais', 'cujo', 'cuja', 'algo', 'nada', 'tudo',
  // Nouns/adjectives ending in -ar/-er/-ir
  'ar', 'bar', 'lar', 'mar', 'par', 'lugar', 'pilar', 'pomar', 'solar', 'lunar',
  'escolar', 'familiar', 'celular', 'particular', 'popular', 'regular', 'irregular',
  'militar', 'auxiliar', 'exemplar', 'circular', 'similar', 'titular', 'vulgar',
  'muscular', 'vascular', 'secular', 'singular', 'plural', 'linear', 'nuclear',
  'dólar', 'açúcar', 'âmbar', 'néctar', 'cadáver', 'caráter', 'éter', 'fêmur',
  'líder', 'câncer', 'laser', 'pôster', 'suéter', 'super', 'hiper', 'inter',
  'mulher', 'colher', 'talher', 'prazer', 'lazer', 'mártir', 'hífen', 'júnior',
  // Nouns/adjectives ending in -ado/-ada/-ido/-ida
  'lado', 'estado', 'mercado', 'cuidado', 'resultado', 'passado', 'feriado',
  'obrigado', 'obrigada', 'gado', 'fado', 'grado', 'sábado', 'recado', 'pecado',
  'calçado', 'telhado', 'gramado', 'salgado', 'gelado', 'pesado', 'privado',
  'adequado', 'inadequado', 'variado', 'demasiado', 'ordenado', 'condado',
  'vida', 'comida', 'bebida', 'saída', 'medida', 'ferida', 'dúvida', 'dívida',
  'avenida', 'corrida', 'partida', 'subida', 'descida', 'batida', 'perdida',
  'sentido', 'partido', 'tecido', 'pedido', 'vestido', 'conteúdo', 'período',
  'marido', 'ouvido', 'ruído', 'líquido', 'sólido', 'rápido', 'tímido', 'rígido',
  'válido', 'inválido', 'ácido', 'útil', 'indivíduo', 'resíduo',
  // Nouns/adjectives ending in -ando/-endo/-indo
  'bando', 'comando', 'mando', 'quando', 'fundo', 'mundo', 'segundo', 'segunda',
  'profundo', 'oriundo', 'lindo', 'linda', 'findo', 'infundo',
  // Nouns/adjectives ending in -eu/-iu/-ei/-ou
  'céu', 'véu', 'réu', 'museu', 'troféu', 'apogeu', 'europeu', 'judeu', 'ateu',
  'plebeu', 'liceu', 'mausoléu', 'lei', 'rei', 'frei', 'frio', 'rio', 'tio', 'navio',
  'ou', 'sou',
  // Nouns/adjectives ending in -amos/-emos/-imos
  'ramos', 'vamos', 'primas', 'primos', 'mínimos', 'máximos', 'ótimos', 'péssimos',
]);

/**
 * Portuguese stopwords excluded from repeated-word detection.
 */
const PORTUGUESE_STOPWORDS = new Set<string>([
  'para', 'pelo', 'pela', 'pelos', 'pelas', 'como', 'mais', 'menos', 'muito', 'muita',
  'muitos', 'muitas', 'pouco', 'pouca', 'poucos', 'poucas', 'sobre', 'entre', 'após',
  'desde', 'contra', 'ante', 'perante', 'isso', 'isto', 'aquilo', 'este', 'esta',
  'estes', 'estas', 'esse', 'essa', 'esses', 'essas', 'aquele', 'aquela', 'aqueles',
  'aquelas', 'seus', 'suas', 'nosso', 'nossa', 'nossos', 'nossas', 'qual', 'quais',
  'quem', 'onde', 'quando', 'porque', 'porquê', 'pois', 'então', 'assim', 'também',
  'ainda', 'apenas', 'mesmo', 'mesma', 'mesmos', 'mesmas', 'outro', 'outra', 'outros',
  'outras', 'cada', 'todo', 'toda', 'todos', 'todas', 'tudo', 'nada', 'algo', 'alguém',
  'ninguém', 'nenhum', 'nenhuma', 'algum', 'alguma', 'alguns', 'algumas', 'tanto',
  'tanta', 'tantos', 'tantas', 'quanto', 'quanta', 'quantos', 'quantas', 'forma',
  'modo', 'meio', 'através', 'durante', 'antes', 'depois', 'agora', 'hoje', 'ontem',
  'sempre', 'nunca', 'jamais', 'talvez', 'quase', 'logo', 'portanto', 'contudo',
  'todavia', 'entretanto', 'porém', 'embora', 'conforme', 'segundo', 'enquanto',
  'caso', 'eles', 'elas', 'você', 'vocês', 'dela', 'dele', 'deles', 'delas',
  'nela', 'nele', 'neles', 'nelas', 'numa', 'numas', 'nuns', 'duma', 'dumas',
  'duns', 'pela', 'pelo', 'cujo', 'cuja', 'cujos', 'cujas', 'será', 'serão',
  'foram', 'eram', 'está', 'estão', 'tinha', 'temos', 'pode', 'podem', 'deve',
  'devem', 'fazer', 'feito', 'sido', 'haver', 'havia', 'houve', 'seja', 'sendo',
]);

/**
 * Regular Portuguese verb suffix patterns (excluding ambiguous endings like -ia/-em/-es).
 */
const REGULAR_VERB_REGEX =
  /^(?:[a-zà-ÿ]{2,}(?:ar|er|ir|ando|endo|indo|ondo|ava|avam|ávamos|aste|astes|aram|ará|arão|arei|aremos|aria|ariam|aríamos|asse|assem|ássemos|este|estes|eram|erá|erão|erei|eremos|eria|eriam|eríamos|esse|essem|êssemos|iram|irá|irão|irei|iremos|iria|iriam|iríamos|isse|issem|íssemos|amos|emos|imos|ado|ada|ados|adas|ido|ida|idos|idas|ou|eu|iu|ei))$/i;

function isPortugueseVerb(rawWord: string): boolean {
  const word = rawWord.toLowerCase();
  if (word.length < 2) return false;
  if (IRREGULAR_AND_AUXILIARY_VERBS.has(word)) return true;
  if (NON_VERB_EXCLUSIONS.has(word)) return false;
  if (word.length < 4) return false;
  return REGULAR_VERB_REGEX.test(word);
}

function countWrappedLines(text: string): number {
  if (text.trim().length === 0) return 0;
  const rawLines = text.split(/\r?\n/);
  let total = 0;
  for (const line of rawLines) {
    total += line.length === 0 ? 1 : Math.ceil(line.length / 80);
  }
  return total;
}

function detectMechanicalAlerts(
  text: string,
  verbosRepetidos: Array<{ verbo: string; count: number }>,
  palavrasRepetidas: Array<{ palavra: string; count: number }>
): TextMetrics['alertasMecanicos'] {
  const alertas: TextMetrics['alertasMecanicos'] = [];

  const ortografiaRules: Array<{
    regex: RegExp;
    mensagem: string;
    sugestao: string;
  }> = [
    {
      regex: /\bconcerteza\b/gi,
      mensagem: 'Grafia incorreta: "concerteza" deve ser escrito separado.',
      sugestao: 'com certeza',
    },
    {
      regex:
        /\bagente\s+(?:vai|vamos|pode|podemos|deve|devemos|faz|fazemos|tem|temos|precisa|precisamos|quer|queremos|sabe|sabemos|acha|achamos|vê|vemos|está|estamos|era|éramos|foi|fomos|tinha|tínhamos)\b/gi,
      mensagem:
        'Possível confusão entre "agente" (quem age) e "a gente" (equivalente a nós).',
      sugestao: 'a gente',
    },
    {
      regex: /(?:,|;|\.)\s*mais\s+(?=(?:não|sim|também|ainda|hoje|agora|o|a|os|as|um|uma|é|são|foi|foram|há|tem|pode|deve|isso|isto|ele|ela|eles|elas)\b)/gi,
      mensagem:
        'Verifique o uso de "mais" (intensidade/adição) em contexto adversativo; talvez o correto seja "mas".',
      sugestao: 'mas',
    },
    {
      regex: /\b(?:para|pra)\s+mim\s+[a-zà-ÿ]+(?:ar|er|ir|or)\b/gi,
      mensagem:
        'O pronome "mim" não conjuga verbo no infinitivo. Use "para eu" antes de verbos.',
      sugestao: 'para eu + verbo',
    },
    {
      regex: /\bhouveram\b/gi,
      mensagem:
        'O verbo "haver" no sentido de existir é impessoal e não vai para o plural.',
      sugestao: 'houve',
    },
    {
      regex:
        /\bfazem\s+(?:\d+|alguns|muitos|poucos|vários|dois|três|quatro|cinco|seis|sete|oito|nove|dez)\s+(?:anos?|meses|dias?|semanas?|horas?)\b/gi,
      mensagem:
        'O verbo "fazer" indicando tempo decorrido é impessoal e fica no singular.',
      sugestao: 'faz',
    },
    {
      regex: /\bapartir\b/gi,
      mensagem: 'Grafia incorreta: "apartir" deve ser escrito separado.',
      sugestao: 'a partir',
    },
    {
      regex: /\bderrepente\b/gi,
      mensagem: 'Grafia incorreta: "derrepente" deve ser escrito separado.',
      sugestao: 'de repente',
    },
    {
      regex: /\batraz\b/gi,
      mensagem: 'Grafia incorreta: o advérbio de lugar escreve-se com "s" e acento.',
      sugestao: 'atrás',
    },
    {
      regex: /\bexcess[aã]o\b/gi,
      mensagem: 'Grafia incorreta: "excessão" escreve-se com "ç".',
      sugestao: 'exceção',
    },
    {
      regex: /\bprevil[eé]gio\b/gi,
      mensagem: 'Grafia incorreta: "previlégio" escreve-se com "i" na primeira sílaba.',
      sugestao: 'privilégio',
    },
    {
      regex: /\bmenas\b/gi,
      mensagem: '"menos" é invariável e nunca assume a forma "menas".',
      sugestao: 'menos',
    },
    {
      regex: /\b(?:seje|esteje)\b/gi,
      mensagem: 'Forma verbal não padrão na norma culta.',
      sugestao: 'seja / esteja',
    },
    {
      regex: /\bporisso\b/gi,
      mensagem: 'Grafia incorreta: "porisso" deve ser escrito separado.',
      sugestao: 'por isso',
    },
    {
      regex: /\bnada\s+haver\b/gi,
      mensagem: 'Expressão incorreta: o correto para indicar falta de relação é "nada a ver".',
      sugestao: 'nada a ver',
    },
  ];

  for (const rule of ortografiaRules) {
    const match = text.match(rule.regex);
    if (match && match.length > 0) {
      alertas.push({
        tipo: 'ortografia',
        mensagem: rule.mensagem,
        trecho: match[0].trim(),
        sugestao: rule.sugestao,
      });
    }
  }

  // Pontuação e espaçamento
  if (/[^\s] {2,}[^\s]/.test(text)) {
    alertas.push({
      tipo: 'pontuacao',
      mensagem: 'Há espaços duplos entre palavras no texto.',
      sugestao: 'Substitua espaços múltiplos por apenas um espaço.',
    });
  }

  const spaceBeforePunct = text.match(/\S\s+[,.;:!?]/);
  if (spaceBeforePunct) {
    alertas.push({
      tipo: 'pontuacao',
      mensagem: 'Evite espaço antes de sinais de pontuação.',
      trecho: spaceBeforePunct[0],
      sugestao: 'Remova o espaço antes da pontuação.',
    });
  }

  const missingSpaceAfterPunct = text.match(/[,;:!?][A-Za-zÀ-ÿ]/);
  if (missingSpaceAfterPunct) {
    alertas.push({
      tipo: 'pontuacao',
      mensagem: 'Falta espaço após sinal de pontuação.',
      trecho: missingSpaceAfterPunct[0],
      sugestao: 'Insira um espaço após a pontuação.',
    });
  }

  // Estilo: frases muito longas (> 45 palavras)
  const sentences = text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  for (const sentence of sentences) {
    const wordsInSentence = sentence.split(/\s+/).filter(Boolean);
    if (wordsInSentence.length > 45) {
      alertas.push({
        tipo: 'estilo',
        mensagem: `Frase muito longa (${wordsInSentence.length} palavras). Períodos extensos prejudicam a clareza.`,
        trecho: `${wordsInSentence.slice(0, 10).join(' ')}...`,
        sugestao: 'Divida o período em duas ou mais frases menores.',
      });
    }
  }

  // Repetições
  for (const item of verbosRepetidos) {
    alertas.push({
      tipo: 'repeticao',
      mensagem: `O verbo "${item.verbo}" aparece ${item.count} vezes no texto.`,
      trecho: item.verbo,
      sugestao: 'Considere substituir algumas ocorrências por sinônimos.',
    });
  }

  for (const item of palavrasRepetidas) {
    alertas.push({
      tipo: 'repeticao',
      mensagem: `A palavra "${item.palavra}" repete-se ${item.count} vezes no texto.`,
      trecho: item.palavra,
      sugestao: 'Use sinônimos ou pronomes para enriquecer a coesão lexical.',
    });
  }

  return alertas;
}

/**
 * Analyzes a Portuguese text and returns structural metrics, verb detection,
 * repetition counts, and mechanical correction alerts.
 */
export function analyzeText(text: string): TextMetrics {
  const safeText = text ?? '';
  const trimmed = safeText.trim();

  const caracteresComEspaco = safeText.length;
  const caracteresSemEspaco = safeText.replace(/\s/g, '').length;
  const palavras = trimmed.length === 0 ? 0 : trimmed.split(/\s+/).filter(Boolean).length;
  const linhas = countWrappedLines(safeText);
  const paragrafos =
    trimmed.length === 0
      ? 0
      : safeText
          .split(/\r?\n/)
          .filter((line) => line.trim().length > 0).length;

  const tokens = safeText.match(/[A-Za-zÀ-ÿ]+(?:-[A-Za-zÀ-ÿ]+)*/g) ?? [];

  const verbCounts = new Map<string, number>();
  const wordCounts = new Map<string, number>();
  let verbosCount = 0;

  for (const token of tokens) {
    const lower = token.toLowerCase();

    if (isPortugueseVerb(lower)) {
      verbosCount += 1;
      verbCounts.set(lower, (verbCounts.get(lower) ?? 0) + 1);
    }

    if (lower.length >= 4 && !PORTUGUESE_STOPWORDS.has(lower)) {
      wordCounts.set(lower, (wordCounts.get(lower) ?? 0) + 1);
    }
  }

  const verbosEncontrados = Array.from(verbCounts.keys());

  const verbosRepetidos = Array.from(verbCounts.entries())
    .filter(([, count]) => count >= 3)
    .map(([verbo, count]) => ({ verbo, count }))
    .sort((a, b) => b.count - a.count);

  const palavrasRepetidas = Array.from(wordCounts.entries())
    .filter(([, count]) => count >= 4)
    .map(([palavra, count]) => ({ palavra, count }))
    .sort((a, b) => b.count - a.count);

  const alertasMecanicos = detectMechanicalAlerts(
    safeText,
    verbosRepetidos,
    palavrasRepetidas
  );

  return {
    caracteresComEspaco,
    caracteresSemEspaco,
    palavras,
    linhas,
    paragrafos,
    verbosCount,
    verbosEncontrados,
    verbosRepetidos,
    palavrasRepetidas,
    alertasMecanicos,
  };
}
