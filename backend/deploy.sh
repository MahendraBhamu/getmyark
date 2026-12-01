#!/usr/bin/env bash
set -euo pipefail

# MyArk Backend Auto-Deploy Script (Hostinger Business Hosting)
# - Installs production dependencies
# - Auto-creates / migrates MySQL tables (`php artisan migrate --force`)
# - Auto-creates & updates opportunities in MySQL from opportunities.json

APP_DIR="${1:-$(pwd)}"
CATALOG_PATH="${2:-$APP_DIR/../src/data/opportunities.json}"

cd "$APP_DIR"

if [ -f composer.json ]; then
  composer install --no-dev --optimize-autoloader --no-interaction
fi

php artisan migrate --force
php artisan myark:sync-catalog --path="$CATALOG_PATH"
php artisan config:cache
php artisan route:cache

echo "[myark-deploy] MySQL tables migrated and catalog synced."
