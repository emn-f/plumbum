import React from 'react';
import { Alert, Grid, Stack, TextField } from '@mui/material';
import { useFichaPlanejamento } from '../../shared/contexts/FichaPlanejamentoContext';
import { GENEROS_CONFIG } from '../../shared/utils/fichaValidation';
import { WizardLayout } from './WizardLayout';

export const PropostaIntervencao: React.FC = () => {
  const { ficha, updateProposta } = useFichaPlanejamento();
  const generoConfig =
    GENEROS_CONFIG[ficha.fp_genero] ?? GENEROS_CONFIG['dissertativo-argumentativo'];
  const obrigatoria = generoConfig.requerIntervencao;
  const pi = ficha.proposta_intervencao;

  const labels = obrigatoria
    ? {
        que: 'O quê? (Ação) *',
        quem: 'Quem? (Agente) *',
        como: 'Como? (Meio / Modo) *',
        onde: 'Onde? (Local / Âmbito - opcional)',
        obj: 'Objetivo? (Finalidade / Efeito) *',
      }
    : {
        que: 'Encaminhamento / Desfecho (O quê - opcional)',
        quem: 'Envolvidos / Destinatário (Quem - opcional)',
        como: 'Abordagem / Como concluir (opcional)',
        onde: 'Contexto / Onde (opcional)',
        obj: 'Reflexão final / Objetivo (opcional)',
      };

  return (
    <WizardLayout
      stepKey="intervencao"
      title="8. Proposta de Intervenção"
      subtitle={
        obrigatoria
          ? 'Estruture a solução do problema com os 4 elementos obrigatórios + local (4+1).'
          : `Para o gênero ${generoConfig.label}, esta etapa é opcional — você pode registrar um desfecho ou encaminhamento.`
      }
    >
      <Stack spacing={2.5}>
        <Alert severity={obrigatoria ? 'info' : 'success'}>
          {obrigatoria
            ? 'No gênero Dissertativo-Argumentativo (ENEM), os campos O quê, Quem, Como e Objetivo são obrigatórios para aprovação do plano.'
            : `No gênero ${generoConfig.label}, a Proposta de Intervenção formal não é obrigatória na análise do plano.`}
        </Alert>

        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              required={obrigatoria}
              label={labels.que}
              placeholder="Ex.: Ampliar programas de inclusão digital nas escolas"
              value={pi.pi_que}
              onChange={(e) => updateProposta({ pi_que: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              required={obrigatoria}
              label={labels.quem}
              placeholder="Ex.: Ministério da Educação em parceria com prefeituras"
              value={pi.pi_quem}
              onChange={(e) => updateProposta({ pi_quem: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              required={obrigatoria}
              label={labels.como}
              placeholder="Ex.: Por meio de verba pública e capacitação docente"
              value={pi.pi_como}
              onChange={(e) => updateProposta({ pi_como: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label={labels.onde}
              placeholder="Ex.: Escolas públicas urbanas e rurais do país"
              value={pi.pi_onde}
              onChange={(e) => updateProposta({ pi_onde: e.target.value })}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              required={obrigatoria}
              multiline
              minRows={2}
              label={labels.obj}
              placeholder="Ex.: A fim de democratizar o acesso ao conhecimento e reduzir a desigualdade educacional"
              value={pi.pi_obj}
              onChange={(e) => updateProposta({ pi_obj: e.target.value })}
            />
          </Grid>
        </Grid>
      </Stack>
    </WizardLayout>
  );
};
