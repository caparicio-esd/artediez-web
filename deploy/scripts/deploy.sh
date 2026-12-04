#!/usr/bin/env bash
# Builds and (re)starts the production stack. Run on the VM, from anywhere in the repository.
#   ./deploy/scripts/deploy.sh               # backup, git pull, build, restart
#   ./deploy/scripts/deploy.sh --no-pull     # deploy the code as it is on disk
#   ./deploy/scripts/deploy.sh --no-backup   # skip the backup taken before deploying
# Pending database migrations run when the app starts (PAYLOAD_MIGRATE_ON_START).
source "$(dirname "$0")/lib.sh"

pull=1
backup=1
for arg in "$@"; do
  case "$arg" in
    --no-pull) pull=0 ;;
    --no-backup) backup=0 ;;
    *) die "Unknown option: $arg" ;;
  esac
done

require_env
[[ -n "${PUBLIC_URL:-}" && -n "${PAYLOAD_SECRET:-}" && -n "${POSTGRES_PASSWORD:-}" ]] ||
  die "PUBLIC_URL, PAYLOAD_SECRET and POSTGRES_PASSWORD must be set in $ENV_FILE"

if ((backup)) && db_running; then
  log "Backup before deploying"
  "$SCRIPTS_DIR/backup.sh"
fi

if ((pull)); then
  log "git pull"
  git -C "$ROOT_DIR" pull --ff-only
fi
log "Deploying $(git -C "$ROOT_DIR" log -1 --format='%h %s' 2>/dev/null || echo 'working tree')"

log "Building the image (a few minutes)"
compose build app

log "Starting the stack"
compose up -d --remove-orphans

log "Waiting for the app to be healthy"
for _ in $(seq 1 60); do
  status="$(docker inspect -f '{{.State.Health.Status}}' "$(compose ps -q app)" 2>/dev/null || echo starting)"
  [[ "$status" == healthy ]] && break
  [[ "$status" == unhealthy ]] && { compose logs --tail 80 app; die "The app is unhealthy"; }
  sleep 5
done
[[ "$status" == healthy ]] || { compose logs --tail 80 app; die "The app did not become healthy in 5 minutes"; }

docker image prune -f >/dev/null
compose ps
log "Deployed: $PUBLIC_URL"
