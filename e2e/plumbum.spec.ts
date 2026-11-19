import { expect, test } from '@playwright/test';

test.describe('Plumbum E2E', () => {
  test('renders institutional pages (/home, /metodologia, /sobre)', async ({ page }) => {
    await page.goto('/home');
    await expect(page).toHaveURL(/\/home/);
    await expect(page.locator('body')).toContainText(/Plumbum/i);

    await page.goto('/metodologia');
    await expect(page).toHaveURL(/\/metodologia/);
    await expect(page.locator('body')).toContainText(/Metodologia/i);

    await page.goto('/sobre');
    await expect(page).toHaveURL(/\/sobre/);
    await expect(page.locator('body')).toContainText(/Sobre/i);
  });

  test('student login, ficha wizard through Resumo -> ProducaoTextual, and essay submission', async ({
    page,
  }) => {
    await page.goto('/login');
    await page.getByLabel('E-mail').fill('estudante@plumbum.ifba.edu.br');
    await page.getByLabel('Senha').fill('123456');
    await page.getByRole('button', { name: /^Entrar$/i }).click();

    await expect(page).toHaveURL(/\/new/);

    await page.getByRole('button', { name: /Novo texto/i }).first().click();
    await expect(page).toHaveURL(/\/new\/ficha-planejamento\/assunto$/);

    // Step 1: Assunto
    await page.getByLabel('Assunto').fill('Educação e Inclusão Digital');
    await page.getByRole('button', { name: /Próximo/i }).click();

    // Step 2: Tema (select first platform tema or custom)
    await expect(page).toHaveURL(/\/tema$/);
    await page.getByRole('tab', { name: /Tema Personalizado/i }).click();
    await page
      .getByLabel('Digite seu tema personalizado')
      .fill('Os desafios da inclusão digital nas escolas públicas brasileiras');
    await page.getByRole('button', { name: /Próximo/i }).click();

    // Step 3: Textos Motivadores
    await expect(page).toHaveURL(/\/textos-motivadores$/);
    await page.getByRole('button', { name: /Próximo/i }).click();

    // Step 4: Palavras-Chave
    await expect(page).toHaveURL(/\/palavras-chave$/);
    const inputs = page.locator('input[type="text"]');
    await inputs.nth(0).fill('inclusão digital');
    await inputs.nth(1).fill('educação');
    await page.getByRole('button', { name: /Próximo/i }).click();

    // Step 5: Tese
    await expect(page).toHaveURL(/\/tese$/);
    await page
      .locator('textarea')
      .first()
      .fill(
        'A democratização da internet nas escolas é indispensável para reduzir a desigualdade educacional no Brasil.'
      );
    await page.getByRole('button', { name: /Próximo/i }).click();

    // Step 6: Argumentos
    await expect(page).toHaveURL(/\/argumentos$/);
    await page
      .locator('textarea')
      .first()
      .fill(
        'Argumento 1: falta de infraestrutura tecnológica nas periferias. Argumento 2: ausência de formação docente continuada.'
      );
    await page.getByRole('button', { name: /Próximo/i }).click();

    // Step 7: Lista de Ideias
    await expect(page).toHaveURL(/\/lista-ideias$/);
    await page.getByRole('button', { name: /Próximo/i }).click();

    // Step 8: Proposta de Intervenção
    await expect(page).toHaveURL(/\/intervencao$/);
    const piFields = page.locator('textarea, input[type="text"]');
    await piFields.nth(0).fill('Ampliar a cobertura de internet banda larga nas escolas');
    await piFields.nth(1).fill('Ministério da Educação');
    await piFields.nth(2).fill('Por meio de investimentos em infraestrutura e parcerias');
    await piFields.nth(3).fill('Em todo o território nacional');
    await piFields.nth(4).fill('Garantir equidade no acesso à informação');
    await page.getByRole('button', { name: /Próximo/i }).click();

    // Step 9: Resumo -> Produção Textual
    await expect(page).toHaveURL(/\/resumo$/);
    await page.getByRole('button', { name: /Ir para Produção Textual/i }).click();

    // Step 10: Produção Textual
    await expect(page).toHaveURL(/\/producaotextual$/);
    const editor = page.getByLabel(/Escreva sua redação aqui/i);
    await editor.fill(
      'Na contemporaneidade, a inclusão digital representa um pilar essencial para a democratização do ensino no Brasil. ' +
        'Portanto, o Ministério da Educação deve ampliar a infraestrutura tecnológica nas escolas públicas.'
    );
    await expect(page.getByText('Métricas em Tempo Real')).toBeVisible();

    await page.getByRole('button', { name: /Enviar para Correção II/i }).click();
    await expect(page.getByText(/enviado|sucesso|aguardando/i).first()).toBeVisible();
  });

  test('professor login, draft privacy check, categorized comment, and Correção conclusion', async ({
    page,
  }) => {
    await page.goto('/login');
    await page.getByLabel('E-mail').fill('professor@plumbum.ifba.edu.br');
    await page.getByLabel('Senha').fill('123456');
    await page.getByRole('button', { name: /^Entrar$/i }).click();

    await expect(page).toHaveURL(/\/login\/prof/);

    // Privacy rule: student drafts ('Rascunho') must not appear on professor portal
    await expect(page.getByText('Rascunho', { exact: true })).toHaveCount(0);

    // Open first available Correção
    await page.getByRole('button', { name: /Abrir Correção/i }).first().click();
    await expect(page).toHaveURL(/\/login\/prof\/correcao\/\d+/);

    // Add categorized comment
    await page
      .getByLabel('Título do Comentário')
      .fill('Excelente articulação da tese');
    await page
      .getByLabel('Comentário pedagógico')
      .fill('A tese apresenta recorte claro e conecta-se bem aos argumentos.');
    await page.getByRole('button', { name: /Adicionar Comentário/i }).click();
    await expect(
      page.getByText('Comentário adicionado com sucesso!')
    ).toBeVisible();

    // Conclude Correção I (or II if I is already concluded)
    const concluirI = page.getByRole('button', {
      name: /Concluir Correção I/i,
    });
    if (await concluirI.isVisible()) {
      await concluirI.click();
    } else {
      await page.getByRole('button', { name: /Concluir Correção II/i }).click();
    }

    await page
      .getByLabel('Observações Gerais do Professor')
      .fill('Ótimo desempenho na estruturação do planejamento.');
    await page.getByRole('button', { name: /Gerar Relatório/i }).click();
    await expect(page.getByRole('dialog')).toBeHidden();
  });
});
