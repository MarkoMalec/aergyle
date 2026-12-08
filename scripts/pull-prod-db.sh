#!/usr/bin/env bash
# Replaces the local Docker database with a fresh copy of production.
# Production is only read. Needs PROD_DATABASE_URL in .env.local.
set -euo pipefail
cd "$(dirname "$0")/.."

url=$(grep -E '^PROD_DATABASE_URL=' .env.local | cut -d= -f2- | tr -d '"')
[[ $url =~ ^mysql://([^:]+):([^@]+)@([^:/]+):?([0-9]*)/([^?]+) ]] || { echo "PROD_DATABASE_URL missing or malformed in .env.local" >&2; exit 1; }
user=${BASH_REMATCH[1]} pass=${BASH_REMATCH[2]} host=${BASH_REMATCH[3]} port=${BASH_REMATCH[4]:-3306} db=${BASH_REMATCH[5]}

docker compose up -d --wait db
docker compose exec -T db mariadb -uroot -paergyle -e "DROP DATABASE IF EXISTS aergyle_game; CREATE DATABASE aergyle_game CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
docker compose exec -T -e MYSQL_PWD="$pass" db sh -c \
  "mariadb-dump --skip-ssl --single-transaction --routines --triggers -h '$host' -P '$port' -u '$user' '$db' | mariadb -uroot -paergyle aergyle_game"
docker compose exec -T db mariadb -uroot -paergyle aergyle_game -N -e "SELECT CONCAT(COUNT(*), ' tables copied') FROM information_schema.tables WHERE table_schema='aergyle_game';"
