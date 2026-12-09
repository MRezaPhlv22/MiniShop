#!/bin/sh
set -e

DB_PATH="${DB_DATABASE:-/app/storage/sqlite/database.sqlite}"
export DB_DATABASE="$DB_PATH"

mkdir -p "$(dirname "$DB_PATH")"
if [ ! -f "$DB_PATH" ]; then
  touch "$DB_PATH"
fi

# Hapus file .env jika terbawa agar tidak menimpa Variables Railway
rm -f .env

php artisan config:clear
php artisan migrate --force

PRODUCT_COUNT=$(php -r '
$db = new PDO("sqlite:" . getenv("DB_DATABASE"));
$db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
try { echo (int) $db->query("select count(*) from products")->fetchColumn(); } catch (Throwable $e) { echo 0; }
')

if [ "$PRODUCT_COUNT" -eq 0 ]; then
  php artisan db:seed --force
fi

exec php artisan serve --host=0.0.0.0 --port="${PORT:-8000}"