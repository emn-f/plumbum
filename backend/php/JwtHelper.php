<?php

declare(strict_types=1);

/**
 * Utilitário JWT (HS256) sem dependências externas.
 */
class JwtHelper
{
    private const DEFAULT_TTL_SECONDS = 86400; // 24 horas

    private static function getSecret(): string
    {
        return getenv('JWT_SECRET') ?: 'plumbum_dev_jwt_secret_change_in_production';
    }

    private static function base64UrlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    private static function base64UrlDecode(string $data): string
    {
        $remainder = strlen($data) % 4;
        if ($remainder > 0) {
            $data .= str_repeat('=', 4 - $remainder);
        }
        return base64_decode(strtr($data, '-_', '+/')) ?: '';
    }

    /**
     * @param array<string, mixed> $payload
     */
    public static function encode(array $payload, int $ttlSeconds = self::DEFAULT_TTL_SECONDS): string
    {
        $now = time();
        $header = ['alg' => 'HS256', 'typ' => 'JWT'];
        $claims = array_merge($payload, [
            'iat' => $now,
            'exp' => $now + $ttlSeconds,
        ]);

        $segments = [
            self::base64UrlEncode((string) json_encode($header, JSON_UNESCAPED_UNICODE)),
            self::base64UrlEncode((string) json_encode($claims, JSON_UNESCAPED_UNICODE)),
        ];

        $signingInput = implode('.', $segments);
        $signature = hash_hmac('sha256', $signingInput, self::getSecret(), true);
        $segments[] = self::base64UrlEncode($signature);

        return implode('.', $segments);
    }

    /**
     * @return array<string, mixed>|null
     */
    public static function decode(string $token): ?array
    {
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }

        [$encodedHeader, $encodedPayload, $encodedSignature] = $parts;
        $signingInput = $encodedHeader . '.' . $encodedPayload;
        $expectedSignature = self::base64UrlEncode(
            hash_hmac('sha256', $signingInput, self::getSecret(), true)
        );

        if (!hash_equals($expectedSignature, $encodedSignature)) {
            return null;
        }

        $payload = json_decode(self::base64UrlDecode($encodedPayload), true);
        if (!is_array($payload)) {
            return null;
        }

        if (isset($payload['exp']) && time() >= (int) $payload['exp']) {
            return null;
        }

        return $payload;
    }

    public static function getBearerToken(): ?string
    {
        $authHeader = $_SERVER['HTTP_AUTHORIZATION']
            ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
            ?? '';

        if (preg_match('/Bearer\s+(.+)/i', $authHeader, $matches)) {
            return trim($matches[1]);
        }

        return null;
    }

    /**
     * @return array<string, mixed>
     */
    public static function requireAuth(): array
    {
        $token = self::getBearerToken();
        if ($token === null) {
            http_response_code(401);
            echo json_encode(['status' => 0, 'message' => 'Token de autenticação ausente.']);
            exit;
        }

        $claims = self::decode($token);
        if ($claims === null) {
            http_response_code(401);
            echo json_encode(['status' => 0, 'message' => 'Token inválido ou expirado.']);
            exit;
        }

        return $claims;
    }
}
