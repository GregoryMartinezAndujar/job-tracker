<?php

declare(strict_types=1);

require __DIR__ . '/../app/Core/Config.php';
require __DIR__ . '/../app/Core/Database.php';

use App\Core\Database;

$db = Database::connection();
$migrationDir = __DIR__ . '/../database/migrations';

foreach (glob($migrationDir . '/*.sql') as $migration) {
    $db->exec(file_get_contents($migration));
    echo 'Migrated: ' . basename($migration) . PHP_EOL;
}

