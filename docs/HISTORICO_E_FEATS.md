# Histórico Recente e Últimas Features / Mudanças

Resumo baseado no `git log` do repositório `/home/holmes/dev/plumbum` e no estado atual do código.

## Origem na Pesquisa (IFBA / Grupo Mosaico)
- **2021–2022 (PIBIC):** Concepção teórica (plano de texto segundo Cabral, 2013), pitches, user journey, protótipo no Figma, modelagem ER/classes e início do desenvolvimento em React + TypeScript + PHP/MySQL (`plumbum` e `plumbum-api`). Resumo publicado no CONNEPI. Veja [PESQUISA_E_BOLSA_IFBA.md](./PESQUISA_E_BOLSA_IFBA.md).

## Linha do Tempo Recente

- **`2026-11-19` — Retomada Completa do Roadmap (`Issues #4` a `#17`) e Redesign Editorial**
  - **Build e Testes:** Migração de `react-scripts` (CRA) para **Vite 5 + TypeScript 5.6 + Vitest + React Testing Library + Playwright** e pipeline CI em `.github/workflows/ci.yml`.
  - **Autenticação e Segurança:** Hash de senha, sessão/JWT, redefinição de senha, `ProtectedRoute` por perfil (`'E'`, `'P'`, `'A'`) e Login Social com Google (OAuth 2.0).
  - **Wizard e Editor:** Persistência com autossalvamento na Ficha de Planejamento (10 etapas), dicas pedagógicas, análise obrigatória do plano, suporte a 5 gêneros textuais, métricas em tempo real, correção mecânica automática, **Modo Foco (Zen)**, **Banco de Conectivos** e modal de **OCR de texto manuscrito**.
  - **Portais, Correção e Futuro:** Gestão de turmas/temas, regra de privacidade de rascunhos, **Correção I & II** com comentários categorizados, relatórios Preliminar/Final, **Gamificação** (XP, níveis, conquistas, rankings), **Assistente IA Pedagógico** e **Analytics Dashboard**.
  - **Backend de Referência e Deploy:** Schema MySQL `utf8mb4` com 14 tabelas (`backend/sql/schema.sql`), API PHP 8.2 (`backend/php/`) validada com `php -l`, Docker Compose e Nginx.
  - **Redesign Editorial:** Reformulação visual preservando a paleta original (`#3F2B12` espresso, `#4B442D` umber, `#F5EFE6`/`#D5BDA7` pergaminho, `#FBF9F5` papel, `#FBC02D` amarelo lápis, `#0097A7` teal) com tipografia *Newsreader* + *Plus Jakarta Sans*, prototipado com **Google Stitch** e ativo visual gerado no **Canva**.

- **`ebd67b9` (2026-07-16) — `fix: remoção de rotas inexistentes que impediam a compilação`**
  - Último commit no repositório (`HEAD -> main`). Removeu referências a rotas/componentes inexistentes em `src/routes/index.tsx` para restaurar a compilação TypeScript.
- **`6e18369`, `fa1e99d`, `e42fa88`, `141540c` (2024-06-30) — `Refatorações`**
  - Série de refatorações estruturais nos componentes e páginas.
- **`d5a0b71` e `38b6314` (2024-06-30) — Remoção e ignore de `src/pages/aulas`**
  - Exclusão do diretório `src/pages/aulas` do versionamento.
- **`85a0db7` (2024-05-01) — `Subindo últimas alterações.`**
  - Consolidação de alterações de desenvolvimento.
- **`9f9b20a` (2023-05-30) — Merge PR #3 (`emn-f/mosaico`)**
  - Criação do componente `placeholderEscritores.tsx` (`6aaf9a1`).
  - Criação da rota `/login` (`26e376e`) e da página `Login.tsx` a partir de `Cadastro.tsx` (`a3559c8`).
  - Ajustes de margem nos labels dos campos (`cca63f6`).
- **`b52e726` / `f436e0c` — Infraestrutura de API**
  - Adição de CORS no projeto e ajuste da porta do Apache (`80`) para comunicação com `plumbum-api`.

## Estado Atual e Próximos Passos Naturais
- O frontend está estruturado com todas as telas principais, portais e o wizard completo da Ficha de Planejamento.
- Pontos em aberto no código atual:
  - Persistência de estado entre as etapas da Ficha de Planejamento (atualmente estático no `Resumo.tsx` e `ProducaoTextual.tsx`).
  - Integração completa de autenticação em `Login.tsx` e remoção da rota duplicada `/login` → `/cadastro`.
  - Cálculo dinâmico das métricas de texto (caracteres, linhas, verbos) em `ProducaoTextual.tsx`.
