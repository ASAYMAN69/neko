#!/usr/bin/env bash
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

if [ -n "${NEKO_PG_SCRIPT_DIR:-}" ]; then
  if [ -x "$NEKO_PG_SCRIPT_DIR/stop.sh" ]; then
    exec "$NEKO_PG_SCRIPT_DIR/stop.sh"
  fi
  echo "NEKO_PG_SCRIPT_DIR is set to '$NEKO_PG_SCRIPT_DIR', but stop.sh was not found or is not executable." >&2
  exit 1
fi

if command -v docker >/dev/null 2>&1; then
  cd "$REPO_ROOT"
  exec docker compose down
fi

echo "No local PostgreSQL cluster script or Docker installation found." >&2
echo "Stop your PostgreSQL 18 instance manually or use Docker." >&2
exit 1
