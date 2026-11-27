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
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RateReviewIcon from '@mui/icons-material/RateReview';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { Navbar } from '../shared/components/Navbar';
import { Rodape } from '../shared/components/Rodape';
import { AnalyticsDashboard } from '../shared/components/AnalyticsDashboard';
import { useAuthContext } from '../shared/contexts';
import { useEditorialPalette } from '../shared/themes';
import { plumbumService } from '../shared/services/api/plumbumService';
import {
  EnsinoTipo,
  FichaPlanejamento,
  GeneroTextual,
  Relatorio,
  Tema,
  Texto,
  Turma,
  User,
} from '../shared/types/models';

type ProfTab = 'textos' | 'turmas' | 'temas' | 'alunos' | 'relatorios' | 'analytics';
type CorrecaoFilter = 'todos' | 'corrigido' | 'aguardando';

const ENSINO_LABELS: Record<EnsinoTipo, string> = {
  F: 'Ensino Fundamental',
  M: 'Ensino Médio',
  T: 'Ensino Técnico',
  S: 'Ensino Superior',
};

const GENEROS: Array<{ value: GeneroTextual; label: string }> = [
  { value: 'dissertativo-argumentativo', label: 'Dissertativo-Argumentativo (ENEM)' },
  { value: 'artigo-opiniao', label: 'Artigo de Opinião' },
  { value: 'cronica', label: 'Crônica' },
  { value: 'carta-argumentativa', label: 'Carta Argumentativa' },
  { value: 'resumo-academico', label: 'Resumo Acadêmico' },
];

export const PortalProfessor: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthContext();
  const ed = useEditorialPalette();

  const [activeTab, setActiveTab] = useState<ProfTab>('textos');
  const [filterStatus, setFilterStatus] = useState<CorrecaoFilter>('todos');

  const [fichas, setFichas] = useState<FichaPlanejamento[]>([]);
  const [textos, setTextos] = useState<Texto[]>([]);
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [temas, setTemas] = useState<Tema[]>([]);
  const [estudantes, setEstudantes] = useState<User[]>([]);
  const [relatorios, setRelatorios] = useState<Relatorio[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Dialogs: Nova Turma
  const [turmaDialogOpen, setTurmaDialogOpen] = useState(false);
  const [turmaNome, setTurmaNome] = useState('');
  const [turmaAnoLetivo, setTurmaAnoLetivo] = useState<number>(new Date().getFullYear());
  const [turmaEnsino, setTurmaEnsino] = useState<EnsinoTipo>('M');
  const [turmaAno, setTurmaAno] = useState<number>(3);
  const [turmaSemestre, setTurmaSemestre] = useState<number>(1);
  const [turmaObs, setTurmaObs] = useState('');

  // Dialog: Vincular Estudante
  const [vincularDialogOpen, setVincularDialogOpen] = useState(false);
  const [vincularTurmaId, setVincularTurmaId] = useState<number | ''>('');
  const [vincularEstudanteId, setVincularEstudanteId] = useState<number | ''>('');

  // Dialog: Novo Tema
  const [temaDialogOpen, setTemaDialogOpen] = useState(false);
  const [temaTitulo, setTemaTitulo] = useState('');
  const [temaAssunto, setTemaAssunto] = useState('');
  const [temaGenero, setTemaGenero] = useState<GeneroTextual>('dissertativo-argumentativo');
  const [temaEscopo, setTemaEscopo] = useState<'plataforma' | 'turma'>('turma');
  const [temaTurmaId, setTemaTurmaId] = useState<number | ''>('');
  const [temaMotivadores, setTemaMotivadores] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [fRes, txRes, tuRes, teRes, estRes, relRes] = await Promise.all([
        plumbumService.listFichas({ callerRole: 'P' }),
        plumbumService.listTextos({ callerRole: 'P' }),
        plumbumService.listTurmas(user?.id_user),
        plumbumService.listTemas(),
        plumbumService.listEstudantes(),
        plumbumService.listRelatorios(),
      ]);
      // Garantia extra da regra de privacidade: nunca exibir rascunho
      setFichas(fRes.filter((f) => f.fp_status !== 'rascunho'));
      setTextos(txRes.filter((t) => t.txt_status !== 'rascunho'));
      setTurmas(tuRes);
      setTemas(teRes);
      setEstudantes(estRes);
      setRelatorios(relRes);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao carregar dados do portal.',
      });
    } finally {
      setLoading(false);
    }
  }, [user?.id_user]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const textosByFicha = useMemo(() => {
    const map = new Map<number, Texto>();
    textos.forEach((t) => map.set(t.txt_id_fp, t));
    return map;
  }, [textos]);

  const filteredFichas = useMemo(() => {
    if (filterStatus === 'todos') return fichas;
    return fichas.filter((f) => {
      const tx = textosByFicha.get(f.id_fp);
      const status = tx?.txt_status ?? f.fp_status;
      return status === filterStatus;
    });
  }, [fichas, filterStatus, textosByFicha]);

  const handleCreateTurma = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!turmaNome.trim()) return;
    try {
      await plumbumService.createTurma({
        turma_nome: turmaNome.trim(),
        turma_ano_letivo: turmaAnoLetivo,
        turma_ensino: turmaEnsino,
        turma_ano: turmaAno,
        turma_semestre: turmaSemestre,
        turma_obs: turmaObs.trim(),
        prof_id: user?.id_user ?? 1,
        estudantes_ids: [],
      });
      setTurmaDialogOpen(false);
      setTurmaNome('');
      setTurmaObs('');
      setFeedback({ type: 'success', text: 'Turma criada com sucesso!' });
      await loadAll();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao criar turma.',
      });
    }
  };

  const handleVincularEstudante = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vincularTurmaId || !vincularEstudanteId) return;
    try {
      await plumbumService.vincularEstudanteTurma(
        Number(vincularTurmaId),
        Number(vincularEstudanteId)
      );
      setVincularDialogOpen(false);
      setVincularEstudanteId('');
      setFeedback({ type: 'success', text: 'Estudante vinculado à turma com sucesso!' });
      await loadAll();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao vincular estudante.',
      });
    }
  };

  const handleCreateTema = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!temaTitulo.trim() || !temaAssunto.trim()) return;
    const motivadores = temaMotivadores
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    try {
      await plumbumService.createTema({
        tema: temaTitulo.trim(),
        assunto: temaAssunto.trim(),
        textos_motivadores:
          motivadores.length > 0
            ? motivadores
            : ['Leia atentamente a proposta e fundamente seus argumentos.'],
        genero_textual: temaGenero,
        tema_prof_vinculado: user?.id_user ?? 1,
        prof_nome: user?.user_nome ?? 'Professor',
        escopo: temaEscopo,
        turma_id: temaEscopo === 'turma' && temaTurmaId ? Number(temaTurmaId) : null,
      });
      setTemaDialogOpen(false);
      setTemaTitulo('');
      setTemaAssunto('');
      setTemaMotivadores('');
      setFeedback({ type: 'success', text: 'Tema cadastrado com sucesso!' });
      await loadAll();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao criar tema.',
      });
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: ed.bg }}>
      <Navbar />

      <Container maxWidth="lg" sx={{ flex: 1, py: 4 }}>
        {/* Espresso Professor Header Banner */}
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
                PAINEL DOCENTE
              </Typography>
              <Typography
                variant="h4"
                fontWeight={700}
                sx={{ fontFamily: '"Newsreader", Georgia, serif', color: '#FBF9F5', mt: 0.25 }}
              >
                Portal do Professor
              </Typography>
              <Typography variant="body2" sx={{ color: '#E6DDD0', mt: 0.5 }}>
                {user
                  ? `Docente: ${user.user_nome}`
                  : 'Gestão de correções, turmas, temas e relatórios'}
              </Typography>
            </Box>
            <Button
              variant="contained"
              startIcon={<AssessmentIcon />}
              component={RouterLink}
              to="/login/relatorios"
              sx={{
                bgcolor: '#FBC02D',
                color: '#231F1A',
                fontWeight: 700,
                '&:hover': { bgcolor: '#D9A404' },
              }}
            >
              Todos os Relatórios
            </Button>
          </Stack>
        </Paper>

        {feedback && (
          <Alert severity={feedback.type} sx={{ mb: 2.5 }} onClose={() => setFeedback(null)}>
            {feedback.text}
          </Alert>
        )}

        <Paper
          variant="outlined"
          sx={{ mb: 3, bgcolor: ed.parchment, borderColor: ed.border }}
        >
          <Tabs
            value={activeTab}
            onChange={(_e, val: ProfTab) => setActiveTab(val)}
            variant="scrollable"
            scrollButtons="auto"
            TabIndicatorProps={{ sx: { bgcolor: ed.teal, height: 3 } }}
            sx={{
              '& .MuiTab-root': { color: ed.muted, fontWeight: 600 },
              '& .Mui-selected': { color: ed.heading, fontWeight: 700 },
            }}
          >
            <Tab value="textos" label="Textos & Planos" />
            <Tab value="turmas" label="Turmas" />
            <Tab value="temas" label="Temas" />
            <Tab value="alunos" label="Alunos" />
            <Tab value="relatorios" label="Relatórios" />
            <Tab value="analytics" label="Analytics" />
          </Tabs>
        </Paper>

        {loading && activeTab !== 'analytics' ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress sx={{ color: ed.teal }} />
          </Box>
        ) : (
          <>
            {/* TAB 1: TEXTOS & PLANOS */}
            {activeTab === 'textos' && (
              <Box>
                <Stack direction="row" spacing={1} mb={2.5} flexWrap="wrap" useFlexGap>
                  <Chip
                    label="Todos"
                    clickable
                    onClick={() => setFilterStatus('todos')}
                    sx={{
                      bgcolor: filterStatus === 'todos' ? ed.espresso : ed.parchment,
                      color: filterStatus === 'todos' ? ed.espressoText : ed.heading,
                      border: `1px solid ${ed.border}`,
                      fontWeight: 600,
                    }}
                  />
                  <Chip
                    label="Corrigidos"
                    color={filterStatus === 'corrigido' ? 'success' : 'default'}
                    variant={filterStatus === 'corrigido' ? 'filled' : 'outlined'}
                    clickable
                    onClick={() => setFilterStatus('corrigido')}
                    sx={{
                      borderColor: ed.border,
                      fontWeight: 600,
                    }}
                  />
                  <Chip
                    label="Aguardando correção"
                    color={filterStatus === 'aguardando' ? 'warning' : 'default'}
                    variant={filterStatus === 'aguardando' ? 'filled' : 'outlined'}
                    clickable
                    onClick={() => setFilterStatus('aguardando')}
                    sx={{
                      borderColor: ed.border,
                      fontWeight: 600,
                    }}
                  />
                </Stack>

                {filteredFichas.length === 0 ? (
                  <Alert severity="info">
                    Nenhuma ficha ou produção textual enviada para este filtro.
                  </Alert>
                ) : (
                  <Grid container spacing={2.5}>
                    {filteredFichas.map((ficha) => {
                      const texto = textosByFicha.get(ficha.id_fp);
                      const status = texto?.txt_status ?? ficha.fp_status;
                      const titulo =
                        ficha.fp_tema_titulo ||
                        ficha.fp_tema_personalizado ||
                        ficha.fp_assunto ||
                        `Ficha #${ficha.id_fp}`;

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
                              <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.25}>
                                <Chip
                                  size="small"
                                  label={status === 'corrigido' ? 'Corrigido' : 'Aguardando correção'}
                                  color={status === 'corrigido' ? 'success' : 'warning'}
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
                              <Typography variant="body2" color="text.secondary">
                                Estudante: <strong>{ficha.estudante_nome || `ID ${ficha.estudante_id}`}</strong>
                              </Typography>
                              <Typography variant="body2" color="text.secondary" mb={1}>
                                Gênero: {ficha.fp_genero}
                              </Typography>
                              <Stack direction="row" spacing={1} mt={1} flexWrap="wrap" useFlexGap>
                                <Chip
                                  size="small"
                                  variant="outlined"
                                  label={ficha.fp_correcao === 1 ? 'Correção I: OK' : 'Correção I: Pendente'}
                                  color={ficha.fp_correcao === 1 ? 'success' : 'default'}
                                />
                                {texto && (
                                  <Chip
                                    size="small"
                                    variant="outlined"
                                    label={texto.txt_correcao === 1 ? 'Correção II: OK' : 'Correção II: Pendente'}
                                    color={texto.txt_correcao === 1 ? 'success' : 'default'}
                                  />
                                )}
                              </Stack>
                            </CardContent>
                            <CardActions
                              sx={{
                                px: 2,
                                py: 1.5,
                                bgcolor: ed.parchment,
                                borderTop: `1px solid ${ed.borderSoft}`,
                              }}
                            >
                              <Button
                                variant="contained"
                                size="small"
                                startIcon={<RateReviewIcon />}
                                onClick={() => navigate(`/login/prof/correcao/${ficha.id_fp}`)}
                                sx={{
                                  bgcolor: '#FBC02D',
                                  color: '#231F1A',
                                  fontWeight: 700,
                                  '&:hover': { bgcolor: '#D9A404' },
                                }}
                              >
                                Abrir Correção
                              </Button>
                            </CardActions>
                          </Card>
                        </Grid>
                      );
                    })}
                  </Grid>
                )}
              </Box>
            )}

            {/* TAB 2: TURMAS */}
            {activeTab === 'turmas' && (
              <Box>
                <Stack direction="row" spacing={1.5} mb={2.5} flexWrap="wrap" useFlexGap>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setTurmaDialogOpen(true)}
                    sx={{
                      bgcolor: '#FBC02D',
                      color: '#231F1A',
                      fontWeight: 700,
                      '&:hover': { bgcolor: '#D9A404' },
                    }}
                  >
                    Nova Turma
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<PersonAddIcon />}
                    onClick={() => setVincularDialogOpen(true)}
                    disabled={turmas.length === 0 || estudantes.length === 0}
                    sx={{
                      color: ed.heading,
                      borderColor: ed.border,
                      bgcolor: ed.parchment,
                      '&:hover': { borderColor: ed.teal, bgcolor: ed.card },
                    }}
                  >
                    Vincular Estudante
                  </Button>
                </Stack>

                <Grid container spacing={2.5}>
                  {turmas.map((turma) => (
                    <Grid item xs={12} md={6} key={turma.id_turma}>
                      <Card
                        variant="outlined"
                        sx={{ bgcolor: ed.card, borderColor: ed.border, height: '100%' }}
                      >
                        <CardContent>
                          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                            <Typography
                              variant="h6"
                              fontWeight={700}
                              sx={{ fontFamily: '"Newsreader", Georgia, serif', color: ed.heading }}
                            >
                              {turma.turma_nome}
                            </Typography>
                            <Chip
                              size="small"
                              label={`${turma.estudantes_ids.length} aluno(s)`}
                              variant="outlined"
                              sx={{ borderColor: ed.teal, color: ed.tealText, fontWeight: 600 }}
                            />
                          </Stack>
                          <Typography variant="body2" color="text.secondary">
                            {ENSINO_LABELS[turma.turma_ensino]} • {turma.turma_ano}º ano •{' '}
                            {turma.turma_semestre}º sem / {turma.turma_ano_letivo}
                          </Typography>
                          {turma.turma_obs && (
                            <Typography
                              variant="body2"
                              color="text.secondary"
                              mt={1.25}
                              sx={{
                                bgcolor: ed.parchment,
                                p: 1,
                                borderRadius: 1.5,
                                border: `1px solid ${ed.borderSoft}`,
                              }}
                            >
                              Obs: {turma.turma_obs}
                            </Typography>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}

            {/* TAB 3: TEMAS */}
            {activeTab === 'temas' && (
              <Box>
                <Stack direction="row" justifyContent="flex-end" mb={2.5}>
                  <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => setTemaDialogOpen(true)}
                    sx={{
                      bgcolor: '#FBC02D',
                      color: '#231F1A',
                      fontWeight: 700,
                      '&:hover': { bgcolor: '#D9A404' },
                    }}
                  >
                    Novo Tema
                  </Button>
                </Stack>

                <Grid container spacing={2.5}>
                  {temas.map((tema) => (
                    <Grid item xs={12} md={6} key={tema.id_tema}>
                      <Card
                        variant="outlined"
                        sx={{ height: '100%', bgcolor: ed.card, borderColor: ed.border }}
                      >
                        <CardContent>
                          <Stack direction="row" spacing={1} mb={1.25}>
                            <Chip
                              size="small"
                              label={tema.escopo === 'plataforma' ? 'Plataforma' : `Turma #${tema.turma_id}`}
                              sx={{
                                bgcolor: tema.escopo === 'plataforma' ? ed.parchment : ed.infoSoftBg,
                                color: tema.escopo === 'plataforma' ? ed.heading : ed.infoSoftText,
                                border: `1px solid ${ed.border}`,
                                fontWeight: 600,
                              }}
                            />
                            <Chip
                              size="small"
                              variant="outlined"
                              label={tema.genero_textual}
                              sx={{ borderColor: ed.border }}
                            />
                          </Stack>
                          <Typography
                            variant="subtitle1"
                            fontWeight={700}
                            gutterBottom
                            sx={{ fontFamily: '"Newsreader", Georgia, serif', color: ed.heading, fontSize: '1.1rem' }}
                          >
                            {tema.tema}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" mb={1}>
                            Assunto: {tema.assunto}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {tema.textos_motivadores.length} texto(s) motivador(es)
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}

            {/* TAB 4: ALUNOS */}
            {activeTab === 'alunos' && (
              <TableContainer
                component={Paper}
                variant="outlined"
                sx={{ bgcolor: ed.card, borderColor: ed.border }}
              >
                <Table>
                  <TableHead sx={{ bgcolor: ed.parchment }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700, color: ed.heading }}>Estudante</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: ed.heading }}>E-mail</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: ed.heading }}>Turma</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: ed.heading }}>XP / Nível</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: ed.heading }}>Fichas Enviadas</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: ed.heading }}>Textos Corrigidos</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {estudantes.map((est) => {
                      const turma = turmas.find((t) => t.id_turma === est.turma_id);
                      const estFichas = fichas.filter((f) => f.estudante_id === est.id_user);
                      const estCorrigidos = textos.filter(
                        (t) => t.txt_id_estud === est.id_user && t.txt_correcao === 1
                      );
                      return (
                        <TableRow key={est.id_user} hover>
                          <TableCell sx={{ fontWeight: 600, color: ed.heading }}>{est.user_nome}</TableCell>
                          <TableCell>{est.user_email}</TableCell>
                          <TableCell>{turma ? turma.turma_nome : 'Sem turma'}</TableCell>
                          <TableCell align="right">
                            {est.xp ?? 0} XP (Nv. {est.nivel ?? 1})
                          </TableCell>
                          <TableCell align="right">{estFichas.length}</TableCell>
                          <TableCell align="right">{estCorrigidos.length}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}

            {/* TAB 5: RELATÓRIOS */}
            {activeTab === 'relatorios' && (
              <Grid container spacing={2.5}>
                {relatorios.length === 0 ? (
                  <Grid item xs={12}>
                    <Alert severity="info">Nenhum relatório emitido até o momento.</Alert>
                  </Grid>
                ) : (
                  relatorios.map((rel) => (
                    <Grid item xs={12} md={6} key={rel.id_relatorio}>
                      <Card
                        variant="outlined"
                        sx={{
                          bgcolor: ed.card,
                          borderColor: ed.border,
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                        }}
                      >
                        <CardContent sx={{ flex: 1 }}>
                          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1.25}>
                            <Chip
                              size="small"
                              label={rel.relat_tipo === 0 ? 'Preliminar (Correção I)' : 'Final (Correção II)'}
                              color={rel.relat_tipo === 0 ? 'info' : 'success'}
                            />
                            {typeof rel.nota_estimada === 'number' && (
                              <Chip
                                size="small"
                                label={`Nota: ${rel.nota_estimada}`}
                                sx={{ bgcolor: ed.parchment, color: ed.heading, border: `1px solid ${ed.border}`, fontWeight: 700 }}
                              />
                            )}
                          </Stack>
                          <Typography
                            variant="subtitle1"
                            fontWeight={700}
                            sx={{ fontFamily: '"Newsreader", Georgia, serif', color: ed.heading, fontSize: '1.1rem' }}
                          >
                            {rel.tema_titulo}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" mb={1}>
                            Estudante: {rel.estudante_nome} •{' '}
                            {new Date(rel.relat_date).toLocaleDateString('pt-BR')}
                          </Typography>
                          <Typography variant="body2">{rel.relat_obs}</Typography>
                        </CardContent>
                        <CardActions
                          sx={{
                            px: 2,
                            py: 1.5,
                            bgcolor: ed.parchment,
                            borderTop: `1px solid ${ed.borderSoft}`,
                          }}
                        >
                          <Button
                            size="small"
                            variant="contained"
                            onClick={() => navigate(`/login/prof/correcao/${rel.relat_id_fp}`)}
                            sx={{
                              bgcolor: '#FBC02D',
                              color: '#231F1A',
                              fontWeight: 700,
                              '&:hover': { bgcolor: '#D9A404' },
                            }}
                          >
                            Ver Correção
                          </Button>
                          <Button
                            size="small"
                            component={RouterLink}
                            to="/login/relatorios"
                            sx={{ color: ed.tealText, fontWeight: 600 }}
                          >
                            Abrir Relatórios
                          </Button>
                        </CardActions>
                      </Card>
                    </Grid>
                  ))
                )}
              </Grid>
            )}

            {/* TAB 6: ANALYTICS */}
            {activeTab === 'analytics' && <AnalyticsDashboard profId={user?.id_user} />}
          </>
        )}
      </Container>

      {/* Dialog: Nova Turma */}
      <Dialog open={turmaDialogOpen} onClose={() => setTurmaDialogOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleCreateTurma}>
          <DialogTitle>Criar Nova Turma</DialogTitle>
          <DialogContent>
            <Stack spacing={2} mt={1}>
              <TextField
                label="Nome da Turma"
                required
                fullWidth
                value={turmaNome}
                onChange={(e) => setTurmaNome(e.target.value)}
                placeholder="Ex.: 3º Ano A - Redação"
              />
              <Stack direction="row" spacing={2}>
                <TextField
                  label="Ano Letivo"
                  type="number"
                  fullWidth
                  value={turmaAnoLetivo}
                  onChange={(e) => setTurmaAnoLetivo(Number(e.target.value))}
                />
                <FormControl fullWidth>
                  <InputLabel>Ensino</InputLabel>
                  <Select
                    label="Ensino"
                    value={turmaEnsino}
                    onChange={(e) => setTurmaEnsino(e.target.value as EnsinoTipo)}
                  >
                    <MenuItem value="F">Fundamental</MenuItem>
                    <MenuItem value="M">Médio</MenuItem>
                    <MenuItem value="T">Técnico</MenuItem>
                    <MenuItem value="S">Superior</MenuItem>
                  </Select>
                </FormControl>
              </Stack>
              <Stack direction="row" spacing={2}>
                <TextField
                  label="Ano / Série"
                  type="number"
                  fullWidth
                  value={turmaAno}
                  onChange={(e) => setTurmaAno(Number(e.target.value))}
                />
                <TextField
                  label="Semestre"
                  type="number"
                  fullWidth
                  value={turmaSemestre}
                  onChange={(e) => setTurmaSemestre(Number(e.target.value))}
                />
              </Stack>
              <TextField
                label="Observações"
                multiline
                rows={2}
                fullWidth
                value={turmaObs}
                onChange={(e) => setTurmaObs(e.target.value)}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setTurmaDialogOpen(false)}>Cancelar</Button>
            <Button type="submit" variant="contained">
              Salvar Turma
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Dialog: Vincular Estudante */}
      <Dialog open={vincularDialogOpen} onClose={() => setVincularDialogOpen(false)} maxWidth="xs" fullWidth>
        <form onSubmit={handleVincularEstudante}>
          <DialogTitle>Vincular Estudante à Turma</DialogTitle>
          <DialogContent>
            <Stack spacing={2} mt={1}>
              <FormControl fullWidth required>
                <InputLabel>Turma</InputLabel>
                <Select
                  label="Turma"
                  value={vincularTurmaId}
                  onChange={(e) => setVincularTurmaId(Number(e.target.value))}
                >
                  {turmas.map((t) => (
                    <MenuItem key={t.id_turma} value={t.id_turma}>
                      {t.turma_nome}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl fullWidth required>
                <InputLabel>Estudante</InputLabel>
                <Select
                  label="Estudante"
                  value={vincularEstudanteId}
                  onChange={(e) => setVincularEstudanteId(Number(e.target.value))}
                >
                  {estudantes.map((est) => (
                    <MenuItem key={est.id_user} value={est.id_user}>
                      {est.user_nome} ({est.user_email})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setVincularDialogOpen(false)}>Cancelar</Button>
            <Button type="submit" variant="contained">
              Vincular
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* Dialog: Novo Tema */}
      <Dialog open={temaDialogOpen} onClose={() => setTemaDialogOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleCreateTema}>
          <DialogTitle>Cadastrar Novo Tema</DialogTitle>
          <DialogContent>
            <Stack spacing={2} mt={1}>
              <TextField
                label="Título do Tema"
                required
                fullWidth
                value={temaTitulo}
                onChange={(e) => setTemaTitulo(e.target.value)}
              />
              <TextField
                label="Assunto / Eixo Temático"
                required
                fullWidth
                value={temaAssunto}
                onChange={(e) => setTemaAssunto(e.target.value)}
              />
              <FormControl fullWidth>
                <InputLabel>Gênero Textual</InputLabel>
                <Select
                  label="Gênero Textual"
                  value={temaGenero}
                  onChange={(e) => setTemaGenero(e.target.value as GeneroTextual)}
                >
                  {GENEROS.map((g) => (
                    <MenuItem key={g.value} value={g.value}>
                      {g.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <Stack direction="row" spacing={2}>
                <FormControl fullWidth>
                  <InputLabel>Escopo</InputLabel>
                  <Select
                    label="Escopo"
                    value={temaEscopo}
                    onChange={(e) => setTemaEscopo(e.target.value as 'plataforma' | 'turma')}
                  >
                    <MenuItem value="turma">Turma específica</MenuItem>
                    <MenuItem value="plataforma">Toda a plataforma</MenuItem>
                  </Select>
                </FormControl>
                {temaEscopo === 'turma' && (
                  <FormControl fullWidth required>
                    <InputLabel>Turma</InputLabel>
                    <Select
                      label="Turma"
                      value={temaTurmaId}
                      onChange={(e) => setTemaTurmaId(Number(e.target.value))}
                    >
                      {turmas.map((t) => (
                        <MenuItem key={t.id_turma} value={t.id_turma}>
                          {t.turma_nome}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              </Stack>
              <TextField
                label="Textos Motivadores (um por linha)"
                multiline
                rows={4}
                fullWidth
                value={temaMotivadores}
                onChange={(e) => setTemaMotivadores(e.target.value)}
                placeholder="Cole aqui os trechos motivadores, separados por linha."
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setTemaDialogOpen(false)}>Cancelar</Button>
            <Button type="submit" variant="contained">
              Cadastrar Tema
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Rodape />
    </Box>
  );
};
