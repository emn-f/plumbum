import React from 'react';
import {
  Avatar,
  Box,
  Divider,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material';
import HomeIcon from '@mui/icons-material/Home';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import InfoIcon from '@mui/icons-material/Info';
import MailIcon from '@mui/icons-material/Mail';
import LoginIcon from '@mui/icons-material/Login';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import DashboardIcon from '@mui/icons-material/Dashboard';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import LogoutIcon from '@mui/icons-material/Logout';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  useAppThemeContext,
  useAuthContext,
  useDrawerContext,
} from '../../contexts';
import { useEditorialPalette } from '../../themes';

type Props = {
  children?: React.ReactNode;
};

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

export const MenuLateral: React.FC<Props> = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isDrawerClose: isDrawerOpen, toggleDrawerClose } = useDrawerContext();
  const { user, isAuthenticated, logout } = useAuthContext();
  const { themeName, toggleTheme } = useAppThemeContext();
  const ed = useEditorialPalette();

  const portalPath = user?.user_tipo === 'P' ? '/login/prof' : '/new';

  const publicLinks: NavItem[] = [
    { label: 'Início', path: '/home', icon: <HomeIcon /> },
    { label: 'Metodologia', path: '/metodologia', icon: <MenuBookIcon /> },
    { label: 'Sobre', path: '/sobre', icon: <InfoIcon /> },
    { label: 'Contato', path: '/contato', icon: <MailIcon /> },
  ];

  const handleNavigate = (path: string) => {
    navigate(path);
    toggleDrawerClose();
  };

  const handleLogout = () => {
    logout();
    toggleDrawerClose();
    navigate('/home');
  };

  const getItemSx = (active: boolean) => ({
    borderLeft: active ? '4px solid #FBC02D' : '4px solid transparent',
    bgcolor: active ? 'rgba(251, 192, 45, 0.14)' : 'transparent',
    color: active ? '#FBC02D' : '#FBF9F5',
    '& .MuiListItemIcon-root': {
      color: active ? '#FBC02D' : '#D5BDA7',
      minWidth: 40,
    },
    '&:hover': {
      bgcolor: 'rgba(213, 189, 167, 0.12)',
    },
    '&.Mui-selected': {
      bgcolor: 'rgba(251, 192, 45, 0.14)',
      '&:hover': {
        bgcolor: 'rgba(251, 192, 45, 0.2)',
      },
    },
  });

  return (
    <>
      <Drawer
        anchor="right"
        open={isDrawerOpen}
        variant="temporary"
        onClose={toggleDrawerClose}
        PaperProps={{
          sx: {
            bgcolor: themeName === 'dark' ? ed.surface : '#4B442D',
            color: '#FBF9F5',
            width: 280,
            borderLeft: '1px solid rgba(213, 189, 167, 0.25)',
          },
        }}
      >
        <Box
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            bgcolor: themeName === 'dark' ? ed.surface : '#4B442D',
            color: '#FBF9F5',
          }}
        >
          {/* Header */}
          <Box sx={{ p: 2.5, bgcolor: ed.espresso, color: '#FBF9F5' }}>
            <Typography
              variant="h5"
              sx={{
                fontFamily: '"Newsreader", Georgia, serif',
                fontWeight: 700,
                color: '#FBF9F5',
              }}
            >
              Plumbum
            </Typography>
            {isAuthenticated && user ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 1.5 }}>
                <Avatar
                  sx={{
                    bgcolor: '#FBC02D',
                    color: '#231F1A',
                    width: 36,
                    height: 36,
                    fontWeight: 700,
                  }}
                >
                  {user.user_nome[0]?.toUpperCase() ?? 'U'}
                </Avatar>
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="subtitle2" noWrap fontWeight={700} color="#FBF9F5">
                    {user.user_nome}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#D5BDA7' }} noWrap display="block">
                    {user.user_tipo === 'P' ? 'Professor(a)' : 'Estudante'}
                  </Typography>
                </Box>
              </Box>
            ) : (
              <Typography variant="caption" sx={{ color: '#D5BDA7' }}>
                Plataforma de Produção Textual
              </Typography>
            )}
          </Box>

          <Divider sx={{ borderColor: 'rgba(213, 189, 167, 0.22)' }} />

          {/* Main Navigation */}
          <List component="nav" sx={{ flex: 1, py: 1 }}>
            {publicLinks.map((item) => {
              const active = location.pathname === item.path;
              return (
                <ListItemButton
                  key={item.path}
                  selected={active}
                  onClick={() => handleNavigate(item.path)}
                  sx={getItemSx(active)}
                >
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{ fontWeight: active ? 700 : 500 }}
                  />
                </ListItemButton>
              );
            })}

            <Divider sx={{ my: 1, borderColor: 'rgba(213, 189, 167, 0.22)' }} />

            {isAuthenticated && user ? (
              <>
                <ListItemButton
                  selected={location.pathname === portalPath}
                  onClick={() => handleNavigate(portalPath)}
                  sx={getItemSx(location.pathname === portalPath)}
                >
                  <ListItemIcon>
                    <DashboardIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      user.user_tipo === 'P'
                        ? 'Portal do Professor'
                        : 'Portal do Estudante'
                    }
                    primaryTypographyProps={{
                      fontWeight: location.pathname === portalPath ? 700 : 500,
                    }}
                  />
                </ListItemButton>
                <ListItemButton
                  selected={location.pathname === '/gamificacao'}
                  onClick={() => handleNavigate('/gamificacao')}
                  sx={getItemSx(location.pathname === '/gamificacao')}
                >
                  <ListItemIcon>
                    <EmojiEventsIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="Gamificação"
                    primaryTypographyProps={{
                      fontWeight: location.pathname === '/gamificacao' ? 700 : 500,
                    }}
                  />
                </ListItemButton>
                <ListItemButton
                  onClick={handleLogout}
                  sx={{
                    borderLeft: '4px solid transparent',
                    color: '#FBF9F5',
                    '& .MuiListItemIcon-root': { color: '#D5BDA7', minWidth: 40 },
                    '&:hover': { bgcolor: 'rgba(213, 189, 167, 0.12)' },
                  }}
                >
                  <ListItemIcon>
                    <LogoutIcon />
                  </ListItemIcon>
                  <ListItemText primary="Sair" />
                </ListItemButton>
              </>
            ) : (
              <>
                <ListItemButton
                  selected={location.pathname === '/login'}
                  onClick={() => handleNavigate('/login')}
                  sx={getItemSx(location.pathname === '/login')}
                >
                  <ListItemIcon>
                    <LoginIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="Entrar"
                    primaryTypographyProps={{
                      fontWeight: location.pathname === '/login' ? 700 : 500,
                    }}
                  />
                </ListItemButton>
                <ListItemButton
                  selected={location.pathname === '/cadastro'}
                  onClick={() => handleNavigate('/cadastro')}
                  sx={getItemSx(location.pathname === '/cadastro')}
                >
                  <ListItemIcon>
                    <PersonAddIcon />
                  </ListItemIcon>
                  <ListItemText
                    primary="Cadastre-se"
                    primaryTypographyProps={{
                      fontWeight: location.pathname === '/cadastro' ? 700 : 500,
                    }}
                  />
                </ListItemButton>
              </>
            )}
          </List>

          <Divider sx={{ borderColor: 'rgba(213, 189, 167, 0.22)' }} />

          <List>
            <ListItemButton
              onClick={toggleTheme}
              sx={{
                color: '#FBF9F5',
                '& .MuiListItemIcon-root': { color: '#D5BDA7', minWidth: 40 },
                '&:hover': { bgcolor: 'rgba(213, 189, 167, 0.12)' },
              }}
            >
              <ListItemIcon>
                {themeName === 'dark' ? <Brightness7Icon /> : <Brightness4Icon />}
              </ListItemIcon>
              <ListItemText
                primary={themeName === 'dark' ? 'Modo claro' : 'Modo escuro'}
              />
            </ListItemButton>
          </List>
        </Box>
      </Drawer>

      <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        {children}
      </Box>
    </>
  );
};
