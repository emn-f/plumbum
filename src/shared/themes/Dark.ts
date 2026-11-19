import { createTheme } from '@mui/material';

export const DarkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#FBC02D',
      dark: '#D9A404',
      light: '#FFF176',
      contrastText: '#231F1A',
    },
    secondary: {
      main: '#26C6DA',
      dark: '#0097A7',
      light: '#80DEEA',
      contrastText: '#1B1610',
    },
    background: {
      default: '#1B1610',
      paper: '#261F17',
    },
    text: {
      primary: '#F5EFE6',
      secondary: '#D5BDA7',
    },
    divider: '#3F3325',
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
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
  },
});
