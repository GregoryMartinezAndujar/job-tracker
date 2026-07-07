<?php

namespace App\Core;

final class Auth
{
    public static function userFromRequest(): array
    {
        $header = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
        if (!preg_match('/Bearer\s+(.+)/', $header, $matches)) {
            Response::json(['message' => 'Missing bearer token'], 401);
        }

        $payload = Jwt::decode($matches[1]);
        if (!$payload || !isset($payload['sub'])) {
            Response::json(['message' => 'Invalid or expired token'], 401);
        }

        return ['id' => (int) $payload['sub'], 'email' => $payload['email'] ?? null];
    }
}

