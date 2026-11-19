import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AuthSession, User, UserTipo } from '../types/models';
import { getStoredSession, plumbumService } from '../services/api/plumbumService';

interface IAuthContextData {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, senha: string) => Promise<AuthSession>;
  register: (payload: {
    nome: string;
    email: string;
    senha: string;
    tipo: UserTipo | '1' | '2';
  }) => Promise<AuthSession>;
  loginWithGoogle: (payload: {
    email: string;
    nome: string;
    googleId: string;
    tipo?: UserTipo;
  }) => Promise<AuthSession>;
  logout: () => void;
  refreshUser: (updated: Partial<User>) => void;
}

const AuthContext = createContext<IAuthContextData>({} as IAuthContextData);

export const useAuthContext = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children?: React.ReactNode }> = ({
  children,
}) => {
  const [session, setSession] = useState<AuthSession | null>(() => getStoredSession());
  const [isLoading] = useState(false);

  useEffect(() => {
    const onStorage = () => {
      setSession(getStoredSession());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const login = useCallback(async (email: string, senha: string) => {
    const res = await plumbumService.login(email, senha);
    setSession(res);
    return res;
  }, []);

  const register = useCallback(
    async (payload: {
      nome: string;
      email: string;
      senha: string;
      tipo: UserTipo | '1' | '2';
    }) => {
      const res = await plumbumService.register(payload);
      setSession(res);
      return res;
    },
    []
  );

  const loginWithGoogle = useCallback(
    async (payload: {
      email: string;
      nome: string;
      googleId: string;
      tipo?: UserTipo;
    }) => {
      const res = await plumbumService.loginWithGoogle(payload);
      setSession(res);
      return res;
    },
    []
  );

  const logout = useCallback(() => {
    plumbumService.logout();
    setSession(null);
  }, []);

  const refreshUser = useCallback((updated: Partial<User>) => {
    setSession((prev) => {
      if (!prev) return prev;
      const next: AuthSession = {
        ...prev,
        user: { ...prev.user, ...updated },
      };
      localStorage.setItem('plumbum_session', JSON.stringify(next));
      return next;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        token: session?.token ?? null,
        isAuthenticated: Boolean(session?.token && session?.user),
        isLoading,
        login,
        register,
        loginWithGoogle,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
