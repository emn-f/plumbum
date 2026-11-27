import React, { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  Grid,
  LinearProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import EditNoteIcon from '@mui/icons-material/EditNote';
import ErrorIcon from '@mui/icons-material/Error';
import SendIcon from '@mui/icons-material/Send';
import { useNavigate } from 'react-router-dom';
import { FichaPlanejamento } from '../../shared/types/models';
import { useAuthContext } from '../../shared/contexts/AuthContext';
import { useFichaPlanejamento } from '../../shared/contexts/FichaPlanejamentoContext';
import { useEditorialPalette } from '../../shared/themes';
import { plumbumService } from '../../shared/services/api/plumbumService';
import {
  analisarPlanejamento,
  GENEROS_CONFIG,
} from '../../shared/utils/fichaValidation';
import { WizardLayout, WIZARD_STEPS } from './WizardLayout';

export const Resumo: React.FC = () => {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuthContext();
  const { ficha, updateFicha, saveNow } = useFichaPlanejamento();
  const ed = useEditorialPalette();

  const [submitting, setSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const fichaParaAnalise: FichaPlanejamento = useMemo(
    () => ({
      id_fp: ficha.id_fp ?? 0,
      estudante_id: user?.id_user ?? 0,
      estudante_nome: user?.user_nome,
      turma_id: user?.turma_id ?? null,
      fp_assunto: ficha.fp_assunto,
      fp_id_tema: ficha.fp_id_tema,
      fp_tema_titulo: ficha.fp_tema_titulo,
      fp_tema_personalizado: ficha.fp_tema_personalizado,
      fp_flag_tema_personalizado: ficha.fp_flag_tema_personalizado,
      fp_genero: ficha.fp_genero,
      fp_pc1: ficha.fp_pc1,
      fp_pc2: ficha.fp_pc2,
      fp_pc3: ficha.fp_pc3,
      fp_tese: ficha.fp_tese,
      fp_argumentos: ficha.fp_argumentos,
      fp_ideias_soltas: ficha.fp_ideias_soltas,
      fp_flag_ideias_soltas: ficha.fp_flag_ideias_soltas,
      proposta_intervencao: ficha.proposta_intervencao,
      campos_genero: ficha.campos_genero,
      fp_correcao: ficha.fp_correcao,
      fp_status: ficha.fp_status,
      analise_aprovada: ficha.analise_aprovada,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }),
    [ficha, user]
  );

  const analise = useMemo(
    () => analisarPlanejamento(fichaParaAnalise),
    [fichaParaAnalise]
  );

  const generoConfig =
    GENEROS_CONFIG[ficha.fp_genero] ?? GENEROS_CONFIG['dissertativo-argumentativo'];
  const temaExibido =
    ficha.fp_flag_tema_personalizado === 'S'
      ? ficha.fp_tema_personalizado
      : ficha.fp_tema_titulo;

  const producaoPath = WIZARD_STEPS[WIZARD_STEPS.length - 1].path;

  const handleEnviarCorrecaoI = async () => {
    if (!analise.aprovado) return;
    setSubmitting(true);
    setSubmitMessage(null);
    try {
      updateFicha({ analise_aprovada: true, fp_status: 'aguardando' });
      const saved = await saveNow('aguardando');
      if (!saved) {
        setSubmitMessage({
          type: 'error',
          text: 'Não foi possível enviar o plano. Verifique se você está autenticado.',
        });
        return;
      }

      if (user) {
        let xpRes = await plumbumService.registrarXp(user.id_user, 50, 'primeiro_plano');
        if (ficha.fp_genero !== 'dissertativo-argumentativo') {
          xpRes = await plumbumService.registrarXp(user.id_user, 20, 'multi_genero');
        }
        const pi = ficha.proposta_intervencao;
        if (
          pi.pi_que.trim() &&
          pi.pi_quem.trim() &&
          pi.pi_como.trim() &&
          pi.pi_obj.trim()
        ) {
          xpRes = await plumbumService.registrarXp(user.id_user, 15, 'proposta_completa');
        }
        refreshUser({ xp: xpRes.xp, nivel: xpRes.nivel });
      }

      setSubmitMessage({
        type: 'success',
        text: 'Plano enviado para Correção I com sucesso! Você ganhou XP pelo planejamento.',
      });
    } catch {
      setSubmitMessage({
        type: 'error',
        text: 'Ocorreu um erro ao enviar o plano para Correção I.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <WizardLayout
      stepKey="resumo"
      title="9. Resumo e Análise Obrigatória do Plano"
      subtitle="Revise todas as etapas preenchidas e verifique a análise pedagógica antes de enviar ou escrever."
      hideFooterNav
    >
      <Stack spacing={3}>
        {/* Análise Obrigatória */}
        <Paper
          variant="outlined"
          sx={{
            p: 2.5,
            borderRadius: 2,
            borderColor: analise.aprovado ? 'success.main' : 'warning.main',
            bgcolor: analise.aprovado ? ed.successSoft : ed.warningSoft,
          }}
        >
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            spacing={1}
            sx={{ mb: 1.5 }}
          >
            <Typography variant="h6" fontWeight={700}>
              Pontuação do Planejamento: {analise.score}%
            </Typography>
            <Chip
              label={
                analise.aprovado
                  ? 'Plano Aprovado para Envio'
                  : 'Pendências Obrigatórias'
              }
              color={analise.aprovado ? 'success' : 'warning'}
              icon={analise.aprovado ? <CheckCircleIcon /> : <ErrorIcon />}
            />
          </Stack>

          <LinearProgress
            variant="determinate"
            value={analise.score}
            color={analise.aprovado ? 'success' : 'warning'}
            sx={{ height: 10, borderRadius: 5, mb: 2 }}
          />

          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" fontWeight={700} color="success.main" gutterBottom>
                Pontos Fortes ({analise.pontosFortes.length})
              </Typography>
              {analise.pontosFortes.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  Nenhum ponto forte registrado ainda.
                </Typography>
              ) : (
                <List dense disablePadding>
                  {analise.pontosFortes.map((ponto, idx) => (
                    <ListItem key={idx} disableGutters sx={{ py: 0.25 }}>
                      <ListItemIcon sx={{ minWidth: 28 }}>
                        <CheckCircleIcon fontSize="small" color="success" />
                      </ListItemIcon>
                      <ListItemText primary={ponto} primaryTypographyProps={{ variant: 'body2' }} />
                    </ListItem>
                  ))}
                </List>
              )}
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography variant="subtitle2" fontWeight={700} color="warning.main" gutterBottom>
                Pendências ({analise.pendencias.length})
              </Typography>
              {analise.pendencias.length === 0 ? (
                <Typography variant="body2" color="success.main">
                  Nenhuma pendência! Seu plano atende a todos os critérios obrigatórios.
                </Typography>
              ) : (
                <List dense disablePadding>
                  {analise.pendencias.map((pend, idx) => (
                    <ListItem key={idx} disableGutters sx={{ py: 0.25 }}>
                      <ListItemIcon sx={{ minWidth: 28 }}>
                        <ErrorIcon fontSize="small" color="warning" />
                      </ListItemIcon>
                      <ListItemText primary={pend} primaryTypographyProps={{ variant: 'body2' }} />
                    </ListItem>
                  ))}
                </List>
              )}
            </Grid>
          </Grid>
        </Paper>

        {submitMessage && (
          <Alert severity={submitMessage.type}>{submitMessage.text}</Alert>
        )}

        {/* Resumo dos campos preenchidos */}
        <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 2 }}>
          <Typography variant="subtitle1" fontWeight={700} gutterBottom>
            Dados do Planejamento
          </Typography>
          <Divider sx={{ mb: 2 }} />

          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                Assunto
              </Typography>
              <Typography variant="body2">{ficha.fp_assunto || '— Não informado —'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                Gênero Textual
              </Typography>
              <Typography variant="body2">{generoConfig.label}</Typography>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                Tema ({ficha.fp_flag_tema_personalizado === 'S' ? 'Personalizado — sem correção vinculada' : 'Plataforma / Professor'})
              </Typography>
              <Typography variant="body2">{temaExibido || '— Não informado —'}</Typography>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                Palavras-Chave
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 0.5 }} flexWrap="wrap" useFlexGap>
                {[ficha.fp_pc1, ficha.fp_pc2, ficha.fp_pc3]
                  .filter((p) => p.trim())
                  .map((pc, idx) => (
                    <Chip key={idx} size="small" label={pc} variant="outlined" />
                  ))}
                {![ficha.fp_pc1, ficha.fp_pc2, ficha.fp_pc3].some((p) => p.trim()) && (
                  <Typography variant="body2">— Nenhuma —</Typography>
                )}
              </Stack>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                Tese
              </Typography>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                {ficha.fp_tese || '— Não informada —'}
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                Argumentos
              </Typography>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                {ficha.fp_argumentos || '— Não informados —'}
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                Lista de Ideias ({ficha.fp_flag_ideias_soltas === 'S' ? 'Marcada para uso no texto' : 'Opcional'})
              </Typography>
              <Typography variant="body2" sx={{ whiteSpace: 'pre-line' }}>
                {ficha.fp_ideias_soltas || '— Nenhuma —'}
              </Typography>
            </Grid>
            <Grid item xs={12}>
              <Typography variant="caption" color="text.secondary" fontWeight={700}>
                Proposta de Intervenção (4+1)
              </Typography>
              <Box sx={{ mt: 0.5 }}>
                <Typography variant="body2">
                  <strong>O quê:</strong> {ficha.proposta_intervencao.pi_que || '—'}
                </Typography>
                <Typography variant="body2">
                  <strong>Quem:</strong> {ficha.proposta_intervencao.pi_quem || '—'}
                </Typography>
                <Typography variant="body2">
                  <strong>Como:</strong> {ficha.proposta_intervencao.pi_como || '—'}
                </Typography>
                <Typography variant="body2">
                  <strong>Onde:</strong> {ficha.proposta_intervencao.pi_onde || '—'}
                </Typography>
                <Typography variant="body2">
                  <strong>Objetivo:</strong> {ficha.proposta_intervencao.pi_obj || '—'}
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Paper>

        {/* Ações finais */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent="space-between"
          alignItems={{ xs: 'stretch', sm: 'center' }}
          spacing={1.5}
          sx={{ pt: 1 }}
        >
          <Button
            variant="outlined"
            onClick={() => navigate(WIZARD_STEPS[7].path)}
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            Voltar para Intervenção
          </Button>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<SendIcon />}
              disabled={!analise.aprovado || submitting}
              onClick={handleEnviarCorrecaoI}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              {submitting ? 'Enviando...' : 'Enviar Plano para Correção I'}
            </Button>

            <Button
              variant="contained"
              color="secondary"
              startIcon={<EditNoteIcon />}
              disabled={!analise.aprovado}
              onClick={() => navigate(producaoPath)}
              sx={{ textTransform: 'none', fontWeight: 600 }}
            >
              Ir para Produção Textual
            </Button>
          </Stack>
        </Stack>
      </Stack>
    </WizardLayout>
  );
};
