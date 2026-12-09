FROM php:8.3-cli

# Install helper resmi untuk ekstensi PHP & utilitas dasar
COPY --from=mlocati/php-extension-installer /usr/bin/install-php-extensions /usr/local/bin/

RUN apt-get update && apt-get install -y --no-install-recommends \
    git unzip sqlite3 \
    && install-php-extensions pdo_sqlite zip bcmath gd \
    && rm -rf /var/lib/apt/lists/*

# Install Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app

# Copy file proyek Laravel
COPY . .

# Install dependensi PHP
RUN composer install --no-dev --optimize-autoloader --no-interaction

# Siapkan folder database & izin entrypoint
RUN mkdir -p /app/database && chmod +x /app/entrypoint.sh

EXPOSE 8000

CMD ["/app/entrypoint.sh"]