#!/bin/sh
# Kestra reads secrets from base64-encoded SECRET_* variables. Encode them here
# so .env can hold plain values.
set -e

export SECRET_MEILI_MASTER_KEY="$(printf %s "$MEILI_MASTER_KEY" | base64 -w0)"
export SECRET_DATABASE_PASSWORD="$(printf %s "$POSTGRES_PASSWORD" | base64 -w0)"
unset MEILI_MASTER_KEY

exec /app/kestra "$@"
