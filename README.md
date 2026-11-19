# 📝 Plumbum | Plataforma de Construção de Textos

O **Plumbum** é uma plataforma web educacional voltada à investigação e construção de textos, desenvolvida no âmbito do **Grupo de Pesquisa Mosaico** no **Instituto Federal da Bahia (IFBA), Campus Camaçari**, com origem em projetos de Iniciação Científica (PIBIC / PIBIC-EM).

---

## 🛠️ Stack Tecnológica

- **Frontend:** React 18, TypeScript 5 (strict mode), Vite 5
- **UI & Formulários:** Material UI v5 (`@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled`), React Hook Form, React Router v6
- **Comunicação HTTP:** Axios (`VITE_API_URL` com interceptor JWT e modo standalone/mock via `VITE_USE_MOCK_API`)
- **Qualidade & Testes:** ESLint, `tsc --noEmit`, Vitest + React Testing Library, Playwright (E2E)
- **Backend de Referência & Infraestrutura:** PHP 8.2 + MySQL 8.0 (`backend/php/`, `backend/sql/schema.sql`), Nginx e Docker Compose (`Dockerfile`, `docker-compose.yml`)

---

## 🚀 Início Rápido

### Pré-requisitos
- Node.js 18+ e npm
- _(Opcional)_ Docker e Docker Compose para subir o ambiente completo (Frontend + API PHP + MySQL)

### Execução local (modo standalone/mock)

```bash
# 1. Instalar dependências
npm install

# 2. Configurar variáveis de ambiente
cp .env.example .env

# 3. Iniciar servidor de desenvolvimento Vite
npm run dev
```

Acesse a aplicação em `http://localhost:5173`.

#### Credenciais de demonstração (modo mock)
- **Estudante:** `estudante@plumbum.ifba.edu.br` — senha: `123456`
- **Professor:** `professor@plumbum.ifba.edu.br` — senha: `123456`

### Execução com Docker Compose (Frontend + PHP + MySQL)

```bash
docker compose up -d --build
```

Veja detalhes de variáveis de ambiente, proxy reverso e deploy tradicional em [`docs/DEPLOY.md`](./docs/DEPLOY.md).

---

## 📜 Scripts Disponíveis

| Script | Descrição |
| --- | --- |
| `npm run dev` | Inicia o servidor de desenvolvimento Vite |
| `npm run build` | Executa `tsc --noEmit` e gera o build de produção em `dist/` |
| `npm run lint` | Executa o ESLint nos arquivos `.ts` e `.tsx` em `src/` |
| `npm run typecheck` | Verifica a tipagem TypeScript sem emitir arquivos (`tsc --noEmit`) |
| `npm run test` | Executa a suíte de testes unitários e de integração com Vitest |
| `npm run test:e2e` | Executa os testes ponta a ponta (E2E) com Playwright |

---

## ✨ Funcionalidades Implementadas

1. **Autenticação, Perfis e Segurança (JWT & OAuth):**
   - Cadastro (`/cadastro`), login (`/login`), recuperação de senha (`/recuperar-senha`) e login social com Google Sign-In (OAuth 2.0 via `VITE_GOOGLE_CLIENT_ID`).
   - Sessão autenticada com token JWT, `ProtectedRoute` por perfil (`E` Estudante, `P` Professor, `A` Administrador) e interceptor Axios.
2. **Páginas Institucionais:**
   - Apresentação da plataforma (`/home`), metodologia de planejamento textual (`/metodologia`), informações sobre o projeto e pesquisa (`/sobre`) e contato (`/contato`).
3. **Ficha de Planejamento (Wizard em 10 Etapas):**
   - Fluxo sequencial (`/new/ficha-planejamento/...`) com autosave, suporte a múltiplos gêneros textuais (`generos_config`) e análise obrigatória de consistência do plano antes do avanço para a escrita.
4. **Editor de Produção Textual Dinâmico (`/txt`):**
   - Painel lateral `MEU PLANEJAMENTO` sincronizado com a ficha, métricas em tempo real (caracteres com/sem espaço, linhas, palavras, verbos), verificação mecânica de escrita e suporte a OCR para digitalização de textos manuscritos.
5. **Portais por Perfil e Privacidade:**
   - **Portal do Estudante (`/new`, `/login/textos`):** filtros por `Todos`, `Rascunhos`, `Corrigidos` e `Aguardando correção`.
   - **Portal do Professor (`/login/prof`):** abas `Textos`, `Alunos`, `Turmas`, `Temas` e `Relatórios`, respeitando a regra de privacidade (rascunhos privados do estudante não são exibidos ao professor).
6. **Gestão de Turmas e Temas:**
   - Criação de turmas (`turmas`), vínculo de alunos e publicação de temas para turmas específicas ou para toda a plataforma (`ficha_tema`, `vinculo_tema_prof`), além de temas personalizados pelo estudante.
7. **Correção em Duas Etapas e Relatórios:**
   - **Correção I (Plano)** e **Correção II (Texto)** em `/login/prof/correcao/:id_fp` com comentários categorizados (`comentarios_correcao`) e emissão de relatórios **Preliminares** e **Finais** (`/login/relatorios`).
8. **Gamificação, Analytics e Assistente de IA:**
   - Sistema de conquistas e XP (`/gamificacao`), painel de analytics de desempenho (`AnalyticsDashboard`) e assistente pedagógico com IA (`AssistenteIA`, configurável via `VITE_AI_API_URL` ou modo local).

---

## 📚 Documentação Adicional

- [`docs/VISAO_GERAL.md`](./docs/VISAO_GERAL.md) — Arquitetura, stack e mapa de funcionalidades.
- [`docs/REQUISITOS.md`](./docs/REQUISITOS.md) — Requisitos funcionais e não funcionais com estado no código.
- [`docs/REGRAS_DE_NEGOCIO.md`](./docs/REGRAS_DE_NEGOCIO.md) — Perfis, ciclo de vida, privacidade e regras pedagógicas.
- [`docs/MODELO_BANCO_E_API.md`](./docs/MODELO_BANCO_E_API.md) — Schema MySQL (`backend/sql/schema.sql`) e endpoints da API PHP (`backend/php/`).
- [`docs/DEPLOY.md`](./docs/DEPLOY.md) — Variáveis de ambiente, Docker Compose e deploy em produção.
- [`docs/PESQUISA_E_BOLSA_IFBA.md`](./docs/PESQUISA_E_BOLSA_IFBA.md) — Contexto acadêmico e histórico PIBIC/IFBA.
- [`docs/HISTORICO_E_FEATS.md`](./docs/HISTORICO_E_FEATS.md) — Histórico de evolução e marcos do projeto.
