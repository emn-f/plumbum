import React from 'react';
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Chip,
  Container,
  IconButton,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import LogoutIcon from '@mui/icons-material/Logout';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import DashboardIcon from '@mui/icons-material/Dashboard';
import LoginIcon from '@mui/icons-material/Login';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import logo from './imgs/icons/logo.png';
import {
  useAppThemeContext,
  useAuthContext,
  useDrawerContext,
} from '../contexts';
import { useEditorialPalette } from '../themes';

interface INavbar {
  children?: React.ReactNode;
}

const NAV_LINKS = [
  { label: 'Início', path: '/home' },
  { label: 'Metodologia', path: '/metodologia' },
  { label: 'Sobre', path: '/sobre' },
  { label: 'Contato', path: '/contato' },
];

export const Navbar: React.FC<INavbar> = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const location = useLocation();
  const navigate = useNavigate();

  const { toggleDrawerClose } = useDrawerContext();
  const { themeName, toggleTheme } = useAppThemeContext();
  const { user, isAuthenticated, logout } = useAuthContext();
  const ed = useEditorialPalette();

  const portalPath = user?.user_tipo === 'P' ? '/login/prof' : '/new';

  const handleLogout = () => {
    logout();
    navigate('/home');
  };

  const getInitials = (nome?: string): string => {
    if (!nome) return 'U';
    return nome
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('');
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: ed.espresso,
        color: '#FBF9F5',
        borderBottom: '1px solid rgba(213, 189, 167, 0.25)',
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ justifyContent: 'space-between', gap: 2, minHeight: 68 }}>
          {/* Brand */}
          <Box
            component={RouterLink}
            to="/home"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              textDecoration: 'none',
              color: 'inherit',
            }}
          >
            <Box
              component="img"
              src={logo}
              alt="Logo do Plumbum"
              sx={{
                width: 36,
                height: 36,
                objectFit: 'contain',
                borderRadius: 1,
              }}
            />
            <Typography
              variant="h5"
              sx={{
                fontFamily: '"Newsreader", Georgia, serif',
                fontWeight: 700,
                letterSpacing: '-0.01em',
                color: '#FBF9F5',
                lineHeight: 1,
              }}
            >
              Plumbum
            </Typography>
          </Box>

          {/* Desktop Navigation */}
          {!isMobile && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              {NAV_LINKS.map((item) => {
                const active = location.pathname === item.path;
                return (
                  <Button
                    key={item.path}
                    component={RouterLink}
                    to={item.path}
                    sx={{
                      color: active ? '#FBC02D' : '#FBF9F5',
                      fontWeight: active ? 700 : 500,
                      textTransform: 'none',
                      px: 1.5,
                      borderRadius: 1.5,
                      borderBottom: active ? '2px solid #FBC02D' : '2px solid transparent',
                      '&:hover': {
                        bgcolor: 'rgba(213, 189, 167, 0.12)',
                        color: '#FBC02D',
                      },
                    }}
                  >
                    {item.label}
                  </Button>
                );
              })}
            </Box>
          )}

          {/* Right Actions */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Tooltip
              title={
                themeName === 'light'
                  ? 'Alternar para modo escuro'
                  : 'Alternar para modo claro'
              }
            >
              <IconButton
                onClick={toggleTheme}
                aria-label="Alternar tema"
                sx={{
                  color: '#D5BDA7',
                  '&:hover': { color: '#FBC02D', bgcolor: 'rgba(213, 189, 167, 0.1)' },
                }}
              >
                {themeName === 'dark' ? (
                  <Brightness7Icon fontSize="small" />
                ) : (
                  <Brightness4Icon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>

            {!isMobile && (
              <>
                {isAuthenticated && user ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Button
                      component={RouterLink}
                      to={portalPath}
                      size="small"
                      startIcon={<DashboardIcon fontSize="small" />}
                      sx={{
                        color: '#FBF9F5',
                        textTransform: 'none',
                        fontWeight: 600,
                        '&:hover': {
                          bgcolor: 'rgba(213, 189, 167, 0.14)',
                          color: '#FBC02D',
                        },
                      }}
                    >
                      Portal
                    </Button>
                    <Button
                      component={RouterLink}
                      to="/gamificacao"
                      size="small"
                      startIcon={<EmojiEventsIcon fontSize="small" />}
                      sx={{
                        color: '#FBC02D',
                        textTransform: 'none',
                        fontWeight: 600,
                        '&:hover': { bgcolor: 'rgba(251, 192, 45, 0.12)' },
                      }}
                    >
                      Gamificação
                    </Button>
                    <Chip
                      avatar={
                        <Avatar
                          sx={{
                            bgcolor: '#FBC02D',
                            color: '#231F1A',
                            fontSize: '0.75rem',
                            fontWeight: 700,
                          }}
                        >
                          {getInitials(user.user_nome)}
                        </Avatar>
                      }
                      label={`${user.user_nome.split(' ')[0]} · ${
                        user.user_tipo === 'P' ? 'Prof.' : 'Est.'
                      }`}
                      size="small"
                      sx={{
                        bgcolor: 'rgba(213, 189, 167, 0.16)',
                        color: '#FBF9F5',
                        border: '1px solid rgba(213, 189, 167, 0.3)',
                        fontWeight: 500,
                      }}
                    />
                    <Tooltip title="Sair">
                      <IconButton
                        onClick={handleLogout}
                        aria-label="Sair"
                        size="small"
                        sx={{
                          color: '#D5BDA7',
                          '&:hover': { color: '#FBC02D', bgcolor: 'rgba(213, 189, 167, 0.12)' },
                        }}
                      >
                        <LogoutIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                ) : (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Button
                      component={RouterLink}
                      to="/login"
                      variant="outlined"
                      size="small"
                      startIcon={<LoginIcon fontSize="small" />}
                      sx={{
                        color: '#FBF9F5',
                        borderColor: '#D5BDA7',
                        textTransform: 'none',
                        fontWeight: 600,
                        '&:hover': {
                          borderColor: '#FBC02D',
                          color: '#FBC02D',
                          bgcolor: 'rgba(251, 192, 45, 0.08)',
                        },
                      }}
                    >
                      Entrar
                    </Button>
                    <Button
                      component={RouterLink}
                      to="/cadastro"
                      variant="contained"
                      size="small"
                      startIcon={<PersonAddIcon fontSize="small" />}
                      sx={{
                        bgcolor: '#FBC02D',
                        color: '#231F1A',
                        textTransform: 'none',
                        fontWeight: 700,
                        '&:hover': { bgcolor: '#D9A404' },
                      }}
                    >
                      Cadastre-se
                    </Button>
                  </Box>
                )}
              </>
            )}

            {isMobile && (
              <IconButton
                onClick={toggleDrawerClose}
                aria-label="Abrir menu"
                sx={{ color: '#FBF9F5' }}
              >
                <MenuIcon />
              </IconButton>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};
