<?php

namespace App\Controllers;

use App\Core\Config;
use App\Core\Jwt;
use App\Core\Request;
use App\Core\Response;
use App\Core\Validator;
use App\Models\User;

final class AuthController
{
    public function register(Request $request): void
    {
        Validator::required($request->body, ['name', 'email', 'password']);
        $users = new User();

        if ($users->findByEmail($request->input('email'))) {
            Response::json(['message' => 'Email already registered'], 409);
        }

        $user = $users->create($request->input('name'), $request->input('email'), $request->input('password'));
        Response::json(['user' => $user, 'token' => $this->token($user)], 201);
    }

    public function login(Request $request): void
    {
        Validator::required($request->body, ['email', 'password']);
        $user = (new User())->findByEmail($request->input('email'));

        if (!$user || !password_verify($request->input('password'), $user['password'])) {
            Response::json(['message' => 'Invalid credentials'], 401);
        }

        unset($user['password']);
        Response::json(['user' => $user, 'token' => $this->token($user)]);
    }

    public function me(Request $request): void
    {
        $user = (new User())->find((int) $request->user['id']);
        Response::json(['user' => $user]);
    }

    private function token(array $user): string
    {
        $ttl = (int) Config::get('JWT_TTL', 86400);
        return Jwt::encode(['sub' => $user['id'], 'email' => $user['email'], 'exp' => time() + $ttl]);
    }
}

