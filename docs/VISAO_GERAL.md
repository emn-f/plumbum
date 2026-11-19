# Plumbum — Visão Geral e Recursos Existentes

O **Plumbum** é uma plataforma web educacional voltada à investigação e construção de textos (redação), desenvolvida no âmbito do **Grupo de Pesquisa Mosaico** no Instituto Federal da Bahia (IFBA), Campus Camaçari.

## Stack Tecnológica

- **Frontend:** React 18 (`react@^18.3.1`, `react-dom@^18.3.1`) com TypeScript 5 (`typescript@^5.6.3`, modo strict) e **Vite 5** (`vite@^5.4.11`).
- **Roteamento:** `react-router-dom` v6 (`BrowserRouter`, `Routes`, `Route`, `Navigate`, `ProtectedRoute` por perfil).
- **UI & Formulários:** Material UI v5 (`@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled`) e `react-hook-form` (`^7.53.2`).
- **HTTP Client & Modo Mock:** `axios` (`src/http-common.ts`) configurado via `VITE_API_URL` (padrão `http://localhost:80/plumbum-api`) com interceptor JWT (`plumbum_session`) e camada de serviço (`src/shared/services/api/plumbumService.ts`) com fallback standalone (`VITE_USE_MOCK_API=true` via `mockStore.ts`).
- **Testes & Qualidade:** ESLint, `tsc --noEmit`, Vitest + React Testing Library (`npm run test`) e Playwright E2E (`npm run test:e2e`).
- **Backend/API e Infraestrutura:** Backend de referência em PHP 8.2 + MySQL 8.0 integrado ao repositório (`backend/php/`, `backend/sql/schema.sql`), além de suporte a Docker Compose (`Dockerfile`, `docker-compose.yml`, `nginx.conf`). Veja detalhes completos em [MODELO_BANCO_E_API.md](./MODELO_BANCO_E_API.md), [DEPLOY.md](./DEPLOY.md) e o histórico da pesquisa em [PESQUISA_E_BOLSA_IFBA.md](./PESQUISA_E_BOLSA_IFBA.md).

## Arquitetura de Pastas (`src/` e `backend/`)

- `src/routes/index.tsx`: Definição central de rotas (`AppRoutes`), proteção por perfil (`ProtectedRoute`) e opções dinâmicas do menu lateral (`DrawerContext`).
- `src/pages/`: Páginas principais da aplicação (`Home`, `Metodologia`, `Sobre`, `Contato`, `Cadastro`, `Login`, `RecuperarSenha`, `Dev`, `PortalEstudante`, `PortalProfessor`, `CorrecaoPage`, `RelatoriosPage`, `GamificacaoPage`, `ProducaoTextual`).
- `src/pages/ficha-planejamento/`: Fluxo guiado (wizard) em 10 etapas para planejamento e produção textual com autosave e suporte multi-gênero.
- `src/shared/components/`: Componentes reutilizáveis (`Navbar`, `Rodape`, `MenuLateral`, `AnalyticsDashboard`, `AssistenteIA`, `placeholderEscritores`).
- `src/shared/contexts/`: Contextos globais (`AuthContext` com JWT/OAuth, `ThemeContext` com temas `Light` e `Dark`, `DrawerContext`).
- `src/shared/services/api/`: Cliente Axios (`axios-config`), serviço unificado (`plumbumService.ts`) e armazenamento local simulado (`mockStore.ts`).
- `src/shared/types/models.ts`: Tipagens compartilhadas do domínio.
- `src/http-common.ts`: Instância base do Axios configurada com `import.meta.env.VITE_API_URL` e interceptor `Authorization: Bearer`.
- `backend/sql/schema.sql`: Schema MySQL completo (14 tabelas, trigger `usuarios_AFTER_INSERT` e seeds de `generos_config`).
- `backend/php/`: API REST em PHP (`index.php`, `DbConnect.php`, `JwtHelper.php`, `Cors.php`, `.htaccess`).

## Recursos e Funcionalidades Existentes

### 1. Páginas Institucionais e de Acesso
- **Home (`/home`):** Apresentação da plataforma e chamada para metodologia (`/metodologia`).
- **Metodologia (`/metodologia`):** Detalhamento pedagógico do planejamento textual em etapas.
- **Sobre (`/sobre`):** Informações sobre o projeto, o Grupo de Pesquisa Mosaico e o IFBA Camaçari.
- **Contato (`/contato`):** Página de contato da plataforma.
- **Cadastro (`/cadastro`):** Formulário validado com `react-hook-form` (Nome, E-mail, Senha e perfil `Estudante` = `E` ou `Professor` = `P`), enviando `POST` para `/user/save`.
- **Login (`/login`):** Autenticação por e-mail e senha (`POST /auth/login`) com emissão de JWT, além de suporte opcional a Google Sign-In OAuth 2.0 (`POST /auth/google` via `VITE_GOOGLE_CLIENT_ID`).
- **Recuperar Senha (`/recuperar-senha`):** Fluxo de redefinição de senha (`POST /auth/reset-password`).
- **Dev (`/dev`):** Página de desenvolvimento/atalho técnico (rotas não mapeadas `*` redirecionam para `/home`).

### 2. Portais por Perfil
- **Portal do Estudante (`/new` e `/login/textos`):**
  - Filtros de status de redação: `Todos`, `Rascunhos`, `Corrigidos`, `Aguardando correção`.
  - Acesso a relatórios (`/login/relatorios`), gamificação (`/gamificacao`), painel de analytics (`AnalyticsDashboard`) e criação de novo texto (`/new/ficha-planejamento/assunto`).
- **Portal do Professor (`/login/prof`):**
  - Seções de navegação: `Textos`, `Alunos`, `Turmas`, `Temas` e `Relatórios`.
  - Filtros de status de correção (`Todos`, `Corrigidos`, `Aguardando correção`), respeitando a regra de privacidade (rascunhos privados não são exibidos).
  - Acesso direto à tela de correção (`/login/prof/correcao/:id_fp`).

### 3. Ficha de Planejamento (Wizard em 10 Etapas)
Fluxo sequencial sob `/new/ficha-planejamento/` com autosave, seleção de gênero textual (`generos_config`) e análise obrigatória de consistência do plano:
1. **Assunto (`assunto`):** Definição ampla do tópico e seleção de gênero textual.
2. **Tema (`assunto/tema`):** Recorte específico do tema (de turma, da plataforma ou personalizado).
3. **Textos Motivadores (`.../textos-motivadores`):** Espaço para consulta/apoio aos textos motivadores.
4. **Palavras-Chave (`.../palavras-chave`):** Definição de palavras-chave do texto.
5. **Tese (`.../tese`):** Formulação da tese a ser defendida.
6. **Argumentos (`.../argumentos`):** Estruturação dos argumentos principais.
7. **Lista de Ideias (`.../lista-ideias`):** Levantamento de ideias complementares.
8. **Proposta de Intervenção (`.../intervencao`):** Preenchimento estruturado em 4 perguntas (*O que deve ser feito?*, *Quem deve fazer?*, *Como será feito?*, *Qual o resultado esperado?*).
9. **Resumo (`.../intervencao/resumo`):** Consolidação visual e análise obrigatória do planejamento antes da escrita.
10. **Produção Textual (`.../intervencao/producaotextual` e `/txt`):** Editor dinâmico com painel lateral (`MEU PLANEJAMENTO`), métricas em tempo real (caracteres com/sem espaço, linhas, palavras e verbos), verificação mecânica e suporte a OCR.

### 4. Correção em Duas Etapas, Gamificação e IA
- **Correção I e II (`/login/prof/correcao/:id_fp`):** Avaliação do plano (`fp_correcao`) e do texto (`txt_correcao`) com comentários categorizados (`comentarios_correcao`).
- **Relatórios (`/login/relatorios`):** Emissão e visualização de relatórios **Preliminares** e **Finais**.
- **Gamificação (`/gamificacao`):** Acompanhamento de conquistas (`conquistas_usuario`), níveis e XP do estudante.
- **Assistente de IA (`AssistenteIA`):** Apoio pedagógico contextual no planejamento e escrita (via `VITE_AI_API_URL` ou assistente local).
