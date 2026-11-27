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
  Grid,
  Link,
  Stack,
  Step,
  StepLabel,
  Stepper,
  TextField,
  Typography,
} from '@mui/material';
import LockResetIcon from '@mui/icons-material/LockReset';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import { Controller, useForm } from 'react-hook-form';
import { Link as RouterLink } from 'react-router-dom';
import { Navbar } from '../shared/components/Navbar';
import { Rodape } from '../shared/components/Rodape';
import { plumbumService } from '../shared/services/api/plumbumService';
import { useEditorialPalette } from '../shared/themes';
import lapisImg from '../shared/components/imgs/lapis-1.jpg';

interface RequestStepValues {
  email: string;
}

interface ConfirmStepValues {
  code: string;
  novaSenha: string;
  confirmarNovaSenha: string;
}

const STEPS = ['Solicitar código', 'Redefinir senha'];

export const RecuperarSenha: React.FC = () => {
  const ed = useEditorialPalette();
  const [activeStep, setActiveStep] = useState(0);
  const [targetEmail, setTargetEmail] = useState('');
  const [debugCode, setDebugCode] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);

  const requestForm = useForm<RequestStepValues>({
    defaultValues: { email: '' },
  });

  const confirmForm = useForm<ConfirmStepValues>({
    defaultValues: { code: '', novaSenha: '', confirmarNovaSenha: '' },
  });

  const novaSenhaAtual = confirmForm.watch('novaSenha');

  const handleRequestReset = async (values: RequestStepValues) => {
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      const res = await plumbumService.requestPasswordReset(values.email);
      setTargetEmail(values.email.trim().toLowerCase());
      setDebugCode(res.debugCode ?? null);
      setInfoMsg(res.message);
      setActiveStep(1);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Erro ao solicitar código de recuperação.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmReset = async (values: ConfirmStepValues) => {
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      const res = await plumbumService.confirmPasswordReset(
        targetEmail,
        values.code,
        values.novaSenha
      );
      setInfoMsg(res.message);
      setCompleted(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Erro ao redefinir a senha.'
      );
    } finally {
      setLoading(false);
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
                “Retome seus rascunhos, planos de texto e correções com segurança.”
              </Typography>
              <Typography variant="body1" sx={{ color: '#D5BDA7', lineHeight: 1.7 }}>
                Em dois passos simples você redefine sua senha e volta a acompanhar suas produções textuais no Plumbum.
              </Typography>
            </Box>

            <Typography variant="caption" sx={{ color: '#D5BDA7' }}>
              Plumbum · Recuperação de Acesso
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
                    <LockResetIcon sx={{ fontSize: 42, color: ed.goldText, mb: 1 }} />
                    <Typography
                      variant="h4"
                      sx={{
                        fontFamily: '"Newsreader", Georgia, serif',
                        fontWeight: 700,
                        color: ed.heading,
                      }}
                      gutterBottom
                    >
                      Recuperar Senha
                    </Typography>
                    <Typography variant="body2" color={ed.muted}>
                      Siga os dois passos abaixo para redefinir sua senha de acesso.
                    </Typography>
                  </Box>

                  <Stepper activeStep={completed ? 2 : activeStep} sx={{ mb: 3 }}>
                    {STEPS.map((label) => (
                      <Step key={label}>
                        <StepLabel>{label}</StepLabel>
                      </Step>
                    ))}
                  </Stepper>

                  {errorMsg && (
                    <Alert severity="error" sx={{ mb: 2 }}>
                      {errorMsg}
                    </Alert>
                  )}

                  {infoMsg && (
                    <Alert severity={completed ? 'success' : 'info'} sx={{ mb: 2 }}>
                      {infoMsg}
                    </Alert>
                  )}

                  {debugCode && !completed && (
                    <Alert severity="warning" sx={{ mb: 2 }}>
                      <strong>Modo Demonstração:</strong> seu código de verificação é{' '}
                      <strong>{debugCode}</strong>
                    </Alert>
                  )}

                  {completed ? (
                    <Box textAlign="center" py={2}>
                      <CheckCircleIcon color="success" sx={{ fontSize: 52, mb: 1.5 }} />
                      <Typography
                        variant="h6"
                        sx={{
                          fontFamily: '"Newsreader", Georgia, serif',
                          fontWeight: 700,
                          color: ed.heading,
                        }}
                        gutterBottom
                      >
                        Senha atualizada!
                      </Typography>
                      <Typography variant="body2" color={ed.muted} mb={3}>
                        Você já pode acessar o Plumbum com sua nova senha.
                      </Typography>
                      <Button
                        component={RouterLink}
                        to="/login"
                        variant="contained"
                        size="large"
                        sx={{
                          textTransform: 'none',
                          fontWeight: 700,
                          bgcolor: '#FBC02D',
                          color: '#231F1A',
                          '&:hover': { bgcolor: '#D9A404' },
                        }}
                      >
                        Ir para o Login
                      </Button>
                    </Box>
                  ) : activeStep === 0 ? (
                    <Box
                      component="form"
                      onSubmit={requestForm.handleSubmit(handleRequestReset)}
                      noValidate
                    >
                      <Stack spacing={2.5}>
                        <Controller
                          name="email"
                          control={requestForm.control}
                          rules={{
                            required: 'Informe o e-mail cadastrado.',
                            pattern: {
                              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                              message: 'Informe um e-mail válido.',
                            },
                          }}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              label="E-mail da conta"
                              type="email"
                              fullWidth
                              placeholder="estudante@plumbum.ifba.edu.br"
                              error={Boolean(requestForm.formState.errors.email)}
                              helperText={requestForm.formState.errors.email?.message}
                            />
                          )}
                        />

                        <Button
                          type="submit"
                          variant="contained"
                          size="large"
                          fullWidth
                          disabled={loading}
                          sx={{
                            textTransform: 'none',
                            fontWeight: 700,
                            bgcolor: '#FBC02D',
                            color: '#231F1A',
                            '&:hover': { bgcolor: '#D9A404' },
                          }}
                        >
                          {loading ? (
                            <CircularProgress size={22} color="inherit" />
                          ) : (
                            'Enviar código de verificação'
                          )}
                        </Button>
                      </Stack>
                    </Box>
                  ) : (
                    <Box
                      component="form"
                      onSubmit={confirmForm.handleSubmit(handleConfirmReset)}
                      noValidate
                    >
                      <Stack spacing={2.25}>
                        <Controller
                          name="code"
                          control={confirmForm.control}
                          rules={{ required: 'Informe o código recebido.' }}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              label="Código de verificação"
                              fullWidth
                              placeholder="6 dígitos"
                              error={Boolean(confirmForm.formState.errors.code)}
                              helperText={confirmForm.formState.errors.code?.message}
                            />
                          )}
                        />

                        <Controller
                          name="novaSenha"
                          control={confirmForm.control}
                          rules={{
                            required: 'Informe a nova senha.',
                            minLength: {
                              value: 6,
                              message: 'A nova senha deve ter pelo menos 6 caracteres.',
                            },
                          }}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              label="Nova senha"
                              type="password"
                              fullWidth
                              error={Boolean(confirmForm.formState.errors.novaSenha)}
                              helperText={
                                confirmForm.formState.errors.novaSenha?.message
                              }
                            />
                          )}
                        />

                        <Controller
                          name="confirmarNovaSenha"
                          control={confirmForm.control}
                          rules={{
                            required: 'Confirme a nova senha.',
                            validate: (val) =>
                              val === novaSenhaAtual || 'As senhas não coincidem.',
                          }}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              label="Confirmar nova senha"
                              type="password"
                              fullWidth
                              error={Boolean(
                                confirmForm.formState.errors.confirmarNovaSenha
                              )}
                              helperText={
                                confirmForm.formState.errors.confirmarNovaSenha?.message
                              }
                            />
                          )}
                        />

                        <Stack direction="row" spacing={1.5}>
                          <Button
                            variant="outlined"
                            onClick={() => setActiveStep(0)}
                            disabled={loading}
                            sx={{
                              textTransform: 'none',
                              borderColor: ed.border,
                              color: ed.heading,
                            }}
                          >
                            Voltar
                          </Button>
                          <Button
                            type="submit"
                            variant="contained"
                            fullWidth
                            disabled={loading}
                            sx={{
                              textTransform: 'none',
                              fontWeight: 700,
                              bgcolor: '#FBC02D',
                              color: '#231F1A',
                              '&:hover': { bgcolor: '#D9A404' },
                            }}
                          >
                            {loading ? (
                              <CircularProgress size={22} color="inherit" />
                            ) : (
                              'Redefinir senha'
                            )}
                          </Button>
                        </Stack>
                      </Stack>
                    </Box>
                  )}

                  <Box textAlign="center" mt={3}>
                    <Link
                      component={RouterLink}
                      to="/login"
                      variant="body2"
                      underline="hover"
                      fontWeight={600}
                      color={ed.tealText}
                    >
                      Voltar para o Login
                    </Link>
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
