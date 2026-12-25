#!/bin/sh
set -e

# Render supplies PORT. Apache must listen on the same port.
port="$PORT"
if [ -z "$port" ]; then port=10000; fi
sed -i "s/Listen 80/Listen $port/" /etc/apache2/ports.conf
sed -i "s/:80>/:$port>/" /etc/apache2/sites-available/000-default.conf

# Apply pending database migrations before starting the website.
su -s /bin/sh www-data -c 'php artisan migrate --force'
exec apache2-foreground
