import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthProvider } from '../shared/contexts';
import { resetMockDb } from '../shared/services/api/mockStore';
import { getStoredSession } from '../shared/services/api/plumbumService';
import { Login } from './Login';

const renderLogin = () =>
  render(
    <MemoryRouter>
      <AuthProvider>
        <Login />
      </AuthProvider>
    </MemoryRouter>
  );

describe('Login page', () => {
  beforeEach(() => {
    localStorage.clear();
    resetMockDb();
  });

  it('shows validation errors when submitting empty form', async () => {
    const user = userEvent.setup();
    renderLogin();

    const submitButton = screen.getByRole('button', { name: /^Entrar$/i });
    await user.click(submitButton);

    expect(await screen.findByText('Informe seu e-mail.')).toBeInTheDocument();
    expect(await screen.findByText('Informe sua senha.')).toBeInTheDocument();
  });

  it('logs in via demo student button and stores session', async () => {
    const user = userEvent.setup();
    renderLogin();

    const demoBtn = screen.getByRole('button', {
      name: /Entrar como Estudante Demo/i,
    });
    await user.click(demoBtn);

    await waitFor(() => {
      const session = getStoredSession();
      expect(session).not.toBeNull();
      expect(session?.user.user_email).toBe('estudante@plumbum.ifba.edu.br');
      expect(session?.user.user_tipo).toBe('E');
    });
  });

  it('opens Google OAuth mock dialog when clicking Entrar com Google', async () => {
    const user = userEvent.setup();
    renderLogin();

    const googleBtn = screen.getByRole('button', {
      name: /Entrar com Google/i,
    });
    await user.click(googleBtn);

    expect(
      await screen.findByText('Escolha uma conta Google (Modo Demo)')
    ).toBeInTheDocument();
    expect(screen.getByText('Mariana Silva (Google)')).toBeInTheDocument();
  });
});
