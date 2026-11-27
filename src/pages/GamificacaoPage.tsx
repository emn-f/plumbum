import React, { useCallback, useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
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
  Icon,
  LinearProgress,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import LockIcon from '@mui/icons-material/Lock';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { Navbar } from '../shared/components/Navbar';
import { Rodape } from '../shared/components/Rodape';
import { useAuthContext } from '../shared/contexts';
import { useEditorialPalette } from '../shared/themes';
import { plumbumService } from '../shared/services/api/plumbumService';
import { Conquista, RankingEntry } from '../shared/types/models';

export const GamificacaoPage: React.FC = () => {
  const { user } = useAuthContext();
  const ed = useEditorialPalette();

  const [data, setData] = useState<{
    xp: number;
    nivel: number;
    streak_dias: number;
    conquistas: Conquista[];
    rankingPlataforma: RankingEntry[];
    rankingTurma: RankingEntry[];
  } | null>(null);
  const [rankingTab, setRankingTab] = useState<'turma' | 'plataforma'>('turma');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadGamificacao = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await plumbumService.getGamificacao(user.id_user);
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao carregar dados de gamificação.'
      );
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void loadGamificacao();
  }, [loadGamificacao]);

  const currentRanking =
    rankingTab === 'turma'
      ? data?.rankingTurma ?? []
      : data?.rankingPlataforma ?? [];

  const levelProgress = data ? data.xp % 100 : 0;

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: ed.bg }}>
      <Navbar />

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
                sx={{ color: '#FBC02D', letterSpacing: 1.2, fontWeight: 700 }}
              >
                PROGRESSO & RECONHECIMENTO
              </Typography>
              <Typography
                variant="h4"
                fontWeight={700}
                sx={{ fontFamily: '"Newsreader", Georgia, serif', color: '#FBF9F5', mt: 0.25 }}
              >
                Gamificação & Conquistas
              </Typography>
              <Typography variant="body2" sx={{ color: '#E6DDD0', mt: 0.5 }}>
                Acompanhe sua evolução, medalhas desbloqueadas e classificação no ranking.
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<ArrowBackIcon />}
              component={RouterLink}
              to={user?.user_tipo === 'P' ? '/login/prof' : '/login/textos'}
              sx={{
                bgcolor: '#FBC02D',
                color: '#231F1A',
                fontWeight: 700,
                '&:hover': { bgcolor: '#D9A404' },
              }}
            >
              Voltar ao Portal
            </Button>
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
              Faça login para acompanhar seu XP e conquistas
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
        ) : loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress sx={{ color: ed.teal }} />
          </Box>
        ) : error || !data ? (
          <Alert severity="error">{error ?? 'Dados não disponíveis.'}</Alert>
        ) : (
          <>
            {/* XP, Level, Streak Parchment Summary Cards */}
            <Grid container spacing={2.5} mb={4}>
              <Grid item xs={12} md={6}>
                <Paper
                  variant="outlined"
                  sx={{ p: 3, height: '100%', bgcolor: ed.parchment, borderColor: ed.border }}
                >
                  <Stack direction="row" spacing={2} alignItems="center" mb={1.5}>
                    <EmojiEventsIcon sx={{ fontSize: 44, color: ed.goldText }} />
                    <Box>
                      <Typography
                        variant="h5"
                        fontWeight={700}
                        sx={{ fontFamily: '"Newsreader", Georgia, serif', color: ed.heading }}
                      >
                        Nível {data.nivel}
                      </Typography>
                      <Typography variant="body2" color={ed.muted}>
                        {data.xp} XP acumulados
                      </Typography>
                    </Box>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={levelProgress}
                    sx={{
                      height: 10,
                      borderRadius: 5,
                      mb: 1,
                      bgcolor: ed.borderSoft,
                      '& .MuiLinearProgress-bar': { bgcolor: ed.teal },
                    }}
                  />
                  <Typography variant="caption" color={ed.muted}>
                    Faltam {100 - levelProgress} XP para alcançar o Nível {data.nivel + 1}
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Paper
                  variant="outlined"
                  sx={{ p: 3, height: '100%', bgcolor: ed.parchment, borderColor: ed.border }}
                >
                  <Stack direction="row" spacing={1.5} alignItems="center" mb={1}>
                    <LocalFireDepartmentIcon sx={{ fontSize: 36, color: '#C62828' }} />
                    <Typography
                      variant="h4"
                      fontWeight={700}
                      sx={{ fontFamily: '"Newsreader", Georgia, serif', color: ed.heading }}
                    >
                      {data.streak_dias}
                    </Typography>
                  </Stack>
                  <Typography variant="subtitle2" fontWeight={700} color={ed.heading}>
                    Dias de Sequência
                  </Typography>
                  <Typography variant="caption" color={ed.muted}>
                    Mantenha sua prática constante de escrita
                  </Typography>
                </Paper>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Paper
                  variant="outlined"
                  sx={{ p: 3, height: '100%', bgcolor: ed.parchment, borderColor: ed.border }}
                >
                  <Typography
                    variant="h4"
                    fontWeight={700}
                    mb={1}
                    sx={{ fontFamily: '"Newsreader", Georgia, serif', color: ed.tealText }}
                  >
                    {data.conquistas.filter((c) => c.desbloqueada).length} / {data.conquistas.length}
                  </Typography>
                  <Typography variant="subtitle2" fontWeight={700} color={ed.heading}>
                    Conquistas
                  </Typography>
                  <Typography variant="caption" color={ed.muted}>
                    Medalhas desbloqueadas
                  </Typography>
                </Paper>
              </Grid>
            </Grid>

            {/* Conquistas */}
            <Typography
              variant="h5"
              fontWeight={700}
              mb={2}
              sx={{ fontFamily: '"Newsreader", Georgia, serif', color: ed.heading }}
            >
              Todas as Conquistas
            </Typography>
            <Grid container spacing={2} mb={4}>
              {data.conquistas.map((conq) => (
                <Grid item xs={12} sm={6} md={4} key={conq.id}>
                  <Card
                    variant="outlined"
                    sx={{
                      height: '100%',
                      opacity: conq.desbloqueada ? 1 : 0.72,
                      bgcolor: conq.desbloqueada ? ed.card : ed.parchment,
                      borderColor: conq.desbloqueada ? ed.teal : ed.border,
                    }}
                  >
                    <CardContent>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.5}>
                        <Box
                          sx={{
                            width: 44,
                            height: 44,
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            bgcolor: conq.desbloqueada ? '#0097A7' : ed.chipNeutralBg,
                            color: conq.desbloqueada ? '#FFFFFF' : ed.muted,
                          }}
                        >
                          <Icon>{conq.icone}</Icon>
                        </Box>
                        <Chip
                          size="small"
                          icon={conq.desbloqueada ? <CheckCircleIcon /> : <LockIcon />}
                          label={conq.desbloqueada ? 'Desbloqueada' : 'Bloqueada'}
                          color={conq.desbloqueada ? 'success' : 'default'}
                        />
                      </Stack>

                      <Typography
                        variant="subtitle1"
                        fontWeight={700}
                        gutterBottom
                        sx={{ color: ed.heading }}
                      >
                        {conq.titulo}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" mb={1.5}>
                        {conq.descricao}
                      </Typography>
                      <Chip
                        size="small"
                        variant="outlined"
                        label={`+${conq.xp_bonus} XP`}
                        sx={{
                          borderColor: ed.border,
                          bgcolor: ed.parchment,
                          color: ed.heading,
                          fontWeight: 700,
                        }}
                      />
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>

            {/* Ranking */}
            <Typography
              variant="h5"
              fontWeight={700}
              mb={1.5}
              sx={{ fontFamily: '"Newsreader", Georgia, serif', color: ed.heading }}
            >
              Classificação
            </Typography>
            <Paper variant="outlined" sx={{ bgcolor: ed.card, borderColor: ed.border }}>
              <Tabs
                value={rankingTab}
                onChange={(_e, val: 'turma' | 'plataforma') => setRankingTab(val)}
                TabIndicatorProps={{ sx: { bgcolor: ed.teal, height: 3 } }}
                sx={{
                  bgcolor: ed.parchment,
                  borderBottom: `1px solid ${ed.border}`,
                  '& .MuiTab-root': { color: ed.muted, fontWeight: 600 },
                  '& .Mui-selected': { color: ed.heading, fontWeight: 700 },
                }}
              >
                <Tab value="turma" label="Ranking da Turma" />
                <Tab value="plataforma" label="Ranking da Plataforma" />
              </Tabs>

              <TableContainer>
                <Table>
                  <TableHead sx={{ bgcolor: ed.bg }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, color: ed.heading }}>Posição</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: ed.heading }}>Estudante</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: ed.heading }}>Nível</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: ed.heading }}>Textos Concluídos</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: ed.heading }}>XP Total</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {currentRanking.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} align="center">
                          Nenhum estudante encontrado neste ranking.
                        </TableCell>
                      </TableRow>
                    ) : (
                      currentRanking.map((entry, idx) => {
                        const isMe = entry.id_user === user.id_user;
                        return (
                          <TableRow
                            key={entry.id_user}
                            sx={{
                              bgcolor: isMe ? 'rgba(251, 192, 45, 0.16)' : undefined,
                            }}
                          >
                            <TableCell sx={{ fontWeight: 700, color: ed.heading }}>#{idx + 1}</TableCell>
                            <TableCell sx={{ fontWeight: isMe ? 700 : 400, color: ed.ink }}>
                              {entry.nome}{' '}
                              {isMe && (
                                <Chip
                                  size="small"
                                  label="Você"
                                  sx={{
                                    ml: 1,
                                    bgcolor: '#0097A7',
                                    color: '#FFFFFF',
                                    fontWeight: 700,
                                  }}
                                />
                              )}
                            </TableCell>
                            <TableCell align="right">Nível {entry.nivel}</TableCell>
                            <TableCell align="right">{entry.textos_concluidos}</TableCell>
                            <TableCell align="right" sx={{ fontWeight: 700, color: ed.heading }}>
                              {entry.xp} XP
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </>
        )}
      </Container>

      <Rodape />
    </Box>
  );
};
