import React from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Grid,
  Link,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import SchoolIcon from '@mui/icons-material/School';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Link as RouterLink } from 'react-router-dom';
import { Navbar } from '../shared/components/Navbar';
import { Rodape } from '../shared/components/Rodape';
import { useEditorialPalette } from '../shared/themes';
import lapisBanner from '../shared/components/imgs/lapis-2.jpg';
import mosaicoLogo from '../shared/components/imgs/rodape/mosaico.png';

export const Contato: React.FC = () => {
  const ed = useEditorialPalette();

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: ed.bg }}>
      <Navbar />

      {/* Espresso Header Banner */}
      <Box
        sx={{
          bgcolor: '#3F2B12',
          color: '#FBF9F5',
          py: { xs: 6, md: 8 },
          borderBottom: '3px solid #FBC02D',
          backgroundImage: `linear-gradient(125deg, rgba(63, 43, 18, 0.94) 0%, rgba(63, 43, 18, 0.86) 65%, rgba(75, 68, 45, 0.82) 100%), url(${lapisBanner})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <Container maxWidth="lg">
          <Chip
            icon={<MailOutlineIcon sx={{ color: '#FBC02D !important' }} />}
            label="Atendimento e Pesquisa · IFBA"
            sx={{
              bgcolor: 'rgba(251, 192, 45, 0.14)',
              color: '#FBC02D',
              border: '1px solid rgba(251, 192, 45, 0.35)',
              fontWeight: 700,
              mb: 2,
            }}
          />
          <Typography
            variant="h2"
            sx={{
              fontFamily: '"Newsreader", Georgia, serif',
              fontWeight: 700,
              fontSize: { xs: '2.1rem', md: '3rem' },
              color: '#FBF9F5',
            }}
            gutterBottom
          >
            Contato
          </Typography>
          <Typography
            variant="h6"
            sx={{ color: '#F5EFE6', maxWidth: 740, fontWeight: 400, lineHeight: 1.65 }}
          >
            Dúvidas pedagógicas, parcerias com escolas ou sugestões técnicas para o Plumbum? Entre em contato com a equipe do Grupo de Pesquisa Mosaico.
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 6, flex: 1 }}>
        <Grid container spacing={3} mb={5}>
          <Grid item xs={12} md={4}>
            <Card
              elevation={0}
              sx={{
                height: '100%',
                borderRadius: 3,
                border: `1px solid ${ed.border}`,
                bgcolor: ed.parchment,
              }}
            >
              <CardContent sx={{ p: 3.5 }}>
                <PersonOutlineIcon sx={{ fontSize: 34, color: ed.goldText, mb: 1.5 }} />
                <Typography
                  variant="h6"
                  sx={{ fontFamily: '"Newsreader", Georgia, serif', fontWeight: 700, color: ed.heading }}
                  gutterBottom
                >
                  Coordenação e Desenvolvimento
                </Typography>
                <Typography variant="body2" color={ed.muted} sx={{ lineHeight: 1.75 }}>
                  <strong>Desenvolvedor:</strong> Emanuel Arlan
                  <br />
                  <strong>Orientação:</strong> Profa. Lanuza Lima Santos
                  <br />
                  <strong>E-mail:</strong>{' '}
                  <Link
                    href="mailto:emnarlanferreira@gmail.com"
                    color={ed.tealText}
                    underline="hover"
                    fontWeight={600}
                  >
                    emnarlanferreira@gmail.com
                  </Link>
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card
              elevation={0}
              sx={{
                height: '100%',
                borderRadius: 3,
                border: `1px solid ${ed.border}`,
                bgcolor: ed.parchment,
              }}
            >
              <CardContent sx={{ p: 3.5 }}>
                <SchoolIcon sx={{ fontSize: 34, color: ed.tealText, mb: 1.5 }} />
                <Typography
                  variant="h6"
                  sx={{ fontFamily: '"Newsreader", Georgia, serif', fontWeight: 700, color: ed.heading }}
                  gutterBottom
                >
                  Grupo de Pesquisa Mosaico
                </Typography>
                <Typography variant="body2" color={ed.muted} sx={{ lineHeight: 1.75, mb: 2 }}>
                  Pesquisa aplicada em leitura, produção textual, formação docente e tecnologias educacionais no âmbito do CNPq.
                </Typography>
                <Link
                  href="http://dgp.cnpq.br/dgp/espelhogrupo/300704"
                  target="_blank"
                  rel="noopener noreferrer"
                  color={ed.tealText}
                  underline="hover"
                  variant="body2"
                  fontWeight={700}
                >
                  Acessar espelho no CNPq →
                </Link>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card
              elevation={0}
              sx={{
                height: '100%',
                borderRadius: 3,
                border: `1px solid ${ed.border}`,
                bgcolor: ed.parchment,
              }}
            >
              <CardContent sx={{ p: 3.5 }}>
                <LocationOnIcon sx={{ fontSize: 34, color: ed.heading, mb: 1.5 }} />
                <Typography
                  variant="h6"
                  sx={{ fontFamily: '"Newsreader", Georgia, serif', fontWeight: 700, color: ed.heading }}
                  gutterBottom
                >
                  Localização Institucional
                </Typography>
                <Typography variant="body2" color={ed.muted} sx={{ lineHeight: 1.75 }}>
                  Instituto Federal da Bahia (IFBA) – Campus Camaçari
                  <br />
                  Loteamento Espaço Alfa s/n, Tv. Limoeiro
                  <br />
                  Camaçari – BA, CEP 42808-590
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Institutional Banner */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 4 },
            borderRadius: 3,
            bgcolor: ed.card,
            border: `1px solid ${ed.border}`,
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-start', md: 'center' },
            justifyContent: 'space-between',
            gap: 3,
          }}
        >
          <Stack direction="row" spacing={2.5} alignItems="center">
            <Box
              sx={{
                bgcolor: '#FBF9F5',
                p: 1.5,
                borderRadius: 2,
                border: `1px solid ${ed.border}`,
                display: { xs: 'none', sm: 'block' },
              }}
            >
              <Box
                component="img"
                src={mosaicoLogo}
                alt="Grupo de Pesquisa Mosaico"
                sx={{ height: 42, width: 'auto', objectFit: 'contain', display: 'block' }}
              />
            </Box>
            <Box>
              <Typography
                variant="h5"
                sx={{ fontFamily: '"Newsreader", Georgia, serif', fontWeight: 700, color: ed.heading }}
                gutterBottom
              >
                Quer utilizar o Plumbum com sua turma?
              </Typography>
              <Typography variant="body2" color={ed.muted}>
                Crie uma conta de professor(a) ou teste agora mesmo com os perfis de demonstração.
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={1.5} flexShrink={0}>
            <Button
              component={RouterLink}
              to="/cadastro"
              variant="contained"
              endIcon={<ArrowForwardIcon />}
              sx={{
                bgcolor: '#FBC02D',
                color: '#231F1A',
                '&:hover': { bgcolor: '#D9A404' },
                textTransform: 'none',
                fontWeight: 700,
              }}
            >
              Criar conta
            </Button>
            <Button
              component={RouterLink}
              to="/login"
              variant="outlined"
              sx={{
                borderColor: ed.border,
                color: ed.heading,
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': { borderColor: ed.heading, bgcolor: ed.parchment },
              }}
            >
              Entrar
            </Button>
          </Stack>
        </Paper>
      </Container>

      <Rodape />
    </Box>
  );
};

export default Contato;
