import React, { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  FormControl,
  FormControlLabel,
  FormHelperText,
  FormLabel,
  Grid,
  InputAdornment,
  Link,
  Radio,
  RadioGroup,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import { Controller, useForm } from 'react-hook-form';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { Navbar } from '../shared/components/Navbar';
import { Rodape } from '../shared/components/Rodape';
import { useAuthContext } from '../shared/contexts';
import { useEditorialPalette } from '../shared/themes';
import { UserTipo } from '../shared/types/models';
import lapisImg from '../shared/components/imgs/lapis-1.jpg';

interface CadastroFormValues {
  nome: string;
  email: string;
  senha: string;
  confirmarSenha: string;
  tipo: 'E' | 'P';
}

export const Cadastro: React.FC = () => {
  const navigate = useNavigate();
  const { register: registerUser } = useAuthContext();
  const ed = useEditorialPalette();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CadastroFormValues>({
    defaultValues: {
      nome: '',
      email: '',
      senha: '',
      confirmarSenha: '',
      tipo: 'E',
    },
  });

  const senhaAtual = watch('senha');

  const onSubmit = async (values: CadastroFormValues) => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const session = await registerUser({
        nome: values.nome,
        email: values.email,
        senha: values.senha,
        tipo: values.tipo as UserTipo,
      });
      navigate(session.user.user_tipo === 'P' ? '/login/prof' : '/new');
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Não foi possível concluir o cadastro.'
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
              backgroundImage: `linear-gradient(160deg, rgba(63, 43, 18, 0.92) 0%, rgba(63, 43, 18, 0.8) 55%, rgba(75, 68, 45, 0.88) 100%), url(${lapisImg})`,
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
                “Todo bom texto começa em um caderno de ideias bem estruturado.”
              </Typography>
              <Typography variant="body1" sx={{ color: '#D5BDA7', lineHeight: 1.7 }}>
                Crie sua conta gratuita como estudante ou professor(a) para organizar planos de texto, acompanhar correções em duas etapas e evoluir continuamente.
              </Typography>
            </Box>

            <Typography variant="caption" sx={{ color: '#D5BDA7' }}>
              Plumbum · Plataforma Educacional Gratuita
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
                      Criar Conta no Plumbum
                    </Typography>
                    <Typography variant="body2" color={ed.muted}>
                      Cadastre-se gratuitamente como estudante ou professor(a).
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
                        name="nome"
                        control={control}
                        rules={{
                          required: 'Informe seu nome completo.',
                          minLength: {
                            value: 3,
                            message: 'O nome deve ter pelo menos 3 caracteres.',
                          },
                        }}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Nome completo"
                            fullWidth
                            placeholder="Ex.: Manuel Bandeira"
                            error={Boolean(errors.nome)}
                            helperText={errors.nome?.message}
                            InputProps={{
                              startAdornment: (
                                <InputAdornment position="start">
                                  <PersonIcon fontSize="small" color="action" />
                                </InputAdornment>
                              ),
                            }}
                          />
                        )}
                      />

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
                          required: 'Crie uma senha.',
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
                            placeholder="Mínimo 6 caracteres"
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

                      <Controller
                        name="confirmarSenha"
                        control={control}
                        rules={{
                          required: 'Confirme sua senha.',
                          validate: (value) =>
                            value === senhaAtual || 'As senhas não coincidem.',
                        }}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Confirmar senha"
                            type="password"
                            fullWidth
                            placeholder="Repita a senha"
                            error={Boolean(errors.confirmarSenha)}
                            helperText={errors.confirmarSenha?.message}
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

                      <Controller
                        name="tipo"
                        control={control}
                        rules={{ required: 'Selecione um perfil.' }}
                        render={({ field }) => (
                          <FormControl error={Boolean(errors.tipo)}>
                            <FormLabel sx={{ fontWeight: 600, fontSize: '0.9rem', color: ed.heading }}>
                              Perfil de acesso
                            </FormLabel>
                            <RadioGroup row {...field}>
                              <FormControlLabel
                                value="E"
                                control={<Radio color="secondary" />}
                                label="Estudante"
                              />
                              <FormControlLabel
                                value="P"
                                control={<Radio color="secondary" />}
                                label="Professor(a)"
                              />
                            </RadioGroup>
                            {errors.tipo && (
                              <FormHelperText>{errors.tipo.message}</FormHelperText>
                            )}
                          </FormControl>
                        )}
                      />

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
                            <PersonAddIcon />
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
                        {submitting ? 'Cadastrando...' : 'Cadastrar'}
                      </Button>
                    </Stack>
                  </Box>

                  <Box textAlign="center" mt={3}>
                    <Typography variant="body2" color={ed.muted}>
                      Já possui conta?{' '}
                      <Link
                        component={RouterLink}
                        to="/login"
                        fontWeight={700}
                        underline="hover"
                        color={ed.heading}
                      >
                        Entrar agora
                      </Link>
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Container>
          </Grid>
        </Grid>
      </Box>

      <Rodape />
    </Box>
  );
};
