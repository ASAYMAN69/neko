#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

if [ -n "${NEKO_PG_SCRIPT_DIR:-}" ]; then
  if [ -x "$NEKO_PG_SCRIPT_DIR/start.sh" ]; then
    exec "$NEKO_PG_SCRIPT_DIR/start.sh"
  fi
  echo "NEKO_PG_SCRIPT_DIR is set to '$NEKO_PG_SCRIPT_DIR', but start.sh was not found or is not executable." >&2
  exit 1
fi

if command -v docker >/dev/null 2>&1; then
  cd "$REPO_ROOT"
  exec docker compose up -d
fi

echo "No local PostgreSQL cluster script or Docker installation found." >&2
echo "Start PostgreSQL 18 manually (database: neko_cafe) or install Docker and run 'docker compose up -d'." >&2
exit 1
