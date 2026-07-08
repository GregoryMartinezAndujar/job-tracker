<?php

$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if (str_starts_with($uri, '/api')) {
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    header('Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS');
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(200);
        echo json_encode(['ok' => true]);
        return true;
    }
    require __DIR__ . '/backend/public/index.php';
    return true;
}

$staticFile = __DIR__ . '/frontend/dist' . $uri;
if ($uri !== '/' && file_exists($staticFile) && is_file($staticFile)) {
    return false;
}

readfile(__DIR__ . '/frontend/dist/index.html');
return true;
