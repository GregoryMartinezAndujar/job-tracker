<?php

namespace App\Models;

final class JobOffer extends BaseModel
{
    public const CLOSED_STATUSES = ['Rechazada', 'Contratado'];

    public function allForUser(int $userId, array $filters = []): array
    {
        $sql = 'SELECT j.*, c.name AS company_name FROM job_offers j JOIN companies c ON c.id = j.company_id WHERE j.user_id = :user_id';
        $params = ['user_id' => $userId];

        foreach (['status', 'portal', 'work_mode'] as $filter) {
            if (!empty($filters[$filter])) {
                $sql .= " AND j.$filter = :$filter";
                $params[$filter] = $filters[$filter];
            }
        }

        if (!empty($filters['q'])) {
            $sql .= ' AND (c.name LIKE :q OR j.position LIKE :q OR j.location LIKE :q OR j.notes LIKE :q)';
            $params['q'] = '%' . $filters['q'] . '%';
        }

        $sql .= ' ORDER BY j.updated_at DESC';
        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    public function findForUser(int $userId, int $id): ?array
    {
        $stmt = $this->db->prepare('SELECT j.*, c.name AS company_name FROM job_offers j JOIN companies c ON c.id = j.company_id WHERE j.user_id = ? AND j.id = ?');
        $stmt->execute([$userId, $id]);
        $offer = $stmt->fetch();

        if (!$offer) {
            return null;
        }

        $history = $this->db->prepare('SELECT * FROM application_history WHERE application_id = ? ORDER BY created_at DESC');
        $history->execute([$id]);
        $offer['history'] = $history->fetchAll();

        return $offer;
    }

    public function create(int $userId, int $companyId, array $data): array
    {
        $status = $data['status'] ?? 'Presentada';
        $finishedAt = in_array($status, self::CLOSED_STATUSES, true) ? date('Y-m-d') : null;

        $stmt = $this->db->prepare(
            'INSERT INTO job_offers
            (user_id, company_id, position, description, location, work_mode, salary, portal, offer_url, status, applied_at, finished_at, contact_name, contact_email, contact_phone, notes, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime("now"), datetime("now"))'
        );

        $stmt->execute([
            $userId,
            $companyId,
            $data['position'],
            $data['description'] ?? null,
            $data['location'] ?? null,
            $data['work_mode'] ?? null,
            $data['salary'] ?? null,
            $data['portal'] ?? null,
            $data['offer_url'] ?? null,
            $status,
            $data['applied_at'],
            $finishedAt,
            $data['contact_name'] ?? null,
            $data['contact_email'] ?? null,
            $data['contact_phone'] ?? null,
            $data['notes'] ?? null,
        ]);

        $id = (int) $this->db->lastInsertId();
        $this->addHistory($id, null, $status, 'Candidatura creada');

        return $this->findForUser($userId, $id);
    }

    public function update(int $userId, int $id, int $companyId, array $data): ?array
    {
        $current = $this->findForUser($userId, $id);
        if (!$current) {
            return null;
        }

        $status = $data['status'] ?? $current['status'];
        $finishedAt = $data['finished_at'] ?? $current['finished_at'];
        if ($current['status'] !== $status && in_array($status, self::CLOSED_STATUSES, true) && !$finishedAt) {
            $finishedAt = date('Y-m-d');
        }

        $stmt = $this->db->prepare(
            'UPDATE job_offers SET company_id = ?, position = ?, description = ?, location = ?, work_mode = ?, salary = ?, portal = ?, offer_url = ?, status = ?, applied_at = ?, finished_at = ?, contact_name = ?, contact_email = ?, contact_phone = ?, notes = ?, updated_at = datetime("now") WHERE user_id = ? AND id = ?'
        );

        $stmt->execute([
            $companyId,
            $data['position'] ?? $current['position'],
            $data['description'] ?? $current['description'],
            $data['location'] ?? $current['location'],
            $data['work_mode'] ?? $current['work_mode'],
            $data['salary'] ?? $current['salary'],
            $data['portal'] ?? $current['portal'],
            $data['offer_url'] ?? $current['offer_url'],
            $status,
            $data['applied_at'] ?? $current['applied_at'],
            $finishedAt,
            $data['contact_name'] ?? $current['contact_name'],
            $data['contact_email'] ?? $current['contact_email'],
            $data['contact_phone'] ?? $current['contact_phone'],
            $data['notes'] ?? $current['notes'],
            $userId,
            $id,
        ]);

        if ($current['status'] !== $status) {
            $this->addHistory($id, $current['status'], $status, $data['history_note'] ?? 'Estado actualizado');
        }

        return $this->findForUser($userId, $id);
    }

    public function delete(int $userId, int $id): bool
    {
        $stmt = $this->db->prepare('DELETE FROM job_offers WHERE user_id = ? AND id = ?');
        $stmt->execute([$userId, $id]);
        return $stmt->rowCount() > 0;
    }

    public function updateLinkCheck(int $id, int $userId, ?int $linkActive): void
    {
        $stmt = $this->db->prepare(
            'UPDATE job_offers SET link_active = ?, link_checked_at = datetime("now") WHERE id = ? AND user_id = ?'
        );
        $stmt->execute([$linkActive, $id, $userId]);
    }

    public function allWithLinks(int $userId): array
    {
        $stmt = $this->db->prepare(
            'SELECT j.id, j.user_id, j.offer_url, j.link_checked_at, j.link_active, c.name AS company_name
             FROM job_offers j JOIN companies c ON c.id = j.company_id
             WHERE j.user_id = ? AND j.offer_url IS NOT NULL AND j.offer_url != \'\''
        );
        $stmt->execute([$userId]);
        return $stmt->fetchAll();
    }

    public function allWithLinksGlobal(): array
    {
        $stmt = $this->db->query(
            'SELECT j.id, j.user_id, j.offer_url, j.link_checked_at, j.link_active
             FROM job_offers j WHERE j.offer_url IS NOT NULL AND j.offer_url != \'\''
        );
        return $stmt->fetchAll();
    }

    private function addHistory(int $applicationId, ?string $oldStatus, string $newStatus, string $note): void
    {
        $stmt = $this->db->prepare('INSERT INTO application_history (application_id, old_status, new_status, note, created_at) VALUES (?, ?, ?, ?, datetime("now"))');
        $stmt->execute([$applicationId, $oldStatus, $newStatus, $note]);
    }
}

