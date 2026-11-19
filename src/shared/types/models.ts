export type UserTipo = 'A' | 'E' | 'P';

export type EnsinoTipo = 'F' | 'M' | 'T' | 'S';

export type GeneroTextual =
  | 'dissertativo-argumentativo'
  | 'artigo-opiniao'
  | 'cronica'
  | 'carta-argumentativa'
  | 'resumo-academico';

export type FichaStatus = 'rascunho' | 'aguardando' | 'corrigido';

export interface User {
  id_user: number;
  user_dtcadastro: string;
  user_nome: string;
  user_email: string;
  user_tipo: UserTipo;
  google_id?: string;
  avatar_url?: string;
  turma_id?: number | null;
  xp?: number;
  nivel?: number;
  streak_dias?: number;
  conquistas?: string[];
}

export interface AuthSession {
  token: string;
  user: User;
  expiresAt: string;
}

export interface Turma {
  id_turma: number;
  turma_nome: string;
  turma_data_cadastro: string;
  turma_ano_letivo: number;
  turma_ensino: EnsinoTipo;
  turma_ano: number;
  turma_semestre: number;
  turma_obs: string;
  prof_id: number;
  estudantes_ids: number[];
}

export interface Tema {
  id_tema: number;
  tema: string;
  assunto: string;
  textos_motivadores: string[];
  genero_textual: GeneroTextual;
  tema_prof_vinculado: number | null;
  prof_nome?: string;
  turma_id: number | null;
  escopo: 'plataforma' | 'turma';
  created_at: string;
}

export interface PropostaIntervencao {
  id_prop_intervencao?: number;
  pi_que: string;
  pi_quem: string;
  pi_como: string;
  pi_onde: string;
  pi_obj: string;
}

export interface FichaPlanejamento {
  id_fp: number;
  estudante_id: number;
  estudante_nome?: string;
  turma_id?: number | null;
  fp_assunto: string;
  fp_id_tema: number | null;
  fp_tema_titulo?: string;
  fp_tema_personalizado: string;
  fp_flag_tema_personalizado: 'S' | 'N';
  fp_genero: GeneroTextual;
  fp_pc1: string;
  fp_pc2: string;
  fp_pc3: string;
  fp_tese: string;
  fp_argumentos: string;
  fp_ideias_soltas: string;
  fp_flag_ideias_soltas: 'S' | 'N';
  fp_id_proposta_intervencao?: number;
  proposta_intervencao: PropostaIntervencao;
  campos_genero?: Record<string, string>;
  fp_correcao: 0 | 1;
  fp_status: FichaStatus;
  analise_aprovada?: boolean;
  created_at: string;
  updated_at: string;
}

export interface Texto {
  id_txt: number;
  txt_data_criacao: string;
  txt_id_estud: number;
  estudante_nome?: string;
  txt_id_fp: number;
  titulo?: string;
  texto: string;
  txt_correcao: 0 | 1;
  txt_status: FichaStatus;
  updated_at: string;
}

export type CategoriaCorrecao =
  | 'Coesão e Coerência'
  | 'Argumentação'
  | 'Norma Culta / Gramática'
  | 'Proposta de Intervenção'
  | 'Estrutura e Gênero'
  | 'Elogio';

export interface ComentarioCorrecao {
  id_comentario: number;
  alvo_tipo: 'plano' | 'texto';
  alvo_id: number;
  autor_id: number;
  autor_nome: string;
  campo_plano?: string;
  trecho_selecionado: string;
  inicio_offset?: number;
  fim_offset?: number;
  comentario: string;
  categoria: CategoriaCorrecao;
  titulo: string;
  tags: string[];
  created_at: string;
}

export interface Relatorio {
  id_relatorio: number;
  relat_date: string;
  relat_id_fp: number;
  relat_id_txt: number | null;
  estudante_id: number;
  estudante_nome: string;
  tema_titulo: string;
  relat_desc: string;
  relat_tipo: 0 | 1; // 0 = Preliminar, 1 = Final
  relat_obs: string;
  nota_estimada?: number;
  categorias_resumo?: Record<string, number>;
}

export interface Conquista {
  id: string;
  titulo: string;
  descricao: string;
  icone: string;
  xp_bonus: number;
  desbloqueada: boolean;
}

export interface RankingEntry {
  id_user: number;
  nome: string;
  xp: number;
  nivel: number;
  textos_concluidos: number;
  turma_id?: number | null;
}

export interface TextMetrics {
  caracteresComEspaco: number;
  caracteresSemEspaco: number;
  palavras: number;
  linhas: number;
  paragrafos: number;
  verbosCount: number;
  verbosEncontrados: string[];
  verbosRepetidos: Array<{ verbo: string; count: number }>;
  palavrasRepetidas: Array<{ palavra: string; count: number }>;
  alertasMecanicos: Array<{
    tipo: 'ortografia' | 'repeticao' | 'pontuacao' | 'estilo';
    mensagem: string;
    trecho?: string;
    sugestao?: string;
  }>;
}
