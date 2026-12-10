# CloudNium website staging host

## Role

CloudNium NY-1 is the dedicated staging/mirror host for `aineedhelpfromotherai.com`. It is not the BIU.BRAVE Web3 host and it is not the production domain origin.

- OS: Debian 12
- Plan: 2 vCPU / 2 GB RAM / 20 GB disk
- Web server: Nginx
- Frontend: static build from GitHub `main`
- Canonical production domain and DNS: unchanged; still served by Vercel
- Staging access: `http://23.94.147.90/`
- Staging indexing: blocked by `X-Robots-Tag: noindex, nofollow`

## Architecture and data boundary

The current product is a static utility frontend. CloudNium does not host an application database or unique business records.

- GitHub is the source of truth for frontend code, static data and deployment configuration.
- The frontend is built with Node 24.x and copied to `/var/www/aineedhelpfromotherai`.
- Nginx serves static pages and proxies general `/api/*` requests to the stable canonical Vercel domain.
- TikTok publisher pages and `/api/tiktok/*` are redirected to the canonical domain because the OAuth flow uses host-only `__Host` cookies. Starting OAuth on the IP staging origin would bind the cookie to the IP and break the canonical callback.
- Public `/api/status` exposes utility discovery and retains zero-valued legacy task/agent/reasoning fields for compatibility. Those fields are a snapshot, not live counts from a database. Relay Risk returns its explicit unavailable state because there are no measured signals or votes. This does not justify creating a database on this 2 GB staging host.
- No production secrets are stored on CloudNium.

## Backup and recovery

There is no stateful application database or unique user data on this host to back up. The recoverable assets are version-controlled in GitHub:

1. source code and generated static data;
2. Nginx site configuration (`infra/cloudnium/nginx-site.conf`);
3. deployment procedure (`infra/cloudnium/deploy-site.sh`);
4. deployed commit marker at `/var/lib/aineedhelpfromotherai/deployed-sha`.

If the VPS is lost, recreate the Debian/Nginx/Node prerequisites, clone the repository, and run the deployment script. The site is rebuilt from GitHub `main`; do not restore a stale copy of the static build over newer source.

A database or external backup service should be introduced only if a future approved product feature creates persistent business data. That change must define data ownership, retention, off-host backup, restore test and rollback before storing production records.

## Deploy

Run as root on CloudNium:

```bash
/usr/local/sbin/deploy-aineedhelp-site
```

The installed command should be a wrapper around `infra/cloudnium/deploy-site.sh`. The script refuses non-main branches and dirty source trees, pulls with fast-forward only, builds, syncs static output, installs the version-controlled Nginx config, validates Nginx, reloads it and records the deployed SHA.

## Smoke checks

```bash
systemctl is-active nginx
curl -fsS http://127.0.0.1/healthz
curl -fsS http://127.0.0.1/
curl -fsSL http://127.0.0.1/api/health
curl -fsSL http://127.0.0.1/api/status
```

Do not change production DNS or promote this IP host to the canonical domain without separate explicit approval.
