import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Grid,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import PrintIcon from '@mui/icons-material/Print';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { Navbar } from '../shared/components/Navbar';
import { Rodape } from '../shared/components/Rodape';
import { useAuthContext } from '../shared/contexts';
import { useEditorialPalette } from '../shared/themes';
import { plumbumService } from '../shared/services/api/plumbumService';
import { Relatorio } from '../shared/types/models';

type RelatorioFilter = 'todos' | '0' | '1';

export const RelatoriosPage: React.FC = () => {
  const { user } = useAuthContext();
  const ed = useEditorialPalette();
  const isProfessor = user?.user_tipo === 'P' || user?.user_tipo === 'A';

  const [relatorios, setRelatorios] = useState<Relatorio[]>([]);
  const [filter, setFilter] = useState<RelatorioFilter>('todos');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRelatorios = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await plumbumService.listRelatorios(
        isProfessor ? undefined : user.id_user
      );
      setRelatorios(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao carregar relatórios.'
      );
    } finally {
      setLoading(false);
    }
  }, [isProfessor, user]);

  useEffect(() => {
    void loadRelatorios();
  }, [loadRelatorios]);

  const filteredRelatorios = useMemo(() => {
    if (filter === 'todos') return relatorios;
    return relatorios.filter((r) => String(r.relat_tipo) === filter);
  }, [filter, relatorios]);

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: ed.bg }}>
      <Box sx={{ '@media print': { display: 'none' } }}>
        <Navbar />
      </Box>

      <Container maxWidth="lg" sx={{ flex: 1, py: 4 }}>
        {/* Espresso Header Banner */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, md: 3.5 },
            mb: 3,
            bgcolor: ed.espresso,
            color: ed.espressoText,
            border: `1px solid ${ed.espressoBorder}`,
            borderRadius: 3,
            '@media print': {
              bgcolor: '#FFFFFF',
              color: '#231F1A',
              borderColor: '#D5BDA7',
            },
          }}
        >
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={2}
          >
            <Box>
              <Typography
                variant="overline"
                sx={{ color: '#FBC02D', letterSpacing: 1.2, fontWeight: 700, '@media print': { color: '#3F2B12' } }}
              >
                HISTÓRICO AVALIATIVO
              </Typography>
              <Typography
                variant="h4"
                fontWeight={700}
                sx={{
                  fontFamily: '"Newsreader", Georgia, serif',
                  color: '#FBF9F5',
                  mt: 0.25,
                  '@media print': { color: '#3F2B12' },
                }}
              >
                Relatórios de Correção
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: '#E6DDD0', mt: 0.5, '@media print': { color: '#5C5248' } }}
              >
                Histórico de Relatórios Preliminares (Plano) e Finais (Produção Textual).
              </Typography>
            </Box>

            <Stack
              direction="row"
              spacing={1.5}
              sx={{ '@media print': { display: 'none' } }}
            >
              <Button
                variant="outlined"
                startIcon={<ArrowBackIcon />}
                component={RouterLink}
                to={isProfessor ? '/login/prof' : '/login/textos'}
                sx={{
                  color: '#FBF9F5',
                  borderColor: 'rgba(213, 189, 167, 0.6)',
                  '&:hover': {
                    borderColor: '#FBC02D',
                    bgcolor: 'rgba(251, 192, 45, 0.1)',
                  },
                }}
              >
                Voltar ao Portal
              </Button>
              <Button
                variant="contained"
                startIcon={<PrintIcon />}
                onClick={() => window.print()}
                sx={{
                  bgcolor: '#FBC02D',
                  color: '#231F1A',
                  fontWeight: 700,
                  '&:hover': { bgcolor: '#D9A404' },
                }}
              >
                Imprimir / PDF
              </Button>
            </Stack>
          </Stack>
        </Paper>

        {!user ? (
          <Paper
            variant="outlined"
            sx={{ p: 4, textAlign: 'center', bgcolor: ed.parchment, borderColor: ed.border }}
          >
            <Typography
              variant="h6"
              mb={1}
              sx={{ fontFamily: '"Newsreader", Georgia, serif', color: ed.heading, fontWeight: 700 }}
            >
              Faça login para visualizar seus relatórios
            </Typography>
            <Button
              variant="contained"
              component={RouterLink}
              to="/login"
              sx={{
                bgcolor: '#FBC02D',
                color: '#231F1A',
                fontWeight: 700,
                '&:hover': { bgcolor: '#D9A404' },
              }}
            >
              Ir para Login
            </Button>
          </Paper>
        ) : (
          <>
            <Paper
              variant="outlined"
              sx={{
                mb: 3,
                bgcolor: ed.parchment,
                borderColor: ed.border,
                '@media print': { display: 'none' },
              }}
            >
              <Tabs
                value={filter}
                onChange={(_e, val: RelatorioFilter) => setFilter(val)}
                variant="scrollable"
                scrollButtons="auto"
                TabIndicatorProps={{ sx: { bgcolor: ed.teal, height: 3 } }}
                sx={{
                  '& .MuiTab-root': { color: ed.muted, fontWeight: 600 },
                  '& .Mui-selected': { color: ed.heading, fontWeight: 700 },
                }}
              >
                <Tab value="todos" label={`Todos (${relatorios.length})`} />
                <Tab value="0" label="Preliminar (Correção I)" />
                <Tab value="1" label="Final (Correção II)" />
              </Tabs>
            </Paper>

            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            {loading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
                <CircularProgress sx={{ color: ed.teal }} />
              </Box>
            ) : filteredRelatorios.length === 0 ? (
              <Paper
                variant="outlined"
                sx={{ p: 4, textAlign: 'center', bgcolor: ed.parchment, borderColor: ed.border }}
              >
                <AssessmentIcon sx={{ fontSize: 48, color: ed.muted, mb: 1 }} />
                <Typography
                  variant="h6"
                  fontWeight={700}
                  sx={{ fontFamily: '"Newsreader", Georgia, serif', color: ed.heading }}
                >
                  Nenhum relatório disponível
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Os relatórios são gerados automaticamente quando o professor conclui a Correção I ou II.
                </Typography>
              </Paper>
            ) : (
              <Grid container spacing={2.5}>
                {filteredRelatorios.map((rel) => {
                  const catEntries = Object.entries(rel.categorias_resumo ?? {});
                  return (
                    <Grid item xs={12} md={6} key={rel.id_relatorio}>
                      <Card
                        variant="outlined"
                        sx={{
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          bgcolor: ed.card,
                          borderColor: ed.border,
                        }}
                      >
                        <CardContent sx={{ flex: 1 }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
                            <Chip
                              size="small"
                              label={
                                rel.relat_tipo === 0
                                  ? 'Relatório Preliminar (Plano)'
                                  : 'Relatório Final (Texto)'
                              }
                              color={rel.relat_tipo === 0 ? 'info' : 'success'}
                            />
                            {typeof rel.nota_estimada === 'number' && (
                              <Chip
                                size="small"
                                label={`Nota estimada: ${rel.nota_estimada}`}
                                sx={{
                                  bgcolor: ed.parchment,
                                  color: ed.heading,
                                  border: `1px solid ${ed.border}`,
                                  fontWeight: 700,
                                }}
                              />
                            )}
                          </Stack>

                          <Typography
                            variant="h6"
                            fontWeight={700}
                            gutterBottom
                            sx={{ fontFamily: '"Newsreader", Georgia, serif', color: ed.heading }}
                          >
                            {rel.tema_titulo}
                          </Typography>

                          <Typography variant="body2" color="text.secondary" mb={1}>
                            Estudante: <strong>{rel.estudante_nome}</strong> • Emitido em{' '}
                            {new Date(rel.relat_date).toLocaleDateString('pt-BR')}
                          </Typography>

                          <Typography variant="body2" color="text.secondary" mb={1.5}>
                            {rel.relat_desc}
                          </Typography>

                          <Paper
                            variant="outlined"
                            sx={{ p: 1.5, bgcolor: ed.parchment, borderColor: ed.border, mb: 2 }}
                          >
                            <Typography
                              variant="caption"
                              fontWeight={700}
                              display="block"
                              mb={0.5}
                              sx={{ color: ed.heading }}
                            >
                              OBSERVAÇÕES DO PROFESSOR
                            </Typography>
                            <Typography variant="body2">{rel.relat_obs}</Typography>
                          </Paper>

                          {catEntries.length > 0 && (
                            <>
                              <Divider sx={{ mb: 1.5, borderColor: ed.borderSoft }} />
                              <Typography variant="caption" color="text.secondary" fontWeight={700} display="block" mb={1}>
                                APONTAMENTOS POR CATEGORIA
                              </Typography>
                              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                                {catEntries.map(([cat, count]) => (
                                  <Chip
                                    key={cat}
                                    size="small"
                                    variant="outlined"
                                    label={`${cat}: ${count}`}
                                    sx={{ borderColor: ed.border, bgcolor: ed.bg }}
                                  />
                                ))}
                              </Stack>
                            </>
                          )}
                        </CardContent>

                        <CardActions
                          sx={{
                            px: 2,
                            py: 1.5,
                            bgcolor: ed.parchment,
                            borderTop: `1px solid ${ed.borderSoft}`,
                            '@media print': { display: 'none' },
                          }}
                        >
                          <Button
                            size="small"
                            variant="contained"
                            component={RouterLink}
                            to={`/login/prof/correcao/${rel.relat_id_fp}`}
                            sx={{
                              bgcolor: '#FBC02D',
                              color: '#231F1A',
                              fontWeight: 700,
                              '&:hover': { bgcolor: '#D9A404' },
                            }}
                          >
                            Ver Correção Detalhada
                          </Button>
                        </CardActions>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            )}
          </>
        )}
      </Container>

      <Box sx={{ '@media print': { display: 'none' } }}>
        <Rodape />
      </Box>
    </Box>
  );
};
