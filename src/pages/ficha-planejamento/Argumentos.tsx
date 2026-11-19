import React from 'react';
import { Alert, Stack, TextField, Typography } from '@mui/material';
import { useFichaPlanejamento } from '../../shared/contexts/FichaPlanejamentoContext';
import { WizardLayout } from './WizardLayout';

export const Argumentos: React.FC = () => {
  const { ficha, updateFicha } = useFichaPlanejamento();
  const charCount = ficha.fp_argumentos.trim().length;

  return (
    <WizardLayout
      stepKey="argumentos"
      title="6. Planejamento dos Argumentos"
      subtitle="Estruture os argumentos que comprovam e sustentam a sua tese (ex.: D1 e D2)."
    >
      <Stack spacing={2}>
        <Alert severity={charCount >= 20 ? 'success' : 'info'}>
          {charCount >= 20
            ? `Argumentos com ${charCount} caracteres (requisito mínimo atendido).`
            : `Desenvolva pelo menos 20 caracteres (${charCount}/20).`}
        </Alert>

        <Typography variant="subtitle2" fontWeight={700}>
          Seus argumentos *
        </Typography>
        <TextField
          fullWidth
          multiline
          minRows={5}
          label="Argumentos (D1 e D2)"
          placeholder="Argumento 1 (D1): ...\nArgumento 2 (D2): ..."
          value={ficha.fp_argumentos}
          onChange={(e) => updateFicha({ fp_argumentos: e.target.value })}
        />
      </Stack>
    </WizardLayout>
  );
};
