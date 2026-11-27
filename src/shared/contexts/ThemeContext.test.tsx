import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { Home } from '../../pages/Home';
import { DARK_EDITORIAL, LIGHT_EDITORIAL } from '../themes';
import { AppThemeProvider, AuthProvider, DrawerProvider, useAppThemeContext } from './index';

const ThemeProbe = () => {
  const { themeName, toggleTheme } = useAppThemeContext();
  return (
    <button type="button" onClick={toggleTheme} data-testid="theme-probe">
      {themeName}
    </button>
  );
};

describe('AppThemeProvider dark mode', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('switches between light and dark themes, updates data-theme, and persists in localStorage', async () => {
    const user = userEvent.setup();
    render(
      <AppThemeProvider>
        <ThemeProbe />
      </AppThemeProvider>
    );

    const probe = screen.getByTestId('theme-probe');
    expect(probe).toHaveTextContent('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    await user.click(probe);
    expect(probe).toHaveTextContent('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('plumbum_theme')).toBe('dark');

    await user.click(probe);
    expect(probe).toHaveTextContent('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('plumbum_theme')).toBe('light');
  });

  it('updates Home page background color when clicking Alternar tema in Navbar', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <MemoryRouter>
        <AppThemeProvider>
          <AuthProvider>
            <DrawerProvider>
              <Home />
            </DrawerProvider>
          </AuthProvider>
        </AppThemeProvider>
      </MemoryRouter>
    );

    const getRootBg = () => {
      const box = container.firstElementChild as HTMLElement | null;
      return box ? getComputedStyle(box).backgroundColor : '';
    };

    // Light mode background (#FBF9F5 -> rgb(251, 249, 245))
    expect(getRootBg()).toBe('rgb(251, 249, 245)');
    expect(LIGHT_EDITORIAL.bg).toBe('#FBF9F5');

    await user.click(screen.getByRole('button', { name: 'Alternar tema' }));

    // Dark mode background (#1B1610 -> rgb(27, 22, 16))
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(getRootBg()).toBe('rgb(27, 22, 16)');
    expect(DARK_EDITORIAL.bg).toBe('#1B1610');
  });
});
