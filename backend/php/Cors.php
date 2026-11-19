<?php

declare(strict_types=1);

/**
 * Configuração de CORS baseada na variável de ambiente CORS_ALLOWED_ORIGINS.
 * Evita wildcard '*' em produção, validando a origem da requisição.
 */
class Cors
{
    public static function handle(): void
    {
        $rawOrigins = getenv('CORS_ALLOWED_ORIGINS') ?: 'http://localhost:3000,http://localhost:5173';
        $allowedOrigins = array_values(array_filter(array_map('trim', explode(',', $rawOrigins))));

        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';

        if ($origin !== '' && in_array($origin, $allowedOrigins, true)) {
            header("Access-Control-Allow-Origin: {$origin}");
            header('Vary: Origin');
            header('Access-Control-Allow-Credentials: true');
        }

        header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
        header('Access-Control-Max-Age: 86400');

        if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
            http_response_code(204);
            exit;
        }
    }
}
