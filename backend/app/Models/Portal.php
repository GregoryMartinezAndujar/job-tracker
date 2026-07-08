<?php

namespace App\Models;

final class Portal extends BaseModel
{
    public function allForUser(int $userId): array
    {
        $stmt = $this->db->prepare('SELECT * FROM job_portals WHERE user_id = ? ORDER BY name');
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }

    public function create(int $userId, array $data): array
    {
        $stmt = $this->db->prepare(
            'INSERT INTO job_portals (user_id, name, url, notes, created_at) VALUES (?, ?, ?, ?, datetime("now"))'
        );
        $stmt->execute([
            $userId,
            $data['name'],
            $data['url'],
            $data['notes'] ?? null,
        ]);

        $id = (int) $this->db->lastInsertId();
        $stmt = $this->db->prepare('SELECT * FROM job_portals WHERE id = ?');
        $stmt->execute([$id]);
        return $stmt->fetch() ?: [];
    }

    public function update(int $id, int $userId, array $data): ?array
    {
        $stmt = $this->db->prepare('SELECT id FROM job_portals WHERE id = ? AND user_id = ?');
        $stmt->execute([$id, $userId]);
        if (!$stmt->fetch()) {
            return null;
        }

        $stmt = $this->db->prepare(
            'UPDATE job_portals SET name = ?, url = ?, notes = ? WHERE id = ? AND user_id = ?'
        );
        $stmt->execute([$data['name'], $data['url'], $data['notes'] ?? null, $id, $userId]);

        $stmt = $this->db->prepare('SELECT * FROM job_portals WHERE id = ?');
        $stmt->execute([$id]);
        return $stmt->fetch() ?: null;
    }

    public function delete(int $id, int $userId): bool
    {
        $stmt = $this->db->prepare('DELETE FROM job_portals WHERE id = ? AND user_id = ?');
        $stmt->execute([$id, $userId]);
        return $stmt->rowCount() > 0;
    }
}
