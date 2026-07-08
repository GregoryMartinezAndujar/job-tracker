#!/bin/sh
set -e

mkdir -p /app/uploads /app/backend/database

cd /app/backend && php scripts/migrate.php

export APP_ENV=local

cd /app/backend && (while true; do php scripts/check-links.php; sleep 21600; done) &

exec php -S 0.0.0.0:21000 -t /app/frontend/dist /app/router.php
