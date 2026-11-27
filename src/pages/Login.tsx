import React, { useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Grid,
  InputAdornment,
  Link,
  List,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import LoginIcon from '@mui/icons-material/Login';
import GoogleIcon from '@mui/icons-material/Google';
import SchoolIcon from '@mui/icons-material/School';
import PersonIcon from '@mui/icons-material/Person';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import { Controller, useForm } from 'react-hook-form';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Navbar } from '../shared/components/Navbar';
import { Rodape } from '../shared/components/Rodape';
import { useAuthContext } from '../shared/contexts';
import { useEditorialPalette } from '../shared/themes';
import { UserTipo } from '../shared/types/models';
import backgroundLogin from '../shared/components/imgs/backgroundLogin.jpg';

interface LoginFormValues {
  email: string;
  senha: string;
}

interface MockGoogleAccount {
  nome: string;
  email: string;
  googleId: string;
  defaultTipo: UserTipo;
}

const MOCK_GOOGLE_ACCOUNTS: MockGoogleAccount[] = [
  {
    nome: 'Mariana Silva (Google)',
    email: 'mariana.silva@gmail.com',
    googleId: 'google-oauth-1001',
    defaultTipo: 'E',
  },
  {
    nome: 'Prof. Carlos Mendes (Google)',
    email: 'carlos.mendes@ifba.edu.br',
    googleId: 'google-oauth-1002',
    defaultTipo: 'P',
  },
];

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login, loginWithGoogle } = useAuthContext();
  const ed = useEditorialPalette();

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleDialogOpen, setGoogleDialogOpen] = useState(false);
  const [selectedGoogleTipo, setSelectedGoogleTipo] = useState<UserTipo>('E');
  const [customGoogleEmail, setCustomGoogleEmail] = useState('');
  const [customGoogleName, setCustomGoogleName] = useState('');

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    defaultValues: {
      email: '',
      senha: '',
    },
  });

  const redirectByRole = (tipo: UserTipo) => {
    navigate(tipo === 'P' ? '/login/prof' : '/new');
  };

  const onSubmit = async (values: LoginFormValues) => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const session = await login(values.email, values.senha);
      redirectByRole(session.user.user_tipo);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Não foi possível realizar o login.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (email: string) => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const session = await login(email, '123456');
      redirectByRole(session.user.user_tipo);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Erro ao entrar com conta demo.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleButtonClick = () => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
    if (clientId && import.meta.env.VITE_USE_MOCK_API === 'false') {
      const redirectUri = encodeURIComponent(`${window.location.origin}/login`);
      const scope = encodeURIComponent('openid email profile');
      window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(
        clientId
      )}&redirect_uri=${redirectUri}&response_type=token&scope=${scope}`;
      return;
    }
    setGoogleDialogOpen(true);
  };

  const handleGoogleAccountSelect = async (account: {
    nome: string;
    email: string;
    googleId: string;
    tipo: UserTipo;
  }) => {
    setGoogleDialogOpen(false);
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const session = await loginWithGoogle(account);
      redirectByRole(session.user.user_tipo);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Erro ao autenticar com Google.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: ed.bg }}>
      <Navbar />

      <Box sx={{ flex: 1, display: 'flex', alignItems: 'stretch' }}>
        <Grid container sx={{ flex: 1 }}>
          {/* Left Editorial Showcase (Desktop) */}
          <Grid
            item
            md={6}
            sx={{
              display: { xs: 'none', md: 'flex' },
              flexDirection: 'column',
              justifyContent: 'space-between',
              p: 6,
              color: '#FBF9F5',
              backgroundImage: `linear-gradient(160deg, rgba(63, 43, 18, 0.92) 0%, rgba(63, 43, 18, 0.8) 55%, rgba(75, 68, 45, 0.88) 100%), url(${backgroundLogin})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              borderRight: '3px solid #FBC02D',
            }}
          >
            <Box>
              <Chip
                label="IFBA • Grupo de Pesquisa Mosaico"
                size="small"
                sx={{
                  bgcolor: 'rgba(251, 192, 45, 0.16)',
                  color: '#FBC02D',
                  border: '1px solid rgba(251, 192, 45, 0.35)',
                  fontWeight: 700,
                }}
              />
            </Box>

            <Box maxWidth={480}>
              <FormatQuoteIcon sx={{ fontSize: 44, color: '#FBC02D', mb: 1 }} />
              <Typography
                variant="h3"
                sx={{
                  fontFamily: '"Newsreader", Georgia, serif',
                  fontWeight: 600,
                  fontStyle: 'italic',
                  lineHeight: 1.3,
                  color: '#FBF9F5',
                  mb: 2.5,
                }}
              >
                “Escrever com clareza nasce do hábito de planejar ideias antes da primeira linha.”
              </Typography>
              <Typography variant="body1" sx={{ color: '#D5BDA7', lineHeight: 1.7 }}>
                Acesse sua Ficha de Planejamento em 10 passos, acompanhe as correções em duas etapas e construa textos mais consistentes.
              </Typography>
            </Box>

            <Typography variant="caption" sx={{ color: '#D5BDA7' }}>
              Plumbum · Metodologia do Plano de Texto (Cabral, 2013)
            </Typography>
          </Grid>

          {/* Right Form Card */}
          <Grid
            item
            xs={12}
            md={6}
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              py: { xs: 4, md: 6 },
              px: { xs: 2, sm: 4 },
            }}
          >
            <Container maxWidth="sm" disableGutters>
              <Card
                elevation={0}
                sx={{
                  width: '100%',
                  borderRadius: 3,
                  bgcolor: ed.card,
                  border: `1px solid ${ed.border}`,
                  boxShadow: ed.shadowCard,
                }}
              >
                <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
                  <Box textAlign="center" mb={3}>
                    <Typography
                      variant="h4"
                      sx={{
                        fontFamily: '"Newsreader", Georgia, serif',
                        fontWeight: 700,
                        color: ed.heading,
                      }}
                      gutterBottom
                    >
                      Entrar no Plumbum
                    </Typography>
                    <Typography variant="body2" color={ed.muted}>
                      Acesse seu portal de planejamento, produção e correção textual.
                    </Typography>
                  </Box>

                  {errorMsg && (
                    <Alert severity="error" sx={{ mb: 2.5 }}>
                      {errorMsg}
                    </Alert>
                  )}

                  <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
                    <Stack spacing={2.25}>
                      <Controller
                        name="email"
                        control={control}
                        rules={{
                          required: 'Informe seu e-mail.',
                          pattern: {
                            value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                            message: 'Informe um e-mail válido.',
                          },
                        }}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="E-mail"
                            type="email"
                            fullWidth
                            placeholder="seu.email@exemplo.com"
                            error={Boolean(errors.email)}
                            helperText={errors.email?.message}
                            InputProps={{
                              startAdornment: (
                                <InputAdornment position="start">
                                  <EmailIcon fontSize="small" color="action" />
                                </InputAdornment>
                              ),
                            }}
                          />
                        )}
                      />

                      <Controller
                        name="senha"
                        control={control}
                        rules={{
                          required: 'Informe sua senha.',
                          minLength: {
                            value: 6,
                            message: 'A senha deve ter pelo menos 6 caracteres.',
                          },
                        }}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Senha"
                            type="password"
                            fullWidth
                            placeholder="••••••••"
                            error={Boolean(errors.senha)}
                            helperText={errors.senha?.message}
                            InputProps={{
                              startAdornment: (
                                <InputAdornment position="start">
                                  <LockIcon fontSize="small" color="action" />
                                </InputAdornment>
                              ),
                            }}
                          />
                        )}
                      />

                      <Box display="flex" justifyContent="flex-end">
                        <Link
                          component={RouterLink}
                          to="/recuperar-senha"
                          variant="body2"
                          underline="hover"
                          fontWeight={600}
                          color={ed.tealText}
                        >
                          Esqueci minha senha
                        </Link>
                      </Box>

                      <Button
                        type="submit"
                        variant="contained"
                        size="large"
                        fullWidth
                        disabled={submitting}
                        startIcon={
                          submitting ? (
                            <CircularProgress size={18} color="inherit" />
                          ) : (
                            <LoginIcon />
                          )
                        }
                        sx={{
                          py: 1.3,
                          fontWeight: 700,
                          textTransform: 'none',
                          bgcolor: '#FBC02D',
                          color: '#231F1A',
                          '&:hover': { bgcolor: '#D9A404' },
                        }}
                      >
                        {submitting ? 'Entrando...' : 'Entrar'}
                      </Button>
                    </Stack>
                  </Box>

                  <Divider sx={{ my: 3, borderColor: ed.borderSoft }}>
                    <Typography variant="caption" color={ed.muted}>
                      ou continue com
                    </Typography>
                  </Divider>

                  <Stack spacing={1.5}>
                    <Button
                      variant="outlined"
                      fullWidth
                      size="large"
                      disabled={submitting}
                      startIcon={<GoogleIcon />}
                      onClick={handleGoogleButtonClick}
                      sx={{
                        textTransform: 'none',
                        fontWeight: 600,
                        borderColor: ed.border,
                        color: ed.heading,
                        '&:hover': { borderColor: ed.heading, bgcolor: ed.parchment },
                      }}
                    >
                      Entrar com Google
                    </Button>

                    <Divider sx={{ my: 1, borderColor: ed.borderSoft }}>
                      <Chip
                        label="Acesso rápido de demonstração"
                        size="small"
                        sx={{ bgcolor: ed.parchment, color: ed.muted, fontWeight: 600 }}
                      />
                    </Divider>

                    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                      <Button
                        variant="outlined"
                        color="secondary"
                        fullWidth
                        size="small"
                        disabled={submitting}
                        startIcon={<PersonIcon />}
                        onClick={() => handleDemoLogin('estudante@plumbum.ifba.edu.br')}
                        sx={{ textTransform: 'none', fontWeight: 600 }}
                      >
                        Entrar como Estudante Demo
                      </Button>
                      <Button
                        variant="outlined"
                        fullWidth
                        size="small"
                        disabled={submitting}
                        startIcon={<SchoolIcon />}
                        onClick={() => handleDemoLogin('professor@plumbum.ifba.edu.br')}
                        sx={{
                          textTransform: 'none',
                          fontWeight: 600,
                          borderColor: ed.border,
                          color: ed.heading,
                          '&:hover': { borderColor: ed.heading, bgcolor: ed.parchment },
                        }}
                      >
                        Entrar como Professor Demo
                      </Button>
                    </Stack>
                  </Stack>

                  <Box textAlign="center" mt={3}>
                    <Typography variant="body2" color={ed.muted}>
                      Ainda não tem conta?{' '}
                      <Link
                        component={RouterLink}
                        to="/cadastro"
                        fontWeight={700}
                        underline="hover"
                        color={ed.heading}
                      >
                        Cadastre-se gratuitamente
                      </Link>
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Container>
          </Grid>
        </Grid>
      </Box>

      {/* Google OAuth Simulated Account Selector (Mock Mode) */}
      <Dialog
        open={googleDialogOpen}
        onClose={() => setGoogleDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Escolha uma conta Google (Modo Demo)
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="text.secondary" mb={2}>
            No primeiro acesso com Google, escolha seu perfil na plataforma:
          </Typography>

          <RadioGroup
            row
            value={selectedGoogleTipo}
            onChange={(e) => setSelectedGoogleTipo(e.target.value as UserTipo)}
            sx={{ mb: 2 }}
          >
            <FormControlLabel value="E" control={<Radio />} label="Estudante" />
            <FormControlLabel value="P" control={<Radio />} label="Professor" />
          </RadioGroup>

          <List disablePadding>
            {MOCK_GOOGLE_ACCOUNTS.map((acc) => (
              <ListItemButton
                key={acc.googleId}
                onClick={() =>
                  handleGoogleAccountSelect({
                    nome: acc.nome,
                    email: acc.email,
                    googleId: acc.googleId,
                    tipo: selectedGoogleTipo,
                  })
                }
                sx={{ borderRadius: 2, mb: 1, border: `1px solid ${ed.borderSoft}` }}
              >
                <ListItemAvatar>
                  <Avatar sx={{ bgcolor: '#0097A7' }}>{acc.nome[0]}</Avatar>
                </ListItemAvatar>
                <ListItemText primary={acc.nome} secondary={acc.email} />
              </ListItemButton>
            ))}
          </List>

          <Divider sx={{ my: 2 }}>
            <Typography variant="caption" color="text.secondary">
              ou informe outro e-mail Google
            </Typography>
          </Divider>

          <Stack spacing={1.5}>
            <TextField
              label="Nome completo"
              size="small"
              fullWidth
              value={customGoogleName}
              onChange={(e) => setCustomGoogleName(e.target.value)}
            />
            <TextField
              label="E-mail Google"
              size="small"
              type="email"
              fullWidth
              value={customGoogleEmail}
              onChange={(e) => setCustomGoogleEmail(e.target.value)}
            />
            <Button
              variant="contained"
              size="small"
              disabled={!customGoogleEmail.trim() || !customGoogleName.trim()}
              onClick={() =>
                handleGoogleAccountSelect({
                  nome: customGoogleName.trim(),
                  email: customGoogleEmail.trim(),
                  googleId: `google-${Date.now()}`,
                  tipo: selectedGoogleTipo,
                })
              }
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                bgcolor: '#FBC02D',
                color: '#231F1A',
                '&:hover': { bgcolor: '#D9A404' },
              }}
            >
              Continuar com esta conta
            </Button>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setGoogleDialogOpen(false)} sx={{ textTransform: 'none' }}>
            Cancelar
          </Button>
        </DialogActions>
      </Dialog>

      <Rodape />
    </Box>
  );
};
