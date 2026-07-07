<?php

namespace App\Core;

final class Router
{
    private array $routes = [];

    public function get(string $path, array $handler, bool $auth = false): void
    {
        $this->add('GET', $path, $handler, $auth);
    }

    public function post(string $path, array $handler, bool $auth = false): void
    {
        $this->add('POST', $path, $handler, $auth);
    }

    public function put(string $path, array $handler, bool $auth = false): void
    {
        $this->add('PUT', $path, $handler, $auth);
    }

    public function patch(string $path, array $handler, bool $auth = false): void
    {
        $this->add('PATCH', $path, $handler, $auth);
    }

    public function delete(string $path, array $handler, bool $auth = false): void
    {
        $this->add('DELETE', $path, $handler, $auth);
    }

    public function dispatch(Request $request): void
    {
        foreach ($this->routes as $route) {
            $params = $this->match($route['path'], $request->path);
            if ($route['method'] !== $request->method || $params === null) {
                continue;
            }

            $request->params = $params;
            if ($route['auth']) {
                $request->user = Auth::userFromRequest();
            }

            [$class, $method] = $route['handler'];
            (new $class())->$method($request);
            return;
        }

        Response::json(['message' => 'Route not found'], 404);
    }

    private function add(string $method, string $path, array $handler, bool $auth): void
    {
        $this->routes[] = compact('method', 'path', 'handler', 'auth');
    }

    private function match(string $routePath, string $requestPath): ?array
    {
        $pattern = preg_replace('#\{([a-zA-Z_]+)\}#', '(?P<$1>[^/]+)', $routePath);
        if (!preg_match('#^' . $pattern . '$#', $requestPath, $matches)) {
            return null;
        }

        return array_filter($matches, is_string(...), ARRAY_FILTER_USE_KEY);
    }
}

