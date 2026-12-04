# Deploying to a VM (Docker)

One VM runs the whole stack with Docker Compose (`deploy/docker-compose.yml`):

| Service | What it is |
|---|---|
| `db` | PostgreSQL 17, data in the `pgdata` volume |
| `app` | The site and the admin (Next.js + Payload), built from the root `Dockerfile`; uploads in the `uploads` volume |
| `caddy` | Reverse proxy on ports 80/443 with automatic HTTPS (Let's Encrypt) |

Everything is driven by the scripts in `deploy/scripts/`. Settings live in `deploy/.env` (never committed).

## First deploy

Requirements: Ubuntu 22.04+/Debian 12 VM, 2 vCPU, 4 GB RAM (or 2 GB plus the swap file the setup creates), ~20 GB disk, SSH access with sudo. For HTTPS, a domain whose DNS points at the VM.

On the VM:

```bash
git clone https://github.com/caparicio-esd/artediez-web.git ~/artediez-web
cd ~/artediez-web
./deploy/scripts/setup-vm.sh            # Docker, firewall (22/80/443), swap. Log out and in afterwards.
./deploy/scripts/init-env.sh www.artediez.es   # or the VM's IP to start with plain HTTP
nano deploy/.env                        # review: Turnstile key, EXTRA_ORIGINS, S3…
./deploy/scripts/deploy.sh              # builds the image and starts the stack
```

The first start creates the database schema from `src/migrations`. The site is empty at that point: load the content from your development machine (it replaces the VM's database and files, after asking):

```bash
./deploy/scripts/push-data.sh user@vm-host            # from the repository on your machine
```

It dumps the local development database (root `docker-compose.yml`) and `uploads/`, copies them to `deploy/backups/incoming/` on the VM and runs `restore.sh` there. The admin users come with the database: sign in with your local account.

## Updates

```bash
cd ~/artediez-web && ./deploy/scripts/deploy.sh
```

It backs up the database, runs `git pull`, rebuilds the image and restarts the app, then waits until it is healthy. Options: `--no-pull` (deploy what is on disk), `--no-backup`.

`PUBLIC_URL` and `LEGACY_FILES_URL` are baked into the image: after changing them, run `deploy.sh` again. Other `.env` changes only need a restart (`docker compose … up -d`, or `deploy.sh --no-pull`).

## Database schema changes (migrations)

Development syncs the schema automatically (*push*); production applies migrations, on app start. Whenever a change adds or alters fields:

```bash
pnpm payload migrate:create <short-name>   # on your machine, with the dev database up to date
git add src/migrations && git commit        # commit it with the change, then deploy
```

The app runs pending migrations when it starts (`PAYLOAD_MIGRATE_ON_START=true`, set by the compose file; `deploy.sh` takes a backup first). Without a migration, the new columns do not exist in production and the app fails on them.

`restore.sh` marks every migration in `src/migrations` as applied after restoring a development dump, since that database already has the current schema.

## Backups

```bash
./deploy/scripts/backup.sh                       # → deploy/backups/<timestamp>/{db.dump,uploads.tgz}
./deploy/scripts/restore.sh deploy/backups/<timestamp>/db.dump deploy/backups/<timestamp>/uploads.tgz
```

`backup.sh` keeps the latest `BACKUP_KEEP` (14). Schedule it daily with `crontab -e`:

```
30 3 * * * /home/<user>/artediez-web/deploy/scripts/backup.sh >> /home/<user>/artediez-web/deploy/backups/cron.log 2>&1
```

Backups stay on the VM: copy them elsewhere too (`scp`, `rclone` to a bucket…).

## HTTPS and domain

`SITE_ADDRESS` is what Caddy serves:

- a domain (`www.artediez.es`, `TLS_MODE=auto`): Caddy gets and renews the certificate by itself. DNS must point at the VM and ports 80 and 443 be open before starting.
- the VM's IP (`31.70.100.47`, `TLS_MODE=ip`, `PUBLIC_URL=https://31.70.100.47`): HTTPS on the IP, for a staging server with no domain. Let's Encrypt issues IP certificates only with its 6-day *shortlived* profile, which Caddy renews by itself; ports 80 and 443 must be open. If Let's Encrypt fails, Caddy signs the certificate with its own CA: it still works, with a browser warning.
- `:80` (`TLS_MODE=auto`): plain HTTP on the IP. Set `PUBLIC_URL=http://<ip>`.

`init-env.sh` picks the mode from its argument (domain or IP). `PUBLIC_URL` is baked into the image: after changing it, run `deploy.sh` again.

To add the bare domain as well, use `SITE_ADDRESS=www.artediez.es, artediez.es` and add the other one to `EXTRA_ORIGINS`.

## Files in a bucket

With `MEDIA_STORAGE=s3` and the `S3_*` values (see the root README, "Media storage"), uploads go to S3/R2 instead of the `uploads` volume. Copy the existing files first with `pnpm media:sync` from a machine that has them.

## Useful commands

```bash
cd ~/artediez-web/deploy
docker compose --env-file .env ps                  # status
docker compose --env-file .env logs -f app         # app logs (also: db, caddy)
docker compose --env-file .env restart app
docker compose --env-file .env exec db psql -U artediez artediez
```

Troubleshooting:

- **Build killed / out of memory**: the build needs ~4 GB. Check the swap (`swapon --show`); `setup-vm.sh` creates 4 GB.
- **The site shows old or empty pages while the admin has the data**: the front caches its queries inside the app container and only invalidates them when something is published from the admin. After changing the database any other way (a restore, a script, SQL), recreate the container: `docker compose --env-file .env up -d --force-recreate app` (`restore.sh` does it).
- **Certificate errors**: `docker compose --env-file .env logs caddy`. Usually DNS not pointing at the VM yet or port 80 closed.
- **Admin logs out or saving fails**: `PUBLIC_URL` must be the exact address in the browser (scheme and host); other addresses go in `EXTRA_ORIGINS`.
- **The app does not start after a deploy**: `logs app`. A failed migration stops it; restore the backup `deploy.sh` took and fix the migration.
