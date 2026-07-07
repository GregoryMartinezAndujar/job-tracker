<?php

namespace App\Models;

final class User extends BaseModel
{
    public function create(string $name, string $email, string $password): array
    {
        $stmt = $this->db->prepare('INSERT INTO users (name, email, password, created_at, updated_at) VALUES (?, ?, ?, datetime("now"), datetime("now"))');
        $stmt->execute([$name, strtolower($email), password_hash($password, PASSWORD_DEFAULT)]);

        return $this->find((int) $this->db->lastInsertId());
    }

    public function findByEmail(string $email): ?array
    {
        $stmt = $this->db->prepare('SELECT * FROM users WHERE email = ?');
        $stmt->execute([strtolower($email)]);
        return $stmt->fetch() ?: null;
    }

    public function find(int $id): ?array
    {
        $stmt = $this->db->prepare('SELECT id, name, email, created_at, updated_at FROM users WHERE id = ?');
        $stmt->execute([$id]);
        return $stmt->fetch() ?: null;
    }
}

