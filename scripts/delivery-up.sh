#!/bin/sh
set -eu

cd "$(dirname "$0")/.."

if [ ! -e .env.delivery ]; then
  password=$(openssl rand -hex 24)
  (
    umask 077
    set -C
    printf 'DELIVERY_DB_PASSWORD=%s\n' "$password" > .env.delivery
  )
fi

exec docker compose --env-file .env.delivery -f compose.delivery.yml up --build --detach --wait
