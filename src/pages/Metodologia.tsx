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
import MenuBookIcon from '@mui/icons-material/MenuBook';
import FactCheckIcon from '@mui/icons-material/FactCheck';
import RateReviewIcon from '@mui/icons-material/RateReview';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Link as RouterLink } from 'react-router-dom';
import { Navbar } from '../shared/components/Navbar';
import { Rodape } from '../shared/components/Rodape';
import { useEditorialPalette } from '../shared/themes';
import lapisBanner from '../shared/components/imgs/lapis-2.jpg';

const TEN_STEPS = [
  {
    step: 1,
    title: 'Assunto',
    description:
      'Delimitação do eixo temático geral e do gênero textual a ser trabalhado.',
  },
  {
    step: 2,
    title: 'Tema',
    description:
      'Escolha de um tema da plataforma/turma ou definição de tema personalizado.',
  },
  {
    step: 3,
    title: 'Textos Motivadores',
    description:
      'Leitura crítica dos textos de apoio para ampliar repertório e evitar tangenciamento.',
  },
  {
    step: 4,
    title: 'Palavras-Chave',
    description:
      'Extração de três conceitos centrais que ancoram a progressão temática do texto.',
  },
  {
    step: 5,
    title: 'Tese',
    description:
      'Formulação clara do ponto de vista que será defendido ao longo da redação.',
  },
  {
    step: 6,
    title: 'Argumentos',
    description:
      'Seleção e organização dos argumentos que sustentam a tese nos parágrafos de desenvolvimento.',
  },
  {
    step: 7,
    title: 'Lista de Ideias',
    description:
      'Registro livre de exemplos, dados, alusões históricas e referências socioculturais.',
  },
  {
    step: 8,
    title: 'Proposta de Intervenção',
    description:
      'Detalhamento dos cinco elementos: O quê (ação), Quem (agente), Como (meio), Onde (local) e Objetivo.',
  },
  {
    step: 9,
    title: 'Resumo do Plano',
    description:
      'Revisão consolidada da Ficha de Planejamento antes de enviar ao professor ou redigir.',
  },
  {
    step: 10,
    title: 'Produção Textual',
    description:
      'Escrita da redação com suporte do plano ao lado e análise mecânica instantânea.',
  },
];

export const Metodologia: React.FC = () => {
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
            icon={<MenuBookIcon sx={{ color: '#FBC02D !important' }} />}
            label="Base Teórica · Cabral (2013)"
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
            Metodologia Plumbum
          </Typography>
          <Typography
            variant="h6"
            sx={{ color: '#F5EFE6', maxWidth: 780, fontWeight: 400, lineHeight: 1.65 }}
          >
            Escrever bem começa antes da primeira linha do rascunho. O Plumbum
            estrutura o ensino da produção textual a partir do{' '}
            <strong>plano de texto</strong> proposto por Cabral (2013), guiando
            estudantes em 10 etapas progressivas e integrando um modelo de
            correção em duas fases.
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 6, flex: 1 }}>
        {/* Cabral 2013 */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 4 },
            mb: 5,
            borderRadius: 3,
            border: `1px solid ${ed.border}`,
            bgcolor: ed.parchment,
          }}
        >
          <Typography
            variant="h4"
            sx={{
              fontFamily: '"Newsreader", Georgia, serif',
              fontWeight: 700,
              color: ed.heading,
            }}
            gutterBottom
          >
            O Plano de Texto segundo Cabral (2013)
          </Typography>
          <Typography variant="body1" color={ed.muted} paragraph sx={{ lineHeight: 1.8 }}>
            Na perspectiva da Linguística Textual e da didática da escrita
            apresentada por Cabral (2013), o <strong>plano de texto</strong> é o
            instrumento mediador entre a geração de ideias e a textualização
            propriamente dita. Ao explicitar tema, tese, palavras-chave,
            argumentos e proposta de intervenção antes de redigir, o estudante
            reduz a sobrecarga cognitiva, evita fugas ao tema e fortalece a
            coerência global.
          </Typography>
          <Typography variant="body1" color={ed.muted} sx={{ lineHeight: 1.8 }}>
            No Plumbum, cada Ficha de Planejamento permanece privada enquanto
            estiver em <em>rascunho</em> e só é compartilhada com o docente quando
            o estudante decide enviá-la para análise.
          </Typography>
        </Paper>

        {/* 10 Steps */}
        <Typography
          variant="h3"
          sx={{
            fontFamily: '"Newsreader", Georgia, serif',
            fontWeight: 700,
            color: ed.heading,
          }}
          gutterBottom
        >
          O Fluxo em 10 Passos
        </Typography>
        <Typography variant="body1" color={ed.muted} mb={3}>
          Do recorte temático à versão final do texto, cada etapa organiza uma
          habilidade essencial da escrita acadêmica e dissertativa.
        </Typography>

        <Grid container spacing={2.5} mb={6}>
          {TEN_STEPS.map((item) => (
            <Grid item xs={12} sm={6} md={4} key={item.step}>
              <Card
                elevation={0}
                sx={{
                  height: '100%',
                  borderRadius: 3,
                  border: `1px solid ${ed.border}`,
                  bgcolor: ed.parchment,
                  transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: ed.shadowCard,
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Chip
                    label={`Passo ${item.step}`}
                    size="small"
                    sx={{
                      bgcolor: '#FBC02D',
                      color: '#231F1A',
                      fontWeight: 700,
                      mb: 1.5,
                    }}
                  />
                  <Typography
                    variant="h6"
                    sx={{
                      fontFamily: '"Newsreader", Georgia, serif',
                      fontWeight: 700,
                      color: ed.heading,
                    }}
                    gutterBottom
                  >
                    {item.title}
                  </Typography>
                  <Typography variant="body2" color={ed.muted} sx={{ lineHeight: 1.65 }}>
                    {item.description}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Two-Stage Correction */}
        <Typography
          variant="h3"
          sx={{
            fontFamily: '"Newsreader", Georgia, serif',
            fontWeight: 700,
            color: ed.heading,
          }}
          gutterBottom
        >
          Modelo de Correção em Duas Etapas
        </Typography>
        <Typography variant="body1" color={ed.muted} mb={3}>
          A avaliação processual permite corrigir rumos ainda no planejamento,
          antes de consolidar o texto definitivo.
        </Typography>

        <Grid container spacing={3} mb={6}>
          <Grid item xs={12} md={6}>
            <Card
              elevation={0}
              sx={{
                height: '100%',
                borderRadius: 3,
                border: `2px solid ${ed.teal}`,
                bgcolor: ed.card,
              }}
            >
              <CardContent sx={{ p: 3.5 }}>
                <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
                  <FactCheckIcon sx={{ color: ed.tealText, fontSize: 32 }} />
                  <Box>
                    <Typography variant="overline" color={ed.tealText} fontWeight={800}>
                      Etapa 1
                    </Typography>
                    <Typography
                      variant="h5"
                      sx={{
                        fontFamily: '"Newsreader", Georgia, serif',
                        fontWeight: 700,
                        color: ed.heading,
                      }}
                    >
                      Correção I — Plano de Texto
                    </Typography>
                  </Box>
                </Stack>
                <Divider sx={{ mb: 2, borderColor: ed.borderSoft }} />
                <Typography variant="body2" color={ed.muted} paragraph sx={{ lineHeight: 1.75 }}>
                  O professor analisa os campos da Ficha de Planejamento
                  (palavras-chave, tese, argumentos e proposta de intervenção),
                  adiciona comentários direcionados por categoria e emite um{' '}
                  <strong>Relatório Preliminar</strong>.
                </Typography>
                <Typography variant="body2" color={ed.muted} sx={{ lineHeight: 1.75 }}>
                  Com o plano aprovado e comentado, o estudante avança para a
                  escrita com segurança estrutural.
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card
              elevation={0}
              sx={{
                height: '100%',
                borderRadius: 3,
                border: `2px solid ${ed.goldText}`,
                bgcolor: ed.card,
              }}
            >
              <CardContent sx={{ p: 3.5 }}>
                <Stack direction="row" spacing={1.5} alignItems="center" mb={2}>
                  <RateReviewIcon sx={{ color: ed.goldText, fontSize: 32 }} />
                  <Box>
                    <Typography variant="overline" color={ed.goldText} fontWeight={800}>
                      Etapa 2
                    </Typography>
                    <Typography
                      variant="h5"
                      sx={{
                        fontFamily: '"Newsreader", Georgia, serif',
                        fontWeight: 700,
                        color: ed.heading,
                      }}
                    >
                      Correção II — Produção Textual
                    </Typography>
                  </Box>
                </Stack>
                <Divider sx={{ mb: 2, borderColor: ed.borderSoft }} />
                <Typography variant="body2" color={ed.muted} paragraph sx={{ lineHeight: 1.75 }}>
                  Sobre a redação finalizada, o docente marca trechos específicos,
                  classifica apontamentos (Coesão e Coerência, Argumentação,
                  Norma Culta, Proposta de Intervenção, Estrutura ou Elogio) e
                  registra o <strong>Relatório Final</strong> com nota estimada.
                </Typography>
                <Typography variant="body2" color={ed.muted} sx={{ lineHeight: 1.75 }}>
                  O estudante também conta com métricas instantâneas de palavras,
                  parágrafos, repetição lexical e alertas mecânicos.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* CTA */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 4 },
            borderRadius: 3,
            bgcolor: ed.espresso,
            color: ed.espressoText,
            border: `1px solid ${ed.border}`,
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-start', md: 'center' },
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box>
            <Typography
              variant="h5"
              sx={{ fontFamily: '"Newsreader", Georgia, serif', fontWeight: 700 }}
              gutterBottom
            >
              Pronto para experimentar a metodologia?
            </Typography>
            <Typography variant="body2" sx={{ color: '#D5BDA7' }}>
              Crie sua conta gratuita ou acesse com os perfis de demonstração.
            </Typography>
          </Box>
          <Stack direction="row" spacing={1.5}>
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
              Começar agora
            </Button>
            <Button
              component={RouterLink}
              to="/sobre"
              variant="outlined"
              sx={{
                color: '#FBF9F5',
                borderColor: '#D5BDA7',
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': { borderColor: '#FBC02D', color: '#FBC02D' },
              }}
            >
              Sobre o projeto
            </Button>
          </Stack>
        </Paper>
      </Container>

      <Rodape />
    </Box>
  );
};
