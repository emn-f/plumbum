import { createTheme } from '@mui/material';
import { LIGHT_EDITORIAL } from './editorial';

export const LightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: LIGHT_EDITORIAL.gold,
      dark: LIGHT_EDITORIAL.goldHover,
      light: '#FFF176',
      contrastText: LIGHT_EDITORIAL.ink,
    },
    secondary: {
      main: LIGHT_EDITORIAL.teal,
      dark: LIGHT_EDITORIAL.tealText,
      light: '#4DD0E1',
      contrastText: '#FFFFFF',
    },
    background: {
      default: LIGHT_EDITORIAL.bg,
      paper: LIGHT_EDITORIAL.card,
    },
    text: {
      primary: LIGHT_EDITORIAL.ink,
      secondary: LIGHT_EDITORIAL.muted,
    },
    divider: LIGHT_EDITORIAL.borderSoft,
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
          borderColor: LIGHT_EDITORIAL.borderSoft,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderColor: LIGHT_EDITORIAL.borderSoft,
          boxShadow: '0 4px 20px rgba(63, 43, 18, 0.05)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        containedPrimary: {
          boxShadow: '0 2px 8px rgba(251, 192, 45, 0.28)',
          '&:hover': {
            boxShadow: '0 4px 14px rgba(217, 164, 4, 0.36)',
          },
        },
      },
    },
  },
});
