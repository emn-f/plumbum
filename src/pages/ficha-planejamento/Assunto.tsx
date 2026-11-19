import React from 'react';
import {
  Alert,
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Grid,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { GeneroTextual } from '../../shared/types/models';
import { useFichaPlanejamento } from '../../shared/contexts/FichaPlanejamentoContext';
import { GENEROS_CONFIG } from '../../shared/utils/fichaValidation';
import { WizardLayout } from './WizardLayout';

const ASSUNTOS_SUGERIDOS = [
  'Educação e Inclusão Digital',
  'Saúde Pública e Bem-Estar',
  'Meio Ambiente e Sustentabilidade',
  'Tecnologia e Sociedade',
  'Cidadania e Direitos Humanos',
  'Cultura e Identidade',
  'Trabalho e Economia',
];

export const Assunto: React.FC = () => {
  const { ficha, updateFicha } = useFichaPlanejamento();
  const generoAtual =
    GENEROS_CONFIG[ficha.fp_genero] ?? GENEROS_CONFIG['dissertativo-argumentativo'];

  const handleExtraFieldChange = (key: string, value: string) => {
    updateFicha({
      campos_genero: {
        ...ficha.campos_genero,
        [key]: value,
      },
    });
  };

  return (
    <WizardLayout
      stepKey="assunto"
      title="1. Qual é o assunto e o gênero textual?"
      subtitle="Defina a grande área temática do seu texto e escolha o gênero textual adequado à proposta."
    >
      <Stack spacing={3}>
        <Box>
          <Typography variant="subtitle1" fontWeight={700} gutterBottom>
            Assunto principal
          </Typography>
          <TextField
            fullWidth
            label="Assunto"
            placeholder="Ex.: Educação inclusiva, Saúde mental dos jovens, Sustentabilidade urbana..."
            value={ficha.fp_assunto}
            onChange={(e) => updateFicha({ fp_assunto: e.target.value })}
          />
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1.5 }}>
            {ASSUNTOS_SUGERIDOS.map((sugestao) => (
              <Chip
                key={sugestao}
                label={sugestao}
                size="small"
                clickable
                color={ficha.fp_assunto === sugestao ? 'primary' : 'default'}
                variant={ficha.fp_assunto === sugestao ? 'filled' : 'outlined'}
                onClick={() => updateFicha({ fp_assunto: sugestao })}
              />
            ))}
          </Stack>
        </Box>

        <Box>
          <Typography variant="subtitle1" fontWeight={700} gutterBottom>
            Gênero Textual
          </Typography>
          <Grid container spacing={1.5}>
            {(Object.keys(GENEROS_CONFIG) as GeneroTextual[]).map((generoId) => {
              const cfg = GENEROS_CONFIG[generoId];
              const selected = ficha.fp_genero === generoId;
              return (
                <Grid item xs={12} sm={6} key={generoId}>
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
                      onClick={() => updateFicha({ fp_genero: generoId })}
                      sx={{ height: '100%', alignItems: 'flex-start' }}
                    >
                      <CardContent>
                        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.5 }}>
                          <Typography variant="subtitle2" fontWeight={700}>
                            {cfg.label}
                          </Typography>
                          {cfg.requerIntervencao && (
                            <Chip size="small" label="Exige Intervenção" color="primary" variant="outlined" />
                          )}
                        </Stack>
                        <Typography variant="body2" color="text.secondary">
                          {cfg.description}
                        </Typography>
                      </CardContent>
                    </CardActionArea>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>

        {generoAtual.camposExtras && generoAtual.camposExtras.length > 0 && (
          <Box>
            <Alert severity="info" sx={{ mb: 2 }}>
              Campos específicos do gênero <strong>{generoAtual.label}</strong>:
            </Alert>
            <Stack spacing={2}>
              {generoAtual.camposExtras.map((campo) => (
                <TextField
                  key={campo.key}
                  fullWidth
                  label={campo.label}
                  placeholder={campo.placeholder}
                  helperText={campo.hint}
                  value={ficha.campos_genero[campo.key] ?? ''}
                  onChange={(e) => handleExtraFieldChange(campo.key, e.target.value)}
                />
              ))}
            </Stack>
          </Box>
        )}
      </Stack>
    </WizardLayout>
  );
};
