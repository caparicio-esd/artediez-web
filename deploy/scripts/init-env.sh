#!/usr/bin/env bash
# Creates deploy/.env from .env.example with fresh secrets.
#   ./scripts/init-env.sh www.artediez.es   # domain: HTTPS with Let's Encrypt
#   ./scripts/init-env.sh 203.0.113.10      # IP (staging): HTTPS with a Let's Encrypt IP certificate
source "$(dirname "$0")/lib.sh"

target="${1:-}"
[[ -n "$target" ]] || die "Usage: $0 <domain-or-ip>"
[[ -f "$ENV_FILE" ]] && die "$ENV_FILE already exists; edit it or remove it first."
command -v openssl >/dev/null || die "openssl is required"

if [[ "$target" =~ ^[0-9]+(\.[0-9]+){3}$ ]]; then
  tls="ip"
else
  tls="auto"
fi
site="$target"
url="https://$target"

sed \
  -e "s|^SITE_ADDRESS=.*|SITE_ADDRESS=$site|" \
  -e "s|^PUBLIC_URL=.*|PUBLIC_URL=$url|" \
  -e "s|^TLS_MODE=.*|TLS_MODE=$tls|" \
  -e "s|^POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=$(openssl rand -hex 24)|" \
  -e "s|^PAYLOAD_SECRET=.*|PAYLOAD_SECRET=$(openssl rand -hex 32)|" \
  "$DEPLOY_DIR/.env.example" >"$ENV_FILE"
chmod 600 "$ENV_FILE"

log "Created $ENV_FILE (SITE_ADDRESS=$site, TLS_MODE=$tls, PUBLIC_URL=$url)."
log "Review it (Turnstile, S3…), then run: $SCRIPTS_DIR/deploy.sh"
