import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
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
  Grid,
  LinearProgress,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import AssessmentIcon from '@mui/icons-material/Assessment';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import EditNoteIcon from '@mui/icons-material/EditNote';
import { Navbar } from '../shared/components/Navbar';
import { Rodape } from '../shared/components/Rodape';
import { AssistenteIA } from '../shared/components/AssistenteIA';
import { useAuthContext, useFichaPlanejamento } from '../shared/contexts';
import { useEditorialPalette } from '../shared/themes';
import { plumbumService } from '../shared/services/api/plumbumService';
import { Conquista, FichaPlanejamento, FichaStatus, Texto } from '../shared/types/models';

type StatusFilter = 'todos' | FichaStatus;

const STATUS_LABEL: Record<FichaStatus, string> = {
  rascunho: 'Rascunho',
  aguardando: 'Aguardando correção',
  corrigido: 'Corrigido',
};

const STATUS_COLOR: Record<FichaStatus, 'default' | 'warning' | 'success'> = {
  rascunho: 'default',
  aguardando: 'warning',
  corrigido: 'success',
};

export const PortalEstudante: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const { loadFicha, resetFicha } = useFichaPlanejamento();
  const ed = useEditorialPalette();

  const [fichas, setFichas] = useState<FichaPlanejamento[]>([]);
  const [textos, setTextos] = useState<Texto[]>([]);
  const [gamificacao, setGamificacao] = useState<{
    xp: number;
    nivel: number;
    streak_dias: number;
    conquistas: Conquista[];
  } | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('todos');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [aiOpen, setAiOpen] = useState(false);

  const loadData = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [fichasRes, textosRes, gamifRes] = await Promise.all([
        plumbumService.listFichas({ callerRole: 'E', estudanteId: user.id_user }),
        plumbumService.listTextos({ callerRole: 'E', estudanteId: user.id_user }),
        plumbumService.getGamificacao(user.id_user),
      ]);
      setFichas(fichasRes);
      setTextos(textosRes);
      setGamificacao({
        xp: gamifRes.xp,
        nivel: gamifRes.nivel,
        streak_dias: gamifRes.streak_dias,
        conquistas: gamifRes.conquistas,
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Não foi possível carregar seus textos.'
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const textosByFicha = useMemo(() => {
    const map = new Map<number, Texto>();
    textos.forEach((t) => map.set(t.txt_id_fp, t));
    return map;
  }, [textos]);

  const filteredFichas = useMemo(() => {
    if (statusFilter === 'todos') return fichas;
    return fichas.filter((f) => {
      const texto = textosByFicha.get(f.id_fp);
      const effectiveStatus = texto?.txt_status ?? f.fp_status;
      return effectiveStatus === statusFilter;
    });
  }, [fichas, statusFilter, textosByFicha]);

  const handleNovoTexto = () => {
    resetFicha();
    navigate('/new/ficha-planejamento/assunto');
  };

  const handleContinuar = async (ficha: FichaPlanejamento) => {
    await loadFicha(ficha.id_fp);
    const hasTexto = textosByFicha.has(ficha.id_fp);
    if (hasTexto || ficha.fp_status !== 'rascunho') {
      navigate('/txt');
    } else {
      navigate('/new/ficha-planejamento/assunto');
    }
  };

  const unlockedCount = useMemo(
    () => gamificacao?.conquistas.filter((c) => c.desbloqueada).length ?? 0,
    [gamificacao]
  );

  const totalConquistas = gamificacao?.conquistas.length ?? 0;
  const levelProgress = gamificacao ? gamificacao.xp % 100 : 0;

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: ed.bg }}>
      <Navbar />

      <Container maxWidth="lg" sx={{ flex: 1, py: 4 }}>
        {!user ? (
          <Paper
            variant="outlined"
            sx={{
              p: 4,
              textAlign: 'center',
              bgcolor: ed.parchment,
              borderColor: ed.border,
            }}
          >
            <Typography
              variant="h5"
              fontWeight={700}
              mb={1}
              sx={{ fontFamily: '"Newsreader", Georgia, serif', color: ed.heading }}
            >
              Faça login para acessar seu Portal do Estudante
            </Typography>
            <Typography variant="body2" color="text.secondary" mb={2.5}>
              Acompanhe seus planos de texto, produções, correções e conquistas.
            </Typography>
            <Button
              variant="contained"
              component={RouterLink}
              to="/login"
              sx={{
                bgcolor: '#FBC02D',
                color: '#231F1A',
                '&:hover': { bgcolor: '#D9A404' },
              }}
            >
              Ir para Login
            </Button>
          </Paper>
        ) : (
          <>
            {/* Espresso Welcome Banner */}
            <Paper
              elevation={0}
              sx={{
                p: { xs: 2.5, md: 3.5 },
                mb: 3,
                bgcolor: ed.espresso,
                color: ed.espressoText,
                border: `1px solid ${ed.espressoBorder}`,
                borderRadius: 3,
              }}
            >
              <Stack
                direction={{ xs: 'column', md: 'row' }}
                justifyContent="space-between"
                alignItems={{ xs: 'flex-start', md: 'center' }}
                spacing={2.5}
              >
                <Box>
                  <Typography
                    variant="overline"
                    sx={{ color: '#FBC02D', letterSpacing: 1.2, fontWeight: 700 }}
                  >
                    PORTAL DO ESTUDANTE
                  </Typography>
                  <Typography
                    variant="h4"
                    fontWeight={700}
                    sx={{ fontFamily: '"Newsreader", Georgia, serif', color: '#FBF9F5', mt: 0.25 }}
                  >
                    Olá, {user.user_nome}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#E6DDD0', mt: 0.5 }}>
                    Gerencie suas fichas de planejamento, redações e relatórios de correção.
                  </Typography>
                </Box>

                <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap>
                  <Button
                    variant="outlined"
                    startIcon={<AutoAwesomeIcon />}
                    onClick={() => setAiOpen(true)}
                    sx={{
                      color: '#FBF9F5',
                      borderColor: 'rgba(213, 189, 167, 0.6)',
                      '&:hover': {
                        borderColor: '#FBC02D',
                        bgcolor: 'rgba(251, 192, 45, 0.1)',
                      },
                    }}
                  >
                    Assistente IA
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<AssessmentIcon />}
                    component={RouterLink}
                    to="/login/relatorios"
                    sx={{
                      color: '#FBF9F5',
                      borderColor: 'rgba(213, 189, 167, 0.6)',
                      '&:hover': {
                        borderColor: '#FBC02D',
                        bgcolor: 'rgba(251, 192, 45, 0.1)',
                      },
                    }}
                  >
                    Relatórios
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleNovoTexto}
                    sx={{
                      bgcolor: '#FBC02D',
                      color: '#231F1A',
                      fontWeight: 700,
                      '&:hover': { bgcolor: '#D9A404' },
                    }}
                  >
                    Novo texto
                  </Button>
                </Stack>
              </Stack>

              {/* Gamificação XP/Nível/Streak Parchment Badge */}
              {gamificacao && (
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    mt: 2.5,
                    bgcolor: ed.parchment,
                    borderColor: ed.border,
                    color: ed.ink,
                    borderRadius: 2,
                  }}
                >
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={4}>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <EmojiEventsIcon sx={{ fontSize: 34, color: ed.goldText }} />
                        <Box>
                          <Typography variant="subtitle1" fontWeight={700} color={ed.heading}>
                            Nível {gamificacao.nivel} • {gamificacao.xp} XP
                          </Typography>
                          <Typography variant="caption" color={ed.muted}>
                            {100 - levelProgress} XP para o próximo nível
                          </Typography>
                        </Box>
                      </Stack>
                      <LinearProgress
                        variant="determinate"
                        value={levelProgress}
                        sx={{
                          mt: 1,
                          height: 8,
                          borderRadius: 4,
                          bgcolor: ed.borderSoft,
                          '& .MuiLinearProgress-bar': { bgcolor: ed.teal },
                        }}
                      />
                    </Grid>

                    <Grid item xs={6} md={3}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <LocalFireDepartmentIcon sx={{ color: '#C62828' }} />
                        <Box>
                          <Typography variant="subtitle2" fontWeight={700} color={ed.heading}>
                            {gamificacao.streak_dias} dia(s)
                          </Typography>
                          <Typography variant="caption" color={ed.muted}>
                            Sequência ativa
                          </Typography>
                        </Box>
                      </Stack>
                    </Grid>

                    <Grid item xs={6} md={3}>
                      <Typography variant="subtitle2" fontWeight={700} color={ed.heading}>
                        {unlockedCount} / {totalConquistas} Conquistas
                      </Typography>
                      <Typography variant="caption" color={ed.muted}>
                        Desbloqueadas na plataforma
                      </Typography>
                    </Grid>

                    <Grid item xs={12} md={2} sx={{ textAlign: { md: 'right' } }}>
                      <Button
                        variant="outlined"
                        size="small"
                        component={RouterLink}
                        to="/gamificacao"
                        sx={{
                          color: ed.heading,
                          borderColor: ed.border,
                          bgcolor: ed.card,
                          '&:hover': {
                            borderColor: ed.teal,
                            color: ed.tealText,
                            bgcolor: ed.card,
                          },
                        }}
                      >
                        Ver conquistas
                      </Button>
                    </Grid>
                  </Grid>
                </Paper>
              )}
            </Paper>

            {/* Filter Tabs */}
            <Paper
              variant="outlined"
              sx={{
                mb: 3,
                bgcolor: ed.parchment,
                borderColor: ed.border,
              }}
            >
              <Tabs
                value={statusFilter}
                onChange={(_e, val: StatusFilter) => setStatusFilter(val)}
                variant="scrollable"
                scrollButtons="auto"
                TabIndicatorProps={{ sx: { bgcolor: ed.teal, height: 3 } }}
                sx={{
                  '& .MuiTab-root': { color: ed.muted, fontWeight: 600 },
                  '& .Mui-selected': { color: ed.heading, fontWeight: 700 },
                }}
              >
                <Tab value="todos" label={`Todos (${fichas.length})`} />
                <Tab value="rascunho" label="Rascunhos" />
                <Tab value="corrigido" label="Corrigidos" />
                <Tab value="aguardando" label="Aguardando correção" />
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
            ) : filteredFichas.length === 0 ? (
              <Paper
                variant="outlined"
                sx={{
                  p: 4,
                  textAlign: 'center',
                  bgcolor: ed.parchment,
                  borderColor: ed.border,
                }}
              >
                <EditNoteIcon sx={{ fontSize: 48, color: ed.muted, mb: 1 }} />
                <Typography
                  variant="h6"
                  fontWeight={700}
                  mb={0.5}
                  sx={{ fontFamily: '"Newsreader", Georgia, serif', color: ed.heading }}
                >
                  Nenhuma produção encontrada nesta categoria
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={2}>
                  Inicie uma nova Ficha de Planejamento para estruturar seu texto.
                </Typography>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={handleNovoTexto}
                  sx={{
                    bgcolor: '#FBC02D',
                    color: '#231F1A',
                    '&:hover': { bgcolor: '#D9A404' },
                  }}
                >
                  Novo texto
                </Button>
              </Paper>
            ) : (
              <Grid container spacing={2.5}>
                {filteredFichas.map((ficha) => {
                  const texto = textosByFicha.get(ficha.id_fp);
                  const effectiveStatus: FichaStatus = texto?.txt_status ?? ficha.fp_status;
                  const titulo =
                    ficha.fp_tema_titulo ||
                    ficha.fp_tema_personalizado ||
                    ficha.fp_assunto ||
                    `Planejamento #${ficha.id_fp}`;

                  return (
                    <Grid item xs={12} md={6} key={ficha.id_fp}>
                      <Card
                        variant="outlined"
                        sx={{
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          bgcolor: ed.card,
                          borderColor: ed.border,
                          transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                          '&:hover': {
                            borderColor: ed.teal,
                            boxShadow: ed.shadowCard,
                          },
                        }}
                      >
                        <CardContent sx={{ flex: 1 }}>
                          <Stack
                            direction="row"
                            justifyContent="space-between"
                            alignItems="flex-start"
                            spacing={1}
                            mb={1.25}
                          >
                            <Chip
                              size="small"
                              label={STATUS_LABEL[effectiveStatus]}
                              color={STATUS_COLOR[effectiveStatus]}
                            />
                            <Typography variant="caption" color="text.secondary">
                              {new Date(ficha.updated_at).toLocaleDateString('pt-BR')}
                            </Typography>
                          </Stack>

                          <Typography
                            variant="h6"
                            fontWeight={700}
                            gutterBottom
                            sx={{ fontFamily: '"Newsreader", Georgia, serif', color: ed.heading }}
                          >
                            {titulo}
                          </Typography>

                          <Typography variant="body2" color="text.secondary" mb={1}>
                            Gênero: <strong>{ficha.fp_genero}</strong>
                          </Typography>

                          {ficha.fp_tese && (
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              sx={{
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                overflow: 'hidden',
                                bgcolor: ed.parchment,
                                p: 1.25,
                                borderRadius: 1.5,
                                border: `1px solid ${ed.borderSoft}`,
                              }}
                            >
                              Tese: {ficha.fp_tese}
                            </Typography>
                          )}

                          {texto && (
                            <Chip
                              size="small"
                              variant="outlined"
                              label={
                                texto.txt_correcao === 1
                                  ? 'Texto corrigido (Correção II)'
                                  : 'Texto enviado'
                              }
                              sx={{
                                mt: 1.5,
                                borderColor: ed.teal,
                                color: ed.tealText,
                                fontWeight: 600,
                              }}
                            />
                          )}
                        </CardContent>

                        <CardActions
                          sx={{
                            px: 2,
                            py: 1.5,
                            bgcolor: ed.parchment,
                            borderTop: `1px solid ${ed.borderSoft}`,
                            justifyContent: 'space-between',
                          }}
                        >
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<PlayArrowIcon />}
                            onClick={() => void handleContinuar(ficha)}
                            sx={{
                              color: ed.heading,
                              borderColor: ed.border,
                              bgcolor: ed.card,
                              '&:hover': {
                                borderColor: ed.heading,
                                bgcolor: ed.bg,
                              },
                            }}
                          >
                            Continuar
                          </Button>

                          {(ficha.fp_correcao === 1 ||
                            texto?.txt_correcao === 1 ||
                            effectiveStatus === 'corrigido') && (
                            <Button
                              size="small"
                              variant="contained"
                              startIcon={<AssessmentIcon />}
                              onClick={() => navigate(`/login/prof/correcao/${ficha.id_fp}`)}
                              sx={{
                                bgcolor: '#0097A7',
                                color: '#FFFFFF',
                                '&:hover': { bgcolor: '#006978' },
                              }}
                            >
                              Ver Correção / Relatório
                            </Button>
                          )}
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

      <AssistenteIA open={aiOpen} onClose={() => setAiOpen(false)} />
      <Rodape />
    </Box>
  );
};
