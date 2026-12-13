#!/usr/bin/env bash
# Резервное копирование базы данных (JSON-хранилище демо-версии).
# Для PostgreSQL заменить на pg_dump с ротацией и шифрованием архивов.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$ROOT/backups"
mkdir -p "$DEST"
STAMP="$(date +%Y%m%d-%H%M%S)"
cp "$ROOT/data/db.json" "$DEST/db-$STAMP.json"
# храним последние 30 копий
ls -1t "$DEST"/db-*.json 2>/dev/null | tail -n +31 | xargs -r rm -f
echo "Backup created: $DEST/db-$STAMP.json"
