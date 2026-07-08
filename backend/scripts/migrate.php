<?php

declare(strict_types=1);

require __DIR__ . '/../app/Core/Config.php';
require __DIR__ . '/../app/Core/Database.php';

use App\Core\Database;

$db = Database::connection();

try {
    $db->exec("CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY, ran_at TEXT NOT NULL)");
} catch (PDOException $e) {
    echo 'Warning: ' . $e->getMessage() . PHP_EOL;
}

$ran = [];
try {
    $ran = $db->query("SELECT name FROM _migrations")->fetchAll(PDO::FETCH_COLUMN);
} catch (PDOException $e) {
    echo 'Warning: ' . $e->getMessage() . PHP_EOL;
}

$migrationDir = __DIR__ . '/../migrations';

foreach (glob($migrationDir . '/*.sql') as $migration) {
    $name = basename($migration);

    try {
        if (in_array($name, $ran, true)) {
            continue;
        }

        $sql = file_get_contents($migration);
        foreach (explode(';', $sql) as $statement) {
            $statement = trim($statement);
            if ($statement !== '') {
                $db->exec($statement);
            }
        }

        try {
            $stmt = $db->prepare("INSERT INTO _migrations (name, ran_at) VALUES (?, datetime('now'))");
            $stmt->execute([$name]);
        } catch (PDOException $e) {
            // ignore tracking errors
        }

        echo 'Migrated: ' . $name . PHP_EOL;
    } catch (PDOException $e) {
        echo 'Skipped: ' . $name . ' (' . $e->getMessage() . ')' . PHP_EOL;
    }
}
