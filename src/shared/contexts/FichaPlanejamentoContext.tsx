import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  FichaPlanejamento,
  GeneroTextual,
  PropostaIntervencao,
} from '../types/models';
import { plumbumService } from '../services/api/plumbumService';
import { useAuthContext } from './AuthContext';

export type SaveStatus = 'idle' | 'saving' | 'saved' | 'error';

export interface FichaDraftState {
  id_fp?: number;
  fp_assunto: string;
  fp_id_tema: number | null;
  fp_tema_titulo: string;
  fp_tema_personalizado: string;
  fp_flag_tema_personalizado: 'S' | 'N';
  fp_genero: GeneroTextual;
  fp_pc1: string;
  fp_pc2: string;
  fp_pc3: string;
  fp_tese: string;
  fp_argumentos: string;
  fp_ideias_soltas: string;
  fp_flag_ideias_soltas: 'S' | 'N';
  proposta_intervencao: PropostaIntervencao;
  campos_genero: Record<string, string>;
  fp_correcao: 0 | 1;
  fp_status: 'rascunho' | 'aguardando' | 'corrigido';
  analise_aprovada: boolean;
}

const DEFAULT_FICHA_STATE: FichaDraftState = {
  fp_assunto: '',
  fp_id_tema: null,
  fp_tema_titulo: '',
  fp_tema_personalizado: '',
  fp_flag_tema_personalizado: 'N',
  fp_genero: 'dissertativo-argumentativo',
  fp_pc1: '',
  fp_pc2: '',
  fp_pc3: '',
  fp_tese: '',
  fp_argumentos: '',
  fp_ideias_soltas: '',
  fp_flag_ideias_soltas: 'N',
  proposta_intervencao: {
    pi_que: '',
    pi_quem: '',
    pi_como: '',
    pi_onde: '',
    pi_obj: '',
  },
  campos_genero: {},
  fp_correcao: 0,
  fp_status: 'rascunho',
  analise_aprovada: false,
};

const LOCAL_DRAFT_KEY = 'plumbum_active_ficha_draft';

interface IFichaPlanejamentoContextData {
  ficha: FichaDraftState;
  saveStatus: SaveStatus;
  lastSavedAt: string | null;
  updateFicha: (partial: Partial<FichaDraftState>) => void;
  updateProposta: (partial: Partial<PropostaIntervencao>) => void;
  saveNow: (statusOverride?: 'rascunho' | 'aguardando') => Promise<FichaPlanejamento | null>;
  loadFicha: (idFp: number) => Promise<void>;
  resetFicha: () => void;
}

const FichaPlanejamentoContext = createContext<IFichaPlanejamentoContextData>(
  {} as IFichaPlanejamentoContextData
);

export const useFichaPlanejamento = () => useContext(FichaPlanejamentoContext);

export const FichaPlanejamentoProvider: React.FC<{ children?: React.ReactNode }> = ({
  children,
}) => {
  const { user } = useAuthContext();
  const [ficha, setFicha] = useState<FichaDraftState>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_DRAFT_KEY);
      if (raw) {
        return { ...DEFAULT_FICHA_STATE, ...JSON.parse(raw) };
      }
    } catch {
      // ignore
    }
    return DEFAULT_FICHA_STATE;
  });
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isDirtyRef = useRef(false);

  const persistToApi = useCallback(
    async (
      state: FichaDraftState,
      statusOverride?: 'rascunho' | 'aguardando'
    ): Promise<FichaPlanejamento | null> => {
      if (!user) return null;
      setSaveStatus('saving');
      try {
        const nextStatus = statusOverride ?? state.fp_status;
        const saved = await plumbumService.saveFicha({
          id_fp: state.id_fp,
          estudante_id: user.id_user,
          estudante_nome: user.user_nome,
          turma_id: user.turma_id ?? null,
          fp_assunto: state.fp_assunto,
          fp_id_tema: state.fp_id_tema,
          fp_tema_titulo: state.fp_tema_titulo || state.fp_tema_personalizado,
          fp_tema_personalizado: state.fp_tema_personalizado,
          fp_flag_tema_personalizado: state.fp_flag_tema_personalizado,
          fp_genero: state.fp_genero,
          fp_pc1: state.fp_pc1,
          fp_pc2: state.fp_pc2,
          fp_pc3: state.fp_pc3,
          fp_tese: state.fp_tese,
          fp_argumentos: state.fp_argumentos,
          fp_ideias_soltas: state.fp_ideias_soltas,
          fp_flag_ideias_soltas: state.fp_flag_ideias_soltas,
          proposta_intervencao: state.proposta_intervencao,
          campos_genero: state.campos_genero,
          fp_correcao: state.fp_correcao,
          fp_status: nextStatus,
          analise_aprovada: state.analise_aprovada,
        });
        setFicha((prev) => {
          const merged = { ...prev, id_fp: saved.id_fp, fp_status: saved.fp_status };
          localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(merged));
          return merged;
        });
        setSaveStatus('saved');
        setLastSavedAt(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
        return saved;
      } catch {
        setSaveStatus('error');
        return null;
      }
    },
    [user]
  );

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(ficha));
    } catch {
      // ignore
    }
    if (!isDirtyRef.current || !user) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      isDirtyRef.current = false;
      void persistToApi(ficha);
    }, 900);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [ficha, user, persistToApi]);

  const updateFicha = useCallback((partial: Partial<FichaDraftState>) => {
    isDirtyRef.current = true;
    setFicha((prev) => ({ ...prev, ...partial }));
  }, []);

  const updateProposta = useCallback((partial: Partial<PropostaIntervencao>) => {
    isDirtyRef.current = true;
    setFicha((prev) => ({
      ...prev,
      proposta_intervencao: { ...prev.proposta_intervencao, ...partial },
    }));
  }, []);

  const saveNow = useCallback(
    async (statusOverride?: 'rascunho' | 'aguardando') => {
      isDirtyRef.current = false;
      if (debounceRef.current) clearTimeout(debounceRef.current);
      return persistToApi(ficha, statusOverride);
    },
    [ficha, persistToApi]
  );

  const loadFicha = useCallback(async (idFp: number) => {
    const found = await plumbumService.getFichaById(idFp);
    if (!found) return;
    isDirtyRef.current = false;
    const loaded: FichaDraftState = {
      id_fp: found.id_fp,
      fp_assunto: found.fp_assunto,
      fp_id_tema: found.fp_id_tema,
      fp_tema_titulo: found.fp_tema_titulo || '',
      fp_tema_personalizado: found.fp_tema_personalizado,
      fp_flag_tema_personalizado: found.fp_flag_tema_personalizado,
      fp_genero: found.fp_genero || 'dissertativo-argumentativo',
      fp_pc1: found.fp_pc1,
      fp_pc2: found.fp_pc2,
      fp_pc3: found.fp_pc3,
      fp_tese: found.fp_tese,
      fp_argumentos: found.fp_argumentos,
      fp_ideias_soltas: found.fp_ideias_soltas,
      fp_flag_ideias_soltas: found.fp_flag_ideias_soltas,
      proposta_intervencao: found.proposta_intervencao,
      campos_genero: found.campos_genero || {},
      fp_correcao: found.fp_correcao,
      fp_status: found.fp_status,
      analise_aprovada: Boolean(found.analise_aprovada),
    };
    setFicha(loaded);
    localStorage.setItem(LOCAL_DRAFT_KEY, JSON.stringify(loaded));
  }, []);

  const resetFicha = useCallback(() => {
    isDirtyRef.current = false;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setFicha(DEFAULT_FICHA_STATE);
    setSaveStatus('idle');
    setLastSavedAt(null);
    localStorage.removeItem(LOCAL_DRAFT_KEY);
  }, []);

  return (
    <FichaPlanejamentoContext.Provider
      value={{
        ficha,
        saveStatus,
        lastSavedAt,
        updateFicha,
        updateProposta,
        saveNow,
        loadFicha,
        resetFicha,
      }}
    >
      {children}
    </FichaPlanejamentoContext.Provider>
  );
};
