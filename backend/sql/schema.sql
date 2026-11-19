-- ============================================================================
-- Plumbum - Schema Completo MySQL 8.0 (utf8mb4 / InnoDB)
-- Baseado em docs/MODELO_BANCO_E_API.md + extensões (Issues #5, #12, #13)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `plumbum`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE `plumbum`;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------------------------------------------------------
-- 1. usuarios
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `usuarios` (
  `id_user` INT NOT NULL AUTO_INCREMENT,
  `user_dtcadastro` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `user_nome` VARCHAR(150) NOT NULL,
  `user_email` VARCHAR(180) NOT NULL,
  `user_senha` VARCHAR(255) NOT NULL,
  `user_tipo` CHAR(1) NOT NULL COMMENT 'A = Administrador, E = Estudante, P = Professor',
  `google_id` VARCHAR(128) NULL DEFAULT NULL,
  `avatar_url` VARCHAR(512) NULL DEFAULT NULL,
  `xp` INT NOT NULL DEFAULT 0,
  `nivel` INT NOT NULL DEFAULT 1,
  `streak_dias` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id_user`),
  UNIQUE KEY `uq_usuarios_email` (`user_email`),
  UNIQUE KEY `uq_usuarios_google_id` (`google_id`),
  CONSTRAINT `chk_usuarios_tipo` CHECK (`user_tipo` IN ('A', 'E', 'P'))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 2. turmas
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `turmas` (
  `id_turma` INT NOT NULL AUTO_INCREMENT,
  `turma_nome` VARCHAR(120) NOT NULL DEFAULT '',
  `turma_data_cadastro` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `turma_ano_letivo` SMALLINT NOT NULL,
  `turma_ensino` CHAR(1) NOT NULL COMMENT 'F = Fundamental, M = Médio, T = Técnico, S = Superior',
  `turma_ano` TINYINT NOT NULL,
  `turma_semestre` TINYINT NOT NULL DEFAULT 1,
  `turma_obs` TEXT NULL,
  `prof_id` INT NULL DEFAULT NULL,
  PRIMARY KEY (`id_turma`),
  KEY `idx_turmas_prof` (`prof_id`),
  CONSTRAINT `chk_turmas_ensino` CHECK (`turma_ensino` IN ('F', 'M', 'T', 'S')),
  CONSTRAINT `fk_turmas_professor` FOREIGN KEY (`prof_id`)
    REFERENCES `usuarios` (`id_user`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 3. estudantes
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `estudantes` (
  `id_estudante` INT NOT NULL,
  `estud_nome` VARCHAR(150) NOT NULL,
  `estud_turma` INT NULL DEFAULT NULL,
  `estud_qtd_txt` INT NOT NULL DEFAULT 0,
  `estud_qtd_fp` INT NOT NULL DEFAULT 0,
  PRIMARY KEY (`id_estudante`),
  KEY `idx_estudantes_turma` (`estud_turma`),
  CONSTRAINT `fk_estudantes_usuario` FOREIGN KEY (`id_estudante`)
    REFERENCES `usuarios` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_estudantes_turma` FOREIGN KEY (`estud_turma`)
    REFERENCES `turmas` (`id_turma`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 4. professor
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `professor` (
  `id_prof` INT NOT NULL,
  `prof_turma` INT NULL DEFAULT NULL,
  PRIMARY KEY (`id_prof`),
  KEY `idx_professor_turma` (`prof_turma`),
  CONSTRAINT `fk_professor_usuario` FOREIGN KEY (`id_prof`)
    REFERENCES `usuarios` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_professor_turma` FOREIGN KEY (`prof_turma`)
    REFERENCES `turmas` (`id_turma`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Trigger: usuarios_AFTER_INSERT
-- Cria automaticamente o registro em estudantes (E) ou professor (P)
-- ----------------------------------------------------------------------------
DROP TRIGGER IF EXISTS `usuarios_AFTER_INSERT`;
DELIMITER $$
CREATE TRIGGER `usuarios_AFTER_INSERT`
AFTER INSERT ON `usuarios`
FOR EACH ROW
BEGIN
  IF NEW.user_tipo = 'E' THEN
    INSERT INTO `estudantes` (`id_estudante`, `estud_nome`, `estud_qtd_txt`, `estud_qtd_fp`)
    VALUES (NEW.id_user, NEW.user_nome, 0, 0);
  ELSEIF NEW.user_tipo = 'P' THEN
    INSERT INTO `professor` (`id_prof`)
    VALUES (NEW.id_user);
  END IF;
END$$
DELIMITER ;

-- ----------------------------------------------------------------------------
-- 5. ficha_tema
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ficha_tema` (
  `id_tema` INT NOT NULL AUTO_INCREMENT,
  `tema` TEXT NOT NULL,
  `assunto` VARCHAR(255) NOT NULL DEFAULT '',
  `textos_motivadores` JSON NULL,
  `genero_textual` VARCHAR(60) NOT NULL DEFAULT 'dissertativo-argumentativo',
  `tema_prof_vinculado` INT NULL DEFAULT NULL,
  `turma_id` INT NULL DEFAULT NULL,
  `escopo` ENUM('plataforma', 'turma') NOT NULL DEFAULT 'plataforma',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_tema`),
  KEY `idx_tema_prof` (`tema_prof_vinculado`),
  KEY `idx_tema_turma` (`turma_id`),
  CONSTRAINT `fk_tema_professor` FOREIGN KEY (`tema_prof_vinculado`)
    REFERENCES `professor` (`id_prof`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_tema_turma` FOREIGN KEY (`turma_id`)
    REFERENCES `turmas` (`id_turma`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 6. vinculo_tema_prof
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `vinculo_tema_prof` (
  `id_tema` INT NOT NULL,
  `tema_professor` INT NOT NULL,
  `vinculo_dtcriacao` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_tema`, `tema_professor`),
  KEY `idx_vinculo_prof` (`tema_professor`),
  CONSTRAINT `fk_vinculo_tema` FOREIGN KEY (`id_tema`)
    REFERENCES `ficha_tema` (`id_tema`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_vinculo_professor` FOREIGN KEY (`tema_professor`)
    REFERENCES `professor` (`id_prof`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 7. ficha_prop_intervencao
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ficha_prop_intervencao` (
  `id_prop_intervencao` INT NOT NULL AUTO_INCREMENT,
  `pi_que` TEXT NULL,
  `pi_quem` TEXT NULL,
  `pi_como` TEXT NULL,
  `pi_onde` TEXT NULL,
  `pi_obj` TEXT NULL,
  PRIMARY KEY (`id_prop_intervencao`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 8. ficha_planejamento
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ficha_planejamento` (
  `id_fp` INT NOT NULL AUTO_INCREMENT,
  `estudante_id` INT NOT NULL,
  `turma_id` INT NULL DEFAULT NULL,
  `fp_assunto` VARCHAR(255) NOT NULL DEFAULT '',
  `fp_id_tema` INT NULL DEFAULT NULL,
  `fp_tema_personalizado` TEXT NULL,
  `fp_flag_tema_personalizado` CHAR(1) NOT NULL DEFAULT 'N',
  `fp_genero` VARCHAR(60) NOT NULL DEFAULT 'dissertativo-argumentativo',
  `fp_pc1` VARCHAR(100) NOT NULL DEFAULT '',
  `fp_pc2` VARCHAR(100) NOT NULL DEFAULT '',
  `fp_pc3` VARCHAR(100) NOT NULL DEFAULT '',
  `fp_tese` TEXT NULL,
  `fp_argumentos` TEXT NULL,
  `fp_ideias_soltas` TEXT NULL,
  `fp_flag_ideias_soltas` CHAR(1) NOT NULL DEFAULT 'N',
  `fp_id_proposta_intervencao` INT NULL DEFAULT NULL,
  `campos_genero` JSON NULL,
  `fp_correcao` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '0 = Aguardando correção, 1 = Corrigido',
  `fp_status` ENUM('rascunho', 'aguardando', 'corrigido') NOT NULL DEFAULT 'rascunho',
  `analise_aprovada` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_fp`),
  KEY `idx_fp_estudante` (`estudante_id`),
  KEY `idx_fp_tema` (`fp_id_tema`),
  KEY `idx_fp_prop_int` (`fp_id_proposta_intervencao`),
  CONSTRAINT `chk_fp_tema_pers` CHECK (`fp_flag_tema_personalizado` IN ('S', 'N')),
  CONSTRAINT `chk_fp_ideias` CHECK (`fp_flag_ideias_soltas` IN ('S', 'N')),
  CONSTRAINT `fk_fp_estudante` FOREIGN KEY (`estudante_id`)
    REFERENCES `estudantes` (`id_estudante`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_fp_tema` FOREIGN KEY (`fp_id_tema`)
    REFERENCES `ficha_tema` (`id_tema`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_fp_prop_intervencao` FOREIGN KEY (`fp_id_proposta_intervencao`)
    REFERENCES `ficha_prop_intervencao` (`id_prop_intervencao`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 9. texto
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `texto` (
  `id_txt` INT NOT NULL AUTO_INCREMENT,
  `txt_data_criacao` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `txt_id_estud` INT NOT NULL,
  `txt_id_fp` INT NOT NULL,
  `titulo` VARCHAR(255) NOT NULL DEFAULT '',
  `texto` LONGTEXT NOT NULL,
  `txt_correcao` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '0 = Aguardando correção, 1 = Corrigido',
  `txt_status` ENUM('rascunho', 'aguardando', 'corrigido') NOT NULL DEFAULT 'rascunho',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_txt`),
  KEY `idx_texto_estudante` (`txt_id_estud`),
  KEY `idx_texto_fp` (`txt_id_fp`),
  CONSTRAINT `fk_texto_estudante` FOREIGN KEY (`txt_id_estud`)
    REFERENCES `estudantes` (`id_estudante`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_texto_fp` FOREIGN KEY (`txt_id_fp`)
    REFERENCES `ficha_planejamento` (`id_fp`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 10. relatorios
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `relatorios` (
  `int_relatorios` INT NOT NULL AUTO_INCREMENT,
  `relat_tipo` TINYINT(1) NOT NULL DEFAULT 0 COMMENT '0 = Preliminar, 1 = Final',
  `relat_date` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `relat_id_fp` INT NOT NULL,
  `relat_id_txt` INT NULL DEFAULT NULL,
  `relat_desc` TEXT NOT NULL,
  `relat_obs` TEXT NULL,
  `nota_estimada` DECIMAL(5,2) NULL DEFAULT NULL,
  `categorias_resumo` JSON NULL,
  PRIMARY KEY (`int_relatorios`, `relat_tipo`),
  KEY `idx_relat_fp` (`relat_id_fp`),
  KEY `idx_relat_txt` (`relat_id_txt`),
  CONSTRAINT `fk_relat_fp` FOREIGN KEY (`relat_id_fp`)
    REFERENCES `ficha_planejamento` (`id_fp`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_relat_txt` FOREIGN KEY (`relat_id_txt`)
    REFERENCES `texto` (`id_txt`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 11. password_resets (Recuperação de senha)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `password_resets` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `email` VARCHAR(180) NOT NULL,
  `token_hash` VARCHAR(255) NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `used_at` DATETIME NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_password_resets_email` (`email`),
  KEY `idx_password_resets_user` (`user_id`),
  CONSTRAINT `fk_password_resets_user` FOREIGN KEY (`user_id`)
    REFERENCES `usuarios` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 12. comentarios_correcao (Comentários categorizados em planos e textos)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `comentarios_correcao` (
  `id_comentario` INT NOT NULL AUTO_INCREMENT,
  `alvo_tipo` ENUM('plano', 'texto') NOT NULL,
  `alvo_id` INT NOT NULL,
  `autor_id` INT NOT NULL,
  `campo_plano` VARCHAR(80) NULL DEFAULT NULL,
  `trecho_selecionado` TEXT NOT NULL,
  `inicio_offset` INT NULL DEFAULT NULL,
  `fim_offset` INT NULL DEFAULT NULL,
  `comentario` TEXT NOT NULL,
  `categoria` ENUM(
    'Coesão e Coerência',
    'Argumentação',
    'Norma Culta / Gramática',
    'Proposta de Intervenção',
    'Estrutura e Gênero',
    'Elogio'
  ) NOT NULL DEFAULT 'Argumentação',
  `titulo` VARCHAR(180) NOT NULL,
  `tags` JSON NOT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_comentario`),
  KEY `idx_comentarios_alvo` (`alvo_tipo`, `alvo_id`),
  KEY `idx_comentarios_autor` (`autor_id`),
  CONSTRAINT `fk_comentarios_autor` FOREIGN KEY (`autor_id`)
    REFERENCES `usuarios` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 13. conquistas_usuario (Gamificação)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `conquistas_usuario` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `conquista_id` VARCHAR(80) NOT NULL,
  `xp_bonus` INT NOT NULL DEFAULT 0,
  `desbloqueada_em` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_conquista_user` (`user_id`, `conquista_id`),
  CONSTRAINT `fk_conquistas_user` FOREIGN KEY (`user_id`)
    REFERENCES `usuarios` (`id_user`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- 14. generos_config (Configuração de gêneros textuais)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `generos_config` (
  `id_genero` INT NOT NULL AUTO_INCREMENT,
  `codigo` VARCHAR(60) NOT NULL,
  `nome` VARCHAR(120) NOT NULL,
  `descricao` TEXT NOT NULL,
  `campos_estrutura` JSON NOT NULL,
  `ativo` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_genero`),
  UNIQUE KEY `uq_generos_codigo` (`codigo`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `generos_config` (`codigo`, `nome`, `descricao`, `campos_estrutura`, `ativo`) VALUES
  (
    'dissertativo-argumentativo',
    'Texto Dissertativo-Argumentativo',
    'Modelo ENEM com tese, argumentação fundamentada e proposta de intervenção completa.',
    JSON_ARRAY('assunto', 'palavras_chave', 'tese', 'argumentos', 'proposta_intervencao'),
    1
  ),
  (
    'artigo-opiniao',
    'Artigo de Opinião',
    'Texto jornalístico argumentativo com posicionamento explícito e interlocução com o leitor.',
    JSON_ARRAY('questao_polemica', 'posicionamento', 'argumentos', 'contra_argumento', 'conclusao'),
    1
  ),
  (
    'cronica',
    'Crônica',
    'Narrativa breve sobre situações cotidianas com olhar reflexivo, humorístico ou lírico.',
    JSON_ARRAY('fato_cotidiano', 'personagens', 'narrador', 'climax_reflexao'),
    1
  ),
  (
    'carta-argumentativa',
    'Carta Argumentativa',
    'Texto persuasivo dirigido a um interlocutor específico com local, data, vocativo e despedida.',
    JSON_ARRAY('destinatario', 'local_data', 'tese', 'argumentos', 'solicitacao_despedida'),
    1
  ),
  (
    'resumo-academico',
    'Resumo Acadêmico',
    'Síntese objetiva de obra ou artigo científico mantendo fidelidade às ideias do autor original.',
    JSON_ARRAY('referencia_obra', 'objetivo_central', 'ideias_principais', 'conclusao_autor'),
    1
  );

SET FOREIGN_KEY_CHECKS = 1;
