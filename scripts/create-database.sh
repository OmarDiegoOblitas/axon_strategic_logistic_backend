#!/usr/bin/env bash
# Crea la base de datos de PostgreSQL usada por el backend de AXON CORE.
# Uso: npm run db:create   (o bash scripts/create-database.sh)
# Variables de entorno opcionales: DB_NAME, DB_HOST, DB_PORT, DB_USER

set -euo pipefail

DB_NAME="${DB_NAME:-axon}"
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_USER="${DB_USER:-${DB_USERNAME:-$(whoami)}}"

# Si psql/createdb no están en el PATH (ej. Postgres.app en macOS), los busca ahí.
if ! command -v psql >/dev/null 2>&1; then
  POSTGRES_APP_BIN=$(ls -d /Applications/Postgres.app/Contents/Versions/*/bin 2>/dev/null | sort -V | tail -n 1 || true)
  if [ -n "$POSTGRES_APP_BIN" ]; then
    export PATH="$POSTGRES_APP_BIN:$PATH"
  fi
fi

if ! command -v psql >/dev/null 2>&1; then
  echo "No se encontró 'psql' en el PATH. Instala PostgreSQL o agrega su carpeta 'bin' al PATH." >&2
  exit 1
fi

echo "Verificando conexión a PostgreSQL en $DB_HOST:$DB_PORT como usuario '$DB_USER'..."

EXISTE=$(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d postgres -tAc \
  "SELECT 1 FROM pg_database WHERE datname = '$DB_NAME'")

if [ "$EXISTE" = "1" ]; then
  echo "La base de datos '$DB_NAME' ya existe. No se hace nada."
else
  createdb -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" "$DB_NAME"
  echo "Base de datos '$DB_NAME' creada correctamente."
fi
