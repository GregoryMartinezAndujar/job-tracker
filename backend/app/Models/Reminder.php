<?php

namespace App\Models;

final class Reminder extends BaseModel
{
    public function dueForUser(int $userId): array
    {
        $stmt = $this->db->prepare('SELECT r.*, j.position, c.name AS company_name FROM reminders r JOIN job_offers j ON j.id = r.application_id JOIN companies c ON c.id = j.company_id WHERE j.user_id = ? AND r.completed = 0 ORDER BY r.remind_at');
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }

    public function create(int $userId, array $data): array
    {
        $check = $this->db->prepare('SELECT id FROM job_offers WHERE user_id = ? AND id = ?');
        $check->execute([$userId, $data['application_id']]);
        if (!$check->fetch()) {
            return [];
        }

        $stmt = $this->db->prepare('INSERT INTO reminders (application_id, title, remind_at, completed, created_at) VALUES (?, ?, ?, 0, datetime("now"))');
        $stmt->execute([$data['application_id'], $data['title'], $data['remind_at']]);

        return ['id' => (int) $this->db->lastInsertId()] + $data + ['completed' => 0];
    }

    public function complete(int $userId, int $id): bool
    {
        $stmt = $this->db->prepare('UPDATE reminders SET completed = 1 WHERE id = ? AND application_id IN (SELECT id FROM job_offers WHERE user_id = ?)');
        $stmt->execute([$id, $userId]);
        return $stmt->rowCount() > 0;
    }
}

