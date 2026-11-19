import React from 'react';
import { Alert, Stack, TextField, Typography } from '@mui/material';
import { useFichaPlanejamento } from '../../shared/contexts/FichaPlanejamentoContext';
import { WizardLayout } from './WizardLayout';

export const Tese: React.FC = () => {
  const { ficha, updateFicha } = useFichaPlanejamento();
  const charCount = ficha.fp_tese.trim().length;

  return (
    <WizardLayout
      stepKey="tese"
      title="5. Construção da Tese"
      subtitle="Defina a ideia central que será defendida ao longo do seu texto."
    >
      <Stack spacing={2}>
        <Alert severity={charCount >= 15 ? 'success' : 'info'}>
          {charCount >= 15
            ? `Tese com ${charCount} caracteres (requisito mínimo atendido).`
            : `Escreva pelo menos 15 caracteres (${charCount}/15).`}
        </Alert>

        <Typography variant="subtitle2" fontWeight={700}>
          Sua tese *
        </Typography>
        <TextField
          fullWidth
          multiline
          minRows={4}
          label="Tese"
          placeholder="Ex.: A persistência do problema decorre tanto da omissão estatal quanto da falta de conscientização social..."
          value={ficha.fp_tese}
          onChange={(e) => updateFicha({ fp_tese: e.target.value })}
        />
      </Stack>
    </WizardLayout>
  );
};
