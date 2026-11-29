# syntax=docker/dockerfile:1

# ─── Stage 1: Composer Dependencies ───
FROM composer:2 AS composer_deps
WORKDIR /app

COPY composer.json composer.lock ./
COPY app ./app
COPY bootstrap ./bootstrap
COPY database ./database

RUN composer install \
    --no-dev \
    --no-interaction \
    --no-progress \
    --prefer-dist \
    --optimize-autoloader \
    --no-scripts

# ─── Stage 2: Frontend Vite Build (Client + SSR) ───
FROM node:20-alpine AS frontend_build
WORKDIR /app

COPY package.json package-lock.json vite.config.js tailwind.config.js postcss.config.js jsconfig.json ./
COPY resources ./resources
COPY public ./public
COPY --from=composer_deps /app/vendor/tightenco/ziggy ./vendor/tightenco/ziggy

RUN npm ci --no-audit --no-fund && npm run build

# ─── Stage 3: Production FrankenPHP Runtime ───
FROM dunglas/frankenphp:1-php8.3 AS runtime
WORKDIR /var/www/html

RUN install-php-extensions \
    pdo_pgsql \
    pgsql \
    mbstring \
    exif \
    pcntl \
    bcmath \
    gd \
    intl \
    zip \
    opcache

COPY . .
COPY --from=composer_deps /app/vendor ./vendor
COPY --from=frontend_build /app/public/build ./public/build
COPY --from=frontend_build /app/bootstrap/ssr ./bootstrap/ssr

COPY docker/Caddyfile /etc/caddy/Caddyfile
COPY docker/php.ini /usr/local/etc/php/conf.d/99-campuscare.ini
COPY docker/entrypoint.sh /usr/local/bin/entrypoint.sh

RUN sed -i 's/\r$//' /usr/local/bin/entrypoint.sh \
    && chmod +x /usr/local/bin/entrypoint.sh \
    && mkdir -p storage/app/public storage/app/private storage/framework/cache/data storage/framework/sessions storage/framework/testing storage/framework/views storage/logs bootstrap/cache \
    && php artisan package:discover --ansi \
    && chmod -R ug+rwx storage bootstrap/cache

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
    CMD php -r "exit(@file_get_contents('http://127.0.0.1:8000/up') === false ? 1 : 0);"

ENTRYPOINT ["/usr/local/bin/entrypoint.sh"]
