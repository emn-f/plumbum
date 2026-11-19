import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { Tema as TemaModel } from '../../shared/types/models';
import { useAuthContext } from '../../shared/contexts/AuthContext';
import { useFichaPlanejamento } from '../../shared/contexts/FichaPlanejamentoContext';
import { plumbumService } from '../../shared/services/api/plumbumService';
import { GENEROS_CONFIG } from '../../shared/utils/fichaValidation';
import { WizardLayout } from './WizardLayout';

export const Tema: React.FC = () => {
  const { user } = useAuthContext();
  const { ficha, updateFicha } = useFichaPlanejamento();

  const [temas, setTemas] = useState<TemaModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<number>(
    ficha.fp_flag_tema_personalizado === 'S' ? 1 : 0
  );

  useEffect(() => {
    let active = true;
    const fetchTemas = async () => {
      setLoading(true);
      try {
        const list = await plumbumService.listTemas(user?.turma_id);
        if (active) setTemas(list);
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchTemas();
    return () => {
      active = false;
    };
  }, [user?.turma_id]);

  const handleTabChange = (_: React.SyntheticEvent, nextTab: number) => {
    setTab(nextTab);
    if (nextTab === 1) {
      updateFicha({
        fp_flag_tema_personalizado: 'S',
        fp_id_tema: null,
        fp_tema_titulo: '',
      });
    } else {
      updateFicha({
        fp_flag_tema_personalizado: 'N',
      });
    }
  };

  const handleSelectTema = (tema: TemaModel) => {
    updateFicha({
      fp_id_tema: tema.id_tema,
      fp_tema_titulo: tema.tema,
      fp_flag_tema_personalizado: 'N',
      fp_tema_personalizado: '',
      fp_assunto: ficha.fp_assunto.trim() ? ficha.fp_assunto : tema.assunto,
      fp_genero: tema.genero_textual,
    });
  };

  return (
    <WizardLayout
      stepKey="tema"
      title="2. Escolha ou defina o Tema"
      subtitle="Selecione um tema proposto pela plataforma/professor ou informe um tema personalizado."
    >
      <Stack spacing={2.5}>
        <Tabs value={tab} onChange={handleTabChange} sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tab label="Temas da Plataforma / Professor" />
          <Tab label="Tema Personalizado" />
        </Tabs>

        {tab === 0 ? (
          <Box>
            <Alert severity="success" icon={<CheckCircleIcon />} sx={{ mb: 2 }}>
              <strong>Gera compromisso de correção pelo professor:</strong> temas selecionados da plataforma ou da sua turma ficam vinculados à correção docente.
            </Alert>

            {loading ? (
              <Stack alignItems="center" sx={{ py: 4 }}>
                <CircularProgress />
              </Stack>
            ) : temas.length === 0 ? (
              <Alert severity="info">
                Nenhum tema disponível no momento. Você pode criar um tema personalizado na aba ao lado.
              </Alert>
            ) : (
              <Grid container spacing={2}>
                {temas.map((tema) => {
                  const selected =
                    ficha.fp_flag_tema_personalizado === 'N' &&
                    ficha.fp_id_tema === tema.id_tema;
                  const generoLabel =
                    GENEROS_CONFIG[tema.genero_textual]?.label ?? tema.genero_textual;

                  return (
                    <Grid item xs={12} md={6} key={tema.id_tema}>
                      <Card
                        variant="outlined"
                        sx={{
                          height: '100%',
                          borderColor: selected ? 'primary.main' : 'divider',
                          borderWidth: selected ? 2 : 1,
                          bgcolor: selected ? 'action.selected' : 'background.paper',
                        }}
                      >
                        <CardActionArea
                          onClick={() => handleSelectTema(tema)}
                          sx={{ height: '100%', alignItems: 'flex-start' }}
                        >
                          <CardContent>
                            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mb: 1 }}>
                              <Chip
                                size="small"
                                label={tema.escopo === 'turma' ? 'Turma' : 'Plataforma'}
                                color={tema.escopo === 'turma' ? 'secondary' : 'primary'}
                              />
                              <Chip size="small" label={generoLabel} variant="outlined" />
                              <Chip size="small" label={tema.assunto} variant="outlined" />
                            </Stack>
                            <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                              {tema.tema}
                            </Typography>
                            {tema.prof_nome && (
                              <Typography variant="caption" color="text.secondary">
                                Professor(a): {tema.prof_nome}
                              </Typography>
                            )}
                          </CardContent>
                        </CardActionArea>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            )}
          </Box>
        ) : (
          <Box>
            <Alert severity="warning" icon={<WarningAmberIcon />} sx={{ mb: 2 }}>
              <strong>Tema personalizado não possui correção vinculada:</strong> você pode praticar livremente e usar a análise automática do plano e a correção mecânica, mas este tema não gera compromisso automático de correção docente.
            </Alert>
            <TextField
              fullWidth
              multiline
              minRows={3}
              label="Digite seu tema personalizado"
              placeholder="Ex.: Os desafios da inclusão digital nas escolas públicas brasileiras no século XXI"
              value={ficha.fp_tema_personalizado}
              onChange={(e) =>
                updateFicha({
                  fp_flag_tema_personalizado: 'S',
                  fp_id_tema: null,
                  fp_tema_personalizado: e.target.value,
                  fp_tema_titulo: e.target.value,
                })
              }
            />
          </Box>
        )}
      </Stack>
    </WizardLayout>
  );
};
