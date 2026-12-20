#!/usr/bin/env bash
# Installs Ordjakt as a hardened systemd service.
#
# Usage: sudo scripts/install.sh [-b BINARY] [-p PORT]
#        sudo scripts/install.sh --uninstall
#   -b BINARY  server binary          (default: ./bin/ordjakt, see 'make build')
#   -p PORT    port for a new config  (default: 8080)
#
# What it does:
#   * creates the system user "ordjakt"
#   * installs the binary to /usr/local/bin/ordjakt (root owned)
#   * creates /etc/ordjakt/config.json (if absent) with
#     dataDir=/var/lib/ordjakt
#   * installs deploy/systemd/* (service + certificate reload path unit)
#   * loads the SELinux module (SELinux enabled and devel files present) or
#     the AppArmor profile (AppArmor enabled)
#   * enables and starts ordjakt.service
set -euo pipefail
root=$(cd "$(dirname "$0")/.." && pwd)
[ "$(id -u)" -eq 0 ] || { echo "run as root (sudo)" >&2; exit 1; }
units=(ordjakt.service ordjakt-certs-reload.path ordjakt-certs-reload.service)

if [ "${1:-}" = "--uninstall" ]; then
  systemctl disable --now ordjakt.service ordjakt-certs-reload.path 2>/dev/null || true
  for u in "${units[@]}"; do rm -f "/etc/systemd/system/$u"; done
  systemctl daemon-reload
  rm -f /usr/local/bin/ordjakt
  if [ -d /usr/local/share/doc/ordjakt ]; then rm -r /usr/local/share/doc/ordjakt; fi
  command -v semodule >/dev/null && semodule -r ordjakt 2>/dev/null || true
  if [ -f /etc/apparmor.d/usr.local.bin.ordjakt ]; then
    apparmor_parser -R /etc/apparmor.d/usr.local.bin.ordjakt 2>/dev/null || true
    rm -f /etc/apparmor.d/usr.local.bin.ordjakt
  fi
  echo "Uninstalled. Configuration (/etc/ordjakt) and scores (/var/lib/ordjakt) were kept."
  exit 0
fi

bin=$root/bin/ordjakt port=8080
while getopts "b:p:h" o; do
  case "$o" in
    b) bin=$OPTARG ;;
    p) port=$OPTARG ;;
    *) sed -n '2,17p' "$0"; exit 1 ;;
  esac
done
[ -x "$bin" ] || { echo "binary $bin not found; run 'make build' first" >&2; exit 1; }
[[ "$port" =~ ^[0-9]+$ ]] && [ "$port" -ge 1 ] && [ "$port" -le 65535 ] || { echo "invalid port" >&2; exit 1; }

if ! id ordjakt >/dev/null 2>&1; then
  useradd --system --user-group --no-create-home --home-dir /var/lib/ordjakt \
    --shell "$(command -v nologin || echo /bin/false)" --comment "Ordjakt server" ordjakt
  echo "created system user ordjakt"
fi

install -o root -g root -m 0755 "$bin" /usr/local/bin/ordjakt.new
mv -f /usr/local/bin/ordjakt.new /usr/local/bin/ordjakt

install -d -o root -g root -m 0755 /usr/local/share/doc/ordjakt
install -m 0644 "$root"/docs/*.md /usr/local/share/doc/ordjakt/

install -d -o root -g ordjakt -m 0750 /etc/ordjakt
install -d -o root -g ordjakt -m 0750 /etc/ordjakt/tls
install -d -o ordjakt -g ordjakt -m 0700 /var/lib/ordjakt
for f in /etc/ordjakt/tls/*.pem; do [ -e "$f" ] && chown root:ordjakt "$f" && chmod 0640 "$f"; done
if [ ! -f /etc/ordjakt/config.json ]; then
  sed -e 's#"dataDir": "data",#"dataDir": "/var/lib/ordjakt",#' \
      -e "s#\"port\": 8080,#\"port\": $port,#" \
      "$root/configs/ordjakt.json" > /etc/ordjakt/config.json
  chown root:ordjakt /etc/ordjakt/config.json
  chmod 0640 /etc/ordjakt/config.json
  echo "created /etc/ordjakt/config.json"
fi
setpriv=()
command -v setpriv >/dev/null && setpriv=(setpriv --reuid=ordjakt --regid=ordjakt --init-groups --)
"${setpriv[@]}" /usr/local/bin/ordjakt -config /etc/ordjakt/config.json -check-config

for u in "${units[@]}"; do install -m 0644 "$root/deploy/systemd/$u" "/etc/systemd/system/$u"; done
if [ "$port" != 8080 ]; then
  sed -i "s/^SocketBindAllow=tcp:8080$/SocketBindAllow=tcp:$port/" /etc/systemd/system/ordjakt.service
fi

if command -v selinuxenabled >/dev/null && selinuxenabled; then
  if [ -f /usr/share/selinux/devel/Makefile ]; then
    "$root/deploy/selinux/build.sh" "$port"
  else
    echo "SELinux is enabled but selinux-policy-devel is missing; Ordjakt runs unconfined by SELinux." >&2
  fi
elif [ -d /sys/kernel/security/apparmor ] && command -v apparmor_parser >/dev/null; then
  install -m 0644 "$root/deploy/apparmor/usr.local.bin.ordjakt" /etc/apparmor.d/usr.local.bin.ordjakt
  apparmor_parser -r /etc/apparmor.d/usr.local.bin.ordjakt
  echo "AppArmor profile loaded (ordjakt)"
fi

systemctl daemon-reload
systemctl enable ordjakt.service
systemctl restart ordjakt.service
[ -f /etc/ordjakt/tls/fullchain.pem ] && systemctl enable --now ordjakt-certs-reload.path || true
systemctl --no-pager status ordjakt.service | head -5 || true
cat <<MSG

Installed. Next steps:
  * edit /etc/ordjakt/config.json (port, TLS, defaults) and: systemctl restart ordjakt
  * security exposure report: systemd-analyze security ordjakt.service
  * logs: journalctl -u ordjakt -f
MSG
