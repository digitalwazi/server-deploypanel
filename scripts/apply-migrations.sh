#!/usr/bin/env bash
set -euo pipefail

if [[ -z "${DEPLOYPANEL_DATABASE_URL:-}" ]]; then
  echo "DEPLOYPANEL_DATABASE_URL is required."
  exit 1
fi

if ! command -v psql >/dev/null 2>&1; then
  echo "psql is required."
  exit 1
fi

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
psql "${DEPLOYPANEL_DATABASE_URL}" -f "${repo_root}/database/schema.sql"
echo "DeployPanel database schema applied."
