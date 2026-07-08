<?php

namespace App\Models;

final class Document extends BaseModel
{
    public function allForUser(int $userId, ?string $category = null): array
    {
        $sql = 'SELECT d.*, j.position, c.name AS company_name
                FROM documents d
                LEFT JOIN job_offers j ON j.id = d.application_id
                LEFT JOIN companies c ON c.id = j.company_id
                WHERE d.user_id = ?';
        $params = [$userId];

        if ($category) {
            $sql .= ' AND d.category = ?';
            $params[] = $category;
        }

        $sql .= ' ORDER BY d.created_at DESC';
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    public function forApplication(int $applicationId, int $userId): array
    {
        $stmt = $this->db->prepare(
            'SELECT d.* FROM documents d JOIN job_offers j ON j.id = d.application_id WHERE d.application_id = ? AND j.user_id = ? ORDER BY d.created_at DESC'
        );
        $stmt->execute([$applicationId, $userId]);
        return $stmt->fetchAll();
    }

    public function findOwned(int $id, int $userId): ?array
    {
        $stmt = $this->db->prepare(
            'SELECT * FROM documents WHERE id = ? AND user_id = ?'
        );
        $stmt->execute([$id, $userId]);
        return $stmt->fetch() ?: null;
    }

    public function byCategory(int $userId, string $category): array
    {
        $stmt = $this->db->prepare(
            'SELECT * FROM documents WHERE user_id = ? AND category = ? ORDER BY filename'
        );
        $stmt->execute([$userId, $category]);
        return $stmt->fetchAll();
    }

    public function categories(int $userId): array
    {
        $stmt = $this->db->prepare(
            'SELECT category, COUNT(*) AS total FROM documents WHERE user_id = ? GROUP BY category ORDER BY category'
        );
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }

    public function create(int $applicationId, int $userId, string $filename, string $path, string $type, string $category = 'Otros'): array
    {
        $check = $this->db->prepare('SELECT id FROM job_offers WHERE id = ? AND user_id = ?');
        $check->execute([$applicationId, $userId]);
        if (!$check->fetch()) {
            return [];
        }

        $stmt = $this->db->prepare(
            'INSERT INTO documents (application_id, user_id, filename, path, type, category, created_at) VALUES (?, ?, ?, ?, ?, ?, datetime("now"))'
        );
        $stmt->execute([$applicationId, $userId, $filename, $path, $type, $category]);

        $id = (int) $this->db->lastInsertId();
        $stmt = $this->db->prepare('SELECT * FROM documents WHERE id = ?');
        $stmt->execute([$id]);
        return $stmt->fetch() ?: [];
    }

    public function createPersonal(int $userId, string $filename, string $path, string $type, string $category = 'Otros'): array
    {
        $stmt = $this->db->prepare(
            'INSERT INTO documents (user_id, filename, path, type, category, created_at) VALUES (?, ?, ?, ?, ?, datetime("now"))'
        );
        $stmt->execute([$userId, $filename, $path, $type, $category]);

        $id = (int) $this->db->lastInsertId();
        $stmt = $this->db->prepare('SELECT * FROM documents WHERE id = ?');
        $stmt->execute([$id]);
        return $stmt->fetch() ?: [];
    }

    public function delete(int $id, int $userId): ?array
    {
        $doc = $this->findOwned($id, $userId);
        if (!$doc) {
            return null;
        }

        $stmt = $this->db->prepare('DELETE FROM documents WHERE id = ?');
        $stmt->execute([$id]);
        return $doc;
    }
}
