import { describe, expect, it } from 'vitest';
import { FichaPlanejamento } from '../types/models';
import { analisarPlanejamento } from './fichaValidation';

function makeBaseFicha(
  overrides: Partial<FichaPlanejamento> = {}
): FichaPlanejamento {
  return {
    id_fp: 1,
    estudante_id: 2,
    fp_assunto: 'Educação e Inclusão Digital',
    fp_id_tema: 1,
    fp_tema_titulo: 'Os desafios da democratização do acesso à internet no Brasil',
    fp_tema_personalizado: '',
    fp_flag_tema_personalizado: 'N',
    fp_genero: 'dissertativo-argumentativo',
    fp_pc1: 'inclusão digital',
    fp_pc2: 'desigualdade',
    fp_pc3: 'cidadania',
    fp_tese: 'A exclusão digital limita o exercício pleno da cidadania no Brasil.',
    fp_argumentos:
      'Argumento 1: falta de infraestrutura nas regiões periféricas. Argumento 2: ausência de letramento digital.',
    fp_ideias_soltas: 'Constituição Federal de 1988, Art. 205.',
    fp_flag_ideias_soltas: 'S',
    proposta_intervencao: {
      pi_que: 'Ampliar pontos públicos de acesso à internet banda larga',
      pi_quem: 'Ministério das Comunicações em parceria com prefeituras',
      pi_como: 'Por meio da instalação de redes comunitárias em escolas públicas',
      pi_onde: 'Periferias urbanas e zonas rurais',
      pi_obj: 'Garantir inclusão digital e acesso igualitário à educação',
    },
    fp_correcao: 0,
    fp_status: 'rascunho',
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('analisarPlanejamento', () => {
  it('approves a complete dissertativo-argumentativo ficha with score 100 and no pendencias', () => {
    const ficha = makeBaseFicha();
    const result = analisarPlanejamento(ficha);

    expect(result.score).toBe(100);
    expect(result.aprovado).toBe(true);
    expect(result.pendencias).toEqual([]);
    expect(result.pontosFortes).toContain(
      'Proposta de Intervenção completa com os 4 elementos essenciais.'
    );
  });

  it('requires all 4 intervention elements for dissertativo-argumentativo', () => {
    const ficha = makeBaseFicha({
      proposta_intervencao: {
        pi_que: 'Ampliar internet',
        pi_quem: '',
        pi_como: 'Via parcerias',
        pi_onde: '',
        pi_obj: '',
      },
    });
    const result = analisarPlanejamento(ficha);

    expect(result.aprovado).toBe(false);
    expect(result.pendencias).toContain(
      'Preencha o elemento "Agente (Quem)" da Proposta de Intervenção.'
    );
    expect(result.pendencias).toContain(
      'Preencha o elemento "Finalidade (Objetivo)" da Proposta de Intervenção.'
    );
    expect(result.score).toBe(90);
  });

  it('does not require intervention elements for cronica and reaches score 100', () => {
    const ficha = makeBaseFicha({
      fp_genero: 'cronica',
      proposta_intervencao: {
        pi_que: '',
        pi_quem: '',
        pi_como: '',
        pi_onde: '',
        pi_obj: '',
      },
    });
    const result = analisarPlanejamento(ficha);

    expect(result.score).toBe(100);
    expect(result.aprovado).toBe(true);
    expect(result.pendencias).toEqual([]);
  });

  it('reports pendencias and fails approval when mandatory fields are missing or too short', () => {
    const ficha = makeBaseFicha({
      fp_assunto: '',
      fp_id_tema: null,
      fp_tema_titulo: '',
      fp_pc1: 'única',
      fp_pc2: '',
      fp_pc3: '',
      fp_tese: 'Curta',
      fp_argumentos: 'Pouco texto',
    });
    const result = analisarPlanejamento(ficha);

    expect(result.aprovado).toBe(false);
    expect(result.score).toBeLessThan(70);
    expect(result.pendencias).toContain('Defina o assunto principal do planejamento.');
    expect(result.pendencias).toContain(
      'Selecione um tema da plataforma ou informe um tema personalizado.'
    );
    expect(result.pendencias).toContain(
      'Informe pelo menos 2 palavras-chave relacionadas ao tema.'
    );
    expect(result.pendencias).toContain(
      'Elabore uma tese com pelo menos 15 caracteres.'
    );
    expect(result.pendencias).toContain(
      'Desenvolva seus argumentos com pelo menos 20 caracteres.'
    );
  });
});
