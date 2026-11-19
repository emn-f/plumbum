# Requisitos Funcionais e Não Funcionais

Levantamento baseado nas funcionalidades implementadas e na estrutura técnica atual do repositório `plumbum`.

## Requisitos Funcionais (RF)

| ID | Requisito | Estado no Código |
|---|---|---|
| **RF-01** | Permitir cadastro de usuários com nome, e-mail, senha e perfil (Estudante ou Professor). | Implementado (`Cadastro.tsx`) com `react-hook-form`, envio `POST /user/save` e suporte a modo mock/real. |
| **RF-02** | Permitir autenticação de usuários por e-mail/senha, login social Google OAuth 2.0 e recuperação de senha. | Implementado (`Login.tsx`, `RecuperarSenha.tsx`, `AuthContext.tsx`) com JWT (`POST /auth/login`, `POST /auth/google`, `POST /auth/reset-password`) e `ProtectedRoute`. |
| **RF-03** | Disponibilizar Portal do Estudante com listagem filtrável de textos (`Todos`, `Rascunhos`, `Corrigidos`, `Aguardando correção`) e analytics. | Implementado (`PortalEstudante.tsx`, `AnalyticsDashboard.tsx`) com dados dinâmicos via `plumbumService.ts`. |
| **RF-04** | Disponibilizar Portal do Professor com visão de `Textos`, `Alunos`, `Turmas`, `Temas` e `Relatórios`, filtráveis por status de correção e respeitando privacidade de rascunhos. | Implementado (`PortalProfessor.tsx`) com gestão completa de turmas, temas e acesso à correção. |
| **RF-05** | Guiar o estudante em uma Ficha de Planejamento em 10 etapas com autosave, suporte multi-gênero e análise obrigatória do plano. | Implementado (`src/pages/ficha-planejamento/`) com persistência entre etapas, `generos_config` e validação antes da escrita. |
| **RF-06** | Disponibilizar editor de Produção Textual com painel lateral do planejamento, métricas em tempo real, verificação mecânica e OCR. | Implementado (`ProducaoTextual.tsx`) com contagem dinâmica (caracteres, linhas, palavras, verbos), checagem mecânica, OCR e salvamento. |
| **RF-07** | Oferecer navegação global via barra superior (`Navbar`), menu lateral retrátil (`MenuLateral`), rodapé (`Rodape`) e páginas institucionais (`/metodologia`, `/sobre`, `/contato`). | Implementado em `src/shared/components/` e `src/pages/`. |
| **RF-08** | Permitir que professores criem turmas e temas (para turmas específicas ou para a plataforma), e que estudantes criem redações personalizadas (sem correção vinculada). | Implementado no frontend (`PortalProfessor.tsx`, `Tema.tsx`) e no backend (`backend/php/index.php`, `backend/sql/schema.sql`). |
| **RF-09** | Suportar correção em duas etapas (Correção I: plano; Correção II: texto) com comentários categorizados e emissão de relatórios preliminares e finais. | Implementado (`CorrecaoPage.tsx` em `/login/prof/correcao/:id_fp`, `RelatoriosPage.tsx` em `/login/relatorios`) e persistido via `/comentarios` e `/relatorios`. |
| **RF-10** | Oferecer gamificação (conquistas e XP) e assistente pedagógico com IA. | Implementado (`GamificacaoPage.tsx` em `/gamificacao`, `AssistenteIA.tsx` com suporte a `VITE_AI_API_URL` ou modo local). |

## Requisitos Não Funcionais (RNF)

| ID | Requisito | Detalhes |
|---|---|---|
| **RNF-01** | **Stack Frontend:** Aplicação SPA em React 18 com TypeScript 5 (strict) e Vite 5. | `package.json` (`react@^18.3.1`, `typescript@^5.6.3`, `vite@^5.4.11`). |
| **RNF-02** | **Design System, Formulários e Responsividade:** Uso de Material UI v5, React Hook Form e viewport responsivo. | `@mui/material@^5.18.0`, `react-hook-form@^7.53.2`, `<meta name="viewport">`. |
| **RNF-03** | **Suporte a Temas:** Alternância entre tema claro (`Light`) e escuro (`Dark`) via contexto. | `ThemeContext.tsx`, `Light.ts`, `Dark.ts`. |
| **RNF-04** | **Comunicação HTTP, Segurança JWT e CORS:** Comunicação REST com backend PHP (`backend/php/`) via `VITE_API_URL`, autenticação JWT Bearer e CORS configurável por ambiente. | `src/http-common.ts`, `backend/php/JwtHelper.php`, `backend/php/Cors.php`. |
| **RNF-05** | **Qualidade, Testes e Deploy:** Tipagem estrita (`npm run typecheck`), lint (`npm run lint`), testes unitários (`Vitest`), E2E (`Playwright`) e containerização (`Docker Compose` + `Nginx`). | `package.json`, `vitest.config.ts` / `vite.config.ts`, `playwright.config.ts`, `docker-compose.yml`. |
