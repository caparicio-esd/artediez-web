#!/usr/bin/env bash
# Run on your development machine: copies the local database and uploads/ to the VM and
# restores them there (replacing the VM's data; restore.sh asks before doing it).
#   ./deploy/scripts/push-data.sh user@vm-host [remote-repo-dir]   # default dir: ~/artediez-web
# Uses the local development Postgres of the root docker-compose.yml (service "postgres").
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "$0")/../.." && pwd)"

log() { printf '\033[1;34m==>\033[0m %s\n' "$*"; }
die() { printf '\033[1;31mxx\033[0m %s\n' "$*" >&2; exit 1; }

host="${1:-}"
remote="${2:-artediez-web}"
[[ -n "$host" ]] || die "Usage: $0 user@vm-host [remote-repo-dir]"

stamp="$(date +%Y%m%d-%H%M%S)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

docker compose -f "$ROOT_DIR/docker-compose.yml" ps --status running --services 2>/dev/null | grep -qx postgres ||
  die "The development database is not running here. Run this script on your development machine
   (where \`pnpm db:up\` runs the local Postgres), not on the VM: it sends that machine's data to the VM."

if [[ -z "${LOCAL_DB:-}" ]]; then
  if docker compose -f "$ROOT_DIR/docker-compose.yml" exec -T postgres psql -U artediez -lqt | cut -d \| -f 1 | grep -qw artediez_v2; then
    LOCAL_DB="artediez_v2"
  else
    LOCAL_DB="artediez"
  fi
fi

log "Dumping the local database ($LOCAL_DB)"
docker compose -f "$ROOT_DIR/docker-compose.yml" exec -T postgres pg_dump -U artediez -d "$LOCAL_DB" -Fc >"$tmp/db-$stamp.dump"

files=("$tmp/db-$stamp.dump")
if [[ -d "$ROOT_DIR/uploads" ]]; then
  log "Packing uploads/"
  tar czf "$tmp/uploads-$stamp.tgz" -C "$ROOT_DIR/uploads" .
  files+=("$tmp/uploads-$stamp.tgz")
fi
du -sh "${files[@]}"

incoming="$remote/deploy/backups/incoming"
log "Copying to $host:$incoming"
ssh "$host" "mkdir -p '$incoming'"
scp "${files[@]}" "$host:$incoming/"

args="'deploy/backups/incoming/db-$stamp.dump'"
[[ -f "$tmp/uploads-$stamp.tgz" ]] && args+=" 'deploy/backups/incoming/uploads-$stamp.tgz'"
log "Restoring on the VM"
ssh -t "$host" "cd '$remote' && ./deploy/scripts/restore.sh $args"
