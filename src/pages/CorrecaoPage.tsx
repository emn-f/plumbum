import React, { useCallback, useEffect, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AddCommentIcon from '@mui/icons-material/AddComment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AssessmentIcon from '@mui/icons-material/Assessment';
import { Navbar } from '../shared/components/Navbar';
import { Rodape } from '../shared/components/Rodape';
import { useAuthContext } from '../shared/contexts';
import { useEditorialPalette } from '../shared/themes';
import { plumbumService } from '../shared/services/api/plumbumService';
import {
  CategoriaCorrecao,
  ComentarioCorrecao,
  FichaPlanejamento,
  Texto,
} from '../shared/types/models';

const CATEGORIAS: CategoriaCorrecao[] = [
  'Coesão e Coerência',
  'Argumentação',
  'Norma Culta / Gramática',
  'Proposta de Intervenção',
  'Estrutura e Gênero',
  'Elogio',
];

const CATEGORIA_COLOR: Record<
  CategoriaCorrecao,
  'primary' | 'secondary' | 'warning' | 'info' | 'default' | 'success'
> = {
  'Coesão e Coerência': 'primary',
  Argumentação: 'secondary',
  'Norma Culta / Gramática': 'warning',
  'Proposta de Intervenção': 'info',
  'Estrutura e Gênero': 'default',
  Elogio: 'success',
};

const PLANO_CAMPOS = [
  { key: 'Assunto', label: 'Assunto' },
  { key: 'Tema', label: 'Tema' },
  { key: 'Palavras-chave', label: 'Palavras-chave' },
  { key: 'Tese', label: 'Tese' },
  { key: 'Argumentos', label: 'Argumentos' },
  { key: 'Ideias Soltas', label: 'Ideias Soltas' },
  { key: 'Proposta de Intervenção', label: 'Proposta de Intervenção' },
];

export const CorrecaoPage: React.FC = () => {
  const { id_fp } = useParams<{ id_fp: string }>();
  const { user } = useAuthContext();
  const ed = useEditorialPalette();
  const isProfessor = user?.user_tipo === 'P' || user?.user_tipo === 'A';

  const [tab, setTab] = useState<'plano' | 'texto'>('plano');
  const [ficha, setFicha] = useState<FichaPlanejamento | null>(null);
  const [texto, setTexto] = useState<Texto | null>(null);
  const [comentariosPlano, setComentariosPlano] = useState<ComentarioCorrecao[]>([]);
  const [comentariosTexto, setComentariosTexto] = useState<ComentarioCorrecao[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Novo comentário state
  const [campoPlano, setCampoPlano] = useState('Tese');
  const [trechoSelecionado, setTrechoSelecionado] = useState('');
  const [categoria, setCategoria] = useState<CategoriaCorrecao>('Argumentação');
  const [tituloComentario, setTituloComentario] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [comentarioTexto, setComentarioTexto] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  // Concluir Correção Dialog
  const [concluirDialogOpen, setConcluirDialogOpen] = useState(false);
  const [concluirTarget, setConcluirTarget] = useState<'plano' | 'texto'>('plano');
  const [observacoes, setObservacoes] = useState('');
  const [notaEstimada, setNotaEstimada] = useState<number>(85);
  const [submittingConcluir, setSubmittingConcluir] = useState(false);

  const loadData = useCallback(async () => {
    const idNum = Number(id_fp);
    if (!idNum) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [fichaRes, textoRes, comPlanoRes] = await Promise.all([
        plumbumService.getFichaById(idNum),
        plumbumService.getTextoByFichaId(idNum),
        plumbumService.listComentarios('plano', idNum),
      ]);
      setFicha(fichaRes);
      setTexto(textoRes);
      setComentariosPlano(comPlanoRes);
      if (textoRes) {
        const comTextoRes = await plumbumService.listComentarios('texto', textoRes.id_txt);
        setComentariosTexto(comTextoRes);
      } else {
        setComentariosTexto([]);
      }
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao carregar dados da correção.',
      });
    } finally {
      setLoading(false);
    }
  }, [id_fp]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleTextSelection = () => {
    if (!isProfessor) return;
    const selection = window.getSelection()?.toString().trim();
    if (selection) {
      setTrechoSelecionado(selection);
    }
  };

  const handleAddComentario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ficha || !user || !tituloComentario.trim() || !comentarioTexto.trim()) return;
    if (tab === 'texto' && !texto) return;

    setSubmittingComment(true);
    try {
      const tags = tagsInput
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      await plumbumService.addComentario({
        alvo_tipo: tab,
        alvo_id: tab === 'plano' ? ficha.id_fp : (texto as Texto).id_txt,
        autor_id: user.id_user,
        autor_nome: user.user_nome,
        campo_plano: tab === 'plano' ? campoPlano : undefined,
        trecho_selecionado:
          trechoSelecionado.trim() ||
          (tab === 'plano' ? campoPlano : 'Trecho geral do texto'),
        comentario: comentarioTexto.trim(),
        categoria,
        titulo: tituloComentario.trim(),
        tags,
      });

      setTituloComentario('');
      setTagsInput('');
      setComentarioTexto('');
      setTrechoSelecionado('');
      setFeedback({ type: 'success', text: 'Comentário adicionado com sucesso!' });
      await loadData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao salvar comentário.',
      });
    } finally {
      setSubmittingComment(false);
    }
  };

  const openConcluirDialog = (target: 'plano' | 'texto') => {
    setConcluirTarget(target);
    setObservacoes('');
    setNotaEstimada(target === 'plano' ? 85 : 90);
    setConcluirDialogOpen(true);
  };

  const handleConcluirCorrecao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ficha) return;
    setSubmittingConcluir(true);
    try {
      if (concluirTarget === 'plano') {
        await plumbumService.concluirCorrecaoPlano({
          id_fp: ficha.id_fp,
          observacoes: observacoes.trim() || 'Plano de texto analisado e aprovado.',
          nota_estimada: notaEstimada,
        });
        setFeedback({
          type: 'success',
          text: 'Correção I concluída! Relatório Preliminar gerado com sucesso.',
        });
      } else if (texto) {
        await plumbumService.concluirCorrecaoTexto({
          id_txt: texto.id_txt,
          observacoes: observacoes.trim() || 'Produção textual avaliada.',
          nota_estimada: notaEstimada,
        });
        setFeedback({
          type: 'success',
          text: 'Correção II concluída! Relatório Final gerado com sucesso.',
        });
      }
      setConcluirDialogOpen(false);
      await loadData();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Erro ao concluir correção.',
      });
    } finally {
      setSubmittingConcluir(false);
    }
  };

  const currentComments = tab === 'plano' ? comentariosPlano : comentariosTexto;

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: ed.bg }}>
      <Navbar />

      <Container maxWidth="lg" sx={{ flex: 1, py: 4 }}>
        {/* Espresso Header Banner */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, md: 3 },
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
            <Stack direction="row" spacing={2} alignItems="center">
              <Button
                variant="outlined"
                size="small"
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
                Voltar
              </Button>
              <Box>
                <Typography
                  variant="overline"
                  sx={{ color: '#FBC02D', letterSpacing: 1.2, fontWeight: 700, display: 'block', lineHeight: 1.2 }}
                >
                  CORREÇÃO PEDAGÓGICA
                </Typography>
                <Typography
                  variant="h5"
                  fontWeight={700}
                  sx={{ fontFamily: '"Newsreader", Georgia, serif', color: '#FBF9F5' }}
                >
                  {isProfessor ? 'Ambiente de Correção' : 'Visualização da Correção'}
                </Typography>
                {ficha && (
                  <Typography variant="body2" sx={{ color: '#E6DDD0' }}>
                    Estudante: {ficha.estudante_nome || `ID ${ficha.estudante_id}`} • Ficha #{ficha.id_fp}
                  </Typography>
                )}
              </Box>
            </Stack>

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
              Ver Relatórios
            </Button>
          </Stack>
        </Paper>

        {feedback && (
          <Alert severity={feedback.type} sx={{ mb: 2.5 }} onClose={() => setFeedback(null)}>
            {feedback.text}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
            <CircularProgress sx={{ color: ed.teal }} />
          </Box>
        ) : !ficha ? (
          <Alert severity="warning">Ficha de planejamento não encontrada.</Alert>
        ) : (
          <>
            <Paper
              variant="outlined"
              sx={{ mb: 3, bgcolor: ed.parchment, borderColor: ed.border }}
            >
              <Tabs
                value={tab}
                onChange={(_e, val: 'plano' | 'texto') => setTab(val)}
                variant="scrollable"
                scrollButtons="auto"
                TabIndicatorProps={{ sx: { bgcolor: ed.teal, height: 3 } }}
                sx={{
                  '& .MuiTab-root': { color: ed.muted, fontWeight: 600 },
                  '& .Mui-selected': { color: ed.heading, fontWeight: 700 },
                }}
              >
                <Tab
                  value="plano"
                  label={`Correção I — Plano de Texto ${ficha.fp_correcao === 1 ? '(Concluída)' : ''}`}
                />
                <Tab
                  value="texto"
                  label={`Correção II — Produção Textual ${
                    texto ? (texto.txt_correcao === 1 ? '(Concluída)' : '') : '(Não enviada)'
                  }`}
                />
              </Tabs>
            </Paper>

            <Grid container spacing={3}>
              {/* Left column: Ficha or Texto */}
              <Grid item xs={12} md={7}>
                {tab === 'plano' ? (
                  <Paper
                    variant="outlined"
                    sx={{ p: 3, bgcolor: ed.card, borderColor: ed.border }}
                  >
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                      <Typography
                        variant="h6"
                        fontWeight={700}
                        sx={{ fontFamily: '"Newsreader", Georgia, serif', color: ed.heading }}
                      >
                        Ficha de Planejamento
                      </Typography>
                      <Chip
                        size="small"
                        label={ficha.fp_correcao === 1 ? 'Correção I Concluída' : 'Aguardando Correção I'}
                        color={ficha.fp_correcao === 1 ? 'success' : 'warning'}
                      />
                    </Stack>

                    <Stack spacing={2}>
                      <Box>
                        <Typography variant="caption" color="text.secondary" fontWeight={700}>
                          ASSUNTO E TEMA
                        </Typography>
                        <Typography
                          variant="body1"
                          fontWeight={700}
                          sx={{ color: ed.heading, mt: 0.25 }}
                        >
                          {ficha.fp_tema_titulo || ficha.fp_tema_personalizado || 'Não informado'}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Assunto: {ficha.fp_assunto || '—'} • Gênero: {ficha.fp_genero}
                        </Typography>
                      </Box>

                      <Divider sx={{ borderColor: ed.borderSoft }} />

                      <Box>
                        <Typography variant="caption" color="text.secondary" fontWeight={700}>
                          PALAVRAS-CHAVE
                        </Typography>
                        <Stack direction="row" spacing={1} mt={0.5} flexWrap="wrap" useFlexGap>
                          {[ficha.fp_pc1, ficha.fp_pc2, ficha.fp_pc3]
                            .filter((pc) => pc.trim().length > 0)
                            .map((pc, idx) => (
                              <Chip
                                key={idx}
                                size="small"
                                label={pc}
                                variant="outlined"
                                sx={{ bgcolor: ed.parchment, borderColor: ed.border, color: ed.heading }}
                              />
                            ))}
                        </Stack>
                      </Box>

                      <Box>
                        <Typography variant="caption" color="text.secondary" fontWeight={700}>
                          TESE
                        </Typography>
                        <Typography variant="body2" sx={{ whiteSpace: 'pre-line', mt: 0.5 }}>
                          {ficha.fp_tese || '—'}
                        </Typography>
                      </Box>

                      <Box>
                        <Typography variant="caption" color="text.secondary" fontWeight={700}>
                          ARGUMENTOS
                        </Typography>
                        <Typography variant="body2" sx={{ whiteSpace: 'pre-line', mt: 0.5 }}>
                          {ficha.fp_argumentos || '—'}
                        </Typography>
                      </Box>

                      {ficha.fp_ideias_soltas && (
                        <Box>
                          <Typography variant="caption" color="text.secondary" fontWeight={700}>
                            IDEIAS SOLTAS
                          </Typography>
                          <Typography variant="body2" sx={{ whiteSpace: 'pre-line', mt: 0.5 }}>
                            {ficha.fp_ideias_soltas}
                          </Typography>
                        </Box>
                      )}

                      <Paper
                        variant="outlined"
                        sx={{ p: 2, bgcolor: ed.parchment, borderColor: ed.border }}
                      >
                        <Typography
                          variant="caption"
                          fontWeight={700}
                          sx={{ color: ed.heading, display: 'block', mb: 1 }}
                        >
                          PROPOSTA DE INTERVENÇÃO
                        </Typography>
                        <Grid container spacing={1}>
                          <Grid item xs={12} sm={6}>
                            <Typography variant="body2">
                              <strong>Agente (Quem):</strong> {ficha.proposta_intervencao?.pi_quem || '—'}
                            </Typography>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Typography variant="body2">
                              <strong>Ação (O quê):</strong> {ficha.proposta_intervencao?.pi_que || '—'}
                            </Typography>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Typography variant="body2">
                              <strong>Meio/Modo (Como):</strong> {ficha.proposta_intervencao?.pi_como || '—'}
                            </Typography>
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <Typography variant="body2">
                              <strong>Finalidade (Objetivo):</strong> {ficha.proposta_intervencao?.pi_obj || '—'}
                            </Typography>
                          </Grid>
                          <Grid item xs={12}>
                            <Typography variant="body2">
                              <strong>Onde / Detalhamento:</strong> {ficha.proposta_intervencao?.pi_onde || '—'}
                            </Typography>
                          </Grid>
                        </Grid>
                      </Paper>
                    </Stack>

                    {isProfessor && (
                      <Box mt={3}>
                        <Button
                          variant="contained"
                          startIcon={<CheckCircleIcon />}
                          onClick={() => openConcluirDialog('plano')}
                          sx={{
                            bgcolor: '#FBC02D',
                            color: '#231F1A',
                            fontWeight: 700,
                            '&:hover': { bgcolor: '#D9A404' },
                          }}
                        >
                          Concluir Correção I (Gerar Relatório Preliminar)
                        </Button>
                      </Box>
                    )}
                  </Paper>
                ) : (
                  <Paper
                    variant="outlined"
                    sx={{ p: 3, bgcolor: ed.card, borderColor: ed.border }}
                  >
                    {!texto ? (
                      <Alert severity="info">
                        O estudante ainda não enviou a Produção Textual para este planejamento.
                      </Alert>
                    ) : (
                      <>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
                          <Typography
                            variant="h6"
                            fontWeight={700}
                            sx={{ fontFamily: '"Newsreader", Georgia, serif', color: ed.heading }}
                          >
                            {texto.titulo || 'Produção Textual'}
                          </Typography>
                          <Chip
                            size="small"
                            label={texto.txt_correcao === 1 ? 'Correção II Concluída' : 'Aguardando Correção II'}
                            color={texto.txt_correcao === 1 ? 'success' : 'warning'}
                          />
                        </Stack>

                        {isProfessor && (
                          <Alert severity="info" sx={{ mb: 2, py: 0.5 }}>
                            Dica: selecione um trecho do texto com o mouse para vinculá-lo automaticamente ao comentário.
                          </Alert>
                        )}

                        <Paper
                          variant="outlined"
                          onMouseUp={handleTextSelection}
                          sx={{
                            p: 2.5,
                            bgcolor: ed.parchment,
                            borderColor: ed.border,
                            whiteSpace: 'pre-line',
                            lineHeight: 1.85,
                            userSelect: 'text',
                            color: ed.ink,
                          }}
                        >
                          {texto.texto}
                        </Paper>

                        {isProfessor && (
                          <Box mt={3}>
                            <Button
                              variant="contained"
                              startIcon={<CheckCircleIcon />}
                              onClick={() => openConcluirDialog('texto')}
                              sx={{
                                bgcolor: '#FBC02D',
                                color: '#231F1A',
                                fontWeight: 700,
                                '&:hover': { bgcolor: '#D9A404' },
                              }}
                            >
                              Concluir Correção II (Gerar Relatório Final)
                            </Button>
                          </Box>
                        )}
                      </>
                    )}
                  </Paper>
                )}
              </Grid>

              {/* Right column: Comentários & Form */}
              <Grid item xs={12} md={5}>
                {isProfessor && (tab === 'plano' || texto) && (
                  <Paper
                    variant="outlined"
                    sx={{ p: 2.5, mb: 3, bgcolor: ed.parchment, borderColor: ed.border }}
                  >
                    <Typography
                      variant="subtitle1"
                      fontWeight={700}
                      mb={1.5}
                      sx={{ fontFamily: '"Newsreader", Georgia, serif', color: ed.heading, fontSize: '1.1rem' }}
                    >
                      Adicionar Comentário Categorizado
                    </Typography>

                    <form onSubmit={handleAddComentario}>
                      <Stack spacing={1.5}>
                        {tab === 'plano' && (
                          <FormControl fullWidth size="small" sx={{ bgcolor: ed.card }}>
                            <InputLabel>Campo do Plano</InputLabel>
                            <Select
                              label="Campo do Plano"
                              value={campoPlano}
                              onChange={(e) => setCampoPlano(e.target.value)}
                            >
                              {PLANO_CAMPOS.map((c) => (
                                <MenuItem key={c.key} value={c.key}>
                                  {c.label}
                                </MenuItem>
                              ))}
                            </Select>
                          </FormControl>
                        )}

                        <TextField
                          size="small"
                          label="Trecho selecionado / referência"
                          value={trechoSelecionado}
                          onChange={(e) => setTrechoSelecionado(e.target.value)}
                          placeholder={
                            tab === 'plano'
                              ? 'Opcional: trecho específico do campo'
                              : 'Selecione no texto ou digite o trecho'
                          }
                          fullWidth
                          sx={{ bgcolor: ed.card }}
                        />

                        <FormControl fullWidth size="small" required sx={{ bgcolor: ed.card }}>
                          <InputLabel>Categoria</InputLabel>
                          <Select
                            label="Categoria"
                            value={categoria}
                            onChange={(e) => setCategoria(e.target.value as CategoriaCorrecao)}
                          >
                            {CATEGORIAS.map((cat) => (
                              <MenuItem key={cat} value={cat}>
                                {cat}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>

                        <TextField
                          size="small"
                          required
                          label="Título do Comentário"
                          value={tituloComentario}
                          onChange={(e) => setTituloComentario(e.target.value)}
                          placeholder="Ex.: Fortalecer conectivo conclusivo"
                          fullWidth
                          sx={{ bgcolor: ed.card }}
                        />

                        <TextField
                          size="small"
                          label="Tags (separadas por vírgula)"
                          value={tagsInput}
                          onChange={(e) => setTagsInput(e.target.value)}
                          placeholder="Ex.: coesão, repertório, competência-4"
                          fullWidth
                          sx={{ bgcolor: ed.card }}
                        />

                        <TextField
                          size="small"
                          required
                          multiline
                          rows={3}
                          label="Comentário pedagógico"
                          value={comentarioTexto}
                          onChange={(e) => setComentarioTexto(e.target.value)}
                          fullWidth
                          sx={{ bgcolor: ed.card }}
                        />

                        <Button
                          type="submit"
                          variant="contained"
                          startIcon={<AddCommentIcon />}
                          disabled={submittingComment}
                          sx={{
                            bgcolor: '#FBC02D',
                            color: '#231F1A',
                            fontWeight: 700,
                            '&:hover': { bgcolor: '#D9A404' },
                          }}
                        >
                          {submittingComment ? 'Salvando...' : 'Adicionar Comentário'}
                        </Button>
                      </Stack>
                    </form>
                  </Paper>
                )}

                <Paper
                  variant="outlined"
                  sx={{ p: 2.5, bgcolor: ed.card, borderColor: ed.border }}
                >
                  <Typography
                    variant="subtitle1"
                    fontWeight={700}
                    mb={1.5}
                    sx={{ fontFamily: '"Newsreader", Georgia, serif', color: ed.heading, fontSize: '1.1rem' }}
                  >
                    Comentários ({currentComments.length})
                  </Typography>

                  {currentComments.length === 0 ? (
                    <Alert severity="info">Nenhum comentário registrado nesta etapa.</Alert>
                  ) : (
                    <Stack spacing={2}>
                      {currentComments.map((com) => (
                        <Paper
                          key={com.id_comentario}
                          variant="outlined"
                          sx={{ p: 1.75, bgcolor: ed.bg, borderColor: ed.border }}
                        >
                          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.75}>
                            <Chip
                              size="small"
                              label={com.categoria}
                              color={CATEGORIA_COLOR[com.categoria] ?? 'default'}
                            />
                            <Typography variant="caption" color="text.secondary">
                              {new Date(com.created_at).toLocaleDateString('pt-BR')}
                            </Typography>
                          </Stack>

                          <Typography variant="subtitle2" fontWeight={700} color={ed.heading}>
                            {com.titulo}
                          </Typography>

                          {com.trecho_selecionado && (
                            <Typography
                              variant="caption"
                              sx={{
                                display: 'block',
                                fontStyle: 'italic',
                                color: ed.muted,
                                bgcolor: ed.parchment,
                                borderLeft: `3px solid ${ed.teal}`,
                                px: 1.25,
                                py: 0.5,
                                borderRadius: 1,
                                my: 0.75,
                              }}
                            >
                              “{com.trecho_selecionado}”
                              {com.campo_plano ? ` (${com.campo_plano})` : ''}
                            </Typography>
                          )}

                          <Typography variant="body2" mb={1}>
                            {com.comentario}
                          </Typography>

                          {com.tags.length > 0 && (
                            <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap mb={0.75}>
                              {com.tags.map((tag, i) => (
                                <Chip
                                  key={i}
                                  size="small"
                                  label={`#${tag}`}
                                  variant="outlined"
                                  sx={{ borderColor: ed.border, bgcolor: ed.card }}
                                />
                              ))}
                            </Stack>
                          )}

                          <Typography variant="caption" color="text.secondary">
                            Por: {com.autor_nome}
                          </Typography>
                        </Paper>
                      ))}
                    </Stack>
                  )}
                </Paper>
              </Grid>
            </Grid>
          </>
        )}
      </Container>

      {/* Dialog: Concluir Correção */}
      <Dialog open={concluirDialogOpen} onClose={() => setConcluirDialogOpen(false)} maxWidth="sm" fullWidth>
        <form onSubmit={handleConcluirCorrecao}>
          <DialogTitle sx={{ fontFamily: '"Newsreader", Georgia, serif', color: ed.heading, fontWeight: 700 }}>
            {concluirTarget === 'plano'
              ? 'Concluir Correção I (Relatório Preliminar)'
              : 'Concluir Correção II (Relatório Final)'}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2} mt={1}>
              <TextField
                label="Nota Estimada"
                type="number"
                inputProps={{ min: 0, max: 1000 }}
                value={notaEstimada}
                onChange={(e) => setNotaEstimada(Number(e.target.value))}
                fullWidth
              />
              <TextField
                label="Observações Gerais do Professor"
                multiline
                rows={4}
                required
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                placeholder="Descreva os pontos fortes, recomendações e próximos passos."
                fullWidth
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConcluirDialogOpen(false)}>Cancelar</Button>
            <Button
              type="submit"
              variant="contained"
              disabled={submittingConcluir}
              sx={{
                bgcolor: '#FBC02D',
                color: '#231F1A',
                fontWeight: 700,
                '&:hover': { bgcolor: '#D9A404' },
              }}
            >
              {submittingConcluir ? 'Gerando...' : 'Gerar Relatório'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      <Rodape />
    </Box>
  );
};
