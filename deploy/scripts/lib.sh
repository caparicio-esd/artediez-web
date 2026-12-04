#!/usr/bin/env bash
# Shared helpers for the deploy scripts. Sourced, not run.
set -euo pipefail

SCRIPTS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEPLOY_DIR="$(dirname "$SCRIPTS_DIR")"
ROOT_DIR="$(dirname "$DEPLOY_DIR")"
ENV_FILE="$DEPLOY_DIR/.env"
BACKUP_DIR="$DEPLOY_DIR/backups"

log() { printf '\033[1;34m==>\033[0m %s\n' "$*"; }
warn() { printf '\033[1;33m!!\033[0m %s\n' "$*" >&2; }
die() { printf '\033[1;31mxx\033[0m %s\n' "$*" >&2; exit 1; }

require_env() {
  [[ -f "$ENV_FILE" ]] || die "Missing $ENV_FILE. Create it with: $SCRIPTS_DIR/init-env.sh <domain-or-ip>"
  set -a
  # shellcheck disable=SC1090
  source "$ENV_FILE"
  set +a
}

# docker compose for the production stack, wherever the script is run from.
compose() {
  docker compose --project-directory "$DEPLOY_DIR" -f "$DEPLOY_DIR/docker-compose.yml" --env-file "$ENV_FILE" "$@"
}

db_running() { [[ -n "$(compose ps -q --status running db 2>/dev/null)" ]]; }

confirm() {
  local answer
  read -r -p "$1 [y/N] " answer
  [[ "$answer" =~ ^[yYsS]$ ]]
}
