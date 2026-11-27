import { expect, test } from '@playwright/test';

test.describe('Suite A — Institucional & Navegação', () => {
  test('renders /home, /metodologia, /sobre, /contato, toggles theme, and redirects * to /home', async ({
    page,
  }) => {
    await page.goto('/home');
    await expect(page).toHaveURL(/\/home/);
    await expect(page.locator('body')).toContainText(/Plumbum/i);

    await page.goto('/metodologia');
    await expect(page).toHaveURL(/\/metodologia/);
    await expect(page.locator('body')).toContainText(/Metodologia/i);

    await page.goto('/sobre');
    await expect(page).toHaveURL(/\/sobre/);
    await expect(page.locator('body')).toContainText(/Sobre/i);

    await page.goto('/contato');
    await expect(page).toHaveURL(/\/contato/);
    await expect(page.locator('body')).toContainText(/Contato/i);

    // Theme toggle
    const themeButton = page.getByRole('button', { name: 'Alternar tema' });
    await expect(themeButton).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await themeButton.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect
      .poll(() =>
        page.evaluate(() => getComputedStyle(document.body).backgroundColor)
      )
      .toBe('rgb(27, 22, 16)');
    // Toggle back to light
    await themeButton.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect
      .poll(() =>
        page.evaluate(() => getComputedStyle(document.body).backgroundColor)
      )
      .toBe('rgb(251, 249, 245)');

    // Fallback * -> /home
    await page.goto('/rota-inexistente-para-teste');
    await expect(page).toHaveURL(/\/home/);
  });
});

test.describe('Suite B — Autenticação & Guardas de Rota', () => {
  test('shows error on invalid login credentials', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('E-mail').fill('estudante@plumbum.ifba.edu.br');
    await page.getByLabel('Senha').fill('senha-incorreta');
    await page.getByRole('button', { name: /^Entrar$/i }).click();

    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('allows Cadastro of a new student user and logs into /new', async ({ page }) => {
    await page.goto('/cadastro');
    await page.getByLabel('Nome completo').fill('Clarice Lispector E2E');
    await page.getByLabel('E-mail').fill('clarice.e2e@plumbum.ifba.edu.br');
    await page.getByLabel('Senha', { exact: true }).fill('senha123');
    await page.getByLabel('Confirmar senha').fill('senha123');
    await page.getByRole('radio', { name: /Estudante/i }).check();

    await page.getByRole('button', { name: /Criar conta|Cadastrar/i }).click();
    await expect(page).toHaveURL(/\/new/);
    await expect(page.locator('body')).toContainText(/Clarice/i);
  });

  test('completes RecuperarSenha 2-step flow', async ({ page }) => {
    await page.goto('/recuperar-senha');
    await page.getByLabel('E-mail da conta').fill('estudante@plumbum.ifba.edu.br');
    await page.getByRole('button', { name: /Enviar código de verificação/i }).click();

    const codeAlert = page.getByText(/seu código de verificação é/i);
    await expect(codeAlert).toBeVisible();
    const alertText = await codeAlert.innerText();
    const match = alertText.match(/código de verificação é\s+([A-Z0-9]{6})/i);
    expect(match).not.toBeNull();
    const code = match![1];

    await page.getByLabel('Código de verificação').fill(code);
    await page.getByLabel('Nova senha', { exact: true }).fill('123456');
    await page.getByLabel('Confirmar nova senha').fill('123456');
    await page.getByRole('button', { name: /Redefinir senha/i }).click();

    await expect(page.getByText('Senha atualizada!')).toBeVisible();
  });

  test('supports Google OAuth mock dialog login', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: /Entrar com Google/i }).click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText(/Escolha uma conta Google/i);

    await dialog.getByText('Mariana Silva (Google)').click();
    await expect(page).toHaveURL(/\/new/);
  });

  test('enforces ProtectedRoute role guards (E cannot access /login/prof; P cannot access /new)', async ({
    page,
  }) => {
    // Student ('E') trying to access /login/prof -> redirected to /new
    await page.goto('/login');
    await page.getByLabel('E-mail').fill('estudante@plumbum.ifba.edu.br');
    await page.getByLabel('Senha').fill('123456');
    await page.getByRole('button', { name: /^Entrar$/i }).click();
    await expect(page).toHaveURL(/\/new/);

    await page.goto('/login/prof');
    await expect(page).toHaveURL(/\/new/);

    // Logout and login as Professor ('P')
    await page.getByRole('button', { name: 'Sair' }).click();
    await expect(page).toHaveURL(/\/home/);
    await page.goto('/login');

    await page.getByLabel('E-mail').fill('professor@plumbum.ifba.edu.br');
    await page.getByLabel('Senha').fill('123456');
    await page.getByRole('button', { name: /^Entrar$/i }).click();
    await expect(page).toHaveURL(/\/login\/prof/);

    // Professor ('P') trying to access /new -> redirected to /login/prof
    await page.goto('/new');
    await expect(page).toHaveURL(/\/login\/prof/);
  });
});
