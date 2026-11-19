<?php

declare(strict_types=1);

require_once __DIR__ . '/Cors.php';
require_once __DIR__ . '/DbConnect.php';
require_once __DIR__ . '/JwtHelper.php';

Cors::handle();
header('Content-Type: application/json; charset=utf-8');

function jsonResponse(array $payload, int $statusCode = 200): void
{
    http_response_code($statusCode);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function getJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function sanitizeUser(array $row): array
{
    unset($row['user_senha']);
    return $row;
}

function buildAuthPayload(array $userRow): array
{
    $user = sanitizeUser($userRow);
    $token = JwtHelper::encode([
        'sub' => (int) $user['id_user'],
        'email' => $user['user_email'],
        'tipo' => $user['user_tipo'],
    ]);

    return [
        'status' => 1,
        'token' => $token,
        'expiresAt' => date(DATE_ATOM, time() + 86400),
        'user' => $user,
    ];
}

// Normaliza rota removendo prefixo /plumbum-api caso exista
$uriPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$route = preg_replace('#^/plumbum-api#', '', $uriPath);
$route = '/' . trim((string) $route, '/');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    $pdo = (new DbConnect())->connect();
} catch (Throwable $e) {
    jsonResponse(['status' => 0, 'message' => 'Erro de conexão com o banco de dados.'], 500);
}

try {
    // ------------------------------------------------------------------------
    // POST /user/save — Cadastro de usuário com password_hash
    // ------------------------------------------------------------------------
    if ($route === '/user/save' && $method === 'POST') {
        $data = getJsonBody();
        $nome = trim((string) ($data['user_nome'] ?? $data['nome'] ?? ''));
        $email = strtolower(trim((string) ($data['user_email'] ?? $data['email'] ?? '')));
        $senha = (string) ($data['user_senha'] ?? $data['senha'] ?? '');
        $tipo = strtoupper(trim((string) ($data['user_tipo'] ?? $data['tipo'] ?? 'E')));

        if ($nome === '' || $email === '' || $senha === '' || !in_array($tipo, ['A', 'E', 'P'], true)) {
            jsonResponse(['status' => 0, 'message' => 'Dados obrigatórios inválidos para cadastro.'], 400);
        }

        $check = $pdo->prepare('SELECT id_user FROM usuarios WHERE user_email = :email LIMIT 1');
        $check->execute([':email' => $email]);
        if ($check->fetch()) {
            jsonResponse(['status' => 0, 'message' => 'E-mail já cadastrado.'], 409);
        }

        $hash = password_hash($senha, PASSWORD_BCRYPT);
        $stmt = $pdo->prepare(
            'INSERT INTO usuarios (user_nome, user_email, user_senha, user_tipo)
             VALUES (:nome, :email, :senha, :tipo)'
        );
        $stmt->execute([
            ':nome' => $nome,
            ':email' => $email,
            ':senha' => $hash,
            ':tipo' => $tipo,
        ]);

        $userId = (int) $pdo->lastInsertId();
        $userStmt = $pdo->prepare('SELECT * FROM usuarios WHERE id_user = :id LIMIT 1');
        $userStmt->execute([':id' => $userId]);
        $userRow = $userStmt->fetch();

        jsonResponse(buildAuthPayload($userRow ?: ['id_user' => $userId, 'user_email' => $email, 'user_tipo' => $tipo]), 201);
    }

    // ------------------------------------------------------------------------
    // POST /auth/login — Autenticação por e-mail e senha
    // ------------------------------------------------------------------------
    if ($route === '/auth/login' && $method === 'POST') {
        $data = getJsonBody();
        $email = strtolower(trim((string) ($data['user_email'] ?? $data['email'] ?? '')));
        $senha = (string) ($data['user_senha'] ?? $data['senha'] ?? '');

        if ($email === '' || $senha === '') {
            jsonResponse(['status' => 0, 'message' => 'E-mail e senha são obrigatórios.'], 400);
        }

        $stmt = $pdo->prepare('SELECT * FROM usuarios WHERE user_email = :email LIMIT 1');
        $stmt->execute([':email' => $email]);
        $user = $stmt->fetch();

        if (!$user || !password_verify($senha, (string) $user['user_senha'])) {
            jsonResponse(['status' => 0, 'message' => 'Credenciais inválidas.'], 401);
        }

        jsonResponse(buildAuthPayload($user));
    }

    // ------------------------------------------------------------------------
    // POST /auth/reset-password — Solicitação ou redefinição de senha
    // ------------------------------------------------------------------------
    if ($route === '/auth/reset-password' && $method === 'POST') {
        $data = getJsonBody();
        $email = strtolower(trim((string) ($data['email'] ?? $data['user_email'] ?? '')));
        $token = trim((string) ($data['token'] ?? ''));
        $novaSenha = (string) ($data['nova_senha'] ?? $data['password'] ?? '');

        if ($token !== '' && $novaSenha !== '') {
            $tokenHash = hash('sha256', $token);
            $stmt = $pdo->prepare(
                'SELECT * FROM password_resets
                 WHERE token_hash = :token_hash AND used_at IS NULL AND expires_at > NOW()
                 ORDER BY id DESC LIMIT 1'
            );
            $stmt->execute([':token_hash' => $tokenHash]);
            $reset = $stmt->fetch();

            if (!$reset) {
                jsonResponse(['status' => 0, 'message' => 'Token de recuperação inválido ou expirado.'], 400);
            }

            $newHash = password_hash($novaSenha, PASSWORD_BCRYPT);
            $pdo->prepare('UPDATE usuarios SET user_senha = :senha WHERE id_user = :uid')
                ->execute([':senha' => $newHash, ':uid' => $reset['user_id']]);
            $pdo->prepare('UPDATE password_resets SET used_at = NOW() WHERE id = :id')
                ->execute([':id' => $reset['id']]);

            jsonResponse(['status' => 1, 'message' => 'Senha atualizada com sucesso.']);
        }

        if ($email === '') {
            jsonResponse(['status' => 0, 'message' => 'Informe o e-mail para recuperação.'], 400);
        }

        $userStmt = $pdo->prepare('SELECT id_user FROM usuarios WHERE user_email = :email LIMIT 1');
        $userStmt->execute([':email' => $email]);
        $user = $userStmt->fetch();

        if ($user) {
            $rawToken = bin2hex(random_bytes(24));
            $tokenHash = hash('sha256', $rawToken);
            $expiresAt = date('Y-m-d H:i:s', time() + 3600);

            $pdo->prepare(
                'INSERT INTO password_resets (user_id, email, token_hash, expires_at)
                 VALUES (:uid, :email, :token_hash, :expires_at)'
            )->execute([
                ':uid' => $user['id_user'],
                ':email' => $email,
                ':token_hash' => $tokenHash,
                ':expires_at' => $expiresAt,
            ]);
        }

        jsonResponse([
            'status' => 1,
            'message' => 'Se o e-mail existir na plataforma, enviaremos as instruções de recuperação.',
        ]);
    }

    // ------------------------------------------------------------------------
    // POST /auth/google — Login / cadastro via Google OAuth 2.0
    // ------------------------------------------------------------------------
    if ($route === '/auth/google' && $method === 'POST') {
        $data = getJsonBody();
        $googleId = trim((string) ($data['google_id'] ?? $data['sub'] ?? ''));
        $email = strtolower(trim((string) ($data['email'] ?? '')));
        $nome = trim((string) ($data['nome'] ?? $data['name'] ?? 'Usuário Google'));
        $avatar = trim((string) ($data['avatar_url'] ?? $data['picture'] ?? ''));
        $tipo = strtoupper(trim((string) ($data['user_tipo'] ?? 'E')));

        if ($email === '' || $googleId === '') {
            jsonResponse(['status' => 0, 'message' => 'Dados do Google OAuth inválidos.'], 400);
        }

        $stmt = $pdo->prepare('SELECT * FROM usuarios WHERE google_id = :gid OR user_email = :email LIMIT 1');
        $stmt->execute([':gid' => $googleId, ':email' => $email]);
        $user = $stmt->fetch();

        if (!$user) {
            $randomPass = password_hash(bin2hex(random_bytes(16)), PASSWORD_BCRYPT);
            $validTipo = in_array($tipo, ['A', 'E', 'P'], true) ? $tipo : 'E';
            $ins = $pdo->prepare(
                'INSERT INTO usuarios (user_nome, user_email, user_senha, user_tipo, google_id, avatar_url)
                 VALUES (:nome, :email, :senha, :tipo, :gid, :avatar)'
            );
            $ins->execute([
                ':nome' => $nome,
                ':email' => $email,
                ':senha' => $randomPass,
                ':tipo' => $validTipo,
                ':gid' => $googleId,
                ':avatar' => $avatar !== '' ? $avatar : null,
            ]);
            $newId = (int) $pdo->lastInsertId();
            $stmt = $pdo->prepare('SELECT * FROM usuarios WHERE id_user = :id LIMIT 1');
            $stmt->execute([':id' => $newId]);
            $user = $stmt->fetch();
        } else {
            $pdo->prepare('UPDATE usuarios SET google_id = :gid, avatar_url = COALESCE(:avatar, avatar_url) WHERE id_user = :id')
                ->execute([
                    ':gid' => $googleId,
                    ':avatar' => $avatar !== '' ? $avatar : null,
                    ':id' => $user['id_user'],
                ]);
        }

        jsonResponse(buildAuthPayload($user));
    }

    // ------------------------------------------------------------------------
    // /turmas — CRUD de turmas
    // ------------------------------------------------------------------------
    if ($route === '/turmas') {
        $claims = JwtHelper::requireAuth();
        if ($method === 'GET') {
            $rows = $pdo->query('SELECT * FROM turmas ORDER BY id_turma DESC')->fetchAll();
            jsonResponse(['status' => 1, 'data' => $rows]);
        }
        if ($method === 'POST') {
            $data = getJsonBody();
            $stmt = $pdo->prepare(
                'INSERT INTO turmas (turma_nome, turma_ano_letivo, turma_ensino, turma_ano, turma_semestre, turma_obs, prof_id)
                 VALUES (:nome, :ano_letivo, :ensino, :ano, :semestre, :obs, :prof_id)'
            );
            $stmt->execute([
                ':nome' => (string) ($data['turma_nome'] ?? ''),
                ':ano_letivo' => (int) ($data['turma_ano_letivo'] ?? date('Y')),
                ':ensino' => (string) ($data['turma_ensino'] ?? 'M'),
                ':ano' => (int) ($data['turma_ano'] ?? 1),
                ':semestre' => (int) ($data['turma_semestre'] ?? 1),
                ':obs' => (string) ($data['turma_obs'] ?? ''),
                ':prof_id' => $data['prof_id'] ?? $claims['sub'],
            ]);
            jsonResponse(['status' => 1, 'id_turma' => (int) $pdo->lastInsertId()], 201);
        }
        if ($method === 'PUT') {
            $data = getJsonBody();
            $id = (int) ($data['id_turma'] ?? 0);
            $stmt = $pdo->prepare(
                'UPDATE turmas SET turma_nome = :nome, turma_ano_letivo = :ano_letivo, turma_ensino = :ensino,
                 turma_ano = :ano, turma_semestre = :semestre, turma_obs = :obs WHERE id_turma = :id'
            );
            $stmt->execute([
                ':nome' => (string) ($data['turma_nome'] ?? ''),
                ':ano_letivo' => (int) ($data['turma_ano_letivo'] ?? date('Y')),
                ':ensino' => (string) ($data['turma_ensino'] ?? 'M'),
                ':ano' => (int) ($data['turma_ano'] ?? 1),
                ':semestre' => (int) ($data['turma_semestre'] ?? 1),
                ':obs' => (string) ($data['turma_obs'] ?? ''),
                ':id' => $id,
            ]);
            jsonResponse(['status' => 1]);
        }
        if ($method === 'DELETE') {
            $id = (int) ($_GET['id'] ?? getJsonBody()['id_turma'] ?? 0);
            $pdo->prepare('DELETE FROM turmas WHERE id_turma = :id')->execute([':id' => $id]);
            jsonResponse(['status' => 1]);
        }
    }

    // ------------------------------------------------------------------------
    // /temas — CRUD de temas e propostas
    // ------------------------------------------------------------------------
    if ($route === '/temas') {
        $claims = JwtHelper::requireAuth();
        if ($method === 'GET') {
            $rows = $pdo->query('SELECT * FROM ficha_tema ORDER BY id_tema DESC')->fetchAll();
            jsonResponse(['status' => 1, 'data' => $rows]);
        }
        if ($method === 'POST') {
            $data = getJsonBody();
            $stmt = $pdo->prepare(
                'INSERT INTO ficha_tema (tema, assunto, textos_motivadores, genero_textual, tema_prof_vinculado, turma_id, escopo)
                 VALUES (:tema, :assunto, :motivadores, :genero, :prof, :turma, :escopo)'
            );
            $stmt->execute([
                ':tema' => (string) ($data['tema'] ?? ''),
                ':assunto' => (string) ($data['assunto'] ?? ''),
                ':motivadores' => json_encode($data['textos_motivadores'] ?? [], JSON_UNESCAPED_UNICODE),
                ':genero' => (string) ($data['genero_textual'] ?? 'dissertativo-argumentativo'),
                ':prof' => $data['tema_prof_vinculado'] ?? null,
                ':turma' => $data['turma_id'] ?? null,
                ':escopo' => (string) ($data['escopo'] ?? 'plataforma'),
            ]);
            jsonResponse(['status' => 1, 'id_tema' => (int) $pdo->lastInsertId()], 201);
        }
        if ($method === 'DELETE') {
            $id = (int) ($_GET['id'] ?? getJsonBody()['id_tema'] ?? 0);
            $pdo->prepare('DELETE FROM ficha_tema WHERE id_tema = :id')->execute([':id' => $id]);
            jsonResponse(['status' => 1]);
        }
    }

    // ------------------------------------------------------------------------
    // /fichas — CRUD de fichas de planejamento
    // ------------------------------------------------------------------------
    if ($route === '/fichas') {
        $claims = JwtHelper::requireAuth();
        if ($method === 'GET') {
            $rows = $pdo->query(
                'SELECT fp.*, pi.pi_que, pi.pi_quem, pi.pi_como, pi.pi_onde, pi.pi_obj
                 FROM ficha_planejamento fp
                 LEFT JOIN ficha_prop_intervencao pi ON pi.id_prop_intervencao = fp.fp_id_proposta_intervencao
                 ORDER BY fp.id_fp DESC'
            )->fetchAll();
            jsonResponse(['status' => 1, 'data' => $rows]);
        }
        if ($method === 'POST') {
            $data = getJsonBody();
            $pi = $data['proposta_intervencao'] ?? [];
            $piStmt = $pdo->prepare(
                'INSERT INTO ficha_prop_intervencao (pi_que, pi_quem, pi_como, pi_onde, pi_obj)
                 VALUES (:que, :quem, :como, :onde, :obj)'
            );
            $piStmt->execute([
                ':que' => (string) ($pi['pi_que'] ?? ''),
                ':quem' => (string) ($pi['pi_quem'] ?? ''),
                ':como' => (string) ($pi['pi_como'] ?? ''),
                ':onde' => (string) ($pi['pi_onde'] ?? ''),
                ':obj' => (string) ($pi['pi_obj'] ?? ''),
            ]);
            $piId = (int) $pdo->lastInsertId();

            $fpStmt = $pdo->prepare(
                'INSERT INTO ficha_planejamento
                 (estudante_id, turma_id, fp_assunto, fp_id_tema, fp_tema_personalizado, fp_flag_tema_personalizado,
                  fp_genero, fp_pc1, fp_pc2, fp_pc3, fp_tese, fp_argumentos, fp_ideias_soltas, fp_flag_ideias_soltas,
                  fp_id_proposta_intervencao, campos_genero, fp_correcao, fp_status)
                 VALUES
                 (:estudante_id, :turma_id, :assunto, :id_tema, :tema_pers, :flag_pers,
                  :genero, :pc1, :pc2, :pc3, :tese, :args, :ideias, :flag_ideias,
                  :id_pi, :campos_genero, :correcao, :status)'
            );
            $fpStmt->execute([
                ':estudante_id' => (int) ($data['estudante_id'] ?? $claims['sub']),
                ':turma_id' => $data['turma_id'] ?? null,
                ':assunto' => (string) ($data['fp_assunto'] ?? ''),
                ':id_tema' => $data['fp_id_tema'] ?? null,
                ':tema_pers' => (string) ($data['fp_tema_personalizado'] ?? ''),
                ':flag_pers' => (string) ($data['fp_flag_tema_personalizado'] ?? 'N'),
                ':genero' => (string) ($data['fp_genero'] ?? 'dissertativo-argumentativo'),
                ':pc1' => (string) ($data['fp_pc1'] ?? ''),
                ':pc2' => (string) ($data['fp_pc2'] ?? ''),
                ':pc3' => (string) ($data['fp_pc3'] ?? ''),
                ':tese' => (string) ($data['fp_tese'] ?? ''),
                ':args' => (string) ($data['fp_argumentos'] ?? ''),
                ':ideias' => (string) ($data['fp_ideias_soltas'] ?? ''),
                ':flag_ideias' => (string) ($data['fp_flag_ideias_soltas'] ?? 'N'),
                ':id_pi' => $piId,
                ':campos_genero' => json_encode($data['campos_genero'] ?? new stdClass(), JSON_UNESCAPED_UNICODE),
                ':correcao' => (int) ($data['fp_correcao'] ?? 0),
                ':status' => (string) ($data['fp_status'] ?? 'rascunho'),
            ]);
            jsonResponse(['status' => 1, 'id_fp' => (int) $pdo->lastInsertId()], 201);
        }
        if ($method === 'PUT') {
            $data = getJsonBody();
            $id = (int) ($data['id_fp'] ?? 0);
            $pdo->prepare(
                'UPDATE ficha_planejamento
                 SET fp_assunto = :assunto, fp_tese = :tese, fp_argumentos = :args,
                     fp_correcao = :correcao, fp_status = :status, analise_aprovada = :aprovada
                 WHERE id_fp = :id'
            )->execute([
                ':assunto' => (string) ($data['fp_assunto'] ?? ''),
                ':tese' => (string) ($data['fp_tese'] ?? ''),
                ':args' => (string) ($data['fp_argumentos'] ?? ''),
                ':correcao' => (int) ($data['fp_correcao'] ?? 0),
                ':status' => (string) ($data['fp_status'] ?? 'rascunho'),
                ':aprovada' => !empty($data['analise_aprovada']) ? 1 : 0,
                ':id' => $id,
            ]);
            jsonResponse(['status' => 1]);
        }
    }

    // ------------------------------------------------------------------------
    // /textos — CRUD de textos produzidos
    // ------------------------------------------------------------------------
    if ($route === '/textos') {
        $claims = JwtHelper::requireAuth();
        if ($method === 'GET') {
            $rows = $pdo->query('SELECT * FROM texto ORDER BY id_txt DESC')->fetchAll();
            jsonResponse(['status' => 1, 'data' => $rows]);
        }
        if ($method === 'POST') {
            $data = getJsonBody();
            $stmt = $pdo->prepare(
                'INSERT INTO texto (txt_id_estud, txt_id_fp, titulo, texto, txt_correcao, txt_status)
                 VALUES (:estud, :fp, :titulo, :texto, :correcao, :status)'
            );
            $stmt->execute([
                ':estud' => (int) ($data['txt_id_estud'] ?? $claims['sub']),
                ':fp' => (int) ($data['txt_id_fp'] ?? 0),
                ':titulo' => (string) ($data['titulo'] ?? ''),
                ':texto' => (string) ($data['texto'] ?? ''),
                ':correcao' => (int) ($data['txt_correcao'] ?? 0),
                ':status' => (string) ($data['txt_status'] ?? 'rascunho'),
            ]);
            jsonResponse(['status' => 1, 'id_txt' => (int) $pdo->lastInsertId()], 201);
        }
        if ($method === 'PUT') {
            $data = getJsonBody();
            $id = (int) ($data['id_txt'] ?? 0);
            $pdo->prepare(
                'UPDATE texto SET titulo = :titulo, texto = :texto, txt_correcao = :correcao, txt_status = :status
                 WHERE id_txt = :id'
            )->execute([
                ':titulo' => (string) ($data['titulo'] ?? ''),
                ':texto' => (string) ($data['texto'] ?? ''),
                ':correcao' => (int) ($data['txt_correcao'] ?? 0),
                ':status' => (string) ($data['txt_status'] ?? 'rascunho'),
                ':id' => $id,
            ]);
            jsonResponse(['status' => 1]);
        }
    }

    // ------------------------------------------------------------------------
    // /comentarios — Comentários de correção (com categoria, título e tags)
    // ------------------------------------------------------------------------
    if ($route === '/comentarios') {
        $claims = JwtHelper::requireAuth();
        if ($method === 'GET') {
            $alvoTipo = $_GET['alvo_tipo'] ?? null;
            $alvoId = isset($_GET['alvo_id']) ? (int) $_GET['alvo_id'] : null;

            if ($alvoTipo !== null && $alvoId !== null) {
                $stmt = $pdo->prepare(
                    'SELECT c.*, u.user_nome AS autor_nome
                     FROM comentarios_correcao c
                     JOIN usuarios u ON u.id_user = c.autor_id
                     WHERE c.alvo_tipo = :tipo AND c.alvo_id = :id
                     ORDER BY c.id_comentario ASC'
                );
                $stmt->execute([':tipo' => $alvoTipo, ':id' => $alvoId]);
                $rows = $stmt->fetchAll();
            } else {
                $rows = $pdo->query(
                    'SELECT c.*, u.user_nome AS autor_nome
                     FROM comentarios_correcao c
                     JOIN usuarios u ON u.id_user = c.autor_id
                     ORDER BY c.id_comentario DESC'
                )->fetchAll();
            }
            jsonResponse(['status' => 1, 'data' => $rows]);
        }
        if ($method === 'POST') {
            $data = getJsonBody();
            $stmt = $pdo->prepare(
                'INSERT INTO comentarios_correcao
                 (alvo_tipo, alvo_id, autor_id, campo_plano, trecho_selecionado, inicio_offset, fim_offset,
                  comentario, categoria, titulo, tags)
                 VALUES
                 (:alvo_tipo, :alvo_id, :autor_id, :campo_plano, :trecho, :inicio, :fim,
                  :comentario, :categoria, :titulo, :tags)'
            );
            $stmt->execute([
                ':alvo_tipo' => (string) ($data['alvo_tipo'] ?? 'texto'),
                ':alvo_id' => (int) ($data['alvo_id'] ?? 0),
                ':autor_id' => (int) ($data['autor_id'] ?? $claims['sub']),
                ':campo_plano' => $data['campo_plano'] ?? null,
                ':trecho' => (string) ($data['trecho_selecionado'] ?? ''),
                ':inicio' => $data['inicio_offset'] ?? null,
                ':fim' => $data['fim_offset'] ?? null,
                ':comentario' => (string) ($data['comentario'] ?? ''),
                ':categoria' => (string) ($data['categoria'] ?? 'Argumentação'),
                ':titulo' => (string) ($data['titulo'] ?? ''),
                ':tags' => json_encode($data['tags'] ?? [], JSON_UNESCAPED_UNICODE),
            ]);
            jsonResponse(['status' => 1, 'id_comentario' => (int) $pdo->lastInsertId()], 201);
        }
        if ($method === 'DELETE') {
            $id = (int) ($_GET['id'] ?? getJsonBody()['id_comentario'] ?? 0);
            $pdo->prepare('DELETE FROM comentarios_correcao WHERE id_comentario = :id')->execute([':id' => $id]);
            jsonResponse(['status' => 1]);
        }
    }

    // ------------------------------------------------------------------------
    // /relatorios — Relatórios preliminares e finais
    // ------------------------------------------------------------------------
    if ($route === '/relatorios') {
        JwtHelper::requireAuth();
        if ($method === 'GET') {
            $rows = $pdo->query('SELECT * FROM relatorios ORDER BY int_relatorios DESC')->fetchAll();
            jsonResponse(['status' => 1, 'data' => $rows]);
        }
        if ($method === 'POST') {
            $data = getJsonBody();
            $stmt = $pdo->prepare(
                'INSERT INTO relatorios (relat_tipo, relat_id_fp, relat_id_txt, relat_desc, relat_obs, nota_estimada, categorias_resumo)
                 VALUES (:tipo, :fp, :txt, :desc, :obs, :nota, :resumo)'
            );
            $stmt->execute([
                ':tipo' => (int) ($data['relat_tipo'] ?? 0),
                ':fp' => (int) ($data['relat_id_fp'] ?? 0),
                ':txt' => $data['relat_id_txt'] ?? null,
                ':desc' => (string) ($data['relat_desc'] ?? ''),
                ':obs' => (string) ($data['relat_obs'] ?? ''),
                ':nota' => $data['nota_estimada'] ?? null,
                ':resumo' => isset($data['categorias_resumo'])
                    ? json_encode($data['categorias_resumo'], JSON_UNESCAPED_UNICODE)
                    : null,
            ]);
            jsonResponse(['status' => 1, 'id_relatorio' => (int) $pdo->lastInsertId()], 201);
        }
    }

    // ------------------------------------------------------------------------
    // /gamificacao — Ranking, XP, nível e conquistas
    // ------------------------------------------------------------------------
    if ($route === '/gamificacao') {
        $claims = JwtHelper::requireAuth();
        if ($method === 'GET') {
            $ranking = $pdo->query(
                'SELECT u.id_user, u.user_nome AS nome, u.xp, u.nivel,
                        COALESCE(e.estud_qtd_txt, 0) AS textos_concluidos, e.estud_turma AS turma_id
                 FROM usuarios u
                 LEFT JOIN estudantes e ON e.id_estudante = u.id_user
                 WHERE u.user_tipo = "E"
                 ORDER BY u.xp DESC
                 LIMIT 50'
            )->fetchAll();

            $conqStmt = $pdo->prepare('SELECT conquista_id, xp_bonus, desbloqueada_em FROM conquistas_usuario WHERE user_id = :uid');
            $conqStmt->execute([':uid' => $claims['sub']]);

            jsonResponse([
                'status' => 1,
                'ranking' => $ranking,
                'conquistas' => $conqStmt->fetchAll(),
            ]);
        }
        if ($method === 'POST') {
            $data = getJsonBody();
            $userId = (int) ($data['user_id'] ?? $claims['sub']);
            $xpDelta = (int) ($data['xp_delta'] ?? 0);
            $conquistaId = trim((string) ($data['conquista_id'] ?? ''));

            if ($xpDelta > 0) {
                $pdo->prepare(
                    'UPDATE usuarios SET xp = xp + :delta, nivel = GREATEST(1, FLOOR((xp + :delta2) / 100) + 1)
                     WHERE id_user = :uid'
                )->execute([':delta' => $xpDelta, ':delta2' => $xpDelta, ':uid' => $userId]);
            }

            if ($conquistaId !== '') {
                $pdo->prepare(
                    'INSERT IGNORE INTO conquistas_usuario (user_id, conquista_id, xp_bonus)
                     VALUES (:uid, :cid, :bonus)'
                )->execute([':uid' => $userId, ':cid' => $conquistaId, ':bonus' => $xpDelta]);
            }

            jsonResponse(['status' => 1]);
        }
    }

    jsonResponse(['status' => 0, 'message' => 'Rota não encontrada.'], 404);
} catch (Throwable $e) {
    jsonResponse(['status' => 0, 'message' => 'Erro interno no servidor.'], 500);
}
