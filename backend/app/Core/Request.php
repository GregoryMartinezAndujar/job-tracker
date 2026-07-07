<?php

namespace App\Core;

final class Request
{
    public function __construct(
        public readonly string $method,
        public readonly string $path,
        public readonly array $body,
        public readonly array $query,
        public array $params = [],
        public ?array $user = null,
    ) {
    }

    public static function capture(): self
    {
        $uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
        $body = json_decode(file_get_contents('php://input') ?: '{}', true);

        return new self(
            $_SERVER['REQUEST_METHOD'] ?? 'GET',
            rtrim($uri, '/') ?: '/',
            is_array($body) ? $body : [],
            $_GET,
        );
    }

    public function input(string $key, mixed $default = null): mixed
    {
        return $this->body[$key] ?? $default;
    }
}

