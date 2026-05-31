#!/usr/bin/env bash
set -euo pipefail

LICENSE_API_URL="${DEPLOYPANEL_LICENSE_API_URL:-https://licenses.deploypanel.com}"
PACKAGE_URL="${DEPLOYPANEL_PACKAGE_URL:-https://get.deploypanel.com/releases/stable/deploypanel.tar.gz}"
INSTALL_DIR="${DEPLOYPANEL_INSTALL_DIR:-/opt/deploypanel}"

PANEL_DOMAIN=""
ADMIN_EMAIL=""
LICENSE_KEY=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --domain)
      PANEL_DOMAIN="${2:-}"
      shift 2
      ;;
    --email)
      ADMIN_EMAIL="${2:-}"
      shift 2
      ;;
    --license)
      LICENSE_KEY="${2:-}"
      shift 2
      ;;
    *)
      echo "Unknown argument: $1"
      exit 1
      ;;
  esac
done

require_root() {
  if [[ "${EUID}" -ne 0 ]]; then
    echo "Run this installer with sudo."
    exit 1
  fi
}

prompt_missing_values() {
  if [[ -z "${PANEL_DOMAIN}" ]]; then
    read -rp "Panel domain, example panel.customer.com: " PANEL_DOMAIN
  fi

  if [[ -z "${ADMIN_EMAIL}" ]]; then
    read -rp "Admin email: " ADMIN_EMAIL
  fi

  if [[ -z "${LICENSE_KEY}" ]]; then
    read -rp "DeployPanel license key: " LICENSE_KEY
  fi
}

check_dependencies() {
  for binary in curl tar openssl; do
    if ! command -v "${binary}" >/dev/null 2>&1; then
      echo "Missing dependency: ${binary}"
      exit 1
    fi
  done

  if ! command -v docker >/dev/null 2>&1; then
    echo "Docker is required. Install Docker first, then rerun this installer."
    exit 1
  fi
}

verify_license() {
  echo "Verifying license with ${LICENSE_API_URL}..."
  curl -fsS "${LICENSE_API_URL}/api/v1/licenses/activate" \
    -H "content-type: application/json" \
    -d "{\"licenseKey\":\"${LICENSE_KEY}\",\"domain\":\"${PANEL_DOMAIN}\",\"fingerprint\":\"$(hostname)-$(cat /etc/machine-id 2>/dev/null || hostname)\"}" \
    >/tmp/deploypanel-license.json
}

write_environment() {
  mkdir -p "${INSTALL_DIR}"
  local shared_secret
  local jwt_secret
  shared_secret="$(openssl rand -hex 32)"
  jwt_secret="$(openssl rand -hex 32)"

  cat >"${INSTALL_DIR}/.env" <<ENV
DEPLOYPANEL_APP_URL=https://${PANEL_DOMAIN}
DEPLOYPANEL_DATABASE_URL=postgres://deploypanel:deploypanel@postgres:5432/deploypanel
DEPLOYPANEL_REDIS_URL=redis://redis:6379
DEPLOYPANEL_LICENSE_API_URL=${LICENSE_API_URL}
DEPLOYPANEL_LICENSE_KEY=${LICENSE_KEY}
DEPLOYPANEL_AGENT_SHARED_SECRET=${shared_secret}
DEPLOYPANEL_JWT_SECRET=${jwt_secret}
DEPLOYPANEL_ADMIN_EMAIL=${ADMIN_EMAIL}
ENV
}

download_package() {
  echo "Downloading DeployPanel package..."
  curl -fsSL "${PACKAGE_URL}" -o /tmp/deploypanel.tar.gz
  tar -xzf /tmp/deploypanel.tar.gz -C "${INSTALL_DIR}" --strip-components=1
}

start_panel() {
  cd "${INSTALL_DIR}"
  docker compose up -d
}

main() {
  require_root
  prompt_missing_values
  check_dependencies
  verify_license
  write_environment
  download_package
  start_panel

  echo
  echo "DeployPanel installation started."
  echo "Open: https://${PANEL_DOMAIN}"
  echo "Admin email: ${ADMIN_EMAIL}"
}

main "$@"
