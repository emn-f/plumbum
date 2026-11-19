import http from '../../../http-common';
import {
  AuthSession,
  CategoriaCorrecao,
  ComentarioCorrecao,
  Conquista,
  FichaPlanejamento,
  RankingEntry,
  Relatorio,
  Tema,
  Texto,
  Turma,
  User,
  UserTipo,
} from '../../types/models';
import {
  CONQUISTAS_CATALOGO,
  buildRanking,
  computeNivel,
  hashPassword,
  loadMockDb,
  sanitizeUser,
  saveMockDb,
  toSession,
} from './mockStore';

const isMockMode = (): boolean => {
  return import.meta.env.VITE_USE_MOCK_API !== 'false';
};

const SESSION_KEY = 'plumbum_session';

export function getStoredSession(): AuthSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (parsed.expiresAt && new Date(parsed.expiresAt).getTime() < Date.now()) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function storeSession(session: AuthSession | null): void {
  if (!session) {
    localStorage.removeItem(SESSION_KEY);
    return;
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export const plumbumService = {
  // ---------------- AUTH ----------------
  async login(email: string, senha: string): Promise<AuthSession> {
    if (!isMockMode()) {
      const { data } = await http.post<AuthSession>('/auth/login', { email, senha });
      storeSession(data);
      return data;
    }

    const db = loadMockDb();
    const user = db.users.find(
      (u) => u.user_email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!user) {
      throw new Error('E-mail ou senha inválidos.');
    }
    const candidateHash = await hashPassword(senha);
    const isSeedDefault = user.passwordHash === '__seed_123456__' && senha === '123456';
    if (!isSeedDefault && user.passwordHash !== candidateHash) {
      throw new Error('E-mail ou senha inválidos.');
    }
    const session = toSession(user);
    storeSession(session);
    return session;
  },

  async register(payload: {
    nome: string;
    email: string;
    senha: string;
    tipo: UserTipo | '1' | '2';
  }): Promise<AuthSession> {
    const normalizedTipo: UserTipo =
      payload.tipo === '1' || payload.tipo === 'E'
        ? 'E'
        : payload.tipo === '2' || payload.tipo === 'P'
        ? 'P'
        : 'A';

    if (!isMockMode()) {
      const { data } = await http.post<AuthSession>('/user/save', {
        nome: payload.nome,
        email: payload.email,
        senha: payload.senha,
        tipo: normalizedTipo,
      });
      storeSession(data);
      return data;
    }

    const db = loadMockDb();
    if (
      db.users.some(
        (u) => u.user_email.toLowerCase() === payload.email.trim().toLowerCase()
      )
    ) {
      throw new Error('Já existe uma conta cadastrada com este e-mail.');
    }

    const nextId = db.users.reduce((max, u) => Math.max(max, u.id_user), 0) + 1;
    const passwordHash = await hashPassword(payload.senha);
    const newUser = {
      id_user: nextId,
      user_dtcadastro: new Date().toISOString(),
      user_nome: payload.nome.trim(),
      user_email: payload.email.trim().toLowerCase(),
      user_tipo: normalizedTipo,
      turma_id: null,
      xp: 0,
      nivel: 1,
      streak_dias: 1,
      conquistas: [],
      passwordHash,
    };
    db.users.push(newUser);
    saveMockDb(db);
    const session = toSession(newUser);
    storeSession(session);
    return session;
  },

  async requestPasswordReset(email: string): Promise<{ message: string; debugCode?: string }> {
    if (!isMockMode()) {
      const { data } = await http.post('/auth/reset-password/request', { email });
      return data;
    }
    const db = loadMockDb();
    const normalized = email.trim().toLowerCase();
    const user = db.users.find((u) => u.user_email.toLowerCase() === normalized);
    if (!user) {
      throw new Error('Nenhuma conta encontrada para este e-mail.');
    }
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    db.resetTokens[normalized] = {
      email: normalized,
      code,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    };
    saveMockDb(db);
    return {
      message: `Código de verificação gerado para ${normalized}.`,
      debugCode: code,
    };
  },

  async confirmPasswordReset(
    email: string,
    code: string,
    novaSenha: string
  ): Promise<{ message: string }> {
    if (!isMockMode()) {
      const { data } = await http.post('/auth/reset-password/confirm', {
        email,
        code,
        novaSenha,
      });
      return data;
    }
    const db = loadMockDb();
    const normalized = email.trim().toLowerCase();
    const entry = db.resetTokens[normalized];
    if (!entry || entry.code !== code.trim()) {
      throw new Error('Código de recuperação inválido.');
    }
    if (new Date(entry.expiresAt).getTime() < Date.now()) {
      throw new Error('Código de recuperação expirado.');
    }
    const user = db.users.find((u) => u.user_email.toLowerCase() === normalized);
    if (!user) {
      throw new Error('Usuário não encontrado.');
    }
    user.passwordHash = await hashPassword(novaSenha);
    delete db.resetTokens[normalized];
    saveMockDb(db);
    return { message: 'Senha redefinida com sucesso!' };
  },

  async loginWithGoogle(payload: {
    email: string;
    nome: string;
    googleId: string;
    tipo?: UserTipo;
  }): Promise<AuthSession> {
    if (!isMockMode()) {
      const { data } = await http.post<AuthSession>('/auth/google', payload);
      storeSession(data);
      return data;
    }
    const db = loadMockDb();
    let user = db.users.find(
      (u) =>
        u.google_id === payload.googleId ||
        u.user_email.toLowerCase() === payload.email.toLowerCase()
    );
    if (!user) {
      const nextId = db.users.reduce((max, u) => Math.max(max, u.id_user), 0) + 1;
      user = {
        id_user: nextId,
        user_dtcadastro: new Date().toISOString(),
        user_nome: payload.nome,
        user_email: payload.email.toLowerCase(),
        user_tipo: payload.tipo ?? 'E',
        google_id: payload.googleId,
        turma_id: null,
        xp: 20,
        nivel: 1,
        streak_dias: 1,
        conquistas: [],
        passwordHash: '__oauth_google__',
      };
      db.users.push(user);
      saveMockDb(db);
    } else if (!user.google_id) {
      user.google_id = payload.googleId;
      saveMockDb(db);
    }
    const session = toSession(user);
    storeSession(session);
    return session;
  },

  logout(): void {
    storeSession(null);
  },

  // ---------------- USERS & TURMAS ----------------
  async listEstudantes(): Promise<User[]> {
    if (!isMockMode()) {
      const { data } = await http.get<User[]>('/estudantes');
      return data;
    }
    const db = loadMockDb();
    return db.users.filter((u) => u.user_tipo === 'E').map(sanitizeUser);
  },

  async listTurmas(profId?: number): Promise<Turma[]> {
    if (!isMockMode()) {
      const { data } = await http.get<Turma[]>('/turmas', { params: { profId } });
      return data;
    }
    const db = loadMockDb();
    return profId
      ? db.turmas.filter((t) => t.prof_id === profId)
      : db.turmas;
  },

  async createTurma(
    payload: Omit<Turma, 'id_turma' | 'turma_data_cadastro'>
  ): Promise<Turma> {
    if (!isMockMode()) {
      const { data } = await http.post<Turma>('/turmas', payload);
      return data;
    }
    const db = loadMockDb();
    const nextId = db.turmas.reduce((m, t) => Math.max(m, t.id_turma), 0) + 1;
    const turma: Turma = {
      ...payload,
      id_turma: nextId,
      turma_data_cadastro: new Date().toISOString().slice(0, 10),
    };
    db.turmas.push(turma);
    payload.estudantes_ids.forEach((eid) => {
      const est = db.users.find((u) => u.id_user === eid);
      if (est) est.turma_id = nextId;
    });
    saveMockDb(db);
    return turma;
  },

  async vincularEstudanteTurma(turmaId: number, estudanteId: number): Promise<Turma> {
    if (!isMockMode()) {
      const { data } = await http.post<Turma>(`/turmas/${turmaId}/estudantes`, {
        estudanteId,
      });
      return data;
    }
    const db = loadMockDb();
    const turma = db.turmas.find((t) => t.id_turma === turmaId);
    if (!turma) throw new Error('Turma não encontrada.');
    if (!turma.estudantes_ids.includes(estudanteId)) {
      turma.estudantes_ids.push(estudanteId);
    }
    const est = db.users.find((u) => u.id_user === estudanteId);
    if (est) est.turma_id = turmaId;
    saveMockDb(db);
    return turma;
  },

  // ---------------- TEMAS ----------------
  async listTemas(turmaId?: number | null): Promise<Tema[]> {
    if (!isMockMode()) {
      const { data } = await http.get<Tema[]>('/temas', { params: { turmaId } });
      return data;
    }
    const db = loadMockDb();
    if (turmaId === undefined) return db.temas;
    return db.temas.filter(
      (t) => t.escopo === 'plataforma' || (turmaId !== null && t.turma_id === turmaId)
    );
  },

  async createTema(payload: Omit<Tema, 'id_tema' | 'created_at'>): Promise<Tema> {
    if (!isMockMode()) {
      const { data } = await http.post<Tema>('/temas', payload);
      return data;
    }
    const db = loadMockDb();
    const nextId = db.temas.reduce((m, t) => Math.max(m, t.id_tema), 0) + 1;
    const tema: Tema = {
      ...payload,
      id_tema: nextId,
      created_at: new Date().toISOString(),
    };
    db.temas.unshift(tema);
    saveMockDb(db);
    return tema;
  },

  // ---------------- FICHAS DE PLANEJAMENTO ----------------
  async listFichas(params: {
    callerRole: UserTipo;
    estudanteId?: number;
  }): Promise<FichaPlanejamento[]> {
    if (!isMockMode()) {
      const { data } = await http.get<FichaPlanejamento[]>('/fichas', { params });
      return data;
    }
    const db = loadMockDb();
    let list = db.fichas;
    if (params.estudanteId) {
      list = list.filter((f) => f.estudante_id === params.estudanteId);
    }
    // Regra de privacidade: professor NÃO visualiza rascunhos privados do estudante
    if (params.callerRole === 'P') {
      list = list.filter((f) => f.fp_status !== 'rascunho');
    }
    return [...list].sort(
      (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    );
  },

  async getFichaById(id: number): Promise<FichaPlanejamento | null> {
    if (!isMockMode()) {
      const { data } = await http.get<FichaPlanejamento>(`/fichas/${id}`);
      return data;
    }
    const db = loadMockDb();
    return db.fichas.find((f) => f.id_fp === id) ?? null;
  },

  async saveFicha(
    ficha: Omit<FichaPlanejamento, 'id_fp' | 'created_at' | 'updated_at'> & {
      id_fp?: number;
    }
  ): Promise<FichaPlanejamento> {
    if (!isMockMode()) {
      const { data } = ficha.id_fp
        ? await http.put<FichaPlanejamento>(`/fichas/${ficha.id_fp}`, ficha)
        : await http.post<FichaPlanejamento>('/fichas', ficha);
      return data;
    }
    const db = loadMockDb();
    const now = new Date().toISOString();
    if (ficha.id_fp) {
      const idx = db.fichas.findIndex((f) => f.id_fp === ficha.id_fp);
      if (idx >= 0) {
        const updated: FichaPlanejamento = {
          ...db.fichas[idx],
          ...ficha,
          id_fp: ficha.id_fp,
          updated_at: now,
        };
        db.fichas[idx] = updated;
        saveMockDb(db);
        return updated;
      }
    }
    const nextId = db.fichas.reduce((m, f) => Math.max(m, f.id_fp), 0) + 1;
    const created: FichaPlanejamento = {
      ...ficha,
      id_fp: nextId,
      created_at: now,
      updated_at: now,
    };
    db.fichas.unshift(created);
    saveMockDb(db);
    return created;
  },

  // ---------------- TEXTOS ----------------
  async listTextos(params: {
    callerRole: UserTipo;
    estudanteId?: number;
  }): Promise<Texto[]> {
    if (!isMockMode()) {
      const { data } = await http.get<Texto[]>('/textos', { params });
      return data;
    }
    const db = loadMockDb();
    let list = db.textos;
    if (params.estudanteId) {
      list = list.filter((t) => t.txt_id_estud === params.estudanteId);
    }
    // Regra de privacidade: professor NÃO visualiza rascunhos privados do estudante
    if (params.callerRole === 'P') {
      list = list.filter((t) => t.txt_status !== 'rascunho');
    }
    return [...list].sort(
      (a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    );
  },

  async getTextoByFichaId(idFp: number): Promise<Texto | null> {
    if (!isMockMode()) {
      const { data } = await http.get<Texto | null>(`/textos/by-ficha/${idFp}`);
      return data;
    }
    const db = loadMockDb();
    return db.textos.find((t) => t.txt_id_fp === idFp) ?? null;
  },

  async saveTexto(
    payload: Omit<Texto, 'id_txt' | 'txt_data_criacao' | 'updated_at'> & {
      id_txt?: number;
    }
  ): Promise<Texto> {
    if (!isMockMode()) {
      const { data } = payload.id_txt
        ? await http.put<Texto>(`/textos/${payload.id_txt}`, payload)
        : await http.post<Texto>('/textos', payload);
      return data;
    }
    const db = loadMockDb();
    const now = new Date().toISOString();
    if (payload.id_txt) {
      const idx = db.textos.findIndex((t) => t.id_txt === payload.id_txt);
      if (idx >= 0) {
        const updated: Texto = {
          ...db.textos[idx],
          ...payload,
          id_txt: payload.id_txt,
          updated_at: now,
        };
        db.textos[idx] = updated;
        saveMockDb(db);
        return updated;
      }
    }
    const nextId = db.textos.reduce((m, t) => Math.max(m, t.id_txt), 0) + 1;
    const created: Texto = {
      ...payload,
      id_txt: nextId,
      txt_data_criacao: now,
      updated_at: now,
    };
    db.textos.unshift(created);
    saveMockDb(db);
    return created;
  },

  // ---------------- CORREÇÃO I & II, COMENTÁRIOS E RELATÓRIOS ----------------
  async listComentarios(
    alvoTipo: 'plano' | 'texto',
    alvoId: number
  ): Promise<ComentarioCorrecao[]> {
    if (!isMockMode()) {
      const { data } = await http.get<ComentarioCorrecao[]>('/comentarios', {
        params: { alvoTipo, alvoId },
      });
      return data;
    }
    const db = loadMockDb();
    return db.comentarios.filter(
      (c) => c.alvo_tipo === alvoTipo && c.alvo_id === alvoId
    );
  },

  async addComentario(
    payload: Omit<ComentarioCorrecao, 'id_comentario' | 'created_at'>
  ): Promise<ComentarioCorrecao> {
    if (!isMockMode()) {
      const { data } = await http.post<ComentarioCorrecao>('/comentarios', payload);
      return data;
    }
    const db = loadMockDb();
    const nextId =
      db.comentarios.reduce((m, c) => Math.max(m, c.id_comentario), 0) + 1;
    const created: ComentarioCorrecao = {
      ...payload,
      id_comentario: nextId,
      created_at: new Date().toISOString(),
    };
    db.comentarios.push(created);
    saveMockDb(db);
    return created;
  },

  async concluirCorrecaoPlano(params: {
    id_fp: number;
    observacoes: string;
    nota_estimada?: number;
  }): Promise<{ ficha: FichaPlanejamento; relatorio: Relatorio }> {
    if (!isMockMode()) {
      const { data } = await http.post(`/fichas/${params.id_fp}/corrigir`, params);
      return data;
    }
    const db = loadMockDb();
    const ficha = db.fichas.find((f) => f.id_fp === params.id_fp);
    if (!ficha) throw new Error('Ficha de planejamento não encontrada.');
    ficha.fp_correcao = 1;
    ficha.fp_status = 'corrigido';
    ficha.updated_at = new Date().toISOString();

    const comentarios = db.comentarios.filter(
      (c) => c.alvo_tipo === 'plano' && c.alvo_id === ficha.id_fp
    );
    const categoriasResumo: Record<string, number> = {};
    comentarios.forEach((c) => {
      categoriasResumo[c.categoria] = (categoriasResumo[c.categoria] || 0) + 1;
    });

    const nextRelId =
      db.relatorios.reduce((m, r) => Math.max(m, r.id_relatorio), 0) + 1;
    const relatorio: Relatorio = {
      id_relatorio: nextRelId,
      relat_date: new Date().toISOString(),
      relat_id_fp: ficha.id_fp,
      relat_id_txt: null,
      estudante_id: ficha.estudante_id,
      estudante_nome: ficha.estudante_nome || 'Estudante',
      tema_titulo:
        ficha.fp_tema_titulo || ficha.fp_tema_personalizado || ficha.fp_assunto,
      relat_desc:
        'Relatório Preliminar (Correção I — Plano de Texto): Análise concluída pelo professor.',
      relat_tipo: 0,
      relat_obs: params.observacoes,
      nota_estimada: params.nota_estimada ?? 85,
      categorias_resumo: categoriasResumo,
    };
    db.relatorios.unshift(relatorio);
    saveMockDb(db);
    return { ficha, relatorio };
  },

  async concluirCorrecaoTexto(params: {
    id_txt: number;
    observacoes: string;
    nota_estimada?: number;
  }): Promise<{ texto: Texto; relatorio: Relatorio }> {
    if (!isMockMode()) {
      const { data } = await http.post(`/textos/${params.id_txt}/corrigir`, params);
      return data;
    }
    const db = loadMockDb();
    const texto = db.textos.find((t) => t.id_txt === params.id_txt);
    if (!texto) throw new Error('Texto não encontrado.');
    texto.txt_correcao = 1;
    texto.txt_status = 'corrigido';
    texto.updated_at = new Date().toISOString();

    const ficha = db.fichas.find((f) => f.id_fp === texto.txt_id_fp);
    const comentarios = db.comentarios.filter(
      (c) => c.alvo_tipo === 'texto' && c.alvo_id === texto.id_txt
    );
    const categoriasResumo: Record<string, number> = {};
    comentarios.forEach((c) => {
      categoriasResumo[c.categoria] = (categoriasResumo[c.categoria] || 0) + 1;
    });

    const nextRelId =
      db.relatorios.reduce((m, r) => Math.max(m, r.id_relatorio), 0) + 1;
    const relatorio: Relatorio = {
      id_relatorio: nextRelId,
      relat_date: new Date().toISOString(),
      relat_id_fp: texto.txt_id_fp,
      relat_id_txt: texto.id_txt,
      estudante_id: texto.txt_id_estud,
      estudante_nome: texto.estudante_nome || 'Estudante',
      tema_titulo:
        ficha?.fp_tema_titulo ||
        ficha?.fp_tema_personalizado ||
        texto.titulo ||
        'Produção Textual',
      relat_desc:
        'Relatório Final (Correção II — Produção Textual): Avaliação completa concluída.',
      relat_tipo: 1,
      relat_obs: params.observacoes,
      nota_estimada: params.nota_estimada ?? 90,
      categorias_resumo: categoriasResumo,
    };
    db.relatorios.unshift(relatorio);
    saveMockDb(db);
    return { texto, relatorio };
  },

  async listRelatorios(estudanteId?: number): Promise<Relatorio[]> {
    if (!isMockMode()) {
      const { data } = await http.get<Relatorio[]>('/relatorios', {
        params: { estudanteId },
      });
      return data;
    }
    const db = loadMockDb();
    return estudanteId
      ? db.relatorios.filter((r) => r.estudante_id === estudanteId)
      : db.relatorios;
  },

  // ---------------- GAMIFICAÇÃO & ANALYTICS ----------------
  async getGamificacao(userId: number): Promise<{
    xp: number;
    nivel: number;
    streak_dias: number;
    conquistas: Conquista[];
    rankingPlataforma: RankingEntry[];
    rankingTurma: RankingEntry[];
  }> {
    if (!isMockMode()) {
      const { data } = await http.get(`/gamificacao/${userId}`);
      return data;
    }
    const db = loadMockDb();
    const user = db.users.find((u) => u.id_user === userId);
    const unlocked = new Set(user?.conquistas ?? []);
    const xp = user?.xp ?? 0;
    return {
      xp,
      nivel: computeNivel(xp),
      streak_dias: user?.streak_dias ?? 1,
      conquistas: CONQUISTAS_CATALOGO.map((c) => ({
        ...c,
        desbloqueada: unlocked.has(c.id),
      })),
      rankingPlataforma: buildRanking(db),
      rankingTurma: buildRanking(db, user?.turma_id),
    };
  },

  async registrarXp(
    userId: number,
    deltaXp: number,
    conquistaId?: string
  ): Promise<{ xp: number; nivel: number }> {
    if (!isMockMode()) {
      const { data } = await http.post(`/gamificacao/${userId}/xp`, {
        deltaXp,
        conquistaId,
      });
      return data;
    }
    const db = loadMockDb();
    const user = db.users.find((u) => u.id_user === userId);
    if (!user) return { xp: 0, nivel: 1 };
    let totalDelta = deltaXp;
    user.conquistas = user.conquistas ?? [];
    if (conquistaId && !user.conquistas.includes(conquistaId)) {
      user.conquistas.push(conquistaId);
      const badge = CONQUISTAS_CATALOGO.find((c) => c.id === conquistaId);
      if (badge) totalDelta += badge.xp_bonus;
    }
    user.xp = (user.xp ?? 0) + totalDelta;
    user.nivel = computeNivel(user.xp);
    saveMockDb(db);
    return { xp: user.xp, nivel: user.nivel };
  },

  async getAnalyticsData(profId?: number): Promise<{
    totalEstudantes: number;
    totalFichasEnviadas: number;
    totalTextosEnviados: number;
    totalCorrigidos: number;
    mediaNotas: number;
    categoriasFrequentes: Array<{ categoria: CategoriaCorrecao | string; count: number }>;
    evolucaoMensal: Array<{ periodo: string; enviados: number; corrigidos: number }>;
  }> {
    const db = loadMockDb();
    void profId;
    const fichasEnviadas = db.fichas.filter((f) => f.fp_status !== 'rascunho');
    const textosEnviados = db.textos.filter((t) => t.txt_status !== 'rascunho');
    const corrigidos = textosEnviados.filter((t) => t.txt_correcao === 1);
    const notas = db.relatorios
      .map((r) => r.nota_estimada)
      .filter((n): n is number => typeof n === 'number');
    const mediaNotas =
      notas.length > 0
        ? Math.round(notas.reduce((a, b) => a + b, 0) / notas.length)
        : 0;

    const catMap = new Map<string, number>();
    db.comentarios.forEach((c) => {
      catMap.set(c.categoria, (catMap.get(c.categoria) || 0) + 1);
    });

    return {
      totalEstudantes: db.users.filter((u) => u.user_tipo === 'E').length,
      totalFichasEnviadas: fichasEnviadas.length,
      totalTextosEnviados: textosEnviados.length,
      totalCorrigidos: corrigidos.length,
      mediaNotas,
      categoriasFrequentes: Array.from(catMap.entries()).map(([categoria, count]) => ({
        categoria,
        count,
      })),
      evolucaoMensal: [
        { periodo: 'Sem 1', enviados: Math.max(1, fichasEnviadas.length - 1), corrigidos: 1 },
        { periodo: 'Sem 2', enviados: fichasEnviadas.length, corrigidos: Math.max(1, corrigidos.length) },
        { periodo: 'Atual', enviados: textosEnviados.length, corrigidos: corrigidos.length },
      ],
    };
  },
};
