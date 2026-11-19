import { beforeEach, describe, expect, it } from 'vitest';
import { loadMockDb, resetMockDb } from './mockStore';
import { getStoredSession, plumbumService } from './plumbumService';

describe('plumbumService', () => {
  beforeEach(() => {
    localStorage.clear();
    resetMockDb();
  });

  it('registers a user with hashed password (not plaintext) and stores session', async () => {
    const rawPassword = 'SenhaSegura!2026';
    const session = await plumbumService.register({
      nome: 'Maria Teste',
      email: 'maria.teste@plumbum.ifba.edu.br',
      senha: rawPassword,
      tipo: 'E',
    });

    expect(session.user.user_email).toBe('maria.teste@plumbum.ifba.edu.br');
    expect(getStoredSession()?.user.id_user).toBe(session.user.id_user);

    const db = loadMockDb();
    const storedUser = db.users.find(
      (u) => u.user_email === 'maria.teste@plumbum.ifba.edu.br'
    );
    expect(storedUser).toBeDefined();
    expect(storedUser?.passwordHash).toBeTruthy();
    expect(storedUser?.passwordHash).not.toBe(rawPassword);
  });

  it('logs in with valid credentials and rejects invalid password', async () => {
    const session = await plumbumService.login(
      'estudante@plumbum.ifba.edu.br',
      '123456'
    );
    expect(session.user.user_tipo).toBe('E');

    await expect(
      plumbumService.login('estudante@plumbum.ifba.edu.br', 'errada')
    ).rejects.toThrow('E-mail ou senha inválidos.');
  });

  it('completes password reset flow via requestPasswordReset and confirmPasswordReset', async () => {
    const req = await plumbumService.requestPasswordReset(
      'estudante@plumbum.ifba.edu.br'
    );
    expect(req.debugCode).toMatch(/^\d{6}$/);

    const confirm = await plumbumService.confirmPasswordReset(
      'estudante@plumbum.ifba.edu.br',
      req.debugCode!,
      'NovaSenha@123'
    );
    expect(confirm.message).toContain('sucesso');

    const newSession = await plumbumService.login(
      'estudante@plumbum.ifba.edu.br',
      'NovaSenha@123'
    );
    expect(newSession.user.user_email).toBe('estudante@plumbum.ifba.edu.br');
  });

  it('authenticates with Google OAuth mock and creates/links user', async () => {
    const session = await plumbumService.loginWithGoogle({
      email: 'novo.google@gmail.com',
      nome: 'Usuário Google',
      googleId: 'google-uid-999',
      tipo: 'E',
    });

    expect(session.user.google_id).toBe('google-uid-999');
    expect(session.user.user_email).toBe('novo.google@gmail.com');
    expect(getStoredSession()?.token).toBe(session.token);
  });

  it('enforces privacy rule: professor never sees rascunho fichas or textos', async () => {
    const db = loadMockDb();
    const student = db.users.find((u) => u.user_tipo === 'E')!;

    await plumbumService.saveTexto({
      txt_id_estud: student.id_user,
      estudante_nome: student.user_nome,
      txt_id_fp: db.fichas[0].id_fp,
      titulo: 'Rascunho Privado',
      texto: 'Texto ainda em rascunho.',
      txt_correcao: 0,
      txt_status: 'rascunho',
    });

    const profFichas = await plumbumService.listFichas({ callerRole: 'P' });
    const profTextos = await plumbumService.listTextos({ callerRole: 'P' });

    expect(profFichas.length).toBeGreaterThan(0);
    expect(profFichas.every((f) => f.fp_status !== 'rascunho')).toBe(true);
    expect(profTextos.length).toBeGreaterThan(0);
    expect(profTextos.every((t) => t.txt_status !== 'rascunho')).toBe(true);

    const studentFichas = await plumbumService.listFichas({ callerRole: 'E' });
    const studentTextos = await plumbumService.listTextos({ callerRole: 'E' });
    expect(studentFichas.some((f) => f.fp_status === 'rascunho')).toBe(true);
    expect(studentTextos.some((t) => t.txt_status === 'rascunho')).toBe(true);
  });

  it('concludes Correção I (plano) generating Relatório Preliminar (relat_tipo 0)', async () => {
    const fichas = await plumbumService.listFichas({ callerRole: 'P' });
    const target = fichas[0];
    expect(target).toBeDefined();

    const { ficha, relatorio } = await plumbumService.concluirCorrecaoPlano({
      id_fp: target.id_fp,
      observacoes: 'Plano bem estruturado.',
      nota_estimada: 88,
    });

    expect(ficha.fp_correcao).toBe(1);
    expect(ficha.fp_status).toBe('corrigido');
    expect(relatorio.relat_tipo).toBe(0);
    expect(relatorio.relat_id_fp).toBe(target.id_fp);
    expect(relatorio.relat_id_txt).toBeNull();
    expect(relatorio.nota_estimada).toBe(88);
  });

  it('concludes Correção II (texto) generating Relatório Final (relat_tipo 1)', async () => {
    const textos = await plumbumService.listTextos({ callerRole: 'P' });
    const target = textos[0];
    expect(target).toBeDefined();

    const { texto, relatorio } = await plumbumService.concluirCorrecaoTexto({
      id_txt: target.id_txt,
      observacoes: 'Excelente coesão e proposta completa.',
      nota_estimada: 94,
    });

    expect(texto.txt_correcao).toBe(1);
    expect(texto.txt_status).toBe('corrigido');
    expect(relatorio.relat_tipo).toBe(1);
    expect(relatorio.relat_id_txt).toBe(target.id_txt);
    expect(relatorio.nota_estimada).toBe(94);
  });

  it('registers XP and unlocks achievement bonus', async () => {
    const session = await plumbumService.register({
      nome: 'Aluno XP',
      email: 'aluno.xp@plumbum.ifba.edu.br',
      senha: '123456',
      tipo: 'E',
    });
    const initialXp = session.user.xp ?? 0;

    const updated = await plumbumService.registrarXp(
      session.user.id_user,
      50,
      'primeiro_plano'
    );

    expect(updated.xp).toBe(initialXp + 100);
    expect(updated.nivel).toBeGreaterThanOrEqual(1);
  });
});
