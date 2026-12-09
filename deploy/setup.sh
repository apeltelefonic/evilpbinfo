#!/usr/bin/env bash
# Instalează (sau actualizează) evil pbinfo pe un server Ubuntu 24.04.
#   sudo bash deploy/setup.sh
# Se poate rula de mai multe ori: face doar ce lipsește, apoi aduce codul la zi și repornește serviciul.
set -euo pipefail

APP_DIR=/opt/evilpbinfo
DATA_DIR=/var/lib/evilpbinfo
REPO=${REPO:-https://github.com/apeltelefonic/evilpbinfo.git}
BRANCH=${BRANCH:-main}
ISOLATE_TAG=v2.7
APP_USER=evilpb

[ "$(id -u)" = 0 ] || { echo "Rulează cu sudo."; exit 1; }
export DEBIAN_FRONTEND=noninteractive

echo "==> Pachete"
apt-get update -q
apt-get install -yq --no-install-recommends build-essential git nodejs pkg-config \
  libcap-dev libseccomp-dev libsystemd-dev ca-certificates

echo "==> isolate $ISOLATE_TAG"
if ! command -v isolate >/dev/null || ! isolate --version 2>/dev/null | grep -q "${ISOLATE_TAG#v}"; then
  rm -rf /usr/local/src/isolate
  git clone -q --depth 1 --branch "$ISOLATE_TAG" https://github.com/ioi/isolate.git /usr/local/src/isolate
  make -C /usr/local/src/isolate -j2 install >/dev/null
fi
# isolate 2.x rulează fiecare sandbox cu UID-uri dintr-un bloc rezervat utilizatorului "isolate" (/etc/subuid, /etc/subgid)
id -u isolate >/dev/null 2>&1 || useradd --system --no-create-home --shell /usr/sbin/nologin isolate
grep -q '^isolate:' /etc/subuid || usermod --add-subuids 2000000-2065535 isolate
grep -q '^isolate:' /etc/subgid || usermod --add-subgids 2000000-2065535 isolate
# sandbox-ul nu are voie să folosească swap (altfel limita de memorie poate fi ocolită)
mkdir -p /etc/systemd/system/isolate.slice.d
cat > /etc/systemd/system/isolate.slice.d/no-swap.conf <<'EOF'
[Slice]
MemorySwapMax=0
EOF
systemctl daemon-reload
systemctl enable --now isolate.service
systemctl restart isolate.service

echo "==> Utilizator și directoare"
id -u "$APP_USER" >/dev/null 2>&1 || useradd --system --home "$DATA_DIR" --shell /usr/sbin/nologin "$APP_USER"
install -d -o "$APP_USER" -g "$APP_USER" -m 750 "$DATA_DIR"

echo "==> Cod ($REPO, $BRANCH)"
if [ "${SKIP_GIT:-0}" = 1 ]; then
  echo "    SKIP_GIT=1: folosesc codul deja copiat în $APP_DIR"
elif [ -d "$APP_DIR/.git" ]; then
  git -C "$APP_DIR" fetch -q origin "$BRANCH"
  git -C "$APP_DIR" reset -q --hard "origin/$BRANCH"
else
  git clone -q --branch "$BRANCH" "$REPO" "$APP_DIR"
fi

echo "==> Teste"
bash "$APP_DIR/build-tests.sh" "$@"

echo "==> Serviciu"
install -m 644 "$APP_DIR/deploy/evilpbinfo.service" /etc/systemd/system/evilpbinfo.service
systemctl daemon-reload
systemctl enable evilpbinfo.service
systemctl restart evilpbinfo.service
sleep 2
systemctl --no-pager --lines=5 status evilpbinfo.service || true
echo "==> Gata. Site-ul rulează pe portul 80."
