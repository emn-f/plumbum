import React from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Grid,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import ScienceIcon from '@mui/icons-material/Science';
import GroupsIcon from '@mui/icons-material/Groups';
import CodeIcon from '@mui/icons-material/Code';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { Link as RouterLink } from 'react-router-dom';
import { Navbar } from '../shared/components/Navbar';
import { Rodape } from '../shared/components/Rodape';
import { useEditorialPalette } from '../shared/themes';
import mosaicoLogo from '../shared/components/imgs/rodape/mosaico.png';
import lapisBanner from '../shared/components/imgs/lapis-2.jpg';

const ROADMAP_ITEMS = [
  {
    title: 'Múltiplos Gêneros Textuais',
    description:
      'Suporte além do dissertativo-argumentativo, incluindo artigo de opinião, crônica, carta argumentativa e resumo acadêmico.',
  },
  {
    title: 'Análise Mecânica e Estilística',
    description:
      'Feedback instantâneo no navegador sobre contagem de linhas, palavras, verbos e repetições lexicais antes do envio.',
  },
  {
    title: 'Gamificação Educativa',
    description:
      'Sistema de XP, níveis, sequência de estudos, conquistas e ranking por turma para incentivar a prática contínua.',
  },
  {
    title: 'Código Aberto e Modularidade',
    description:
      'Interface moderna em React 18, TypeScript e Material UI v5, preparada para integração com APIs REST e autenticação OAuth.',
  },
];

export const Sobre: React.FC = () => {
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
          <Grid container spacing={4} alignItems="center">
            <Grid item xs={12} md={8}>
              <Chip
                icon={<ScienceIcon sx={{ color: '#FBC02D !important' }} />}
                label="IFBA · Campus Camaçari · Grupo Mosaico"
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
                Sobre o Plumbum
              </Typography>
              <Typography
                variant="h6"
                sx={{ color: '#F5EFE6', maxWidth: 800, fontWeight: 400, lineHeight: 1.65 }}
              >
                Nascido na pesquisa científica pública do Instituto Federal da Bahia
                (IFBA – Campus Camaçari), o Plumbum une linguística aplicada,
                tecnologia educacional e software livre para democratizar o ensino da
                escrita.
              </Typography>
            </Grid>

            <Grid item xs={12} md={4} sx={{ display: 'flex', justifyContent: { xs: 'flex-start', md: 'flex-end' } }}>
              <Box
                sx={{
                  bgcolor: '#FBF9F5',
                  p: 2,
                  borderRadius: 2.5,
                  border: '1px solid #D5BDA7',
                  boxShadow: '0 10px 28px rgba(27, 22, 16, 0.25)',
                }}
              >
                <Box
                  component="img"
                  src={mosaicoLogo}
                  alt="Grupo de Pesquisa Mosaico"
                  sx={{ height: 58, width: 'auto', objectFit: 'contain', display: 'block' }}
                />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 6, flex: 1 }}>
        {/* Origin & Research */}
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
              <CardContent sx={{ p: 3 }}>
                <GroupsIcon sx={{ fontSize: 34, color: ed.tealText, mb: 1.5 }} />
                <Typography
                  variant="h6"
                  sx={{ fontFamily: '"Newsreader", Georgia, serif', fontWeight: 700, color: ed.heading }}
                  gutterBottom
                >
                  Grupo de Pesquisa Mosaico
                </Typography>
                <Typography variant="body2" color={ed.muted} sx={{ lineHeight: 1.75 }}>
                  Vinculado ao IFBA – Campus Camaçari e registrado no Diretório
                  dos Grupos de Pesquisa do CNPq, o Grupo Mosaico investiga
                  práticas de leitura, escrita, tecnologias digitais e formação
                  docente.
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
              <CardContent sx={{ p: 3 }}>
                <ScienceIcon sx={{ fontSize: 34, color: ed.goldText, mb: 1.5 }} />
                <Typography
                  variant="h6"
                  sx={{ fontFamily: '"Newsreader", Georgia, serif', fontWeight: 700, color: ed.heading }}
                  gutterBottom
                >
                  PIBIC 2021–2022
                </Typography>
                <Typography variant="body2" color={ed.muted} sx={{ lineHeight: 1.75 }}>
                  O projeto foi concebido no âmbito do Programa Institucional de
                  Bolsas de Iniciação Científica (PIBIC 2021–2022), desenvolvido
                  por <strong>Emanuel Arlan</strong> sob orientação da{' '}
                  <strong>Profa. Lanuza Lima Santos</strong>.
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
              <CardContent sx={{ p: 3 }}>
                <EmojiEventsIcon sx={{ fontSize: 34, color: ed.heading, mb: 1.5 }} />
                <Typography
                  variant="h6"
                  sx={{ fontFamily: '"Newsreader", Georgia, serif', fontWeight: 700, color: ed.heading }}
                  gutterBottom
                >
                  Reconhecimento no CONNEPI
                </Typography>
                <Typography variant="body2" color={ed.muted} sx={{ lineHeight: 1.75 }}>
                  Os resultados da pesquisa e a prototipagem da plataforma foram
                  apresentados no <strong>CONNEPI</strong> (Congresso
                  Norte-Nordeste de Pesquisa e Inovação), consolidando a
                  proposta pedagógica do plano de texto digital.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Open Source Roadmap */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 4 },
            borderRadius: 3,
            border: `1px solid ${ed.border}`,
            bgcolor: ed.card,
            mb: 5,
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
            <CodeIcon sx={{ color: ed.heading, fontSize: 28 }} />
            <Typography
              variant="h4"
              sx={{ fontFamily: '"Newsreader", Georgia, serif', fontWeight: 700, color: ed.heading }}
            >
              Evolução Open Source
            </Typography>
          </Stack>
          <Typography variant="body1" color={ed.muted} mb={3} sx={{ lineHeight: 1.75 }}>
            O Plumbum evolui de forma aberta para atender escolas públicas,
            institutos federais e projetos de extensão. Confira os pilares da
            versão atual:
          </Typography>

          <Grid container spacing={2.5}>
            {ROADMAP_ITEMS.map((item) => (
              <Grid item xs={12} sm={6} key={item.title}>
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 2,
                    bgcolor: ed.parchment,
                    border: `1px solid ${ed.border}`,
                    height: '100%',
                  }}
                >
                  <Typography
                    variant="subtitle1"
                    sx={{ fontFamily: '"Newsreader", Georgia, serif', fontWeight: 700, color: ed.heading }}
                    gutterBottom
                  >
                    {item.title}
                  </Typography>
                  <Typography variant="body2" color={ed.muted} sx={{ lineHeight: 1.65 }}>
                    {item.description}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Paper>

        {/* Actions */}
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
          <Button
            component={RouterLink}
            to="/metodologia"
            variant="contained"
            size="large"
            sx={{
              bgcolor: '#FBC02D',
              color: '#231F1A',
              '&:hover': { bgcolor: '#D9A404' },
              textTransform: 'none',
              fontWeight: 700,
            }}
          >
            Conhecer a Metodologia
          </Button>
          <Button
            component={RouterLink}
            to="/contato"
            variant="outlined"
            size="large"
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              borderColor: ed.border,
              color: ed.heading,
              '&:hover': { borderColor: ed.heading, bgcolor: ed.parchment },
            }}
          >
            Falar com a equipe
          </Button>
        </Stack>
      </Container>

      <Rodape />
    </Box>
  );
};
