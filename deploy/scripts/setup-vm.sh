#!/usr/bin/env bash
# One-time preparation of a fresh Ubuntu/Debian VM: Docker Engine + Compose plugin, git,
# firewall (SSH, HTTP, HTTPS) and a swap file (building the image needs ~4 GB of memory).
# Run as a user with sudo:  ./deploy/scripts/setup-vm.sh
set -euo pipefail

log() { printf '\033[1;34m==>\033[0m %s\n' "$*"; }
die() { printf '\033[1;31mxx\033[0m %s\n' "$*" >&2; exit 1; }

[[ -r /etc/os-release ]] || die "Unsupported system (no /etc/os-release)"
# shellcheck disable=SC1091
. /etc/os-release
case "${ID:-}" in
  ubuntu | debian) ;;
  *) die "This script supports Ubuntu and Debian (found: ${ID:-unknown})" ;;
esac
SUDO=""
[[ $EUID -eq 0 ]] || SUDO="sudo"
TARGET_USER="${SUDO_USER:-$USER}"

log "Base packages"
$SUDO apt-get update -y
$SUDO apt-get install -y ca-certificates curl git gnupg ufw openssl

if ! command -v docker >/dev/null; then
  log "Docker Engine (official repository)"
  $SUDO install -m 0755 -d /etc/apt/keyrings
  $SUDO curl -fsSL "https://download.docker.com/linux/$ID/gpg" -o /etc/apt/keyrings/docker.asc
  $SUDO chmod a+r /etc/apt/keyrings/docker.asc
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/$ID ${VERSION_CODENAME} stable" |
    $SUDO tee /etc/apt/sources.list.d/docker.list >/dev/null
  $SUDO apt-get update -y
  $SUDO apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
else
  log "Docker already installed: $(docker --version)"
fi
$SUDO systemctl enable --now docker

if ! id -nG "$TARGET_USER" | grep -qw docker; then
  log "Adding $TARGET_USER to the docker group (log out and back in for it to apply)"
  $SUDO usermod -aG docker "$TARGET_USER"
fi

log "Firewall: SSH, HTTP, HTTPS"
$SUDO ufw allow OpenSSH
$SUDO ufw allow 80/tcp
$SUDO ufw allow 443/tcp
$SUDO ufw allow 443/udp
$SUDO ufw --force enable

if [[ -z "$($SUDO swapon --show --noheadings)" ]]; then
  log "Creating a 4 GB swap file"
  $SUDO fallocate -l 4G /swapfile || $SUDO dd if=/dev/zero of=/swapfile bs=1M count=4096
  $SUDO chmod 600 /swapfile
  $SUDO mkswap /swapfile
  $SUDO swapon /swapfile
  grep -q '^/swapfile ' /etc/fstab || echo '/swapfile none swap sw 0 0' | $SUDO tee -a /etc/fstab >/dev/null
else
  log "Swap already present"
fi

log "Done. Next: log out and in again, then (in the repository) ./deploy/scripts/init-env.sh <domain-or-ip>"
