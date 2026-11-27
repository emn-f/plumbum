import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  Paper,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import AssignmentIcon from '@mui/icons-material/Assignment';
import ArticleIcon from '@mui/icons-material/Article';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import GradeIcon from '@mui/icons-material/Grade';
import RefreshIcon from '@mui/icons-material/Refresh';
import { CategoriaCorrecao } from '../types/models';
import { plumbumService } from '../services/api/plumbumService';

interface AnalyticsData {
  totalEstudantes: number;
  totalFichasEnviadas: number;
  totalTextosEnviados: number;
  totalCorrigidos: number;
  mediaNotas: number;
  categoriasFrequentes: Array<{ categoria: CategoriaCorrecao | string; count: number }>;
  evolucaoMensal: Array<{ periodo: string; enviados: number; corrigidos: number }>;
}

export interface AnalyticsDashboardProps {
  profId?: number;
}

const BAR_COLORS = ['#1976d2', '#2e7d32', '#ed6c02', '#9c27b0', '#0288d1', '#d32f2f'];

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ profId }) => {
  const theme = useTheme();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await plumbumService.getAnalyticsData(profId);
      setData(res);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Erro ao carregar dados de analytics.'
      );
    } finally {
      setLoading(false);
    }
  }, [profId]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !data) {
    return (
      <Alert
        severity="error"
        action={
          <Button color="inherit" size="small" onClick={() => void loadAnalytics()}>
            Tentar novamente
          </Button>
        }
      >
        {error ?? 'Não foi possível carregar os indicadores.'}
      </Alert>
    );
  }

  const kpis = [
    {
      label: 'Total de Estudantes',
      value: data.totalEstudantes,
      icon: <PeopleIcon color="primary" />,
    },
    {
      label: 'Fichas Enviadas',
      value: data.totalFichasEnviadas,
      icon: <AssignmentIcon color="info" />,
    },
    {
      label: 'Textos Enviados',
      value: data.totalTextosEnviados,
      icon: <ArticleIcon color="secondary" />,
    },
    {
      label: 'Textos Corrigidos',
      value: data.totalCorrigidos,
      icon: <CheckCircleIcon color="success" />,
    },
    {
      label: 'Média de Notas',
      value: `${data.mediaNotas}`,
      icon: <GradeIcon color="warning" />,
    },
  ];

  const maxCategoryCount = Math.max(
    1,
    ...data.categoriasFrequentes.map((c) => c.count)
  );

  // SVG line chart dimensions
  const chartWidth = 460;
  const chartHeight = 200;
  const padX = 48;
  const padY = 24;
  const plotW = chartWidth - padX * 2;
  const plotH = chartHeight - padY * 2;

  const maxEvolucao = Math.max(
    1,
    ...data.evolucaoMensal.flatMap((e) => [e.enviados, e.corrigidos])
  );

  const getPoint = (index: number, value: number, total: number) => {
    const x =
      total <= 1
        ? padX + plotW / 2
        : padX + (index / (total - 1)) * plotW;
    const y = padY + plotH - (value / maxEvolucao) * plotH;
    return { x, y };
  };

  const enviadosPoints = data.evolucaoMensal.map((e, i) =>
    getPoint(i, e.enviados, data.evolucaoMensal.length)
  );
  const corrigidosPoints = data.evolucaoMensal.map((e, i) =>
    getPoint(i, e.corrigidos, data.evolucaoMensal.length)
  );

  const toPolyline = (pts: Array<{ x: number; y: number }>) =>
    pts.map((p) => `${p.x},${p.y}`).join(' ');

  return (
    <Box>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        mb={2.5}
      >
        <Box>
          <Typography variant="h6" fontWeight={700}>
            Painel Analítico de Desempenho
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Acompanhe envios, correções e categorias de feedback mais recorrentes.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          size="small"
          startIcon={<RefreshIcon />}
          onClick={() => void loadAnalytics()}
        >
          Atualizar
        </Button>
      </Stack>

      {/* KPI Cards */}
      <Grid container spacing={2} mb={3}>
        {kpis.map((kpi) => (
          <Grid item xs={12} sm={6} md={2.4} key={kpi.label}>
            <Card variant="outlined" sx={{ height: '100%' }}>
              <CardContent>
                <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    {kpi.label}
                  </Typography>
                  {kpi.icon}
                </Stack>
                <Typography variant="h4" fontWeight={800}>
                  {kpi.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Charts */}
      <Grid container spacing={3}>
        {/* Bar Chart: Categorias Frequentes */}
        <Grid item xs={12} md={6}>
          <Paper variant="outlined" sx={{ p: 2.5, height: '100%' }}>
            <Typography variant="subtitle1" fontWeight={700} mb={0.5}>
              Categorias de Comentários Mais Frequentes
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block" mb={2}>
              Distribuição dos apontamentos feitos nas correções
            </Typography>

            {data.categoriasFrequentes.length === 0 ? (
              <Alert severity="info">Nenhum comentário registrado ainda.</Alert>
            ) : (
              <Stack spacing={1.5}>
                {data.categoriasFrequentes.map((cat, idx) => {
                  const pct = Math.round((cat.count / maxCategoryCount) * 100);
                  const color = BAR_COLORS[idx % BAR_COLORS.length];
                  return (
                    <Box key={cat.categoria}>
                      <Stack direction="row" justifyContent="space-between" mb={0.5}>
                        <Typography variant="body2" fontWeight={500}>
                          {cat.categoria}
                        </Typography>
                        <Typography variant="body2" fontWeight={700}>
                          {cat.count}
                        </Typography>
                      </Stack>
                      <Box
                        sx={{
                          width: '100%',
                          height: 12,
                          bgcolor: 'action.hover',
                          borderRadius: 6,
                          overflow: 'hidden',
                        }}
                      >
                        <Box
                          sx={{
                            width: `${pct}%`,
                            height: '100%',
                            bgcolor: color,
                            borderRadius: 6,
                            transition: 'width 0.4s ease',
                          }}
                        />
                      </Box>
                    </Box>
                  );
                })}
              </Stack>
            )}
          </Paper>
        </Grid>

        {/* Line Chart: Evolução Mensal */}
        <Grid item xs={12} md={6}>
          <Paper variant="outlined" sx={{ p: 2.5, height: '100%' }}>
            <Typography variant="subtitle1" fontWeight={700} mb={0.5}>
              Evolução de Envios e Correções
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block" mb={1.5}>
              Comparativo entre produções enviadas e corrigidas por período
            </Typography>

            {data.evolucaoMensal.length === 0 ? (
              <Alert severity="info">Sem histórico suficiente para exibir evolução.</Alert>
            ) : (
              <Box>
                <Box
                  component="svg"
                  viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                  sx={{ width: '100%', height: 'auto', display: 'block' }}
                  role="img"
                  aria-label="Gráfico de evolução de envios e correções"
                >
                  {/* Grid lines */}
                  {[0, 0.5, 1].map((ratio) => {
                    const y = padY + plotH - ratio * plotH;
                    const val = Math.round(ratio * maxEvolucao);
                    return (
                      <g key={ratio}>
                        <line
                          x1={padX}
                          y1={y}
                          x2={chartWidth - padX}
                          y2={y}
                          stroke={theme.palette.divider}
                          strokeDasharray="4 4"
                        />
                        <text
                          x={padX - 8}
                          y={y + 4}
                          textAnchor="end"
                          fontSize="11"
                          fill={theme.palette.text.secondary}
                        >
                          {val}
                        </text>
                      </g>
                    );
                  })}

                  {/* Enviados polyline */}
                  <polyline
                    fill="none"
                    stroke="#1976d2"
                    strokeWidth="3"
                    points={toPolyline(enviadosPoints)}
                  />
                  {/* Corrigidos polyline */}
                  <polyline
                    fill="none"
                    stroke="#2e7d32"
                    strokeWidth="3"
                    points={toPolyline(corrigidosPoints)}
                  />

                  {/* Points & X-axis labels */}
                  {data.evolucaoMensal.map((item, idx) => {
                    const pEnv = enviadosPoints[idx];
                    const pCor = corrigidosPoints[idx];
                    return (
                      <g key={item.periodo}>
                        <circle cx={pEnv.x} cy={pEnv.y} r="5" fill="#1976d2" />
                        <circle cx={pCor.x} cy={pCor.y} r="5" fill="#2e7d32" />
                        <text
                          x={pEnv.x}
                          y={chartHeight - 4}
                          textAnchor="middle"
                          fontSize="11"
                          fill={theme.palette.text.secondary}
                        >
                          {item.periodo}
                        </text>
                      </g>
                    );
                  })}
                </Box>

                <Stack direction="row" spacing={3} justifyContent="center" mt={1}>
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#1976d2' }} />
                    <Typography variant="caption">Enviados</Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#2e7d32' }} />
                    <Typography variant="caption">Corrigidos</Typography>
                  </Stack>
                </Stack>
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};
