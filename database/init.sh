#!/bin/bash
set -e

: "${MYSQL_ROOT_PASSWORD:?MYSQL_ROOT_PASSWORD is required}"
MYSQL_DATABASE="${MYSQL_DATABASE:-socioconnect}"

echo "Applying SocioConnect schema..."
mysql --protocol=socket -uroot -p"${MYSQL_ROOT_PASSWORD}" < /opt/socioconnect-init/schema.sql

echo "Applying SocioConnect migrations..."
for migration in /opt/socioconnect-init/migrations/*.sql; do
    [ -e "$migration" ] || continue
    echo "Applying $(basename "$migration")"
    mysql --protocol=socket -uroot -p"${MYSQL_ROOT_PASSWORD}" --database="${MYSQL_DATABASE}" < "$migration"
done

echo "SocioConnect database initialization complete."
