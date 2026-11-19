import React, { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';
import PsychologyIcon from '@mui/icons-material/Psychology';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { FichaPlanejamento } from '../types/models';
import { analisarPlanejamento } from '../utils/fichaValidation';
import { analyzeText } from '../utils/textAnalyzer';

export interface AssistenteIAProps {
  open: boolean;
  onClose: () => void;
  ficha?: Partial<FichaPlanejamento> | null;
  texto?: string;
  titulo?: string;
  variant?: 'drawer' | 'dialog';
}

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
}

const CONECTIVOS_COESAO = [
  'portanto',
  'além disso',
  'entretanto',
  'todavia',
  'contudo',
  'dessa forma',
  'desse modo',
  'primeiramente',
  'em suma',
  'por conseguinte',
  'visto que',
  'conforme',
  'ademais',
  'sob essa ótica',
  'no entanto',
];

const QUICK_PROMPTS = [
  { label: 'Avaliar Tese', question: 'Como está a minha tese?' },
  { label: 'Checar Argumentos', question: 'Meus argumentos estão bem estruturados?' },
  { label: 'Proposta de Intervenção', question: 'Minha proposta de intervenção está completa?' },
  { label: 'Coesão e Conectivos', question: 'Como melhorar a coesão e os conectivos do texto?' },
];

function buildSafeFicha(partial?: Partial<FichaPlanejamento> | null): FichaPlanejamento {
  const now = new Date().toISOString();
  return {
    id_fp: partial?.id_fp ?? 0,
    estudante_id: partial?.estudante_id ?? 0,
    fp_assunto: partial?.fp_assunto ?? '',
    fp_id_tema: partial?.fp_id_tema ?? null,
    fp_tema_titulo: partial?.fp_tema_titulo ?? '',
    fp_tema_personalizado: partial?.fp_tema_personalizado ?? '',
    fp_flag_tema_personalizado: partial?.fp_flag_tema_personalizado ?? 'N',
    fp_genero: partial?.fp_genero ?? 'dissertativo-argumentativo',
    fp_pc1: partial?.fp_pc1 ?? '',
    fp_pc2: partial?.fp_pc2 ?? '',
    fp_pc3: partial?.fp_pc3 ?? '',
    fp_tese: partial?.fp_tese ?? '',
    fp_argumentos: partial?.fp_argumentos ?? '',
    fp_ideias_soltas: partial?.fp_ideias_soltas ?? '',
    fp_flag_ideias_soltas: partial?.fp_flag_ideias_soltas ?? 'N',
    proposta_intervencao: {
      pi_que: partial?.proposta_intervencao?.pi_que ?? '',
      pi_quem: partial?.proposta_intervencao?.pi_quem ?? '',
      pi_como: partial?.proposta_intervencao?.pi_como ?? '',
      pi_onde: partial?.proposta_intervencao?.pi_onde ?? '',
      pi_obj: partial?.proposta_intervencao?.pi_obj ?? '',
    },
    fp_correcao: partial?.fp_correcao ?? 0,
    fp_status: partial?.fp_status ?? 'rascunho',
    created_at: partial?.created_at ?? now,
    updated_at: partial?.updated_at ?? now,
  };
}

function normalizeQuery(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function generateRuleBasedResponse(
  question: string,
  ficha: Partial<FichaPlanejamento> | null | undefined,
  texto: string | undefined
): string {
  const q = normalizeQuery(question);
  const safeFicha = ficha ? buildSafeFicha(ficha) : null;
  const textContent = (texto ?? '').trim();
  const textLower = textContent.toLowerCase();
  const textMetrics = textContent ? analyzeText(textContent) : null;

  // 1. Tese
  if (q.includes('tese') || q.includes('introducao') || q.includes('ponto de vista')) {
    const tese = safeFicha?.fp_tese.trim() ?? '';
    if (!tese && !textContent) {
      return 'Ainda não identifiquei uma tese na sua Ficha de Planejamento. Tente formulá-la em 3ª pessoa, deixando claro o problema central e duas causas ou consequências que você defenderá nos parágrafos de desenvolvimento.';
    }
    if (tese) {
      const hasFirstPerson = /\b(eu|meu|minha|acho|penso|acredito)\b/i.test(tese);
      const tips: string[] = [];
      if (tese.length < 25) {
        tips.push('Sua tese está curta; vale explicitar melhor as causas ou impactos do problema.');
      } else {
        tips.push('Sua tese tem boa extensão inicial.');
      }
      if (hasFirstPerson && safeFicha?.fp_genero === 'dissertativo-argumentativo') {
        tips.push('Evite marcas de 1ª pessoa ("eu", "acho") no gênero dissertativo-argumentativo; prefira construções impessoais.');
      } else {
        tips.push('O tom impessoal está adequado ao planejamento.');
      }
      return `Análise da Tese: "${tese}"\n\n${tips.join(' ')}`;
    }
    return 'No texto enviado, verifique se o último período da introdução apresenta claramente o seu posicionamento e antecipa os dois eixos argumentativos.';
  }

  // 2. Argumentos
  if (q.includes('argumento') || q.includes('repertorio') || q.includes('desenvolvimento')) {
    const args = safeFicha?.fp_argumentos.trim() ?? '';
    if (!args && !textContent) {
      return 'Você ainda não preencheu os argumentos no plano. Organize dois blocos (D1 e D2), conectando cada ideia a um repertório sociocultural produtivo (dados, fatos históricos, legislação ou pensadores).';
    }
    if (args) {
      const words = args.split(/\s+/).filter(Boolean).length;
      if (words < 10) {
        return `Seus argumentos ("${args}") ainda estão muito resumidos (${words} palavras). Tente detalhar causa, consequência e pelo menos um repertório para sustentar D1 e D2.`;
      }
      return `Seus argumentos contam com ${words} palavras no plano. Certifique-se de que cada argumento dialoga diretamente com a tese e possui fundamentação (dados, exemplos ou referências).`;
    }
    return `Seu texto possui ${textMetrics?.paragrafos ?? 0} parágrafo(s). Para uma argumentação sólida, garanta dois parágrafos de desenvolvimento com tópico frasal claro, repertório e análise crítica.`;
  }

  // 3. Proposta de Intervenção
  if (q.includes('intervencao') || q.includes('proposta') || q.includes('conclusao')) {
    const pi = safeFicha?.proposta_intervencao;
    if (!pi) {
      return 'Não encontrei dados de Proposta de Intervenção no contexto atual. Lembre-se dos 5 elementos: Agente (Quem), Ação (O quê), Meio/Modo (Como), Finalidade (Objetivo) e Detalhamento (Onde/Complemento).';
    }
    const missing: string[] = [];
    if (!pi.pi_quem.trim()) missing.push('Agente (Quem)');
    if (!pi.pi_que.trim()) missing.push('Ação (O quê)');
    if (!pi.pi_como.trim()) missing.push('Meio/Modo (Como)');
    if (!pi.pi_obj.trim()) missing.push('Finalidade (Objetivo)');
    const hasOnde = Boolean(pi.pi_onde.trim());

    if (missing.length === 0) {
      return `Excelente! Os 4 elementos obrigatórios da Proposta de Intervenção estão preenchidos.${
        hasOnde
          ? ' Você também informou o detalhamento (Onde), o que fortalece ainda mais a conclusão.'
          : ' Dica: preencha também o campo "Onde / Detalhamento" para garantir pontuação máxima na Competência V.'
      }`;
    }
    return `Sua Proposta de Intervenção ainda precisa dos seguintes elementos: ${missing.join(', ')}. Complete-os respeitando os direitos humanos.`;
  }

  // 4. Coesão e Conectivos
  if (q.includes('coesao') || q.includes('conectivo') || q.includes('repetic') || q.includes('texto')) {
    if (!textContent || !textMetrics) {
      return 'Ainda não há texto redigido para análise de coesão. Ao escrever sua redação, use operadores argumentativos entre parágrafos (ex.: "Primeiramente", "Ademais", "Portanto") e dentro dos períodos ("visto que", "entretanto", "dessa forma").';
    }
    const encontrados = CONECTIVOS_COESAO.filter((c) => textLower.includes(c));
    const parts: string[] = [
      `Métricas atuais: ${textMetrics.palavras} palavras em ${textMetrics.paragrafos} parágrafo(s).`,
    ];
    if (encontrados.length > 0) {
      parts.push(`Conectivos identificados: ${encontrados.join(', ')}.`);
    } else {
      parts.push(
        'Poucos conectivos argumentativos clássicos foram detectados. Experimente iniciar parágrafos com "Além disso", "Sob essa ótica" ou "Portanto".'
      );
    }
    if (textMetrics.palavrasRepetidas.length > 0) {
      const reps = textMetrics.palavrasRepetidas
        .slice(0, 4)
        .map((r) => `"${r.palavra}" (${r.count}x)`)
        .join(', ');
      parts.push(`Atenção às repetições: ${reps}. Use sinônimos ou pronomes para retomar termos.`);
    }
    if (textMetrics.alertasMecanicos.length > 0) {
      parts.push(`Há ${textMetrics.alertasMecanicos.length} alerta(s) mecânico(s) de revisão no texto.`);
    }
    return parts.join('\n\n');
  }

  // 5. Resumo geral
  const summaryParts: string[] = [];
  if (safeFicha) {
    const planAnalysis = analisarPlanejamento(safeFicha);
    summaryParts.push(
      `Ficha de Planejamento: pontuação estimada de ${planAnalysis.score}/100.`
    );
    if (planAnalysis.pendencias.length > 0) {
      summaryParts.push(`Principais pendências: ${planAnalysis.pendencias.slice(0, 3).join(' ')}`);
    } else {
      summaryParts.push('Seu planejamento está completo e bem estruturado!');
    }
  }
  if (textMetrics) {
    summaryParts.push(
      `Produção Textual: ${textMetrics.palavras} palavras, ${textMetrics.paragrafos} parágrafo(s) e ${textMetrics.alertasMecanicos.length} alerta(s) de revisão.`
    );
  }
  if (summaryParts.length === 0) {
    return 'Olá! Posso ajudar a revisar sua tese, argumentos, proposta de intervenção e coesão textual. Escolha uma das sugestões acima ou digite sua dúvida.';
  }
  return summaryParts.join('\n\n');
}

export const AssistenteIA: React.FC<AssistenteIAProps> = ({
  open,
  onClose,
  ficha,
  texto,
  titulo,
  variant = 'drawer',
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Olá! Sou o Assistente Pedagógico do Plumbum. Analiso seu planejamento e sua redação em tempo real. Como posso ajudar agora?',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const planAnalysis = useMemo(() => {
    if (!ficha) return null;
    return analisarPlanejamento(buildSafeFicha(ficha));
  }, [ficha]);

  const textAnalysis = useMemo(() => {
    if (!texto || !texto.trim()) return null;
    return analyzeText(texto);
  }, [texto]);

  const handleSend = async (questionText?: string) => {
    const q = (questionText ?? input).trim();
    if (!q || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: q,
    };
    setMessages((prev) => [...prev, userMsg]);
    if (!questionText) setInput('');
    setLoading(true);

    let replyText = '';
    const apiUrl = import.meta.env.VITE_AI_API_URL as string | undefined;

    if (apiUrl && apiUrl.trim().length > 0) {
      try {
        const resp = await fetch(apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: q,
            titulo,
            ficha,
            texto,
          }),
        });
        if (resp.ok) {
          const data = (await resp.json()) as {
            answer?: string;
            reply?: string;
            message?: string;
          };
          replyText = data.answer || data.reply || data.message || '';
        }
      } catch {
        // Fallback silencioso para análise pedagógica baseada em regras
      }
    }

    if (!replyText) {
      replyText = generateRuleBasedResponse(q, ficha, texto);
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        sender: 'assistant',
        text: replyText,
      },
    ]);
    setLoading(false);
  };

  const content = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: variant === 'dialog' ? 500 : undefined,
      }}
    >
      {/* Header */}
      <Box
        sx={{
          px: 2.5,
          py: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          bgcolor: 'primary.main',
          color: 'primary.contrastText',
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center">
          <AutoAwesomeIcon />
          <Box>
            <Typography variant="subtitle1" fontWeight={700}>
              Assistente Pedagógico IA
            </Typography>
            {titulo && (
              <Typography variant="caption" sx={{ opacity: 0.9 }}>
                {titulo}
              </Typography>
            )}
          </Box>
        </Stack>
        <IconButton onClick={onClose} size="small" sx={{ color: 'inherit' }} aria-label="Fechar assistente">
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Diagnostic Summary */}
      <Box sx={{ p: 2, bgcolor: 'background.default' }}>
        {planAnalysis && (
          <Paper variant="outlined" sx={{ p: 1.5, mb: textAnalysis ? 1.5 : 0 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.5}>
              <Stack direction="row" spacing={0.75} alignItems="center">
                <PsychologyIcon color="primary" fontSize="small" />
                <Typography variant="body2" fontWeight={600}>
                  Prontidão do Plano
                </Typography>
              </Stack>
              <Chip
                size="small"
                color={planAnalysis.aprovado ? 'success' : 'warning'}
                label={`${planAnalysis.score}/100`}
              />
            </Stack>
            <LinearProgress
              variant="determinate"
              value={planAnalysis.score}
              color={planAnalysis.aprovado ? 'success' : 'primary'}
              sx={{ height: 6, borderRadius: 3, mb: 1 }}
            />
            {planAnalysis.pontosFortes.length > 0 && (
              <Stack direction="row" spacing={0.5} alignItems="center" mb={0.5}>
                <CheckCircleOutlineIcon color="success" sx={{ fontSize: 16 }} />
                <Typography variant="caption" color="text.secondary">
                  {planAnalysis.pontosFortes[0]}
                </Typography>
              </Stack>
            )}
            {planAnalysis.pendencias.length > 0 && (
              <Stack direction="row" spacing={0.5} alignItems="center">
                <WarningAmberIcon color="warning" sx={{ fontSize: 16 }} />
                <Typography variant="caption" color="text.secondary">
                  {planAnalysis.pendencias[0]}
                </Typography>
              </Stack>
            )}
          </Paper>
        )}

        {textAnalysis && (
          <Paper variant="outlined" sx={{ p: 1.5 }}>
            <Typography variant="body2" fontWeight={600} mb={0.75}>
              Diagnóstico do Texto
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip size="small" label={`${textAnalysis.palavras} palavras`} />
              <Chip size="small" label={`${textAnalysis.paragrafos} parágrafos`} />
              <Chip
                size="small"
                color={textAnalysis.alertasMecanicos.length > 0 ? 'warning' : 'success'}
                label={`${textAnalysis.alertasMecanicos.length} alertas`}
              />
            </Stack>
          </Paper>
        )}

        {!planAnalysis && !textAnalysis && (
          <Alert severity="info" sx={{ py: 0.5 }}>
            Abra uma ficha ou texto para receber análise contextual automática.
          </Alert>
        )}
      </Box>

      <Divider />

      {/* Quick Prompts */}
      <Box sx={{ px: 2, py: 1.25 }}>
        <Typography variant="caption" color="text.secondary" display="block" mb={0.75}>
          Perguntas rápidas:
        </Typography>
        <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
          {QUICK_PROMPTS.map((item) => (
            <Chip
              key={item.label}
              label={item.label}
              size="small"
              variant="outlined"
              color="primary"
              clickable
              onClick={() => handleSend(item.question)}
            />
          ))}
        </Stack>
      </Box>

      <Divider />

      {/* Messages */}
      <Box sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
        <Stack spacing={1.5}>
          {messages.map((msg) => (
            <Box
              key={msg.id}
              sx={{
                alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                maxWidth: '88%',
                bgcolor: msg.sender === 'user' ? 'primary.main' : 'action.hover',
                color: msg.sender === 'user' ? 'primary.contrastText' : 'text.primary',
                px: 1.75,
                py: 1.25,
                borderRadius: 2,
                whiteSpace: 'pre-line',
              }}
            >
              <Typography variant="body2">{msg.text}</Typography>
            </Box>
          ))}
          {loading && (
            <Stack direction="row" spacing={1} alignItems="center">
              <CircularProgress size={16} />
              <Typography variant="caption" color="text.secondary">
                Analisando...
              </Typography>
            </Stack>
          )}
        </Stack>
      </Box>

      <Divider />

      {/* Input */}
      <Box
        component="form"
        onSubmit={(e) => {
          e.preventDefault();
          void handleSend();
        }}
        sx={{ p: 1.5, display: 'flex', gap: 1, alignItems: 'center' }}
      >
        <TextField
          fullWidth
          size="small"
          placeholder="Pergunte sobre tese, argumentos, coesão..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <Button
          type="submit"
          variant="contained"
          disabled={!input.trim() || loading}
          endIcon={<SendIcon />}
        >
          Enviar
        </Button>
      </Box>
    </Box>
  );

  if (variant === 'dialog') {
    return (
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ p: 0 }} />
        <DialogContent sx={{ p: 0 }}>{content}</DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{ sx: { width: { xs: '100%', sm: 420 } } }}
    >
      {content}
    </Drawer>
  );
};
