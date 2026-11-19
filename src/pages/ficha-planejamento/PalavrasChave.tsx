import React from 'react';
import { Alert, Grid, Stack, TextField, Typography } from '@mui/material';
import { useFichaPlanejamento } from '../../shared/contexts/FichaPlanejamentoContext';
import { WizardLayout } from './WizardLayout';

export const PalavraChave: React.FC = () => {
  const { ficha, updateFicha } = useFichaPlanejamento();

  const preenchidas = [ficha.fp_pc1, ficha.fp_pc2, ficha.fp_pc3].filter(
    (p) => p.trim().length > 0
  ).length;

  return (
    <WizardLayout
      stepKey="palavras-chave"
      title="4. Palavras-Chave do Tema"
      subtitle="Extraia até 3 palavras-chave essenciais do recorte temático para manter o foco ao longo da redação."
    >
      <Stack spacing={2.5}>
        <Alert severity={preenchidas >= 2 ? 'success' : 'info'}>
          {preenchidas} de 3 palavras-chave preenchidas (mínimo obrigatório: 2 para aprovação do plano).
        </Alert>

        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
              Palavra-chave 1 *
            </Typography>
            <TextField
              fullWidth
              label="1ª Palavra-chave"
              placeholder="Ex.: Inclusão digital"
              value={ficha.fp_pc1}
              onChange={(e) => updateFicha({ fp_pc1: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
              Palavra-chave 2 *
            </Typography>
            <TextField
              fullWidth
              label="2ª Palavra-chave"
              placeholder="Ex.: Desigualdade"
              value={ficha.fp_pc2}
              onChange={(e) => updateFicha({ fp_pc2: e.target.value })}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
              Palavra-chave 3 (opcional)
            </Typography>
            <TextField
              fullWidth
              label="3ª Palavra-chave"
              placeholder="Ex.: Cidadania"
              value={ficha.fp_pc3}
              onChange={(e) => updateFicha({ fp_pc3: e.target.value })}
            />
          </Grid>
        </Grid>
      </Stack>
    </WizardLayout>
  );
};
