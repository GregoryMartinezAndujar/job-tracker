<?php

namespace App\Models;

final class Company extends BaseModel
{
    public function allForUser(int $userId): array
    {
        $stmt = $this->db->prepare('SELECT c.*, COUNT(j.id) AS applications_count FROM companies c LEFT JOIN job_offers j ON j.company_id = c.id WHERE c.user_id = ? GROUP BY c.id ORDER BY c.name');
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }

    public function findOrCreate(int $userId, string $name): int
    {
        $stmt = $this->db->prepare('SELECT id FROM companies WHERE user_id = ? AND lower(name) = lower(?)');
        $stmt->execute([$userId, $name]);
        $company = $stmt->fetch();
        if ($company) {
            return (int) $company['id'];
        }

        $stmt = $this->db->prepare('INSERT INTO companies (user_id, name, created_at, updated_at) VALUES (?, ?, datetime("now"), datetime("now"))');
        $stmt->execute([$userId, $name]);
        return (int) $this->db->lastInsertId();
    }

    public function create(int $userId, array $data): array
    {
        $stmt = $this->db->prepare('INSERT INTO companies (user_id, name, website, career_page_url, industry, city, notes, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, datetime("now"), datetime("now"))');
        $stmt->execute([
            $userId,
            $data['name'],
            $data['website'] ?? null,
            $data['career_page_url'] ?? null,
            $data['industry'] ?? null,
            $data['city'] ?? null,
            $data['notes'] ?? null,
        ]);

        return ['id' => (int) $this->db->lastInsertId()] + $data;
    }

    public function update(int $id, int $userId, array $data): ?array
    {
        $stmt = $this->db->prepare('SELECT id FROM companies WHERE id = ? AND user_id = ?');
        $stmt->execute([$id, $userId]);
        if (!$stmt->fetch()) {
            return null;
        }

        $stmt = $this->db->prepare(
            'UPDATE companies SET name = ?, website = ?, career_page_url = ?, industry = ?, city = ?, notes = ?, updated_at = datetime("now") WHERE id = ? AND user_id = ?'
        );
        $stmt->execute([
            $data['name'] ?? '',
            $data['website'] ?? null,
            $data['career_page_url'] ?? null,
            $data['industry'] ?? null,
            $data['city'] ?? null,
            $data['notes'] ?? null,
            $id,
            $userId,
        ]);

        $stmt = $this->db->prepare('SELECT * FROM companies WHERE id = ?');
        $stmt->execute([$id]);
        return $stmt->fetch() ?: null;
    }
}

