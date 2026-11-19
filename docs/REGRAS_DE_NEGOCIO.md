# Regras de Negócio Identificadas no Código

Este documento consolida as regras de negócio observadas diretamente no código-fonte atual de `/home/holmes/dev/plumbum`.

## 1. Perfis de Usuário e Controle de Acesso
- **Tipos de conta no Cadastro (`src/pages/Cadastro.tsx`) e no Banco (`usuarios.user_tipo`):**
  - `'A'` = **Administrador**
  - `'E'` = **Estudante**
  - `'P'` = **Professor**
  - A trigger `usuarios_AFTER_INSERT` em `backend/sql/schema.sql` popula automaticamente `estudantes` (`'E'`) ou `professor` (`'P'`).
- **Portais dedicados e `ProtectedRoute` (`src/routes/index.tsx`):**
  - **Estudantes (`'E'`, `'A'`):** acessam `/new` ou `/login/textos` (`PortalEstudante`), `/gamificacao` (`GamificacaoPage`), `/txt` (`ProducaoTextual`) e `/new/ficha-planejamento/...`.
  - **Professores (`'P'`, `'A'`):** acessam `/login/prof` (`PortalProfessor`), com gestão de `Textos`, `Alunos`, `Turmas`, `Temas` e `Relatórios`.
  - **Compartilhadas (autenticadas):** `/login/prof/correcao/:id_fp` (`CorrecaoPage`) e `/login/relatorios` (`RelatoriosPage`).

## 2. Estados de Ciclo de Vida da Produção Textual e Privacidade
Nos portais (`PortalEstudante.tsx` e `PortalProfessor.tsx`), os textos são categorizados pelos seguintes estados:
- **Estudante:** `Todos`, `Rascunhos`, `Corrigidos`, `Aguardando correção`.
- **Professor:** `Todos`, `Corrigidos`, `Aguardando correção`.
  - **Regra de Privacidade:** rascunhos privados do estudante (`fp_status = 'rascunho'` / não enviados) **não** são exibidos ao professor.
- **Etapas de Correção (`backend/sql/schema.sql` e `CorrecaoPage.tsx`):**
  - **Correção I (Plano):** `ficha_planejamento.fp_correcao` (`0` = Aguardando correção, `1` = Corrigido).
  - **Correção II (Texto):** `texto.txt_correcao` (`0` = Aguardando correção, `1` = Corrigido).
  - **Comentários categorizados (`comentarios_correcao`):** permitem feedback pontual por categoria tanto na etapa de plano quanto na de texto.
  - **Relatórios (`relatorios.relat_tipo`):** `0` = Preliminar, `1` = Final.
- **Vínculo de Temas e Compromisso de Correção:**
  - Professor cria tema para **turma específica** ou para a **plataforma** (visível a qualquer aluno), gerando **compromisso de correção**.
  - Redação **personalizada** feita pelo estudante (`fp_flag_tema_personalizado = 'S'`) **não** possui correção vinculada.

## 3. Fluxo Obrigatório da Ficha de Planejamento (10 Etapas + Análise do Plano)
A construção de um novo texto segue uma sequência pedagógica estruturada em etapas encadeadas (`src/routes/index.tsx`) com autosave e suporte a múltiplos gêneros textuais (`generos_config`):
1. `Assunto` → 2. `Tema` → 3. `Textos Motivadores` → 4. `Palavras-Chave` → 5. `Tese` → 6. `Argumentos` → 7. `Lista de Ideias` → 8. `Proposta de Intervenção` → 9. `Resumo` → 10. `Produção Textual`.
- **Análise obrigatória do plano:** na etapa de `Resumo`, o sistema executa a verificação de completude/consistência do planejamento antes de liberar a transição para a escrita definitiva.

## 4. Estrutura da Proposta de Intervenção (`PropostaIntervencao.tsx`)
A proposta de intervenção segue o modelo de 4 elementos obrigatórios:
- **Ação (`piQue`):** O que deve ser feito?
- **Agente (`piQuem`):** Quem deve fazer?
- **Meio/Modo (`piComo`):** Como será feito?
- **Finalidade/Resultado (`piQual`):** Qual o resultado esperado?

## 5. Painel de Apoio na Produção Textual (`ProducaoTextual.tsx`)
- Durante a escrita, o estudante visualiza simultaneamente o painel `MEU PLANEJAMENTO` contendo: assunto, tema, palavras-chave, tese, argumentos, proposta de intervenção e lista de ideias.
- O editor calcula métricas em tempo real (caracteres com/sem espaço, linhas, palavras e verbos), executa verificação mecânica de escrita e oferece importação de texto manuscrito via OCR.

## 6. Integração com API, Variáveis de Ambiente e Roteamento
- **Configuração via Vite:** a URL base da API é definida por `VITE_API_URL` (padrão `http://localhost:80/plumbum-api`), podendo operar em modo standalone/mock com `VITE_USE_MOCK_API=true`.
- **Autenticação JWT:** `src/http-common.ts` injeta automaticamente `Authorization: Bearer <token>` a partir de `plumbum_session`.
- **Fallback de rotas:** qualquer rota não mapeada (`*`) redireciona para `/home`.
