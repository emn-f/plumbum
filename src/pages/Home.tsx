import React from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Divider,
  Grid,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import EditNoteIcon from '@mui/icons-material/EditNote';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { Link as RouterLink } from 'react-router-dom';
import { Navbar } from '../shared/components/Navbar';
import { Rodape } from '../shared/components/Rodape';
import { useAuthContext } from '../shared/contexts';
import backgroundHome from '../shared/components/imgs/backgroundHome.png';

const METHODOLOGY_STEPS = [
  {
    step: '01',
    icon: <EditNoteIcon sx={{ fontSize: 34, color: '#D9A404' }} />,
    title: 'Planejamento em 10 Passos',
    description:
      'Organize assunto, tema, palavras-chave, tese, argumentos e proposta de intervenção antes de escrever.',
  },
  {
    step: '02',
    icon: <FactCheckIcon sx={{ fontSize: 34, color: '#0097A7' }} />,
    title: 'Correção em Duas Etapas',
    description:
      'Receba feedback do professor no plano de texto (Correção I) e na redação final (Correção II), com relatórios detalhados.',
  },
  {
    step: '03',
    icon: <EmojiEventsIcon sx={{ fontSize: 34, color: '#3F2B12' }} />,
    title: 'Análise Mecânica e Gamificação',
    description:
      'Acompanhe contagem de palavras, alertas de repetição, conquistas, XP e evolução contínua por turma.',
  },
];

export const Home: React.FC = () => {
  const { isAuthenticated, user } = useAuthContext();
  const portalPath = user?.user_tipo === 'P' ? '/login/prof' : '/new';

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: '#FBF9F5' }}>
      <Navbar />

      {/* Editorial Hero Section */}
      <Box
        sx={{
          position: 'relative',
          color: '#FBF9F5',
          py: { xs: 7, md: 10 },
          borderBottom: '3px solid #FBC02D',
          backgroundImage: `linear-gradient(125deg, rgba(63, 43, 18, 0.95) 0%, rgba(63, 43, 18, 0.86) 55%, rgba(75, 68, 45, 0.78) 100%), url(${backgroundHome})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <Container maxWidth="lg">
          <Grid container spacing={5} alignItems="center">
            <Grid item xs={12} md={7}>
              <Chip
                icon={<AutoStoriesIcon sx={{ color: '#FBC02D !important', fontSize: 18 }} />}
                label="IFBA • Grupo de Pesquisa Mosaico"
                sx={{
                  bgcolor: 'rgba(251, 192, 45, 0.14)',
                  color: '#FBC02D',
                  border: '1px solid rgba(251, 192, 45, 0.35)',
                  fontWeight: 700,
                  mb: 2.5,
                }}
              />

              <Typography
                variant="h1"
                sx={{
                  fontFamily: '"Newsreader", Georgia, serif',
                  fontWeight: 700,
                  fontSize: { xs: '2.25rem', sm: '2.9rem', md: '3.45rem' },
                  lineHeight: 1.12,
                  color: '#FBF9F5',
                  mb: 2.5,
                }}
              >
                Seja bem-vindo(a) ao Plumbum
              </Typography>

              <Typography
                variant="h6"
                sx={{
                  color: '#F5EFE6',
                  fontWeight: 400,
                  lineHeight: 1.7,
                  mb: 4,
                  maxWidth: 620,
                }}
              >
                Uma plataforma educacional gratuita que faz muito mais do que te
                ajudar a escrever: planeje sua redação passo a passo com a
                metodologia do plano de texto e receba feedback estruturado em
                duas etapas.
              </Typography>

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} flexWrap="wrap" useFlexGap>
                <Button
                  component={RouterLink}
                  to={isAuthenticated ? portalPath : '/cadastro'}
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForwardIcon />}
                  sx={{
                    bgcolor: '#FBC02D',
                    color: '#231F1A',
                    '&:hover': { bgcolor: '#D9A404' },
                    textTransform: 'none',
                    fontWeight: 700,
                    px: 3.25,
                    py: 1.35,
                  }}
                >
                  Começar a escrever
                </Button>

                <Button
                  component={RouterLink}
                  to="/metodologia"
                  variant="outlined"
                  size="large"
                  sx={{
                    color: '#FBF9F5',
                    borderColor: '#D5BDA7',
                    '&:hover': {
                      borderColor: '#FBC02D',
                      color: '#FBC02D',
                      bgcolor: 'rgba(251, 192, 45, 0.08)',
                    },
                    textTransform: 'none',
                    fontWeight: 600,
                    px: 3,
                    py: 1.35,
                  }}
                >
                  Conheça nossos métodos
                </Button>
              </Stack>

              {!isAuthenticated && (
                <Typography variant="body2" sx={{ color: '#D5BDA7', mt: 2.5 }}>
                  Já possui cadastro?{' '}
                  <Box
                    component={RouterLink}
                    to="/login"
                    sx={{
                      color: '#FBC02D',
                      fontWeight: 700,
                      textDecoration: 'underline',
                    }}
                  >
                    Entrar no portal
                  </Box>
                </Typography>
              )}
            </Grid>

            {/* Floating Editorial Notebook Preview Card (Desktop) */}
            <Grid item md={5} sx={{ display: { xs: 'none', md: 'block' } }}>
              <Paper
                elevation={0}
                sx={{
                  bgcolor: '#FBF9F5',
                  color: '#231F1A',
                  borderRadius: 3,
                  border: '1px solid #D5BDA7',
                  boxShadow: '0 22px 48px rgba(27, 22, 16, 0.42)',
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    px: 2.5,
                    py: 1.5,
                    bgcolor: '#F5EFE6',
                    borderBottom: '1px solid #D5BDA7',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontFamily: '"Newsreader", Georgia, serif',
                      fontWeight: 700,
                      color: '#3F2B12',
                    }}
                  >
                    Caderno de Planejamento · Passo 5/10
                  </Typography>
                  <Chip
                    label="Correção I"
                    size="small"
                    sx={{
                      bgcolor: '#0097A7',
                      color: '#FFFFFF',
                      fontWeight: 700,
                      fontSize: '0.7rem',
                    }}
                  />
                </Box>

                <Box sx={{ p: 3 }}>
                  <Typography variant="overline" sx={{ color: '#5C5248', fontWeight: 700 }}>
                    Tema em foco
                  </Typography>
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: '"Newsreader", Georgia, serif',
                      fontWeight: 700,
                      color: '#3F2B12',
                      mb: 2,
                    }}
                  >
                    Desafios da alfabetização midiática na educação pública
                  </Typography>

                  <Stack spacing={1.25} mb={2.5}>
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: '#F5EFE6',
                        borderLeft: '3px solid #FBC02D',
                      }}
                    >
                      <Typography variant="caption" fontWeight={700} color="#3F2B12" display="block">
                        Tese formulada
                      </Typography>
                      <Typography variant="body2" color="#5C5248">
                        A formação crítica para leitura de mídias exige integração curricular e formação docente contínua.
                      </Typography>
                    </Box>

                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                      {['Letramento digital', 'Escola pública', 'Cidadania'].map((kw) => (
                        <Chip
                          key={kw}
                          label={kw}
                          size="small"
                          sx={{
                            bgcolor: '#FFFFFF',
                            border: '1px solid #D5BDA7',
                            color: '#3F2B12',
                            fontWeight: 600,
                          }}
                        />
                      ))}
                    </Stack>
                  </Stack>

                  <Divider sx={{ borderColor: '#E6DDD0', mb: 1.5 }} />

                  <Stack direction="row" alignItems="center" justifyContent="space-between">
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <CheckCircleOutlineIcon sx={{ fontSize: 18, color: '#0097A7' }} />
                      <Typography variant="caption" fontWeight={600} color="#0097A7">
                        Plano validado antes da escrita
                      </Typography>
                    </Stack>
                    <Typography variant="caption" fontWeight={700} color="#5C5248">
                      Cabral (2013)
                    </Typography>
                  </Stack>
                </Box>
              </Paper>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* 3-Step Methodology Strip */}
      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 8 }, flex: 1 }}>
        <Box textAlign="center" maxWidth={680} mx="auto" mb={5}>
          <Typography
            variant="overline"
            sx={{ color: '#0097A7', fontWeight: 700, letterSpacing: '0.1em' }}
          >
            Como o Plumbum funciona
          </Typography>
          <Typography
            variant="h3"
            sx={{
              fontFamily: '"Newsreader", Georgia, serif',
              fontWeight: 700,
              color: '#3F2B12',
              mt: 0.5,
              mb: 1.5,
            }}
          >
            Do planejamento à versão final
          </Typography>
          <Typography variant="body1" color="#5C5248" sx={{ lineHeight: 1.7 }}>
            Um percurso didático claro que une a metodologia do plano de texto ao acompanhamento docente.
          </Typography>
        </Box>

        <Grid container spacing={3}>
          {METHODOLOGY_STEPS.map((item) => (
            <Grid item xs={12} md={4} key={item.title}>
              <Card
                elevation={0}
                sx={{
                  height: '100%',
                  borderRadius: 3,
                  border: '1px solid #D5BDA7',
                  bgcolor: '#F5EFE6',
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                  '&:hover': {
                    transform: 'translateY(-3px)',
                    boxShadow: '0 10px 28px rgba(63, 43, 18, 0.08)',
                  },
                }}
              >
                <CardContent sx={{ p: 3.5 }}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                    <Box>{item.icon}</Box>
                    <Typography
                      variant="h5"
                      sx={{
                        fontFamily: '"Newsreader", Georgia, serif',
                        fontWeight: 700,
                        color: '#D5BDA7',
                      }}
                    >
                      {item.step}
                    </Typography>
                  </Stack>
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: '"Newsreader", Georgia, serif',
                      fontWeight: 700,
                      color: '#3F2B12',
                      mb: 1,
                    }}
                  >
                    {item.title}
                  </Typography>
                  <Typography variant="body2" color="#5C5248" sx={{ lineHeight: 1.7 }}>
                    {item.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Box textAlign="center" mt={6}>
          <Typography variant="body1" color="#5C5248" mb={2}>
            Quer saber mais sobre a pesquisa no IFBA – Campus Camaçari?
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
            <Button
              component={RouterLink}
              to="/sobre"
              variant="outlined"
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                borderColor: '#D5BDA7',
                color: '#3F2B12',
                '&:hover': { borderColor: '#3F2B12', bgcolor: '#F5EFE6' },
              }}
            >
              Sobre o Grupo Mosaico
            </Button>
            <Button
              component={RouterLink}
              to="/metodologia"
              variant="outlined"
              color="secondary"
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              Ver os 10 passos
            </Button>
          </Stack>
        </Box>
      </Container>

      <Rodape />
    </Box>
  );
};
