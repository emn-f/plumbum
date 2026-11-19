import { describe, expect, it } from 'vitest';
import { analyzeText } from './textAnalyzer';

describe('analyzeText', () => {
  it('returns zeroed metrics for empty or whitespace-only text', () => {
    const empty = analyzeText('');
    expect(empty.caracteresComEspaco).toBe(0);
    expect(empty.caracteresSemEspaco).toBe(0);
    expect(empty.palavras).toBe(0);
    expect(empty.linhas).toBe(0);
    expect(empty.paragrafos).toBe(0);
    expect(empty.verbosCount).toBe(0);
    expect(empty.verbosEncontrados).toEqual([]);
    expect(empty.verbosRepetidos).toEqual([]);
    expect(empty.palavrasRepetidas).toEqual([]);
    expect(empty.alertasMecanicos).toEqual([]);

    const spaces = analyzeText('   \n  ');
    expect(spaces.palavras).toBe(0);
    expect(spaces.linhas).toBe(0);
    expect(spaces.paragrafos).toBe(0);
  });

  it('counts characters with/without spaces, words, lines, and paragraphs accurately', () => {
    const sample = 'Primeiro parágrafo curto.\nSegundo parágrafo com mais palavras.';
    const result = analyzeText(sample);

    expect(result.caracteresComEspaco).toBe(sample.length);
    expect(result.caracteresSemEspaco).toBe(sample.replace(/\s/g, '').length);
    expect(result.palavras).toBe(8);
    expect(result.linhas).toBe(2);
    expect(result.paragrafos).toBe(2);
  });

  it('wraps lines longer than 80 characters when counting linhas', () => {
    const longLine = 'a'.repeat(161);
    const result = analyzeText(longLine);
    expect(result.linhas).toBe(3);
    expect(result.paragrafos).toBe(1);
  });

  it('detects Portuguese regular and irregular verbs while excluding non-verbs', () => {
    const text = 'O estudante deve estudar bastante para alcançar lugar melhor no mercado.';
    const result = analyzeText(text);

    expect(result.verbosEncontrados).toContain('deve');
    expect(result.verbosEncontrados).toContain('estudar');
    expect(result.verbosEncontrados).toContain('alcançar');
    expect(result.verbosEncontrados).not.toContain('lugar');
    expect(result.verbosEncontrados).not.toContain('mercado');
    expect(result.verbosEncontrados).not.toContain('melhor');
    expect(result.verbosCount).toBe(3);
  });

  it('flags repeated verbs (>= 3) and repeated non-stopword words (>= 4)', () => {
    const text =
      'Precisamos falar sobre educação. Falar ajuda a transformar. Falar sempre esclarece. ' +
      'Educação transforma vidas. Educação gera cidadania. Educação constrói futuro.';
    const result = analyzeText(text);

    const repeatedVerb = result.verbosRepetidos.find((v) => v.verbo === 'falar');
    expect(repeatedVerb).toEqual({ verbo: 'falar', count: 3 });

    const repeatedWord = result.palavrasRepetidas.find((w) => w.palavra === 'educação');
    expect(repeatedWord).toEqual({ palavra: 'educação', count: 4 });

    expect(
      result.alertasMecanicos.some(
        (a) => a.tipo === 'repeticao' && a.trecho === 'falar'
      )
    ).toBe(true);
    expect(
      result.alertasMecanicos.some(
        (a) => a.tipo === 'repeticao' && a.trecho === 'educação'
      )
    ).toBe(true);
  });

  it('detects mechanical alerts for spelling errors and spacing/punctuation issues', () => {
    const text = 'Concerteza  isso aconteceu ,apartir de ontem.';
    const result = analyzeText(text);

    expect(
      result.alertasMecanicos.some(
        (a) => a.tipo === 'ortografia' && a.sugestao === 'com certeza'
      )
    ).toBe(true);
    expect(
      result.alertasMecanicos.some(
        (a) => a.tipo === 'ortografia' && a.sugestao === 'a partir'
      )
    ).toBe(true);
    expect(
      result.alertasMecanicos.some(
        (a) => a.tipo === 'pontuacao' && a.mensagem.includes('espaços duplos')
      )
    ).toBe(true);
    expect(
      result.alertasMecanicos.some(
        (a) => a.tipo === 'pontuacao' && a.mensagem.includes('espaço antes')
      )
    ).toBe(true);
    expect(
      result.alertasMecanicos.some(
        (a) => a.tipo === 'pontuacao' && a.mensagem.includes('Falta espaço após')
      )
    ).toBe(true);
  });

  it('flags overly long sentences (> 45 words) as estilo alert', () => {
    const longSentence = `${Array.from({ length: 48 }, () => 'palavra').join(' ')}.`;
    const result = analyzeText(longSentence);

    expect(result.alertasMecanicos.some((a) => a.tipo === 'estilo')).toBe(true);
  });
});
