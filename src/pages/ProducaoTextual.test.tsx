import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthProvider, FichaPlanejamentoProvider } from '../shared/contexts';
import { resetMockDb } from '../shared/services/api/mockStore';
import { ProducaoTextual } from './ProducaoTextual';

const renderProducaoTextual = () =>
  render(
    <MemoryRouter>
      <AuthProvider>
        <FichaPlanejamentoProvider>
          <ProducaoTextual />
        </FichaPlanejamentoProvider>
      </AuthProvider>
    </MemoryRouter>
  );

describe('ProducaoTextual page', () => {
  beforeEach(() => {
    localStorage.clear();
    resetMockDb();
  });

  it('updates real-time character, word, and verb metrics when typing in the editor', async () => {
    const user = userEvent.setup();
    renderProducaoTextual();

    const editor = screen.getByLabelText(/Escreva sua redação aqui/i);
    const sample = 'O estudante deve estudar hoje.';
    await user.type(editor, sample);

    const getMetricValue = (label: string) => {
      const labelEl = screen.getByText(label);
      const card = labelEl.parentElement;
      return card?.querySelector('h6')?.textContent;
    };

    expect(getMetricValue('Caracteres (c/ espaço)')).toBe(String(sample.length));
    expect(getMetricValue('Caracteres (s/ espaço)')).toBe(
      String(sample.replace(/\s/g, '').length)
    );
    expect(getMetricValue('Palavras')).toBe('5');
    expect(getMetricValue('Verbos detectados')).toBe('2');
  });
});
