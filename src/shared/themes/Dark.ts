import { createTheme } from '@mui/material';
import { DARK_EDITORIAL } from './editorial';

export const DarkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: DARK_EDITORIAL.gold,
      dark: DARK_EDITORIAL.goldHover,
      light: '#FFF176',
      contrastText: '#231F1A',
    },
    secondary: {
      main: DARK_EDITORIAL.teal,
      dark: '#0097A7',
      light: '#80DEEA',
      contrastText: '#1B1610',
    },
    background: {
      default: DARK_EDITORIAL.bg,
      paper: DARK_EDITORIAL.card,
    },
    text: {
      primary: DARK_EDITORIAL.ink,
      secondary: DARK_EDITORIAL.muted,
    },
    divider: DARK_EDITORIAL.borderSoft,
  },
  typography: {
    fontFamily: '"Plus Jakarta Sans", "Roboto", sans-serif',
    h1: { fontFamily: '"Newsreader", Georgia, serif', fontWeight: 700 },
    h2: { fontFamily: '"Newsreader", Georgia, serif', fontWeight: 700 },
    h3: { fontFamily: '"Newsreader", Georgia, serif', fontWeight: 600 },
    h4: { fontFamily: '"Newsreader", Georgia, serif', fontWeight: 600 },
    h5: { fontFamily: '"Newsreader", Georgia, serif', fontWeight: 600 },
    button: { fontWeight: 600, textTransform: 'none' },
  },
  shape: {
    borderRadius: 10,
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        outlined: {
          borderColor: DARK_EDITORIAL.border,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderColor: DARK_EDITORIAL.border,
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
  },
});
