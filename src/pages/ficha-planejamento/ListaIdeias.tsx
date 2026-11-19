import React from 'react';
import {
  FormControlLabel,
  Paper,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { useFichaPlanejamento } from '../../shared/contexts/FichaPlanejamentoContext';
import { WizardLayout } from './WizardLayout';

export const ListaIdeias: React.FC = () => {
  const { ficha, updateFicha } = useFichaPlanejamento();

  return (
    <WizardLayout
      stepKey="lista-ideias"
      title="7. Lista de Ideias e Repertórios"
      subtitle="Anote citações, dados, filmes, obras literárias, leis ou exemplos que podem enriquecer seu texto."
    >
      <Stack spacing={2.5}>
        <TextField
          fullWidth
          multiline
          minRows={5}
          label="Ideias soltas e repertório sociocultural"
          placeholder="Ex.: Constituição Federal de 1988 (Art. 205), Zygmunt Bauman (modernidade líquida), dados do IBGE..."
          value={ficha.fp_ideias_soltas}
          onChange={(e) => updateFicha({ fp_ideias_soltas: e.target.value })}
        />

        <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
          <FormControlLabel
            control={
              <Switch
                checked={ficha.fp_flag_ideias_soltas === 'S'}
                onChange={(e) =>
                  updateFicha({
                    fp_flag_ideias_soltas: e.target.checked ? 'S' : 'N',
                  })
                }
              />
            }
            label={
              <Typography variant="body2" fontWeight={600}>
                Vou utilizar essas ideias e repertórios na produção do meu texto final
              </Typography>
            }
          />
        </Paper>
      </Stack>
    </WizardLayout>
  );
};
