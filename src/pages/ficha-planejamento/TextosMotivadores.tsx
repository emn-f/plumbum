import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  CircularProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import { Tema as TemaModel } from '../../shared/types/models';
import { useAuthContext } from '../../shared/contexts/AuthContext';
import { useFichaPlanejamento } from '../../shared/contexts/FichaPlanejamentoContext';
import { useEditorialPalette } from '../../shared/themes';
import { plumbumService } from '../../shared/services/api/plumbumService';
import { WizardLayout } from './WizardLayout';

export const TextosMotivadores: React.FC = () => {
  const { user } = useAuthContext();
  const { ficha, updateFicha } = useFichaPlanejamento();
  const ed = useEditorialPalette();

  const [selectedTema, setSelectedTema] = useState<TemaModel | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!ficha.fp_id_tema || ficha.fp_flag_tema_personalizado === 'S') {
      setSelectedTema(null);
      return;
    }
    let active = true;
    const fetchTema = async () => {
      setLoading(true);
      try {
        const temas = await plumbumService.listTemas(user?.turma_id);
        if (active) {
          setSelectedTema(temas.find((t) => t.id_tema === ficha.fp_id_tema) ?? null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchTema();
    return () => {
      active = false;
    };
  }, [ficha.fp_id_tema, ficha.fp_flag_tema_personalizado, user?.turma_id]);

  const temaTitulo =
    ficha.fp_flag_tema_personalizado === 'S'
      ? ficha.fp_tema_personalizado
      : ficha.fp_tema_titulo;

  return (
    <WizardLayout
      stepKey="textos-motivadores"
      title="3. Textos Motivadores e Leituras"
      subtitle={
        temaTitulo
          ? `Tema selecionado: "${temaTitulo}"`
          : 'Leia os textos de apoio e registre suas principais anotações.'
      }
    >
      <Stack spacing={3}>
        {loading ? (
          <Stack alignItems="center" sx={{ py: 4 }}>
            <CircularProgress />
          </Stack>
        ) : selectedTema && selectedTema.textos_motivadores.length > 0 ? (
          <Stack spacing={2}>
            {selectedTema.textos_motivadores.map((texto, index) => (
              <Paper
                key={index}
                variant="outlined"
                sx={{ p: 2, borderRadius: 2, bgcolor: ed.parchment, borderColor: ed.border }}
              >
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
                  <MenuBookIcon fontSize="small" color="primary" />
                  <Typography variant="subtitle2" fontWeight={700}>
                    Texto Motivador {index + 1}
                  </Typography>
                </Stack>
                <Typography variant="body2" sx={{ whiteSpace: 'pre-line', lineHeight: 1.65 }}>
                  {texto}
                </Typography>
              </Paper>
            ))}
          </Stack>
        ) : (
          <Alert severity="info">
            {ficha.fp_flag_tema_personalizado === 'S'
              ? 'Você optou por um tema personalizado. Pesquise dados confiáveis (IBGE, IPEA, Constituição Federal, reportagens e estudos acadêmicos) e registre abaixo os pontos centrais para embasar seu texto.'
              : 'Nenhum texto motivador vinculado encontrado. Selecione um tema na etapa anterior ou registre abaixo suas referências de leitura.'}
          </Alert>
        )}

        <Box>
          <Typography variant="subtitle1" fontWeight={700} gutterBottom>
            Suas anotações de leitura
          </Typography>
          <TextField
            fullWidth
            multiline
            minRows={4}
            label="Anotações e dados extraídos"
            placeholder="Anote aqui dados estatísticos, conceitos-chave, causas ou consequências observadas nos textos..."
            value={ficha.campos_genero.notas_motivadores ?? ''}
            onChange={(e) =>
              updateFicha({
                campos_genero: {
                  ...ficha.campos_genero,
                  notas_motivadores: e.target.value,
                },
              })
            }
          />
        </Box>
      </Stack>
    </WizardLayout>
  );
};
