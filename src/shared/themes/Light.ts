import { createTheme } from '@mui/material';

export const LightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#FBC02D',
      dark: '#D9A404',
      light: '#FFF176',
      contrastText: '#231F1A',
    },
    secondary: {
      main: '#0097A7',
      dark: '#006978',
      light: '#4DD0E1',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#FBF9F5',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#231F1A',
      secondary: '#5C5248',
    },
    divider: '#E6DDD0',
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
          borderColor: '#E6DDD0',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderColor: '#E6DDD0',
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
