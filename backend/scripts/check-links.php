<?php

declare(strict_types=1);

require __DIR__ . '/../app/Core/Config.php';
require __DIR__ . '/../app/Core/Database.php';

use App\Core\Database;

$db = Database::connection();
$offers = $db->query(
    'SELECT id, user_id, offer_url FROM job_offers WHERE offer_url IS NOT NULL AND offer_url != \'\''
)->fetchAll();

echo 'Checking ' . count($offers) . ' links...' . PHP_EOL;

foreach ($offers as $offer) {
    $url = $offer['offer_url'];

    $ch = curl_init();
    curl_setopt_array($ch, [
        CURLOPT_URL => $url,
        CURLOPT_NOBODY => true,
        CURLOPT_FOLLOWLOCATION => true,
        CURLOPT_TIMEOUT => 10,
        CURLOPT_CONNECTTIMEOUT => 5,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_USERAGENT => 'Mozilla/5.0 (compatible; LinkChecker/1.0)',
    ]);
    curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $error = curl_error($ch);
    curl_close($ch);

    $linkActive = ($error === '' && $httpCode >= 200 && $httpCode < 400) ? 1 : 0;

    $stmt = $db->prepare(
        'UPDATE job_offers SET link_active = ?, link_checked_at = datetime("now") WHERE id = ? AND user_id = ?'
    );
    $stmt->execute([$linkActive, $offer['id'], $offer['user_id']]);

    $status = $linkActive ? 'OK' : 'DEAD';
    echo "  [$status] {$offer['id']}: $url ($httpCode)" . PHP_EOL;

    sleep(1);
}

echo 'Done.' . PHP_EOL;
