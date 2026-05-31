#!/usr/bin/env bash
set -euo pipefail

AGENT_URL="${DEPLOYPANEL_AGENT_URL:-https://get.deploypanel.com/releases/stable/deploypanel-agent-linux-amd64}"
PANEL_URL=""
ENROLL_TOKEN=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --panel)
      PANEL_URL="${2:-}"
      shift 2
      ;;
    --token)
      ENROLL_TOKEN="${2:-}"
      shift 2
      ;;
    *)
      echo "Unknown argument: $1"
      exit 1
      ;;
  esac
done

if [[ "${EUID}" -ne 0 ]]; then
  echo "Run this installer with sudo."
  exit 1
fi

if [[ -z "${PANEL_URL}" || -z "${ENROLL_TOKEN}" ]]; then
  echo "Usage: install-agent.sh --panel https://panel.customer.com --token ENROLL_TOKEN"
  exit 1
fi

for binary in curl install systemctl python3; do
  if ! command -v "${binary}" >/dev/null 2>&1; then
    echo "Missing dependency: ${binary}"
    exit 1
  fi
done

mkdir -p /etc/deploypanel
fingerprint="$(cat /etc/machine-id 2>/dev/null || hostname)-$(hostname)"
public_ip="$(curl -fsS https://api.ipify.org || hostname -I | awk '{print $1}')"
os_name="$(. /etc/os-release 2>/dev/null && echo "${PRETTY_NAME:-Linux}" || echo "Linux")"
arch="$(uname -m)"

echo "Enrolling this server with ${PANEL_URL}..."
enroll_response="$(curl -fsS "${PANEL_URL}/api/v1/agents/enroll" \
  -H "content-type: application/json" \
  -d "{\"token\":\"${ENROLL_TOKEN}\",\"fingerprint\":\"${fingerprint}\",\"hostname\":\"$(hostname)\",\"publicIp\":\"${public_ip}\",\"osName\":\"${os_name}\",\"arch\":\"${arch}\",\"agentVersion\":\"0.1.0\"}")"

server_id="$(python3 -c 'import json,sys; print(json.load(sys.stdin)["serverId"])' <<<"${enroll_response}")"
shared_secret="$(python3 -c 'import json,sys; print(json.load(sys.stdin)["sharedSecret"])' <<<"${enroll_response}")"

echo "Downloading DeployPanel agent..."
curl -fsSL "${AGENT_URL}" -o /tmp/deploypanel-agent
install -m 0755 /tmp/deploypanel-agent /usr/local/bin/deploypanel-agent

cat >/etc/deploypanel/agent.env <<ENV
DEPLOYPANEL_AGENT_ADDR=127.0.0.1:7816
DEPLOYPANEL_PANEL_URL=${PANEL_URL}
DEPLOYPANEL_SERVER_ID=${server_id}
DEPLOYPANEL_AGENT_SHARED_SECRET=${shared_secret}
DEPLOYPANEL_ENROLL_TOKEN=${ENROLL_TOKEN}
ENV

cat >/etc/systemd/system/deploypanel-agent.service <<'SERVICE'
[Unit]
Description=DeployPanel Server Agent
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
EnvironmentFile=/etc/deploypanel/agent.env
ExecStart=/usr/local/bin/deploypanel-agent
Restart=always
RestartSec=5
User=root
Group=root

[Install]
WantedBy=multi-user.target
SERVICE

systemctl daemon-reload
systemctl enable --now deploypanel-agent

echo "DeployPanel agent installed and started."
