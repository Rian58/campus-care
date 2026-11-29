#!/bin/sh
set -e

cd /var/www/html

# Pastikan struktur direktori storage selalu tersedia (penting saat volume kosong di-mount)
mkdir -p \
    storage/app/public \
    storage/app/private \
    storage/framework/cache/data \
    storage/framework/sessions \
    storage/framework/testing \
    storage/framework/views \
    storage/logs \
    bootstrap/cache

chmod -R ug+rwx storage bootstrap/cache

if [ -z "$APP_KEY" ] && [ ! -f .env ]; then
    echo "WARNING: APP_KEY belum diset pada environment container."
fi

# Buat symlink storage jika belum ada
if [ ! -L public/storage ]; then
    php artisan storage:link --force || true
fi

# Tunggu database siap lalu jalankan migrasi
MAX_RETRIES=15
RETRY_COUNT=0
until php artisan migrate --force; do
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ "$RETRY_COUNT" -ge "$MAX_RETRIES" ]; then
        echo "ERROR: Gagal terhubung atau migrasi database setelah $MAX_RETRIES percobaan."
        exit 1
    fi
    echo "Menunggu database siap ($RETRY_COUNT/$MAX_RETRIES)..."
    sleep 2
done

# Opsional: jalankan seeder awal bila diaktifkan
if [ "${RUN_SEEDERS:-false}" = "true" ]; then
    php artisan db:seed --force || true
fi

# Cache konfigurasi, route, dan views berdasarkan environment runtime
php artisan config:clear
php artisan optimize

exec frankenphp run --config /etc/caddy/Caddyfile

