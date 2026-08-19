#!/bin/sh
set -e

# Default to 8080 if PORT is not set by Render
PORT="${PORT:-8080}"

echo "Configuring Nginx to listen on port ${PORT}..."
sed -i "s/PORT_PLACEHOLDER/${PORT}/g" /etc/nginx/http.d/default.conf

# Run package discovery
echo "Discovering Laravel packages..."
php artisan package:discover --ansi || true

# Run database migrations if enabled via environment variable
if [ "${RUN_MIGRATIONS}" = "true" ]; then
    echo "Running database migrations..."
    php artisan migrate --force
fi

# Cache configuration, routes, and views for production performance
echo "Caching Laravel configuration, routes, and views..."
php artisan config:cache
php artisan event:cache || true
php artisan route:cache || true
php artisan view:cache || true

echo "Starting PHP-FPM and Nginx via Supervisor on port ${PORT}..."
exec /usr/bin/supervisord -c /etc/supervisor/conf.d/supervisord.conf
