import {
  AuthSession,
  ComentarioCorrecao,
  Conquista,
  FichaPlanejamento,
  RankingEntry,
  Relatorio,
  Tema,
  Texto,
  Turma,
  User,
} from '../../types/models';

export interface StoredUser extends User {
  passwordHash: string;
}

export interface MockDatabase {
  users: StoredUser[];
  turmas: Turma[];
  temas: Tema[];
  fichas: FichaPlanejamento[];
  textos: Texto[];
  comentarios: ComentarioCorrecao[];
  relatorios: Relatorio[];
  resetTokens: Record<string, { email: string; code: string; expiresAt: string }>;
}

const STORAGE_KEY = 'plumbum_mock_db_v1';

export async function hashPassword(password: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoder = new TextEncoder();
    const data = encoder.encode(`plumbum_salt:${password}`);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback for environments without crypto.subtle
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    hash = (hash << 5) - hash + password.charCodeAt(i);
    hash |= 0;
  }
  return `fb_${Math.abs(hash).toString(16)}`;
}

export const CONQUISTAS_CATALOGO: Omit<Conquista, 'desbloqueada'>[] = [
  {
    id: 'primeiro_plano',
    titulo: 'Arquiteto de Ideias',
    descricao: 'Concluiu seu primeiro plano de texto na Ficha de Planejamento.',
    icone: 'architecture',
    xp_bonus: 50,
  },
  {
    id: 'primeiro_texto',
    titulo: 'Primeira Pena',
    descricao: 'Enviou sua primeira redação para correção.',
    icone: 'edit_note',
    xp_bonus: 100,
  },
  {
    id: 'proposta_completa',
    titulo: 'Agente de Mudança',
    descricao: 'Preencheu os 4 elementos obrigatórios da Proposta de Intervenção.',
    icone: 'psychology',
    xp_bonus: 60,
  },
  {
    id: 'revisao_aprovada',
    titulo: 'Texto Aprovado',
    descricao: 'Recebeu sua primeira Correção II concluída pelo professor.',
    icone: 'verified',
    xp_bonus: 120,
  },
  {
    id: 'multi_genero',
    titulo: 'Escritor Versátil',
    descricao: 'Planejou um texto em um gênero além do dissertativo-argumentativo.',
    icone: 'auto_stories',
    xp_bonus: 80,
  },
];

function createSeedDatabase(): MockDatabase {
  const now = new Date().toISOString();
  // Precomputed hash for '123456' via fallback-independent seed: we'll also support plain seed check or re-hash on init
  return {
    users: [
      {
        id_user: 1,
        user_dtcadastro: '2026-01-10T10:00:00.000Z',
        user_nome: 'Christian Silva (Estudante Demo)',
        user_email: 'estudante@plumbum.ifba.edu.br',
        user_tipo: 'E',
        turma_id: 1,
        xp: 230,
        nivel: 3,
        streak_dias: 4,
        conquistas: ['primeiro_plano', 'proposta_completa'],
        passwordHash: '__seed_123456__',
      },
      {
        id_user: 2,
        user_dtcadastro: '2026-01-05T09:00:00.000Z',
        user_nome: 'Profa. Lanuza Santos (Demo)',
        user_email: 'professor@plumbum.ifba.edu.br',
        user_tipo: 'P',
        turma_id: 1,
        xp: 500,
        nivel: 5,
        streak_dias: 10,
        conquistas: [],
        passwordHash: '__seed_123456__',
      },
      {
        id_user: 3,
        user_dtcadastro: '2026-02-01T14:00:00.000Z',
        user_nome: 'Maria Clara Oliveira',
        user_email: 'mariaclara@plumbum.ifba.edu.br',
        user_tipo: 'E',
        turma_id: 1,
        xp: 340,
        nivel: 4,
        streak_dias: 7,
        conquistas: ['primeiro_plano', 'primeiro_texto', 'revisao_aprovada'],
        passwordHash: '__seed_123456__',
      },
    ],
    turmas: [
      {
        id_turma: 1,
        turma_nome: '3º Ano Informática — Mosaico',
        turma_data_cadastro: '2026-02-01',
        turma_ano_letivo: 2026,
        turma_ensino: 'T',
        turma_ano: 3,
        turma_semestre: 1,
        turma_obs: 'Turma piloto do projeto PIBIC/IFBA Camaçari.',
        prof_id: 2,
        estudantes_ids: [1, 3],
      },
    ],
    temas: [
      {
        id_tema: 1,
        tema: 'Desafios para a democratização do acesso à leitura e escrita digital no Brasil',
        assunto: 'Educação e Tecnologia',
        textos_motivadores: [
          'Texto I: Segundo o IBGE, embora o acesso à internet tenha crescido nos últimos anos, a qualidade da conexão e a disponibilidade de dispositivos adequados para estudo ainda são desiguais entre regiões.',
          'Texto II: Conforme Cabral (2013), o planejamento textual prévio potencializa a clareza argumentativa e a progressão temática do estudante.',
        ],
        genero_textual: 'dissertativo-argumentativo',
        tema_prof_vinculado: 2,
        prof_nome: 'Profa. Lanuza Santos (Demo)',
        turma_id: 1,
        escopo: 'turma',
        created_at: '2026-02-10T10:00:00.000Z',
      },
      {
        id_tema: 2,
        tema: 'Invisibilidade do trabalho de cuidado e seus impactos socioeconômicos',
        assunto: 'Sociedade e Direitos Humanos',
        textos_motivadores: [
          'Texto I: Dados da PNAD Contínua apontam que mulheres dedicam quase o dobro de horas semanais aos afazeres domésticos e cuidados não remunerados em comparação aos homens.',
        ],
        genero_textual: 'dissertativo-argumentativo',
        tema_prof_vinculado: 2,
        prof_nome: 'Profa. Lanuza Santos (Demo)',
        turma_id: null,
        escopo: 'plataforma',
        created_at: '2026-02-15T10:00:00.000Z',
      },
    ],
    fichas: [
      {
        id_fp: 1,
        estudante_id: 1,
        estudante_nome: 'Christian Silva (Estudante Demo)',
        turma_id: 1,
        fp_assunto: 'Educação e Tecnologia',
        fp_id_tema: 1,
        fp_tema_titulo: 'Desafios para a democratização do acesso à leitura e escrita digital no Brasil',
        fp_tema_personalizado: '',
        fp_flag_tema_personalizado: 'N',
        fp_genero: 'dissertativo-argumentativo',
        fp_pc1: 'inclusão digital',
        fp_pc2: 'letramento',
        fp_pc3: 'desigualdade',
        fp_tese: 'A ausência de infraestrutura tecnológica nas escolas públicas perpetua a exclusão letrada no país.',
        fp_argumentos: 'Arg 1: Desigualdade de acesso à banda larga em zonas periféricas. Arg 2: Falta de formação docente para metodologias ativas de escrita.',
        fp_ideias_soltas: 'Citar Paulo Freire; mencionar laboratórios de informática do IFBA.',
        fp_flag_ideias_soltas: 'S',
        fp_id_proposta_intervencao: 1,
        proposta_intervencao: {
          id_prop_intervencao: 1,
          pi_que: 'Ampliar laboratórios digitais e oficinas de plano de texto',
          pi_quem: 'O Ministério da Educação em parceria com secretarias estaduais',
          pi_como: 'Por meio de editais de conectividade escolar e formação continuada',
          pi_onde: 'Nas escolas públicas de ensino básico',
          pi_obj: 'Garantir equidade no desenvolvimento da competência escrita',
        },
        fp_correcao: 1,
        fp_status: 'corrigido',
        analise_aprovada: true,
        created_at: '2026-03-01T12:00:00.000Z',
        updated_at: '2026-03-02T15:00:00.000Z',
      },
      {
        id_fp: 2,
        estudante_id: 1,
        estudante_nome: 'Christian Silva (Estudante Demo)',
        turma_id: 1,
        fp_assunto: 'Saúde Mental',
        fp_id_tema: null,
        fp_tema_titulo: 'Impactos das redes sociais na atenção dos jovens',
        fp_tema_personalizado: 'Impactos das redes sociais na atenção dos jovens',
        fp_flag_tema_personalizado: 'S',
        fp_genero: 'dissertativo-argumentativo',
        fp_pc1: 'algoritmos',
        fp_pc2: 'ansiedade',
        fp_pc3: 'educação midiática',
        fp_tese: 'O uso excessivo de plataformas digitais orientadas por algoritmos fragmenta a capacidade de concentração juvenil.',
        fp_argumentos: 'Economia da atenção e privação de sono entre estudantes do ensino médio.',
        fp_ideias_soltas: 'Rascunho privado ainda em construção.',
        fp_flag_ideias_soltas: 'S',
        proposta_intervencao: {
          pi_que: 'Criar programas de educação midiática',
          pi_quem: 'Escolas e famílias',
          pi_como: 'Com rodas de conversa e limites saudáveis de tela',
          pi_onde: 'No ambiente escolar',
          pi_obj: 'Promover bem-estar digital',
        },
        fp_correcao: 0,
        fp_status: 'rascunho',
        analise_aprovada: false,
        created_at: now,
        updated_at: now,
      },
    ],
    textos: [
      {
        id_txt: 1,
        txt_data_criacao: '2026-03-03T14:00:00.000Z',
        txt_id_estud: 1,
        estudante_nome: 'Christian Silva (Estudante Demo)',
        txt_id_fp: 1,
        titulo: 'A escrita como direito cidadão na era digital',
        texto:
          'Na contemporaneidade, o acesso à leitura e à escrita digital tornou-se condição indispensável para o exercício pleno da cidadania. Contudo, a ausência de infraestrutura tecnológica nas escolas públicas perpetua a exclusão letrada no Brasil.\n\nEm primeira análise, observa-se que a desigualdade de acesso à banda larga em zonas periféricas limita o contato dos estudantes com ferramentas de produção textual. Além disso, a falta de formação docente para metodologias baseadas em plano de texto dificulta a superação dessas barreiras.\n\nPortanto, cabe ao Ministério da Educação, em parceria com as secretarias estaduais, ampliar laboratórios digitais e oficinas de planejamento textual nas escolas públicas, por meio de editais de conectividade e formação continuada, a fim de garantir equidade no desenvolvimento da competência escrita.',
        txt_correcao: 0,
        txt_status: 'aguardando',
        updated_at: '2026-03-03T14:30:00.000Z',
      },
    ],
    comentarios: [
      {
        id_comentario: 1,
        alvo_tipo: 'plano',
        alvo_id: 1,
        autor_id: 2,
        autor_nome: 'Profa. Lanuza Santos (Demo)',
        campo_plano: 'tese',
        trecho_selecionado: 'A ausência de infraestrutura tecnológica nas escolas públicas perpetua a exclusão letrada no país.',
        comentario: 'Excelente tese! Clara, objetiva e diretamente articulada aos dois argumentos seguintes.',
        categoria: 'Elogio',
        titulo: 'Tese bem delimitada',
        tags: ['tese', 'coerência', 'correção-1'],
        created_at: '2026-03-02T14:55:00.000Z',
      },
    ],
    relatorios: [
      {
        id_relatorio: 1,
        relat_date: '2026-03-02T15:00:00.000Z',
        relat_id_fp: 1,
        relat_id_txt: null,
        estudante_id: 1,
        estudante_nome: 'Christian Silva (Estudante Demo)',
        tema_titulo: 'Desafios para a democratização do acesso à leitura e escrita digital no Brasil',
        relat_desc: 'Relatório Preliminar (Correção I): Plano de texto aprovado com todos os elementos estruturais consistentes.',
        relat_tipo: 0,
        relat_obs: 'Estudante liberado para a etapa de Produção Textual.',
        nota_estimada: 90,
        categorias_resumo: { Elogio: 1 },
      },
    ],
    resetTokens: {},
  };
}

export function loadMockDb(): MockDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as MockDatabase;
    }
  } catch {
    // ignore corrupted localStorage
  }
  const seed = createSeedDatabase();
  saveMockDb(seed);
  return seed;
}

export function saveMockDb(db: MockDatabase): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore quota errors in headless environments
  }
}

export function resetMockDb(): MockDatabase {
  const seed = createSeedDatabase();
  saveMockDb(seed);
  return seed;
}

export function createMockToken(user: User): string {
  const payload = btoa(
    unescape(
      encodeURIComponent(
        JSON.stringify({
          id_user: user.id_user,
          user_tipo: user.user_tipo,
          user_email: user.user_email,
          exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
        })
      )
    )
  );
  return `mock-jwt.${payload}.sig`;
}

export function sanitizeUser(u: StoredUser): User {
  const { passwordHash: _ignored, ...rest } = u;
  return rest;
}

export function computeNivel(xp: number): number {
  return Math.max(1, Math.floor(xp / 100) + 1);
}

export function buildRanking(db: MockDatabase, turmaId?: number | null): RankingEntry[] {
  return db.users
    .filter((u) => u.user_tipo === 'E' && (turmaId === undefined || turmaId === null || u.turma_id === turmaId))
    .map((u) => ({
      id_user: u.id_user,
      nome: u.user_nome,
      xp: u.xp ?? 0,
      nivel: u.nivel ?? computeNivel(u.xp ?? 0),
      textos_concluidos: db.textos.filter((t) => t.txt_id_estud === u.id_user && t.txt_status !== 'rascunho').length,
      turma_id: u.turma_id ?? null,
    }))
    .sort((a, b) => b.xp - a.xp);
}

export function toSession(user: StoredUser): AuthSession {
  return {
    token: createMockToken(user),
    user: sanitizeUser(user),
    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
  };
}
