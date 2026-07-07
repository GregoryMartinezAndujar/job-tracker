<?php

namespace App\Controllers;

use App\Core\Database;
use App\Core\Request;
use App\Core\Response;

final class StatsController
{
    public function index(Request $request): void
    {
        $db = Database::connection();
        $userId = (int) $request->user['id'];

        $byStatus = $db->prepare('SELECT status, COUNT(*) AS total FROM job_offers WHERE user_id = ? GROUP BY status');
        $byStatus->execute([$userId]);

        $monthly = $db->prepare('SELECT COUNT(*) AS total FROM job_offers WHERE user_id = ? AND applied_at >= date("now", "start of month")');
        $monthly->execute([$userId]);

        $avg = $db->prepare('SELECT AVG(julianday(finished_at) - julianday(applied_at)) AS days FROM job_offers WHERE user_id = ? AND finished_at IS NOT NULL');
        $avg->execute([$userId]);

        $portals = $db->prepare('SELECT portal, COUNT(*) AS total FROM job_offers WHERE user_id = ? AND portal IS NOT NULL GROUP BY portal ORDER BY total DESC LIMIT 6');
        $portals->execute([$userId]);

        Response::json([
            'status' => $byStatus->fetchAll(),
            'this_month' => (int) ($monthly->fetch()['total'] ?? 0),
            'average_response_days' => round((float) ($avg->fetch()['days'] ?? 0), 1),
            'portals' => $portals->fetchAll(),
        ]);
    }
}

