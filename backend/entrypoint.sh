#!/bin/sh
set -e

DB_PATH="${DB_DATABASE:-/var/www/html/database/database.sqlite}"

mkdir -p "$(dirname "$DB_PATH")"
if [ ! -f "$DB_PATH" ]; then
  touch "$DB_PATH"
fi

if [ ! -f .env ]; then
  cp .env.example .env
fi

if [ -z "$APP_KEY" ]; then
  php artisan key:generate --force
fi

php artisan migrate --force

PRODUCT_COUNT=$(php -r '
$db = new PDO("sqlite:" . (getenv("DB_DATABASE") ?: "/var/www/html/database/database.sqlite"));
$db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
try { echo (int) $db->query("select count(*) from products")->fetchColumn(); } catch (Throwable $e) { echo 0; }
')

if [ "$PRODUCT_COUNT" -eq 0 ]; then
  php artisan db:seed --force
fi

php artisan serve --host=0.0.0.0 --port="${PORT:-8000}"
