<?php

namespace App\Core;

final class Config
{
    public static function get(string $key, mixed $default = null): mixed
    {
        $value = getenv($key);

        if ($value !== false) {
            return $value;
        }

        $envPath = dirname(__DIR__, 2) . '/.env';
        if (!file_exists($envPath)) {
            return $default;
        }

        foreach (file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
            if (str_starts_with(trim($line), '#') || !str_contains($line, '=')) {
                continue;
            }

            [$envKey, $envValue] = array_map('trim', explode('=', $line, 2));
            if ($envKey === $key) {
                return $envValue;
            }
        }

        return $default;
    }
}

