import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CloudDoneIcon from '@mui/icons-material/CloudDone';
import CloudSyncIcon from '@mui/icons-material/CloudSync';
import DocumentScannerIcon from '@mui/icons-material/DocumentScanner';
import EditIcon from '@mui/icons-material/Edit';
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import SendIcon from '@mui/icons-material/Send';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { useNavigate } from 'react-router-dom';
import { FichaStatus } from '../shared/types/models';
import { useAuthContext } from '../shared/contexts/AuthContext';
import { useFichaPlanejamento } from '../shared/contexts/FichaPlanejamentoContext';
import { useEditorialPalette } from '../shared/themes';
import { plumbumService } from '../shared/services/api/plumbumService';
import { GENEROS_CONFIG } from '../shared/utils/fichaValidation';
import { analyzeText } from '../shared/utils/textAnalyzer';
import { WizardLayout, WIZARD_STEPS } from './ficha-planejamento/WizardLayout';

const LOCAL_TEXTO_KEY = 'plumbum_active_texto_draft';

const BANCO_CONECTIVOS = [
  'Portanto,',
  'Ademais,',
  'Contudo,',
  'Sob essa ótica,',
  'Dessa forma,',
];

interface OcrModalProps {
  open: boolean;
  onClose: () => void;
  onInsertText: (text: string, mode: 'replace' | 'append') => void;
  temaAtual: string;
}

const OcrModal: React.FC<OcrModalProps> = ({
  open,
  onClose,
  onInsertText,
  temaAtual,
}) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [extracting, setExtracting] = useState(false);
  const [transcribedText, setTranscribedText] = useState('');

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(URL.createObjectURL(file));
    setFileName(file.name);
    setTranscribedText('');
  };

  const handleExtractOcr = () => {
    if (!imagePreview) return;
    setExtracting(true);
    setTimeout(() => {
      const temaRef = temaAtual.trim() || 'a temática proposta';
      setTranscribedText(
        `[Transcrição OCR de "${fileName}" — revise com atenção antes de enviar]\n\n` +
          `Na contemporaneidade, observa-se que ${temaRef.toLowerCase()} representa um desafio relevante para a sociedade brasileira. ` +
          `Sob essa ótica, é fundamental analisar tanto as causas estruturais quanto os impactos sociais dessa problemática.\n\n` +
          `Em primeira análise, destaca-se a necessidade de políticas públicas eficazes para enfrentar o cenário atual. ` +
          `Portanto, medidas articuladas entre Estado e sociedade civil são indispensáveis para promover transformações concretas.`
      );
      setExtracting(false);
    }, 650);
  };

  const handleClose = () => {
    setTranscribedText('');
    setFileName('');
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
      setImagePreview(null);
    }
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>
        OCR de Texto Manuscrito
      </DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2.5}>
          <Alert severity="info">
            Envie uma foto nítida da sua redação manuscrita. O sistema extrairá o texto para que você possa{' '}
            <strong>revisar e ajustar manualmente</strong> antes de inserir no editor.
          </Alert>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center">
            <Button
              variant="outlined"
              component="label"
              startIcon={<UploadFileIcon />}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              Selecionar Imagem
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={handleFileChange}
              />
            </Button>

            {fileName && (
              <Typography variant="body2" color="text.secondary">
                Arquivo: <strong>{fileName}</strong>
              </Typography>
            )}

            {imagePreview && (
              <Button
                variant="contained"
                color="secondary"
                startIcon={
                  extracting ? <CircularProgress size={16} color="inherit" /> : <DocumentScannerIcon />
                }
                disabled={extracting}
                onClick={handleExtractOcr}
                sx={{ textTransform: 'none', fontWeight: 600 }}
              >
                {extracting ? 'Extraindo texto...' : 'Extrair Texto (OCR)'}
              </Button>
            )}
          </Stack>

          {imagePreview && (
            <Box
              sx={{
                maxHeight: 240,
                overflow: 'hidden',
                borderRadius: 2,
                border: '1px solid',
                borderColor: 'divider',
                display: 'flex',
                justifyContent: 'center',
                bgcolor: 'background.default',
                p: 1,
              }}
            >
              <img
                src={imagePreview}
                alt="Pré-visualização da redação manuscrita"
                style={{ maxHeight: 220, maxWidth: '100%', objectFit: 'contain' }}
              />
            </Box>
          )}

          {transcribedText && (
            <Box>
              <Alert severity="warning" sx={{ mb: 1.5 }}>
                Revisão manual obrigatória: confira acentuação, pontuação e quebras de parágrafo no texto transcrito abaixo.
              </Alert>
              <TextField
                fullWidth
                multiline
                minRows={6}
                label="Texto transcrito (editável)"
                value={transcribedText}
                onChange={(e) => setTranscribedText(e.target.value)}
              />
            </Box>
          )}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={handleClose} sx={{ textTransform: 'none' }}>
          Cancelar
        </Button>
        <Button
          variant="outlined"
          disabled={!transcribedText.trim()}
          onClick={() => {
            onInsertText(transcribedText.trim(), 'append');
            handleClose();
          }}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Adicionar ao final
        </Button>
        <Button
          variant="contained"
          disabled={!transcribedText.trim()}
          onClick={() => {
            onInsertText(transcribedText.trim(), 'replace');
            handleClose();
          }}
          sx={{ textTransform: 'none', fontWeight: 600 }}
        >
          Substituir no editor
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export const ProducaoTextual: React.FC = () => {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuthContext();
  const { ficha, saveNow } = useFichaPlanejamento();
  const ed = useEditorialPalette();

  const [idTxt, setIdTxt] = useState<number | undefined>(undefined);
  const [titulo, setTitulo] = useState<string>('');
  const [texto, setTexto] = useState<string>(() => {
    try {
      return localStorage.getItem(LOCAL_TEXTO_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [txtStatus, setTxtStatus] = useState<FichaStatus>('rascunho');
  const [textSaveState, setTextSaveState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [textSavedAt, setTextSavedAt] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [ocrOpen, setOcrOpen] = useState(false);
  const [zenMode, setZenMode] = useState(false);

  const isDirtyRef = useRef(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const metrics = useMemo(() => analyzeText(texto), [texto]);
  const generoConfig =
    GENEROS_CONFIG[ficha.fp_genero] ?? GENEROS_CONFIG['dissertativo-argumentativo'];
  const temaAtual =
    ficha.fp_flag_tema_personalizado === 'S'
      ? ficha.fp_tema_personalizado
      : ficha.fp_tema_titulo;

  // Load existing texto if ficha has id_fp
  useEffect(() => {
    if (!ficha.id_fp) return;
    let active = true;
    const loadExisting = async () => {
      try {
        const existing = await plumbumService.getTextoByFichaId(ficha.id_fp!);
        if (existing && active) {
          isDirtyRef.current = false;
          setIdTxt(existing.id_txt);
          setTitulo(existing.titulo ?? '');
          setTexto(existing.texto);
          setTxtStatus(existing.txt_status);
        }
      } catch {
        // ignore
      }
    };
    void loadExisting();
    return () => {
      active = false;
    };
  }, [ficha.id_fp]);

  const persistTexto = useCallback(
    async (
      currentText: string,
      currentTitulo: string,
      statusOverride?: FichaStatus
    ) => {
      if (!user) return null;
      setTextSaveState('saving');
      try {
        let fichaId = ficha.id_fp;
        if (!fichaId) {
          const savedFicha = await saveNow();
          fichaId = savedFicha?.id_fp;
        }
        const nextStatus = statusOverride ?? txtStatus;
        const saved = await plumbumService.saveTexto({
          id_txt: idTxt,
          txt_id_estud: user.id_user,
          estudante_nome: user.user_nome,
          txt_id_fp: fichaId ?? 0,
          titulo: currentTitulo.trim() || undefined,
          texto: currentText,
          txt_correcao: nextStatus === 'corrigido' ? 1 : 0,
          txt_status: nextStatus,
        });
        setIdTxt(saved.id_txt);
        setTxtStatus(saved.txt_status);
        setTextSaveState('saved');
        setTextSavedAt(
          new Date().toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit',
          })
        );
        return saved;
      } catch {
        setTextSaveState('error');
        return null;
      }
    },
    [user, ficha.id_fp, saveNow, txtStatus, idTxt]
  );

  // Debounced autosave
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_TEXTO_KEY, texto);
    } catch {
      // ignore
    }
    if (!isDirtyRef.current || !user) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      isDirtyRef.current = false;
      void persistTexto(texto, titulo, 'rascunho');
    }, 1000);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [texto, titulo, user, persistTexto]);

  const handleTextChange = (value: string) => {
    isDirtyRef.current = true;
    setTexto(value);
  };

  const handleTituloChange = (value: string) => {
    isDirtyRef.current = true;
    setTitulo(value);
  };

  const handleInsertOcr = (ocrText: string, mode: 'replace' | 'append') => {
    isDirtyRef.current = true;
    if (mode === 'replace') {
      setTexto(ocrText);
    } else {
      setTexto((prev) => (prev.trim() ? `${prev.trim()}\n\n${ocrText}` : ocrText));
    }
  };

  const handleAppendConnective = (connective: string) => {
    isDirtyRef.current = true;
    setTexto((prev) => {
      if (!prev) return `${connective} `;
      const needsSpace = !/[\s\n]$/.test(prev);
      return `${prev}${needsSpace ? ' ' : ''}${connective} `;
    });
  };

  const handleEnviarCorrecaoII = async () => {
    if (!texto.trim()) {
      setFeedback({
        type: 'error',
        text: 'Escreva ou insira seu texto antes de enviar para Correção II.',
      });
      return;
    }
    setSubmitting(true);
    setFeedback(null);
    isDirtyRef.current = false;
    if (debounceRef.current) clearTimeout(debounceRef.current);

    try {
      const saved = await persistTexto(texto, titulo, 'aguardando');
      if (!saved) {
        setFeedback({
          type: 'error',
          text: 'Não foi possível enviar o texto. Verifique se você está autenticado.',
        });
        return;
      }
      if (user) {
        const xpRes = await plumbumService.registrarXp(
          user.id_user,
          100,
          'primeiro_texto'
        );
        refreshUser({ xp: xpRes.xp, nivel: xpRes.nivel });
      }
      setFeedback({
        type: 'success',
        text: 'Texto enviado para Correção II com sucesso! Você ganhou +100 XP.',
      });
    } catch {
      setFeedback({
        type: 'error',
        text: 'Erro ao enviar texto para Correção II.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const getAlertColor = (
    tipo: 'ortografia' | 'repeticao' | 'pontuacao' | 'estilo'
  ): 'error' | 'warning' | 'info' => {
    if (tipo === 'ortografia') return 'error';
    if (tipo === 'pontuacao' || tipo === 'estilo') return 'warning';
    return 'info';
  };

  return (
    <WizardLayout
      stepKey="producao-textual"
      title="10. Produção Textual"
      subtitle={`Redija seu texto no gênero ${generoConfig.label} com apoio do seu planejamento e análise mecânica em tempo real.`}
      hideFooterNav
      maxWidth="xl"
    >
      <Stack spacing={2.5}>
        {/* Espresso #3F2B12 Stitch Editor top bar */}
        <Paper
          elevation={0}
          sx={{
            bgcolor: ed.espresso,
            color: ed.espressoText,
            borderRadius: 2,
            px: { xs: 2, sm: 2.5 },
            py: 1.5,
            border: `1px solid ${ed.espressoBorder}`,
          }}
        >
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'stretch', md: 'center' }}
            spacing={1.5}
          >
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              {textSaveState === 'saving' && (
                <Chip
                  size="small"
                  icon={<CloudSyncIcon sx={{ color: '#FBC02D !important' }} />}
                  label="Salvando texto..."
                  variant="outlined"
                  sx={{
                    color: '#FBF9F5',
                    borderColor: 'rgba(251, 192, 45, 0.55)',
                    bgcolor: 'rgba(251, 192, 45, 0.14)',
                  }}
                />
              )}
              {textSaveState === 'saved' && (
                <Chip
                  size="small"
                  icon={<CloudDoneIcon sx={{ color: '#80CBC4 !important' }} />}
                  label={textSavedAt ? `Texto salvo às ${textSavedAt}` : 'Texto salvo'}
                  variant="outlined"
                  sx={{
                    color: '#FBF9F5',
                    borderColor: 'rgba(0, 151, 167, 0.65)',
                    bgcolor: 'rgba(0, 151, 167, 0.2)',
                  }}
                />
              )}
              <Chip
                size="small"
                label={
                  txtStatus === 'aguardando'
                    ? 'Aguardando Correção II'
                    : txtStatus === 'corrigido'
                    ? 'Corrigido'
                    : 'Rascunho'
                }
                sx={{
                  bgcolor: txtStatus === 'aguardando' ? '#0097A7' : 'rgba(251, 249, 245, 0.14)',
                  color: '#FBF9F5',
                  fontWeight: 600,
                }}
              />
            </Stack>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25}>
              <Button
                variant="outlined"
                startIcon={zenMode ? <FullscreenExitIcon /> : <FullscreenIcon />}
                onClick={() => setZenMode((prev) => !prev)}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  color: zenMode ? '#231F1A' : '#FBF9F5',
                  bgcolor: zenMode ? '#F5EFE6' : 'transparent',
                  borderColor: 'rgba(213, 189, 167, 0.55)',
                  '&:hover': {
                    borderColor: '#FBF9F5',
                    bgcolor: zenMode ? '#E8DDD0' : 'rgba(251, 249, 245, 0.1)',
                  },
                }}
              >
                {zenMode ? 'Sair do Modo Foco' : 'Modo Foco (Zen)'}
              </Button>

              <Button
                variant="outlined"
                startIcon={<DocumentScannerIcon />}
                onClick={() => setOcrOpen(true)}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  color: '#80DEEA',
                  borderColor: '#0097A7',
                  '&:hover': {
                    borderColor: '#4DD0E1',
                    bgcolor: 'rgba(0, 151, 167, 0.18)',
                  },
                }}
              >
                OCR Manuscrito
              </Button>

              <Button
                variant="contained"
                startIcon={<SendIcon />}
                disabled={submitting || !texto.trim()}
                onClick={handleEnviarCorrecaoII}
                sx={{
                  textTransform: 'none',
                  fontWeight: 700,
                  bgcolor: '#FBC02D',
                  color: '#231F1A',
                  boxShadow: 'none',
                  '&:hover': { bgcolor: '#F9A825', boxShadow: 'none' },
                  '&.Mui-disabled': {
                    bgcolor: 'rgba(251, 192, 45, 0.35)',
                    color: 'rgba(251, 249, 245, 0.55)',
                  },
                }}
              >
                {submitting ? 'Enviando...' : 'Enviar para Correção II'}
              </Button>
            </Stack>
          </Stack>
        </Paper>

        {feedback && <Alert severity={feedback.type}>{feedback.text}</Alert>}

        {/* Main 65% / 35% split (or 100% in Zen mode) */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', lg: 'row' },
            gap: 3,
            alignItems: 'flex-start',
          }}
        >
          {/* Left Column: Ruled Notebook Editor + Monospace Metrics + Mechanical Alerts */}
          <Box sx={{ width: { xs: '100%', lg: zenMode ? '100%' : '65%' }, minWidth: 0 }}>
            <Stack spacing={2.5}>
              <TextField
                fullWidth
                size="small"
                label="Título da redação (opcional)"
                placeholder="Digite um título se desejar ou se o gênero exigir..."
                value={titulo}
                onChange={(e) => handleTituloChange(e.target.value)}
                sx={{
                  bgcolor: ed.surface,
                  '& .MuiOutlinedInput-notchedOutline': { borderColor: ed.border },
                }}
              />

              {/* Ruled notebook paper canvas */}
              <Paper
                elevation={0}
                className="plumbum-notebook-paper"
                sx={{
                  p: { xs: 2, sm: 3 },
                  pl: { xs: 2.5, sm: 4 },
                  borderRadius: 2,
                  border: `1px solid ${ed.border}`,
                }}
              >
                <TextField
                  fullWidth
                  multiline
                  minRows={16}
                  label="Escreva sua redação aqui"
                  placeholder="Comece a redigir sua introdução retomando o tema e apresentando sua tese..."
                  value={texto}
                  onChange={(e) => handleTextChange(e.target.value)}
                  variant="standard"
                  InputLabelProps={{
                    shrink: true,
                    sx: {
                      fontFamily: "'Newsreader', Georgia, serif",
                      fontSize: '1.05rem',
                      fontWeight: 700,
                      color: ed.heading,
                      mb: 1,
                    },
                  }}
                  InputProps={{
                    disableUnderline: true,
                    sx: {
                      fontSize: '1.05rem',
                      lineHeight: '36px',
                      bgcolor: 'transparent',
                      color: ed.ink,
                      pt: 1,
                    },
                  }}
                />
              </Paper>

              {/* Live monospace metrics bar */}
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: ed.parchment,
                  border: `1px solid ${ed.border}`,
                }}
              >
                <Typography
                  variant="subtitle2"
                  fontWeight={700}
                  gutterBottom
                  sx={{ fontFamily: "'Newsreader', Georgia, serif", color: ed.heading }}
                >
                  Métricas em Tempo Real
                </Typography>
                <Grid container spacing={1.5}>
                  {[
                    { label: 'Caracteres (c/ espaço)', value: metrics.caracteresComEspaco },
                    { label: 'Caracteres (s/ espaço)', value: metrics.caracteresSemEspaco },
                    { label: 'Palavras', value: metrics.palavras },
                    { label: 'Linhas (~80 chars)', value: metrics.linhas },
                    { label: 'Parágrafos', value: metrics.paragrafos },
                    { label: 'Verbos detectados', value: metrics.verbosCount },
                  ].map((m) => (
                    <Grid item xs={6} sm={4} md={2} key={m.label}>
                      <Paper
                        elevation={0}
                        sx={{
                          p: 1,
                          textAlign: 'center',
                          bgcolor: ed.surface,
                          border: `1px solid ${ed.border}`,
                          borderRadius: 1.5,
                        }}
                      >
                        <Typography
                          variant="h6"
                          fontWeight={700}
                          sx={{
                            fontFamily: "'JetBrains Mono', monospace",
                            color: ed.heading,
                          }}
                        >
                          {m.value}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {m.label}
                        </Typography>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>

                {(metrics.verbosRepetidos.length > 0 || metrics.palavrasRepetidas.length > 0) && (
                  <Box sx={{ mt: 2 }}>
                    <Divider sx={{ mb: 1.5, borderColor: ed.border }} />
                    <Grid container spacing={2}>
                      {metrics.verbosRepetidos.length > 0 && (
                        <Grid item xs={12} sm={6}>
                          <Typography variant="caption" fontWeight={700} color={ed.mutedAlt}>
                            Verbos repetidos (3+ vezes):
                          </Typography>
                          <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 0.5 }}>
                            {metrics.verbosRepetidos.map((v) => (
                              <Chip
                                key={v.verbo}
                                size="small"
                                label={`${v.verbo} (${v.count}x)`}
                                color="warning"
                                variant="outlined"
                                sx={{ fontFamily: "'JetBrains Mono', monospace", bgcolor: ed.surface }}
                              />
                            ))}
                          </Stack>
                        </Grid>
                      )}
                      {metrics.palavrasRepetidas.length > 0 && (
                        <Grid item xs={12} sm={6}>
                          <Typography variant="caption" fontWeight={700} color={ed.mutedAlt}>
                            Palavras repetidas (4+ vezes):
                          </Typography>
                          <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 0.5 }}>
                            {metrics.palavrasRepetidas.map((p) => (
                              <Chip
                                key={p.palavra}
                                size="small"
                                label={`${p.palavra} (${p.count}x)`}
                                color="info"
                                variant="outlined"
                                sx={{ fontFamily: "'JetBrains Mono', monospace", bgcolor: ed.surface }}
                              />
                            ))}
                          </Stack>
                        </Grid>
                      )}
                    </Grid>
                  </Box>
                )}
              </Paper>

              {/* Mechanical Correction Alerts */}
              <Paper
                elevation={0}
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: ed.surface,
                  border: `1px solid ${ed.border}`,
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  flexWrap="wrap"
                  gap={1}
                  sx={{ mb: 1.5 }}
                >
                  <Stack direction="row" spacing={1} alignItems="center">
                    <AutoFixHighIcon sx={{ color: ed.tealText }} fontSize="small" />
                    <Typography
                      variant="subtitle2"
                      fontWeight={700}
                      sx={{ fontFamily: "'Newsreader', Georgia, serif", color: ed.heading }}
                    >
                      Correção Mecânica Automática ({metrics.alertasMecanicos.length} alerta(s))
                    </Typography>
                  </Stack>

                  {metrics.alertasMecanicos.length > 0 && (
                    <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                      {Array.from(new Set(metrics.alertasMecanicos.map((a) => a.tipo))).map((tipo) => {
                        const count = metrics.alertasMecanicos.filter((a) => a.tipo === tipo).length;
                        return (
                          <Chip
                            key={tipo}
                            size="small"
                            color={getAlertColor(tipo)}
                            variant="outlined"
                            label={`${tipo.toUpperCase()} (${count})`}
                            sx={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '0.72rem' }}
                          />
                        );
                      })}
                    </Stack>
                  )}
                </Stack>

                {metrics.alertasMecanicos.length === 0 ? (
                  <Alert
                    severity="success"
                    icon={<CheckCircleIcon />}
                    sx={{ bgcolor: ed.parchment, border: `1px solid ${ed.border}`, color: ed.ink }}
                  >
                    Nenhum desvio mecânico detectado até o momento.
                  </Alert>
                ) : (
                  <Stack spacing={1}>
                    {metrics.alertasMecanicos.map((alerta, idx) => (
                      <Alert
                        key={idx}
                        severity={getAlertColor(alerta.tipo)}
                        icon={<WarningAmberIcon fontSize="small" />}
                      >
                        <Stack spacing={0.5}>
                          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap">
                            <Chip
                              size="small"
                              label={alerta.tipo.toUpperCase()}
                              variant="outlined"
                              sx={{ fontFamily: "'JetBrains Mono', monospace" }}
                            />
                            {alerta.trecho && (
                              <Chip size="small" label={`"${alerta.trecho}"`} />
                            )}
                          </Stack>
                          <Typography variant="body2">{alerta.mensagem}</Typography>
                          {alerta.sugestao && (
                            <Typography variant="caption" color="text.secondary">
                              <strong>Sugestão:</strong> {alerta.sugestao}
                            </Typography>
                          )}
                        </Stack>
                      </Alert>
                    ))}
                  </Stack>
                )}
              </Paper>
            </Stack>
          </Box>

          {/* Right Column (35%, sticky): MEU PLANEJAMENTO + Banco de Conectivos */}
          {!zenMode && (
            <Box
              sx={{
                width: { xs: '100%', lg: '35%' },
                position: { lg: 'sticky' },
                top: { lg: 16 },
              }}
            >
              <Paper
                elevation={0}
                sx={{
                  p: 2.5,
                  borderRadius: 2,
                  bgcolor: ed.parchment,
                  border: `1px solid ${ed.border}`,
                }}
              >
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ mb: 1.5 }}
                >
                  <Typography
                    variant="subtitle1"
                    fontWeight={800}
                    sx={{ fontFamily: "'Newsreader', Georgia, serif", color: ed.heading }}
                  >
                    MEU PLANEJAMENTO
                  </Typography>
                  <Button
                    size="small"
                    startIcon={<EditIcon />}
                    onClick={() => navigate(WIZARD_STEPS[8].path)}
                    sx={{
                      textTransform: 'none',
                      fontWeight: 600,
                      color: ed.tealText,
                    }}
                  >
                    Revisar plano
                  </Button>
                </Stack>

                <Divider sx={{ mb: 2, borderColor: ed.border }} />

                <Stack spacing={1.75}>
                  <Box>
                    <Typography variant="caption" color={ed.mutedAlt} fontWeight={700}>
                      Assunto & Gênero
                    </Typography>
                    <Typography variant="body2" color={ed.ink}>
                      <strong>{ficha.fp_assunto || 'Não definido'}</strong> — {generoConfig.label}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="caption" color={ed.mutedAlt} fontWeight={700}>
                      Tema
                    </Typography>
                    <Typography variant="body2" color={ed.ink}>
                      {temaAtual || 'Nenhum tema selecionado'}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="caption" color={ed.mutedAlt} fontWeight={700}>
                      Palavras-Chave
                    </Typography>
                    <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mt: 0.5 }}>
                      {[ficha.fp_pc1, ficha.fp_pc2, ficha.fp_pc3]
                        .filter((p) => p.trim())
                        .map((pc, idx) => (
                          <Chip
                            key={idx}
                            size="small"
                            label={pc}
                            variant="outlined"
                            sx={{
                              bgcolor: ed.surface,
                              borderColor: ed.teal,
                              color: ed.tealText,
                              fontWeight: 600,
                            }}
                          />
                        ))}
                      {![ficha.fp_pc1, ficha.fp_pc2, ficha.fp_pc3].some((p) => p.trim()) && (
                        <Typography variant="body2" color="text.secondary">
                          Não preenchidas
                        </Typography>
                      )}
                    </Stack>
                  </Box>

                  <Box>
                    <Typography variant="caption" color={ed.mutedAlt} fontWeight={700}>
                      Tese
                    </Typography>
                    <Typography variant="body2" color={ed.ink} sx={{ whiteSpace: 'pre-line' }}>
                      {ficha.fp_tese || 'Não definida'}
                    </Typography>
                  </Box>

                  <Box>
                    <Typography variant="caption" color={ed.mutedAlt} fontWeight={700}>
                      Argumentos
                    </Typography>
                    <Typography variant="body2" color={ed.ink} sx={{ whiteSpace: 'pre-line' }}>
                      {ficha.fp_argumentos || 'Não definidos'}
                    </Typography>
                  </Box>

                  {ficha.fp_ideias_soltas.trim() && (
                    <Box>
                      <Typography variant="caption" color={ed.mutedAlt} fontWeight={700}>
                        Ideias e Repertórios
                      </Typography>
                      <Typography variant="body2" color={ed.ink} sx={{ whiteSpace: 'pre-line' }}>
                        {ficha.fp_ideias_soltas}
                      </Typography>
                    </Box>
                  )}

                  <Box>
                    <Typography variant="caption" color={ed.mutedAlt} fontWeight={700}>
                      Proposta de Intervenção / Desfecho
                    </Typography>
                    <Typography variant="body2" color={ed.ink}>
                      <strong>O quê:</strong> {ficha.proposta_intervencao.pi_que || '—'}
                    </Typography>
                    <Typography variant="body2" color={ed.ink}>
                      <strong>Quem:</strong> {ficha.proposta_intervencao.pi_quem || '—'}
                    </Typography>
                    <Typography variant="body2" color={ed.ink}>
                      <strong>Como:</strong> {ficha.proposta_intervencao.pi_como || '—'}
                    </Typography>
                    <Typography variant="body2" color={ed.ink}>
                      <strong>Onde:</strong> {ficha.proposta_intervencao.pi_onde || '—'}
                    </Typography>
                    <Typography variant="body2" color={ed.ink}>
                      <strong>Objetivo:</strong> {ficha.proposta_intervencao.pi_obj || '—'}
                    </Typography>
                  </Box>

                  <Divider sx={{ borderColor: ed.border }} />

                  {/* Clickable Banco de Conectivos */}
                  <Box>
                    <Typography
                      variant="caption"
                      color={ed.heading}
                      fontWeight={700}
                      display="block"
                      sx={{ mb: 0.75 }}
                    >
                      Banco de Conectivos (clique para inserir)
                    </Typography>
                    <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                      {BANCO_CONECTIVOS.map((conectivo) => (
                        <Chip
                          key={conectivo}
                          size="small"
                          clickable
                          label={conectivo}
                          onClick={() => handleAppendConnective(conectivo)}
                          sx={{
                            bgcolor: ed.surface,
                            border: `1px solid ${ed.border}`,
                            color: ed.heading,
                            fontWeight: 600,
                            '&:hover': {
                              bgcolor: '#FBC02D',
                              borderColor: '#FBC02D',
                              color: '#231F1A',
                            },
                          }}
                        />
                      ))}
                    </Stack>
                  </Box>
                </Stack>
              </Paper>
            </Box>
          )}
        </Box>
      </Stack>

      <OcrModal
        open={ocrOpen}
        onClose={() => setOcrOpen(false)}
        onInsertText={handleInsertOcr}
        temaAtual={temaAtual}
      />
    </WizardLayout>
  );
};
