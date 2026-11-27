import React, { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Collapse,
  Container,
  Divider,
  Drawer,
  IconButton,
  LinearProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  Step,
  StepButton,
  Stepper,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CloseIcon from '@mui/icons-material/Close';
import CloudDoneIcon from '@mui/icons-material/CloudDone';
import CloudSyncIcon from '@mui/icons-material/CloudSync';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import HomeIcon from '@mui/icons-material/Home';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import SendIcon from '@mui/icons-material/Send';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../../shared/components/Navbar';
import { Rodape } from '../../shared/components/Rodape';
import { useFichaPlanejamento } from '../../shared/contexts/FichaPlanejamentoContext';
import { useEditorialPalette } from '../../shared/themes';
import {
  DICAS_PEDAGOGICAS,
  EtapaPlanejamento,
  GENEROS_CONFIG,
} from '../../shared/utils/fichaValidation';

export interface WizardStepDef {
  key: EtapaPlanejamento;
  label: string;
  shortLabel: string;
  path: string;
}

export const WIZARD_STEPS: WizardStepDef[] = [
  {
    key: 'assunto',
    label: 'Assunto',
    shortLabel: '1. Assunto',
    path: '/new/ficha-planejamento/assunto',
  },
  {
    key: 'tema',
    label: 'Tema',
    shortLabel: '2. Tema',
    path: '/new/ficha-planejamento/assunto/tema',
  },
  {
    key: 'textos-motivadores',
    label: 'Textos Motivadores',
    shortLabel: '3. Motivadores',
    path: '/new/ficha-planejamento/assunto/tema/textos-motivadores',
  },
  {
    key: 'palavras-chave',
    label: 'Palavras-Chave',
    shortLabel: '4. Palavras-Chave',
    path: '/new/ficha-planejamento/assunto/tema/textos-motivadores/palavras-chave',
  },
  {
    key: 'tese',
    label: 'Tese',
    shortLabel: '5. Tese',
    path: '/new/ficha-planejamento/assunto/tema/textos-motivadores/palavras-chave/tese',
  },
  {
    key: 'argumentos',
    label: 'Argumentos',
    shortLabel: '6. Argumentos',
    path: '/new/ficha-planejamento/assunto/tema/textos-motivadores/palavras-chave/tese/argumentos',
  },
  {
    key: 'lista-ideias',
    label: 'Lista de Ideias',
    shortLabel: '7. Ideias',
    path: '/new/ficha-planejamento/assunto/tema/textos-motivadores/palavras-chave/tese/argumentos/lista-ideias',
  },
  {
    key: 'intervencao',
    label: 'Proposta de Intervenção',
    shortLabel: '8. Intervenção',
    path: '/new/ficha-planejamento/assunto/tema/textos-motivadores/palavras-chave/tese/argumentos/lista-ideias/intervencao',
  },
  {
    key: 'resumo',
    label: 'Resumo',
    shortLabel: '9. Resumo',
    path: '/new/ficha-planejamento/assunto/tema/textos-motivadores/palavras-chave/tese/argumentos/lista-ideias/intervencao/resumo',
  },
  {
    key: 'producao-textual',
    label: 'Produção Textual',
    shortLabel: '10. Texto',
    path: '/new/ficha-planejamento/assunto/tema/textos-motivadores/palavras-chave/tese/argumentos/lista-ideias/intervencao/producaotextual',
  },
];

interface WizardLayoutProps {
  stepKey: EtapaPlanejamento;
  title: string;
  subtitle?: string;
  backPath?: string;
  nextPath?: string;
  nextLabel?: string;
  nextDisabled?: boolean;
  onBeforeNext?: () => Promise<boolean> | boolean;
  hideFooterNav?: boolean;
  maxWidth?: 'md' | 'lg' | 'xl';
  children: React.ReactNode;
}

interface AiMessage {
  role: 'assistant' | 'user';
  text: string;
}

export const WizardLayout: React.FC<WizardLayoutProps> = ({
  stepKey,
  title,
  subtitle,
  backPath,
  nextPath,
  nextLabel = 'Próximo',
  nextDisabled = false,
  onBeforeNext,
  hideFooterNav = false,
  maxWidth = 'lg',
  children,
}) => {
  const navigate = useNavigate();
  const { ficha, saveStatus, lastSavedAt } = useFichaPlanejamento();
  const ed = useEditorialPalette();

  const [dicaOpen, setDicaOpen] = useState(true);
  const [aiOpen, setAiOpen] = useState(false);
  const [aiInput, setAiInput] = useState('');
  const [aiMessages, setAiMessages] = useState<AiMessage[]>([]);

  const activeStepIndex = useMemo(
    () => Math.max(0, WIZARD_STEPS.findIndex((s) => s.key === stepKey)),
    [stepKey]
  );

  const progressPercent = Math.round(((activeStepIndex + 1) / WIZARD_STEPS.length) * 100);
  const dica = DICAS_PEDAGOGICAS[stepKey];
  const generoConfig =
    GENEROS_CONFIG[ficha.fp_genero] ?? GENEROS_CONFIG['dissertativo-argumentativo'];
  const dicaGenero = generoConfig.dicasEtapas[stepKey];

  const resolvedBackPath =
    backPath ?? (activeStepIndex > 0 ? WIZARD_STEPS[activeStepIndex - 1].path : undefined);
  const resolvedNextPath =
    nextPath ??
    (activeStepIndex < WIZARD_STEPS.length - 1
      ? WIZARD_STEPS[activeStepIndex + 1].path
      : undefined);

  const handleNext = async () => {
    if (onBeforeNext) {
      const ok = await onBeforeNext();
      if (!ok) return;
    }
    if (resolvedNextPath) {
      navigate(resolvedNextPath);
    }
  };

  const buildContextualFeedback = (promptText: string): string => {
    const lower = promptText.toLowerCase();
    const temaAtual =
      ficha.fp_flag_tema_personalizado === 'S'
        ? ficha.fp_tema_personalizado
        : ficha.fp_tema_titulo;

    if (lower.includes('conectivo')) {
      return (
        'Conectivos recomendados para esta etapa:\n' +
        '• Introdução de argumento: "Em primeira análise", "Sob essa ótica", "Convém destacar".\n' +
        '• Continuidade/adição: "Ademais", "Outrossim", "Somado a isso".\n' +
        '• Oposição: "Contudo", "Entretanto", "Todavia".\n' +
        '• Conclusão/intervenção: "Portanto", "Diante do exposto", "Logo".'
      );
    }

    if (lower.includes('gênero') || lower.includes('genero')) {
      return (
        `Você está escrevendo no gênero **${generoConfig.label}**. ` +
        `${generoConfig.description} ` +
        (dicaGenero ? `Dica específica para esta etapa: ${dicaGenero}` : '')
      );
    }

    if (lower.includes('coerência') || lower.includes('coerencia')) {
      const checks: string[] = [];
      checks.push(
        ficha.fp_assunto.trim()
          ? `✔ Assunto: "${ficha.fp_assunto}"`
          : '⚠ Assunto ainda não preenchido.'
      );
      checks.push(
        temaAtual.trim() ? `✔ Tema: "${temaAtual}"` : '⚠ Tema ainda não definido.'
      );
      checks.push(
        ficha.fp_tese.trim().length >= 15
          ? '✔ Tese estruturada.'
          : '⚠ Tese precisa de pelo menos 15 caracteres com posicionamento claro.'
      );
      checks.push(
        ficha.fp_argumentos.trim().length >= 20
          ? '✔ Argumentos registrados.'
          : '⚠ Desenvolva os argumentos com pelo menos 20 caracteres.'
      );
      return `Verificação rápida de coerência do seu plano:\n${checks.join('\n')}`;
    }

    // Análise da etapa atual
    switch (stepKey) {
      case 'assunto':
        return ficha.fp_assunto.trim()
          ? `Seu assunto atual é "${ficha.fp_assunto}" no gênero ${generoConfig.label}. Ótimo ponto de partida! Na próxima etapa, afunile para um recorte problemático específico.`
          : 'Comece escolhendo uma grande área (ex.: Educação, Saúde Pública, Tecnologia) e confirme o gênero textual desejado.';
      case 'tema':
        return temaAtual.trim()
          ? `Tema definido: "${temaAtual}". Identifique os termos nucleares do tema para evitar tangenciamento.`
          : 'Escolha um tema da plataforma/turma (que garante correção do professor) ou digite um tema personalizado completo.';
      case 'palavras-chave': {
        const pcs = [ficha.fp_pc1, ficha.fp_pc2, ficha.fp_pc3].filter((p) => p.trim());
        return pcs.length >= 2
          ? `Você já definiu ${pcs.length} palavra(s)-chave (${pcs.join(', ')}). Tente retomar esses conceitos e seus sinônimos em todos os parágrafos.`
          : 'Preencha pelo menos 2 palavras-chave centrais extraídas do tema para manter o foco discursivo.';
      }
      case 'tese':
        return ficha.fp_tese.trim().length >= 15
          ? `Sua tese tem ${ficha.fp_tese.trim().length} caracteres. Verifique se ela responde diretamente ao problema do tema e antecipa seus dois argumentos.`
          : 'Escreva uma frase afirmativa clara (mínimo 15 caracteres) indicando sua posição e as principais causas ou consequências do problema.';
      case 'argumentos':
        return ficha.fp_argumentos.trim().length >= 20
          ? 'Seus argumentos estão registrados! Certifique-se de que cada bloco tenha uma ideia principal e um repertório (dado, lei, fato histórico ou citação).'
          : 'Estruture dois eixos argumentativos (D1 e D2) com pelo menos 20 caracteres no total, ligados diretamente à sua tese.';
      case 'intervencao':
        return generoConfig.requerIntervencao
          ? 'No Dissertativo-Argumentativo (ENEM), preencha O quê (ação), Quem (agente), Como (meio/modo) e Objetivo (finalidade), além de Onde se aplicável.'
          : `Para ${generoConfig.label}, a proposta de intervenção formal é opcional, mas você pode registrar um encaminhamento final.`;
      default:
        return `${dica.dicaPrincipal} ${dicaGenero ? `(${dicaGenero})` : ''}`;
    }
  };

  const handleSendAi = (customPrompt?: string) => {
    const prompt = (customPrompt ?? aiInput).trim();
    if (!prompt) return;
    const reply = buildContextualFeedback(prompt);
    setAiMessages((prev) => [
      ...prev,
      { role: 'user', text: prompt },
      { role: 'assistant', text: reply },
    ]);
    if (!customPrompt) setAiInput('');
  };

  const renderSaveChip = () => {
    if (saveStatus === 'saving') {
      return (
        <Chip
          size="small"
          icon={<CloudSyncIcon sx={{ color: '#FBC02D !important' }} />}
          label="Salvando..."
          variant="outlined"
          sx={{
            color: '#FBF9F5',
            borderColor: 'rgba(251, 192, 45, 0.5)',
            bgcolor: 'rgba(251, 192, 45, 0.12)',
          }}
        />
      );
    }
    if (saveStatus === 'saved') {
      return (
        <Chip
          size="small"
          icon={<CloudDoneIcon sx={{ color: '#80CBC4 !important' }} />}
          label={lastSavedAt ? `Salvo às ${lastSavedAt}` : 'Salvo'}
          variant="outlined"
          sx={{
            color: '#FBF9F5',
            borderColor: 'rgba(0, 151, 167, 0.6)',
            bgcolor: 'rgba(0, 151, 167, 0.18)',
          }}
        />
      );
    }
    if (saveStatus === 'error') {
      return (
        <Chip
          size="small"
          icon={<ErrorOutlineIcon sx={{ color: '#FFAB91 !important' }} />}
          label="Erro ao salvar"
          variant="outlined"
          sx={{
            color: '#FFCCBC',
            borderColor: 'rgba(255, 138, 101, 0.6)',
            bgcolor: 'rgba(211, 47, 47, 0.2)',
          }}
        />
      );
    }
    return (
      <Chip
        size="small"
        label="Rascunho automático"
        variant="outlined"
        sx={{
          color: '#E6D7C3',
          borderColor: 'rgba(213, 189, 167, 0.45)',
        }}
      />
    );
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: ed.bg }}>
      <Navbar />

      {/* Espresso contextual top bar */}
      <Box
        sx={{
          bgcolor: ed.espresso,
          color: ed.espressoText,
          borderBottom: `2px solid ${ed.border}`,
          py: 1.25,
        }}
      >
        <Container maxWidth={maxWidth}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', md: 'center' }}
            spacing={1.5}
          >
            <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
              <Button
                startIcon={<HomeIcon />}
                variant="text"
                size="small"
                onClick={() => navigate('/new')}
                sx={{
                  textTransform: 'none',
                  fontWeight: 600,
                  color: '#FBF9F5',
                  '&:hover': { bgcolor: 'rgba(251, 249, 245, 0.1)' },
                }}
              >
                Voltar ao Portal do Estudante
              </Button>
              <Divider orientation="vertical" flexItem sx={{ borderColor: 'rgba(213, 189, 167, 0.35)' }} />
              <Typography
                variant="caption"
                sx={{
                  fontFamily: "'JetBrains Mono', monospace",
                  color: '#FBC02D',
                  fontWeight: 600,
                  letterSpacing: 0.3,
                }}
              >
                Etapa {activeStepIndex + 1}/{WIZARD_STEPS.length} • {WIZARD_STEPS[activeStepIndex]?.label}
              </Typography>
            </Stack>

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
              <Chip
                size="small"
                label={generoConfig.label}
                sx={{
                  bgcolor: '#0097A7',
                  color: '#FFFFFF',
                  fontWeight: 600,
                }}
              />
              {renderSaveChip()}
              <Tooltip title="Abrir Assistente IA Pedagógico">
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<AutoAwesomeIcon />}
                  onClick={() => setAiOpen(true)}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 600,
                    color: '#FBC02D',
                    borderColor: 'rgba(251, 192, 45, 0.65)',
                    '&:hover': {
                      borderColor: '#FBC02D',
                      bgcolor: 'rgba(251, 192, 45, 0.12)',
                    },
                  }}
                >
                  Assistente IA
                </Button>
              </Tooltip>
            </Stack>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth={maxWidth} sx={{ py: 3, flex: 1 }}>
        {/* Stepper & progress */}
        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 2.5,
            borderRadius: 2,
            bgcolor: ed.surface,
            border: `1px solid ${ed.border}`,
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
            <Typography variant="caption" color={ed.mutedAlt} fontWeight={600}>
              Etapa {activeStepIndex + 1} de {WIZARD_STEPS.length} — {WIZARD_STEPS[activeStepIndex]?.label}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                fontFamily: "'JetBrains Mono', monospace",
                color: ed.tealText,
                fontWeight: 700,
              }}
            >
              {progressPercent}%
            </Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={progressPercent}
            sx={{
              height: 6,
              borderRadius: 3,
              mb: 2,
              bgcolor: ed.parchment,
              '& .MuiLinearProgress-bar': {
                bgcolor: ed.gold,
                borderRadius: 3,
              },
            }}
          />
          <Box sx={{ overflowX: 'auto', pb: 0.5 }}>
            <Stepper
              nonLinear
              activeStep={activeStepIndex}
              alternativeLabel
              sx={{
                minWidth: 720,
                '& .MuiStepIcon-root.Mui-active': { color: ed.heading },
                '& .MuiStepIcon-root.Mui-completed': { color: ed.teal },
              }}
            >
              {WIZARD_STEPS.map((step) => (
                <Step key={step.key}>
                  <StepButton onClick={() => navigate(step.path)}>
                    <Typography
                      variant="caption"
                      fontWeight={step.key === stepKey ? 700 : 500}
                      color={step.key === stepKey ? ed.heading : 'text.secondary'}
                    >
                      {step.shortLabel}
                    </Typography>
                  </StepButton>
                </Step>
              ))}
            </Stepper>
          </Box>
        </Paper>

        {/* Collapsible Pedagogical Tip */}
        {dica && (
          <Paper
            elevation={0}
            sx={{
              mb: 2.5,
              borderRadius: 2,
              border: `1px solid ${ed.border}`,
              borderLeft: `4px solid ${ed.gold}`,
              bgcolor: ed.parchment,
              overflow: 'hidden',
            }}
          >
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{ px: 2, py: 1.25, cursor: 'pointer' }}
              onClick={() => setDicaOpen((prev) => !prev)}
            >
              <Stack direction="row" spacing={1} alignItems="center">
                <LightbulbIcon sx={{ color: ed.goldText }} fontSize="small" />
                <Typography
                  variant="subtitle2"
                  fontWeight={700}
                  sx={{ fontFamily: "'Newsreader', Georgia, serif", fontSize: '1.02rem', color: ed.heading }}
                >
                  Dica Pedagógica — {dica.titulo}
                </Typography>
              </Stack>
              <IconButton size="small" aria-label="Alternar dica pedagógica" sx={{ color: ed.heading }}>
                {dicaOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              </IconButton>
            </Stack>

            <Collapse in={dicaOpen}>
              <Divider sx={{ borderColor: ed.border }} />
              <Box sx={{ p: 2 }}>
                <Typography variant="body2" color={ed.mutedBody} sx={{ mb: 1.25 }}>
                  {dica.descricao}
                </Typography>
                <Alert
                  severity="info"
                  sx={{
                    mb: 1.5,
                    bgcolor: ed.surface,
                    color: ed.ink,
                    border: `1px solid ${ed.border}`,
                    '& .MuiAlert-icon': { color: ed.tealText },
                  }}
                >
                  <strong>Dica principal:</strong> {dica.dicaPrincipal}
                  {dicaGenero && (
                    <Box sx={{ mt: 0.5 }}>
                      <strong>Para {generoConfig.label}:</strong> {dicaGenero}
                    </Box>
                  )}
                </Alert>

                {dica.exemplos.length > 0 && (
                  <Box sx={{ mb: 1.5 }}>
                    <Typography variant="caption" fontWeight={700} color={ed.mutedAlt}>
                      Exemplos:
                    </Typography>
                    <Stack spacing={0.5} sx={{ mt: 0.5 }}>
                      {dica.exemplos.map((ex, idx) => (
                        <Typography key={idx} variant="body2" sx={{ pl: 1.25, borderLeft: `3px solid ${ed.gold}`, color: ed.ink }}>
                          {ex}
                        </Typography>
                      ))}
                    </Stack>
                  </Box>
                )}

                {dica.checklist.length > 0 && (
                  <Box>
                    <Typography variant="caption" fontWeight={700} color={ed.mutedAlt}>
                      Checklist da etapa:
                    </Typography>
                    <List dense disablePadding sx={{ mt: 0.5 }}>
                      {dica.checklist.map((item, idx) => (
                        <ListItem key={idx} disableGutters sx={{ py: 0.25 }}>
                          <ListItemIcon sx={{ minWidth: 26 }}>
                            <CheckCircleOutlineIcon fontSize="small" sx={{ color: ed.tealText }} />
                          </ListItemIcon>
                          <ListItemText
                            primary={item}
                            primaryTypographyProps={{ variant: 'body2', color: ed.ink }}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </Box>
                )}
              </Box>
            </Collapse>
          </Paper>
        )}

        {/* Main Step Content */}
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, md: 3.5 },
            borderRadius: 2,
            bgcolor: ed.surface,
            border: `1px solid ${ed.border}`,
          }}
        >
          <Box sx={{ mb: 2.5 }}>
            <Typography
              variant="h5"
              fontWeight={700}
              gutterBottom
              sx={{
                fontFamily: "'Newsreader', Georgia, serif",
                color: ed.heading,
              }}
            >
              {title}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="text.secondary">
                {subtitle}
              </Typography>
            )}
          </Box>

          {children}

          {!hideFooterNav && (
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mt: 4, pt: 2.5, borderTop: `1px solid ${ed.border}` }}
            >
              {resolvedBackPath ? (
                <Button
                  variant="outlined"
                  startIcon={<ArrowBackIcon />}
                  onClick={() => navigate(resolvedBackPath)}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 600,
                    color: ed.heading,
                    borderColor: ed.border,
                    '&:hover': { borderColor: ed.heading, bgcolor: ed.parchment },
                  }}
                >
                  Voltar
                </Button>
              ) : (
                <Box />
              )}

              {resolvedNextPath && (
                <Button
                  variant="contained"
                  endIcon={<ArrowForwardIcon />}
                  disabled={nextDisabled}
                  onClick={handleNext}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 700,
                    px: 3,
                    bgcolor: '#FBC02D',
                    color: '#231F1A',
                    boxShadow: 'none',
                    '&:hover': { bgcolor: '#F9A825', boxShadow: 'none' },
                  }}
                >
                  {nextLabel}
                </Button>
              )}
            </Stack>
          )}
        </Paper>
      </Container>

      <Rodape />

      {/* Assistente IA Pedagógico Drawer */}
      <Drawer
        anchor="right"
        open={aiOpen}
        onClose={() => setAiOpen(false)}
        PaperProps={{ sx: { width: { xs: '100%', sm: 400 }, p: 2.5, display: 'flex', flexDirection: 'column' } }}
      >
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
          <Stack direction="row" spacing={1} alignItems="center">
            <AutoAwesomeIcon color="secondary" />
            <Typography variant="h6" fontWeight={700}>
              Assistente IA Pedagógico
            </Typography>
          </Stack>
          <IconButton onClick={() => setAiOpen(false)} aria-label="Fechar assistente">
            <CloseIcon />
          </IconButton>
        </Stack>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Receba feedback contextual para a etapa <strong>{WIZARD_STEPS[activeStepIndex]?.label}</strong> no gênero{' '}
          <strong>{generoConfig.label}</strong>.
        </Typography>

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
          {[
            'Analisar minha etapa atual',
            'Sugerir conectivos',
            'Verificar coerência do plano',
            'Dicas do gênero',
          ].map((quickPrompt) => (
            <Chip
              key={quickPrompt}
              label={quickPrompt}
              size="small"
              clickable
              color="secondary"
              variant="outlined"
              onClick={() => handleSendAi(quickPrompt)}
            />
          ))}
        </Stack>

        <Divider sx={{ mb: 2 }} />

        <Box sx={{ flex: 1, overflowY: 'auto', mb: 2 }}>
          {aiMessages.length === 0 ? (
            <Alert severity="info">
              Clique em uma das sugestões acima ou faça uma pergunta sobre sua redação e planejamento.
            </Alert>
          ) : (
            <Stack spacing={1.5}>
              {aiMessages.map((msg, idx) => (
                <Paper
                  key={idx}
                  elevation={0}
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: msg.role === 'user' ? 'primary.main' : 'action.hover',
                    color: msg.role === 'user' ? 'primary.contrastText' : 'text.primary',
                    alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '92%',
                  }}
                >
                  <Typography variant="caption" fontWeight={700} color="text.secondary" display="block" sx={{ mb: 0.5 }}>
                    {msg.role === 'user' ? 'Você' : 'Assistente Plumbum'}
                  </Typography>
                  <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                    {msg.text}
                  </Typography>
                </Paper>
              ))}
            </Stack>
          )}
        </Box>

        <Stack direction="row" spacing={1}>
          <TextField
            fullWidth
            size="small"
            placeholder="Pergunte sobre tese, argumentos, conectivos..."
            value={aiInput}
            onChange={(e) => setAiInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSendAi();
              }
            }}
          />
          <IconButton color="primary" onClick={() => handleSendAi()} aria-label="Enviar pergunta">
            <SendIcon />
          </IconButton>
        </Stack>
      </Drawer>
    </Box>
  );
};
