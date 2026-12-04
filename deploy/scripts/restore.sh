#!/usr/bin/env bash
# Replaces the production database (and optionally the uploads) with a backup.
#   ./deploy/scripts/restore.sh deploy/backups/<stamp>/db.dump [deploy/backups/<stamp>/uploads.tgz] [--yes]
# The dump may come from this server (backup.sh) or from a development machine (push-data.sh).
# A development database was synced by "push", not by migrations: it is marked as migrated up to
# the migrations in src/migrations, so the server does not try to create its tables again.
source "$(dirname "$0")/lib.sh"

dump=""
uploads=""
yes=0
for arg in "$@"; do
  case "$arg" in
    --yes) yes=1 ;;
    *.tgz | *.tar.gz) uploads="$arg" ;;
    *) dump="$arg" ;;
  esac
done
[[ -n "$dump" && -f "$dump" ]] || die "Usage: $0 <db.dump> [uploads.tgz] [--yes]"
[[ -z "$uploads" || -f "$uploads" ]] || die "Not found: $uploads"
dump="$(cd "$(dirname "$dump")" && pwd)/$(basename "$dump")"
[[ -n "$uploads" ]] && uploads="$(cd "$(dirname "$uploads")" && pwd)/$(basename "$uploads")"

require_env
if ((!yes)); then
  warn "This REPLACES the database${uploads:+ and the uploaded files} of $PUBLIC_URL."
  confirm "Continue?" || die "Cancelled"
fi

log "Starting the database"
compose up -d db
for _ in $(seq 1 30); do compose exec -T db pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB" >/dev/null 2>&1 && break; sleep 2; done

log "Stopping the app"
compose stop app || true

psql() { compose exec -T db psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" "$@"; }

log "Restoring the database"
psql -q -c 'SET client_min_messages TO warning; DROP SCHEMA public CASCADE; CREATE SCHEMA public;'
compose exec -T db pg_restore --no-owner --no-acl -U "$POSTGRES_USER" -d "$POSTGRES_DB" <"$dump"

log "Marking the migrations in src/migrations as applied"
names=()
for f in "$ROOT_DIR"/src/migrations/*.ts; do
  n="$(basename "$f" .ts)"
  [[ "$n" == index ]] || names+=("$n")
done
sql="DELETE FROM payload_migrations WHERE batch = -1;"
for n in "${names[@]}"; do
  sql+=" INSERT INTO payload_migrations (name, batch, updated_at, created_at)
         SELECT '$n', 1, now(), now() WHERE NOT EXISTS (SELECT 1 FROM payload_migrations WHERE name = '$n');"
done
psql -q -c "$sql"

if [[ -n "$uploads" ]]; then
  log "Restoring the uploaded files"
  compose run --rm --no-deps -T --user root --entrypoint sh app -c \
    'find /app/uploads -mindepth 1 -delete && tar xzf - -C /app/uploads && chown -R 1001:1001 /app/uploads' <"$uploads"
fi

# The front caches its queries inside the container (.next/cache) until something is published,
# and the healthcheck renders /es while the database is still empty: recreate the container so the
# restored content is not hidden behind that cache.
log "Starting the app with an empty page cache"
compose up -d --force-recreate app
log "Restore done"
