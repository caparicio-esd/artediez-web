#!/usr/bin/env bash
# Backs up the database (pg_dump custom format) and the uploads volume into
# deploy/backups/<timestamp>/, keeping the latest BACKUP_KEEP (default 14).
#   ./deploy/scripts/backup.sh
# Daily at 03:30 (crontab -e):
#   30 3 * * * /path/to/artediez-web/deploy/scripts/backup.sh >> /path/to/artediez-web/deploy/backups/cron.log 2>&1
source "$(dirname "$0")/lib.sh"
require_env

db_running || die "The database is not running (compose up -d db)"
stamp="$(date +%Y%m%d-%H%M%S)"
dest="$BACKUP_DIR/$stamp"
mkdir -p "$dest"

log "Database → $dest/db.dump"
compose exec -T db pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc >"$dest/db.dump"

if [[ "${MEDIA_STORAGE:-local}" == local ]]; then
  log "Uploads → $dest/uploads.tgz"
  compose run --rm --no-deps -T --user root --entrypoint sh app -c 'tar czf - -C /app/uploads .' >"$dest/uploads.tgz"
else
  log "MEDIA_STORAGE=$MEDIA_STORAGE: files live in the bucket, not backed up here"
fi

keep="${BACKUP_KEEP:-14}"
removed=0
while IFS= read -r dir; do
  rm -rf "$dir"
  removed=$((removed + 1))
done < <(find "$BACKUP_DIR" -mindepth 1 -maxdepth 1 -type d -name '20*' | sort -r | tail -n +"$((keep + 1))")
if ((removed)); then log "Removed $removed old backup(s)"; fi

du -sh "$dest" | awk '{print "==> Backup done: " $2 " (" $1 ")"}'
