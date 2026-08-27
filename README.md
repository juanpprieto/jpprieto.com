# jpprieto.com

Placeholder site for Juan P. Prieto. A React Router portfolio replaces it later.

## Stack

- One static page: `public/index.html`.
- Cloudflare Worker (`src/worker.js`) serves the assets and redirects `www` to the apex.
- Deployed with Wrangler to the Cloudflare account behind `jp@calltheguys.co`.

## Deploy

```sh
env -u CLOUDFLARE_API_TOKEN npx wrangler login   # once, browser OAuth
env -u CLOUDFLARE_API_TOKEN npm run deploy
```

The `env -u` prefix matters: the shell exports a `CLOUDFLARE_API_TOKEN` scoped to
other accounts. Remove it from the environment so wrangler uses the OAuth login.

## DNS rules

Read this before you touch the zone.

The `jpprieto.com` zone is load-bearing for a private homelab:

- `*.jpprieto.com` → A `192.168.50.99`, DNS only. **Never change, delete, or proxy it.**
- Do not touch the API token `caddy-acme-homelab` or `_acme-challenge` TXT records.
- Add records only. Never edit existing ones. Explicit records beat the wildcard.
- If you ever add CAA records, include `letsencrypt.org` for `issue` and `issuewild`.

Tailnet/LAN users resolve this domain to the homelab and do not see the public site
until dnsmasq/AdGuard exceptions exist for `jpprieto.com` and `www.jpprieto.com`.

## Sanity checks after deploy

```sh
dig @1.1.1.1 jpprieto.com A            # new record exists
dig @1.1.1.1 foo123.jpprieto.com A     # MUST still return 192.168.50.99
curl -sI https://jpprieto.com          # site responds
```
