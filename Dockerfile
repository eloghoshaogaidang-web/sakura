# Build the React and Tailwind assets using Node.
FROM node:22-bookworm-slim AS frontend
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Run Laravel with Apache and the PostgreSQL PHP driver.
FROM php:8.4-apache-bookworm
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq-dev libonig-dev unzip git \
    && docker-php-ext-install pdo_pgsql mbstring \
    && a2enmod rewrite \
    && rm -rf /var/lib/apt/lists/*
COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer
WORKDIR /var/www/html
COPY . .
RUN composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader
COPY --from=frontend /app/public/build ./public/build
# Laravel serves its web pages from the public directory.
COPY deploy/apache-laravel.conf /etc/apache2/conf-available/laravel.conf
RUN a2enconf laravel \
    && sed -i 's|/var/www/html|/var/www/html/public|g' /etc/apache2/sites-available/000-default.conf \
    && chown -R www-data:www-data storage bootstrap/cache
ENV APP_ENV=production
ENV DB_CONNECTION=pgsql
CMD ["sh", "deploy/start.sh"]
