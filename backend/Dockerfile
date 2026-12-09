FROM php:8.3-cli

COPY --from=mlocati/php-extension-installer /usr/bin/install-php-extensions /usr/local/bin/

RUN apt-get update && apt-get install -y --no-install-recommends \
    git unzip sqlite3 \
    && install-php-extensions pdo_sqlite sqlite3 zip bcmath gd \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app

COPY . .

RUN composer install --no-dev --optimize-autoloader --no-interaction

RUN mkdir -p /app/storage/sqlite \
    /app/storage/framework/sessions \
    /app/storage/framework/views \
    /app/storage/framework/cache \
    /app/storage/logs \
    /app/bootstrap/cache \
    && chmod -R 775 /app/storage /app/bootstrap/cache \
    && chmod +x /app/entrypoint.sh

ENV DB_CONNECTION=sqlite
ENV DB_DATABASE=/app/storage/sqlite/database.sqlite

EXPOSE 8000

CMD ["/app/entrypoint.sh"]
