import { BrowserContext, expect, Page, test } from '@playwright/test';

const TEMA_CUSTOM = 'Os desafios da inclusão digital nas escolas públicas brasileiras E2E';
const ASSUNTO_TEXT = 'Inclusão Digital E2E';
const TESE_TEXT =
  'A democratização da internet nas escolas públicas é indispensável para reduzir a desigualdade educacional no Brasil.';

const COMENTARIO_I = {
  categoria: 'Argumentação',
  titulo: 'Excelente articulação da tese E2E',
  tags: 'tese, recorte-temático',
  texto: 'A tese apresenta recorte claro e conecta-se bem aos argumentos planejados.',
};

const COMENTARIO_II = {
  trecho: 'a inclusão digital representa um pilar essencial',
  categoria: 'Coesão e Coerência',
  titulo: 'Ótimo uso de conectivos E2E',
  tags: 'coesão, competência-4',
  texto: 'Excelente progressão textual; atenção apenas à grafia de "com certeza".',
};

const OBS_I = 'Ótimo desempenho na estruturação do planejamento E2E.';
const OBS_II = 'Redação muito bem desenvolvida e coesa E2E.';

test.describe.serial('Fluxo Principal Completo (Suites C -> D -> E)', () => {
  let context: BrowserContext;
  let page: Page;

  test.beforeAll(async ({ browser }) => {
    context = await browser.newContext();
    page = await context.newPage();
  });

  test.afterAll(async () => {
    await context.close();
  });

  test('Suite C — Nova Redação Completa pelo Estudante (9 etapas + Produção Textual)', async () => {
    await page.goto('/login');
    await page.getByLabel('E-mail').fill('estudante@plumbum.ifba.edu.br');
    await page.getByLabel('Senha').fill('123456');
    await page.getByRole('button', { name: /^Entrar$/i }).click();
    await expect(page).toHaveURL(/\/new/);

    await page.getByRole('button', { name: /Novo texto/i }).first().click();
    await expect(page).toHaveURL(/\/new\/ficha-planejamento\/assunto$/);

    // 1. Assunto
    await page.getByLabel('Assunto').fill(ASSUNTO_TEXT);
    await page.getByRole('button', { name: /Próximo/i }).click();

    // 2. Tema
    await expect(page).toHaveURL(/\/tema$/);
    await page.getByRole('tab', { name: /Tema Personalizado/i }).click();
    await page.getByLabel('Digite seu tema personalizado').fill(TEMA_CUSTOM);
    await page.getByRole('button', { name: /Próximo/i }).click();

    // 3. Textos Motivadores
    await expect(page).toHaveURL(/\/textos-motivadores$/);
    await page
      .getByLabel('Anotações e dados extraídos')
      .fill('Dados do Cetic.br apontam desigualdade no acesso escolar à banda larga.');
    await page.getByRole('button', { name: /Próximo/i }).click();

    // 4. Palavras-Chave (all 3)
    await expect(page).toHaveURL(/\/palavras-chave$/);
    const pcInputs = page.locator('input[type="text"]');
    await pcInputs.nth(0).fill('inclusão digital');
    await pcInputs.nth(1).fill('educação pública');
    await pcInputs.nth(2).fill('conectividade');
    await page.getByRole('button', { name: /Próximo/i }).click();

    // 5. Tese
    await expect(page).toHaveURL(/\/tese$/);
    await page.locator('textarea').first().fill(TESE_TEXT);
    await page.getByRole('button', { name: /Próximo/i }).click();

    // 6. Argumentos
    await expect(page).toHaveURL(/\/argumentos$/);
    await page
      .locator('textarea')
      .first()
      .fill(
        'Argumento 1: falta de infraestrutura tecnológica nas periferias. Argumento 2: ausência de formação docente continuada.'
      );
    await page.getByRole('button', { name: /Próximo/i }).click();

    // 7. Lista de Ideias
    await expect(page).toHaveURL(/\/lista-ideias$/);
    await page
      .getByLabel('Ideias soltas e repertório sociocultural')
      .fill('Paulo Freire e a educação como prática da liberdade; Constituição Federal de 1988.');
    await page.getByRole('button', { name: /Próximo/i }).click();

    // 8. Proposta de Intervenção (all 5 fields)
    await expect(page).toHaveURL(/\/intervencao$/);
    const piFields = page.locator('textarea, input[type="text"]');
    await piFields.nth(0).fill('Ampliar a cobertura de internet banda larga nas escolas');
    await piFields.nth(1).fill('Ministério da Educação');
    await piFields.nth(2).fill('Por meio de investimentos em infraestrutura e parcerias');
    await piFields.nth(3).fill('Em todo o território nacional');
    await piFields.nth(4).fill('Garantir equidade no acesso à informação');
    await page.getByRole('button', { name: /Próximo/i }).click();

    // 9. Resumo -> verify real data, 100% score, Enviar Plano para Correção I, Ir para Produção Textual
    await expect(page).toHaveURL(/\/resumo$/);
    await expect(page.locator('body')).toContainText(ASSUNTO_TEXT);
    await expect(page.locator('body')).toContainText(TEMA_CUSTOM);
    await expect(page.locator('body')).toContainText(TESE_TEXT);
    await expect(page.locator('body')).toContainText('100%');

    await page.getByRole('button', { name: /Enviar Plano para Correção I/i }).click();
    await expect(page.getByText(/Plano enviado para Correção I/i)).toBeVisible();

    await page.getByRole('button', { name: /Ir para Produção Textual/i }).click();

    // Produção Textual
    await expect(page).toHaveURL(/\/producaotextual$/);

    // Verify MEU PLANEJAMENTO panel displays real data
    await expect(page.getByText('MEU PLANEJAMENTO')).toBeVisible();
    await expect(page.locator('body')).toContainText(ASSUNTO_TEXT);
    await expect(page.locator('body')).toContainText(TESE_TEXT);
    await expect(page.locator('body')).toContainText('inclusão digital');

    // Test Banco de Conectivos click
    const editor = page.getByLabel(/Escreva sua redação aqui/i);
    await editor.fill(
      'Na contemporaneidade, a inclusão digital representa um pilar essencial para a democratização do ensino no Brasil. '
    );
    await page.getByRole('button', { name: 'Ademais,' }).click();
    await expect(editor).toHaveValue(/Ademais,/);

    // Test Modo Foco (Zen) toggle
    await page.getByRole('button', { name: /Modo Foco \(Zen\)/i }).click();
    await expect(page.getByRole('button', { name: /Sair do Modo Foco/i })).toBeVisible();
    await expect(page.getByText('MEU PLANEJAMENTO')).toBeHidden();
    await page.getByRole('button', { name: /Sair do Modo Foco/i }).click();
    await expect(page.getByText('MEU PLANEJAMENTO')).toBeVisible();

    // Type essay including "concerteza" to trigger Correção Mecânica Automática and verify metrics
    await editor.fill(
      'Na contemporaneidade, a inclusão digital representa um pilar essencial para a democratização do ensino no Brasil.\n' +
        'Ademais, concerteza o Ministério da Educação deve ampliar a infraestrutura tecnológica nas escolas públicas para garantir equidade.'
    );

    await expect(page.getByText('Métricas em Tempo Real')).toBeVisible();
    await expect(page.getByText(/Correção Mecânica Automática/i)).toBeVisible();
    await expect(page.locator('body')).toContainText(/com certeza/i);
    await expect(page.getByText('Verbos detectados')).toBeVisible();

    // Submit essay
    await page.getByRole('button', { name: /Enviar para Correção II/i }).click();
    await expect(page.getByText(/enviado|sucesso|aguardando/i).first()).toBeVisible();

    // Verify in Portal do Estudante under Aguardando correção
    await page.goto('/new');
    await expect(page).toHaveURL(/\/new/);
    await page.getByRole('tab', { name: /Aguardando correção/i }).click();
    await expect(page.locator('body')).toContainText(TEMA_CUSTOM);

    // Logout
    await page.getByRole('button', { name: 'Sair' }).click();
    await expect(page).toHaveURL(/\/home/);
  });

  test('Suite D — Correção I & II pelo Professor + Turmas/Temas/Analytics/Privacidade', async () => {
    await page.goto('/login');
    await page.getByLabel('E-mail').fill('professor@plumbum.ifba.edu.br');
    await page.getByLabel('Senha').fill('123456');
    await page.getByRole('button', { name: /^Entrar$/i }).click();
    await expect(page).toHaveURL(/\/login\/prof/);

    // Privacy rule: student drafts ('Rascunho') must never appear on professor portal
    await expect(page.getByText('Rascunho', { exact: true })).toHaveCount(0);

    // Create a new Turma
    await page.getByRole('tab', { name: 'Turmas' }).click();
    await page.getByRole('button', { name: /Nova Turma/i }).click();
    await page.getByLabel('Nome da Turma').fill('3º Ano E2E - Redação');
    await page.getByRole('button', { name: /Salvar Turma/i }).click();
    await expect(page.getByText('Turma criada com sucesso!')).toBeVisible();
    await expect(page.locator('body')).toContainText('3º Ano E2E - Redação');

    // Create a new Tema
    await page.getByRole('tab', { name: 'Temas' }).click();
    await page.getByRole('button', { name: /Novo Tema/i }).click();
    await page.getByLabel('Título do Tema').fill('Tema Criado pelo Professor E2E');
    await page.getByLabel('Assunto / Eixo Temático').fill('Cidadania Digital');
    await page.getByRole('dialog').getByText('Turma específica').click();
    await page.getByRole('option', { name: /Toda a plataforma/i }).click();
    await page.getByRole('button', { name: /Cadastrar Tema/i }).click();
    await expect(page.getByText('Tema cadastrado com sucesso!')).toBeVisible();
    await expect(page.locator('body')).toContainText('Tema Criado pelo Professor E2E');

    // View Analytics
    await page.getByRole('tab', { name: 'Analytics' }).click();
    await expect(page.locator('body')).toContainText(/Desempenho|Média|Total/i);

    // Back to submissions tab and open the student's newly submitted essay
    await page.getByRole('tab', { name: 'Textos & Planos' }).click();
    const studentCard = page.locator('.MuiCard-root', { hasText: TEMA_CUSTOM }).first();
    await expect(studentCard).toBeVisible();
    await studentCard.getByRole('button', { name: /Abrir Correção/i }).click();
    await expect(page).toHaveURL(/\/login\/prof\/correcao\/\d+/);

    // Correção I (Plano): add categorized comment and conclude Correção I
    await page.locator('[role="combobox"]').last().click();
    await page.getByRole('option', { name: COMENTARIO_I.categoria }).click();
    await page.getByLabel('Título do Comentário').fill(COMENTARIO_I.titulo);
    await page.getByLabel('Tags (separadas por vírgula)').fill(COMENTARIO_I.tags);
    await page.getByLabel('Comentário pedagógico').fill(COMENTARIO_I.texto);
    await page.getByRole('button', { name: /Adicionar Comentário/i }).click();
    await expect(page.getByText('Comentário adicionado com sucesso!')).toBeVisible();

    await page.getByRole('button', { name: /Concluir Correção I/i }).click();
    await page.getByLabel('Observações Gerais do Professor').fill(OBS_I);
    await page.getByRole('button', { name: /Gerar Relatório/i }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page.getByText(/Relatório Preliminar gerado/i)).toBeVisible();

    // Correção II (Texto): switch to Correção II tab, add categorized comment on excerpt, conclude Correção II
    await page.getByRole('tab', { name: /Correção II/i }).click();
    await page.getByLabel('Trecho selecionado / referência').fill(COMENTARIO_II.trecho);
    await page.locator('[role="combobox"]').last().click();
    await page.getByRole('option', { name: COMENTARIO_II.categoria }).click();
    await page.getByLabel('Título do Comentário').fill(COMENTARIO_II.titulo);
    await page.getByLabel('Tags (separadas por vírgula)').fill(COMENTARIO_II.tags);
    await page.getByLabel('Comentário pedagógico').fill(COMENTARIO_II.texto);
    await page.getByRole('button', { name: /Adicionar Comentário/i }).click();
    await expect(page.getByText('Comentário adicionado com sucesso!')).toBeVisible();

    await page.getByRole('button', { name: /Concluir Correção II/i }).click();
    await page.getByLabel('Observações Gerais do Professor').fill(OBS_II);
    await page.getByRole('button', { name: /Gerar Relatório/i }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
    await expect(page.getByText(/Relatório Final gerado/i)).toBeVisible();

    // Logout
    await page.getByRole('button', { name: 'Sair' }).click();
    await expect(page).toHaveURL(/\/home/);
  });

  test('Suite E — Visualização do Feedback, Relatórios (Preliminar & Final) e Gamificação pelo Estudante', async () => {
    await page.goto('/login');
    await page.getByLabel('E-mail').fill('estudante@plumbum.ifba.edu.br');
    await page.getByLabel('Senha').fill('123456');
    await page.getByRole('button', { name: /^Entrar$/i }).click();
    await expect(page).toHaveURL(/\/new/);

    // Filter by Corrigidos and open feedback view
    await page.getByRole('tab', { name: 'Corrigidos' }).click();
    const correctedCard = page.locator('.MuiCard-root', { hasText: TEMA_CUSTOM }).first();
    await expect(correctedCard).toBeVisible();
    await correctedCard.getByRole('button', { name: /Ver Correção \/ Relatório/i }).click();
    await expect(page).toHaveURL(/\/login\/prof\/correcao\/\d+/);

    // Assert Correção I comment is visible (title, category, tags, comment)
    await expect(page.locator('body')).toContainText(COMENTARIO_I.titulo);
    await expect(page.locator('body')).toContainText(COMENTARIO_I.categoria);
    await expect(page.locator('body')).toContainText('tese');
    await expect(page.locator('body')).toContainText(COMENTARIO_I.texto);

    // Switch to Correção II tab and assert Correção II comment is visible
    await page.getByRole('tab', { name: /Correção II/i }).click();
    await expect(page.locator('body')).toContainText(COMENTARIO_II.titulo);
    await expect(page.locator('body')).toContainText(COMENTARIO_II.categoria);
    await expect(page.locator('body')).toContainText('coesão');
    await expect(page.locator('body')).toContainText(COMENTARIO_II.texto);

    // Navigate to /login/relatorios and assert Preliminar and Final reports
    await page.goto('/login/relatorios');
    await expect(page).toHaveURL(/\/login\/relatorios/);
    await expect(page.locator('body')).toContainText('Relatório Preliminar (Plano)');
    await expect(page.locator('body')).toContainText('Relatório Final (Texto)');
    await expect(page.locator('body')).toContainText(OBS_I);
    await expect(page.locator('body')).toContainText(OBS_II);

    // Navigate to /gamificacao and assert XP, nível, conquistas, and ranking
    await page.goto('/gamificacao');
    await expect(page).toHaveURL(/\/gamificacao/);
    await expect(page.locator('body')).toContainText(/Nível \d+/i);
    await expect(page.locator('body')).toContainText(/XP acumulados/i);
    await expect(page.locator('body')).toContainText('Todas as Conquistas');
    await expect(page.locator('body')).toContainText('Ranking da Turma');
  });
});
