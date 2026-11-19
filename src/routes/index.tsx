import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { Home } from '../pages/Home';
import { Cadastro } from '../pages/Cadastro';
import { Login } from '../pages/Login';
import { RecuperarSenha } from '../pages/RecuperarSenha';
import { Metodologia } from '../pages/Metodologia';
import { Sobre } from '../pages/Sobre';
import { Dev } from '../pages/Dev';
import Contato from '../pages/Contato';
import { PortalEstudante } from '../pages/PortalEstudante';
import { PortalProfessor } from '../pages/PortalProfessor';
import { CorrecaoPage } from '../pages/CorrecaoPage';
import { RelatoriosPage } from '../pages/RelatoriosPage';
import { GamificacaoPage } from '../pages/GamificacaoPage';
import { ProducaoTextual } from '../pages/ProducaoTextual';

import { Assunto } from '../pages/ficha-planejamento/Assunto';
import { Tema } from '../pages/ficha-planejamento/Tema';
import { TextosMotivadores } from '../pages/ficha-planejamento/TextosMotivadores';
import { PalavraChave } from '../pages/ficha-planejamento/PalavrasChave';
import { Tese } from '../pages/ficha-planejamento/Tese';
import { Argumentos } from '../pages/ficha-planejamento/Argumentos';
import { ListaIdeias } from '../pages/ficha-planejamento/ListaIdeias';
import { PropostaIntervencao } from '../pages/ficha-planejamento/PropostaIntervencao';
import { Resumo } from '../pages/ficha-planejamento/Resumo';

import { useAuthContext, useDrawerContext } from '../shared/contexts';
import { UserTipo } from '../shared/types/models';

interface ProtectedRouteProps {
  allowedRoles: UserTipo[];
  children: React.ReactElement;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles, children }) => {
  const { isAuthenticated, user } = useAuthContext();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (!allowedRoles.includes(user.user_tipo)) {
    const fallback = user.user_tipo === 'P' ? '/login/prof' : '/new';
    return <Navigate to={fallback} replace />;
  }

  return children;
};

export const AppRoutes = () => {
  const { setDrawerOptions } = useDrawerContext();
  const { isAuthenticated, user } = useAuthContext();

  useEffect(() => {
    const baseOptions = [
      { icon: 'home', path: '/home', label: 'Home' },
      { icon: 'menu_book', path: '/metodologia', label: 'Metodologia' },
      { icon: 'info', path: '/sobre', label: 'Sobre' },
      { icon: 'mail', path: '/contato', label: 'Contato' },
    ];

    if (!isAuthenticated || !user) {
      setDrawerOptions([
        ...baseOptions,
        { icon: 'login', path: '/login', label: 'Entrar' },
        { icon: 'person_add', path: '/cadastro', label: 'Cadastre-se' },
      ]);
      return;
    }

    if (user.user_tipo === 'P') {
      setDrawerOptions([
        ...baseOptions,
        { icon: 'school', path: '/login/prof', label: 'Portal do Professor' },
        { icon: 'assessment', path: '/login/relatorios', label: 'Relatórios' },
      ]);
      return;
    }

    setDrawerOptions([
      ...baseOptions,
      { icon: 'edit_note', path: '/new', label: 'Portal do Estudante' },
      { icon: 'emoji_events', path: '/gamificacao', label: 'Gamificação' },
      { icon: 'assessment', path: '/login/relatorios', label: 'Relatórios' },
    ]);
  }, [isAuthenticated, user, setDrawerOptions]);

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="*" element={<Navigate to="/home" replace />} />

      {/* PÁGINAS INSTITUCIONAIS E ACESSO */}
      <Route path="/home" element={<Home />} />
      <Route path="/metodologia" element={<Metodologia />} />
      <Route path="/sobre" element={<Sobre />} />
      <Route path="/contato" element={<Contato />} />
      <Route path="/cadastro" element={<Cadastro />} />
      <Route path="/login" element={<Login />} />
      <Route path="/recuperar-senha" element={<RecuperarSenha />} />
      <Route path="/dev" element={<Dev />} />

      {/* PORTAIS E FUNCIONALIDADES PROTEGIDAS */}
      <Route
        path="/new"
        element={
          <ProtectedRoute allowedRoles={['E', 'A']}>
            <PortalEstudante />
          </ProtectedRoute>
        }
      />
      <Route
        path="/login/textos"
        element={
          <ProtectedRoute allowedRoles={['E', 'A']}>
            <PortalEstudante />
          </ProtectedRoute>
        }
      />
      <Route
        path="/gamificacao"
        element={
          <ProtectedRoute allowedRoles={['E', 'A']}>
            <GamificacaoPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/txt"
        element={
          <ProtectedRoute allowedRoles={['E', 'A']}>
            <ProducaoTextual />
          </ProtectedRoute>
        }
      />
      <Route
        path="/login/prof"
        element={
          <ProtectedRoute allowedRoles={['P', 'A']}>
            <PortalProfessor />
          </ProtectedRoute>
        }
      />
      <Route
        path="/login/prof/correcao/:id_fp"
        element={
          <ProtectedRoute allowedRoles={['P', 'E', 'A']}>
            <CorrecaoPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/login/relatorios"
        element={
          <ProtectedRoute allowedRoles={['E', 'P', 'A']}>
            <RelatoriosPage />
          </ProtectedRoute>
        }
      />

      {/* FICHA DE PLANEJAMENTO (WIZARD 10 ETAPAS) */}
      <Route
        path="/new/ficha-planejamento/assunto"
        element={
          <ProtectedRoute allowedRoles={['E', 'A']}>
            <Assunto />
          </ProtectedRoute>
        }
      />
      <Route
        path="/new/ficha-planejamento/assunto/tema"
        element={
          <ProtectedRoute allowedRoles={['E', 'A']}>
            <Tema />
          </ProtectedRoute>
        }
      />
      <Route
        path="/new/ficha-planejamento/assunto/tema/textos-motivadores"
        element={
          <ProtectedRoute allowedRoles={['E', 'A']}>
            <TextosMotivadores />
          </ProtectedRoute>
        }
      />
      <Route
        path="/new/ficha-planejamento/assunto/tema/textos-motivadores/palavras-chave"
        element={
          <ProtectedRoute allowedRoles={['E', 'A']}>
            <PalavraChave />
          </ProtectedRoute>
        }
      />
      <Route
        path="/new/ficha-planejamento/assunto/tema/textos-motivadores/palavras-chave/tese"
        element={
          <ProtectedRoute allowedRoles={['E', 'A']}>
            <Tese />
          </ProtectedRoute>
        }
      />
      <Route
        path="/new/ficha-planejamento/assunto/tema/textos-motivadores/palavras-chave/tese/argumentos"
        element={
          <ProtectedRoute allowedRoles={['E', 'A']}>
            <Argumentos />
          </ProtectedRoute>
        }
      />
      <Route
        path="/new/ficha-planejamento/assunto/tema/textos-motivadores/palavras-chave/tese/argumentos/lista-ideias"
        element={
          <ProtectedRoute allowedRoles={['E', 'A']}>
            <ListaIdeias />
          </ProtectedRoute>
        }
      />
      <Route
        path="/new/ficha-planejamento/assunto/tema/textos-motivadores/palavras-chave/tese/argumentos/lista-ideias/intervencao"
        element={
          <ProtectedRoute allowedRoles={['E', 'A']}>
            <PropostaIntervencao />
          </ProtectedRoute>
        }
      />
      <Route
        path="/new/ficha-planejamento/assunto/tema/textos-motivadores/palavras-chave/tese/argumentos/lista-ideias/intervencao/resumo"
        element={
          <ProtectedRoute allowedRoles={['E', 'A']}>
            <Resumo />
          </ProtectedRoute>
        }
      />
      <Route
        path="/new/ficha-planejamento/assunto/tema/textos-motivadores/palavras-chave/tese/argumentos/lista-ideias/intervencao/producaotextual"
        element={
          <ProtectedRoute allowedRoles={['E', 'A']}>
            <ProducaoTextual />
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};
