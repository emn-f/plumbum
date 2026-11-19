# Modelo de Banco de Dados e API (`plumbum-api`)

Documentação técnica do schema MySQL (`backend/sql/schema.sql`), das regras de interação no banco e da API PHP integrada ao repositório (`backend/php/`).

## 1. Banco de Dados MySQL (`plumbum`)

- **Codificação:** `utf8mb4` / `utf8mb4_unicode_ci` (`InnoDB`, MySQL 8.0+).

### Tabelas e Relacionamentos (`backend/sql/schema.sql`)

1. **`usuarios`**
   - `id_user` (PK, `AUTO_INCREMENT`), `user_dtcadastro`, `user_nome`, `user_email`, `user_senha`, `user_tipo` (`char(1)`: `'A'` Administrador, `'E'` Estudante, `'P'` Professor).
   - **Trigger `usuarios_AFTER_INSERT`:** Ao inserir um usuário:
     - Se `user_tipo = 'E'`, insere automaticamente em `estudantes (id_estudante, estud_nome)`.
     - Se `user_tipo = 'P'`, insere automaticamente em `professor (id_prof)`.

2. **`turmas`**
   - `id_turma` (PK), `turma_data_cadastro`, `turma_ano_letivo`, `turma_ensino` (`'F'` Fundamental, `'M'` Médio, `'T'` Técnico, `'S'` Superior), `turma_ano`, `turma_semestre`, `turma_obs`.

3. **`estudantes`**
   - `id_estudante` (PK, FK → `usuarios.id_user`), `estud_nome`, `estud_turma` (FK → `turmas.id_turma`), `estud_qtd_txt` (default `0`), `estud_qtd_fp` (default `0`).

4. **`professor`**
   - `id_prof` (PK, FK → `usuarios.id_user`), `prof_turma` (FK → `turmas.id_turma`).

5. **`ficha_tema`**
   - `id_tema` (PK), `tema` (`text`), `tema_prof_vinculado` (FK → `professor.id_prof`, nullable).

6. **`vinculo_tema_prof`**
   - Tabela associativa `(id_tema, tema_professor)` com `vinculo_dtcriacao`.

7. **`ficha_prop_intervencao`**
   - `id_prop_intervencao` (PK), `pi_quem`, `pi_como`, `pi_onde`, `pi_obj`.

8. **`ficha_planejamento`**
   - `id_fp` (PK), `fp_assunto`, `fp_id_tema` (FK → `ficha_tema.id_tema`), `fp_tema_personalizado`, `fp_flag_tema_personalizado` (`'S'`/`'N'`), `fp_pc1`, `fp_pc2`, `fp_pc3` (palavras-chave), `fp_tese`, `fp_argumentos`, `fp_ideias_soltas`, `fp_flag_ideias_soltas` (`'S'`/`'N'`), `fp_id_proposta_intervencao` (FK → `ficha_prop_intervencao.id_prop_intervencao`), `fp_correcao` (`0` = Aguardando correção, `1` = Corrigido).

9. **`texto`**
   - `id_txt` (PK), `txt_data_criacao`, `txt_id_estud` (FK → `estudantes.id_estudante`), `texto`, `txt_id_fp` (FK → `ficha_planejamento.id_fp`), `txt_correcao` (`0` = Aguardando correção, `1` = Corrigido).

10. **`relatorios`**
    - `int_relatorios` (PK composta com `relat_tipo`), `relat_date`, `relat_id_fp` (FK → `ficha_planejamento.id_fp`), `relat_id_txt` (FK → `texto.id_txt`), `relat_desc`, `relat_tipo` (`0` = Preliminar, `1` = Final), `relat_obs`.

11. **`password_resets`**
    - Armazena tokens de recuperação de senha (`POST /auth/reset-password`).

12. **`comentarios_correcao`**
    - Armazena comentários categorizados do professor vinculados à ficha (`Correção I`) e ao texto (`Correção II`).

13. **`conquistas_usuario`**
    - Registro de conquistas e pontuação de gamificação desbloqueadas pelo estudante.

14. **`generos_config`**
    - Configuração e seeds de gêneros textuais suportados na Ficha de Planejamento.

## 2. Ações dos Usuários no Banco

- **Professor:**
  - Pode criar turmas e temas para uma **turma específica** (inserindo alunos na turma) ou para a **plataforma** (visível a qualquer aluno).
  - *Regra:* A criação de uma proposta gera um **compromisso de correção** pelo professor.
- **Estudante:**
  - Pode produzir uma redação de um **professor específico** (via turma), uma redação **disponível na plataforma**, ou uma redação **personalizada** (*Regra:* redação personalizada **não** possui correção vinculada).
  - Rascunhos privados permanecem visíveis apenas ao estudante até o envio para correção.
- **Etapas de Interação de Correção:**
  - **Correção I:** Plano (`ficha_planejamento`).
  - **Correção II:** Texto (`texto`).

## 3. API PHP (`backend/php/`)

A API de referência está versionada em `backend/php/` (originalmente derivada de `https://github.com/emn-f/plumbum-api`) e é consumida pelo frontend via `VITE_API_URL` (padrão `http://localhost:80/plumbum-api`, ou `/plumbum-api` via proxy Nginx no Docker Compose).

### Módulos PHP
- **`DbConnect.php`:** Conexão MySQL via **PDO** (`PDO::ERRMODE_EXCEPTION`) usando variáveis de ambiente (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`).
- **`Cors.php`:** Configura headers CORS a partir de `CORS_ALLOWED_ORIGINS`.
- **`JwtHelper.php`:** Geração e validação de tokens JWT (HMAC-SHA256 com `JWT_SECRET`).
- **`.htaccess`:** Reescrita de rotas para `index.php` preservando o header `Authorization`.
- **`index.php`:** Roteador REST com os seguintes endpoints:
  - `POST /user/save` — Cadastro de usuário.
  - `POST /auth/login` — Autenticação por e-mail/senha e emissão de JWT.
  - `POST /auth/reset-password` — Recuperação/redefinição de senha.
  - `POST /auth/google` — Autenticação social via Google OAuth 2.0.
  - `/turmas` — CRUD/consulta de turmas e vínculo de estudantes.
  - `/temas` — Listagem e criação de temas por professor/turma/plataforma.
  - `/fichas` — Criação, atualização (autosave) e consulta de fichas de planejamento (`ficha_planejamento`).
  - `/textos` — Salvamento e listagem de textos (`texto`).
  - `/comentarios` — Criação e consulta de comentários categorizados (`comentarios_correcao`).
  - `/relatorios` — Geração e consulta de relatórios preliminares e finais (`relatorios`).
  - `/gamificacao` — Consulta e registro de conquistas e XP (`conquistas_usuario`).
