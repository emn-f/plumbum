import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Box, CssBaseline, ThemeProvider } from '@mui/material';
import { DarkTheme, LightTheme } from './../themes';

const THEME_STORAGE_KEY = 'plumbum_theme';

type ThemeMode = 'light' | 'dark';

type Props = {
  children?: React.ReactNode;
};

interface IThemeContextData {
  themeName: ThemeMode;
  toggleTheme: () => void;
}

const ThemeContext = createContext({} as IThemeContextData);

export const useAppThemeContext = () => {
  return useContext(ThemeContext);
};

function readInitialTheme(): ThemeMode {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') {
      return stored;
    }
  } catch {
    // ignore storage access issues
  }
  return 'light';
}

export const AppThemeProvider: React.FC<Props> = ({ children }) => {
  const [themeName, setThemeName] = useState<ThemeMode>(readInitialTheme);

  const toggleTheme = useCallback(() => {
    setThemeName((oldThemeName) => (oldThemeName === 'light' ? 'dark' : 'light'));
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeName);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeName);
    } catch {
      // ignore storage access issues
    }
  }, [themeName]);

  const theme = useMemo(() => {
    return themeName === 'dark' ? DarkTheme : LightTheme;
  }, [themeName]);

  return (
    <ThemeContext.Provider value={{ themeName, toggleTheme }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box
          width="100%"
          minHeight="100vh"
          bgcolor={theme.palette.background.default}
          color={theme.palette.text.primary}
        >
          {children}
        </Box>
      </ThemeProvider>
    </ThemeContext.Provider>
  );
};
