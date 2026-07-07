<?php

declare(strict_types=1);

spl_autoload_register(function (string $class): void {
    $prefix = 'App\\';
    if (!str_starts_with($class, $prefix)) {
        return;
    }

    $path = __DIR__ . '/../app/' . str_replace('\\', '/', substr($class, strlen($prefix))) . '.php';
    if (file_exists($path)) {
        require $path;
    }
});

use App\Core\Request;
use App\Core\Response;
use App\Core\Router;

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    Response::json(['ok' => true]);
}

$router = new Router();
require __DIR__ . '/../routes/api.php';

try {
    $router->dispatch(Request::capture());
} catch (Throwable $exception) {
    Response::json([
        'message' => 'Unexpected server error',
        'detail' => getenv('APP_ENV') === 'local' ? $exception->getMessage() : null,
    ], 500);
}

