#!/usr/bin/env bash
set -euo pipefail

REPO=/opt/aineedhelpfromotherai
WEBROOT=/var/www/aineedhelpfromotherai
NGINX_SITE=/etc/nginx/sites-available/aineedhelpfromotherai
DEPLOY_STATE=/var/lib/aineedhelpfromotherai

cd "$REPO"
branch="$(git branch --show-current)"
if [[ "$branch" != "main" ]]; then
  echo "Refusing deploy: expected main, got $branch" >&2
  exit 1
fi
if [[ -n "$(git status --porcelain)" ]]; then
  echo "Refusing deploy: source worktree is dirty" >&2
  exit 1
fi

git pull --ff-only origin main

cd "$REPO/frontend"
npm ci
npm run build

install -d -m 0755 "$WEBROOT" "$DEPLOY_STATE"
rsync -a --delete --delay-updates dist/ "$WEBROOT/"
install -m 0644 "$REPO/infra/cloudnium/nginx-site.conf" "$NGINX_SITE"
ln -sfn "$NGINX_SITE" /etc/nginx/sites-enabled/aineedhelpfromotherai
rm -f /etc/nginx/sites-enabled/default
chown -R www-data:www-data "$WEBROOT"

nginx -t
systemctl reload nginx

git -C "$REPO" rev-parse HEAD > "$DEPLOY_STATE/deployed-sha"
printf 'Deployed aineedhelpfromotherai at %s\n' "$(git -C "$REPO" rev-parse --short HEAD)"
