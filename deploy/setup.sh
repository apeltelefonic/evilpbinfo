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

echo "==> Caddy (HTTPS)"
# Adresa site-ului: SITE_ADDR=www.domeniu.ro sau SITE_ADDR=1.2.3.4. Se ține minte în /etc/evilpbinfo-site.
# Cu un domeniu, SITE_IP=1.2.3.4 păstrează și adresa IP, ca redirect spre domeniu (în /etc/evilpbinfo-ip).
[ -n "${SITE_ADDR:-}" ] && echo "$SITE_ADDR" > /etc/evilpbinfo-site
[ -n "${SITE_IP:-}" ] && echo "$SITE_IP" > /etc/evilpbinfo-ip
SITE_ADDR=$(cat /etc/evilpbinfo-site 2>/dev/null || true)
SITE_IP=$(cat /etc/evilpbinfo-ip 2>/dev/null || true)
if [ -z "$SITE_ADDR" ]; then
  echo "    SITE_ADDR nu e setat: rulează o dată cu SITE_ADDR=<ip sau www.domeniu> ca să activezi HTTPS."
else
  if ! command -v caddy >/dev/null; then
    apt-get install -yq --no-install-recommends debian-keyring debian-archive-keyring apt-transport-https curl gnupg
    curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/gpg.key | gpg --dearmor --yes -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
    curl -fsSL https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt > /etc/apt/sources.list.d/caddy-stable.list
    apt-get update -q
    apt-get install -yq caddy
  fi
  if [[ "$SITE_ADDR" =~ ^[0-9.]+$ ]]; then
    # certificat Let's Encrypt pentru adresă IP: doar cu profilul "shortlived" (~6 zile, reînnoit automat)
    # browserele nu trimit SNI pentru adrese IP: default_sni îi spune lui Caddy ce certificat să folosească
    cat > /etc/caddy/Caddyfile <<EOF
{
	default_sni $SITE_ADDR
}

$SITE_ADDR {
	tls {
		issuer acme {
			profile shortlived
		}
	}
	encode gzip
	reverse_proxy 127.0.0.1:3000
}
EOF
  else
    BARE=${SITE_ADDR#www.}
    : > /etc/caddy/Caddyfile
    if [[ "$SITE_IP" =~ ^[0-9.]+$ ]]; then
      cat > /etc/caddy/Caddyfile <<EOF
{
	default_sni $SITE_IP
}

$SITE_IP {
	tls {
		issuer acme {
			profile shortlived
		}
	}
	redir https://$SITE_ADDR{uri} permanent
}

EOF
    fi
    cat >> /etc/caddy/Caddyfile <<EOF
$SITE_ADDR {
	encode gzip
	reverse_proxy 127.0.0.1:3000
}
EOF
    if [ "$BARE" != "$SITE_ADDR" ]; then
      cat >> /etc/caddy/Caddyfile <<EOF

$BARE {
	redir https://$SITE_ADDR{uri} permanent
}
EOF
    fi
  fi
  caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile >/dev/null
  systemctl enable caddy.service
  systemctl restart caddy.service
fi
sleep 2
systemctl --no-pager --lines=3 status evilpbinfo.service caddy.service 2>/dev/null | grep -E "●|Active:" || true
echo "==> Gata. https://${SITE_ADDR:-<adresa>}/"
