# Contributing

Reference for future work on this repo — human or agent. Read this before you change DNS, deploy, or add features.

## Accounts and auth

| Thing | Where |
|---|---|
| Cloudflare zone `jpprieto.com` | Account behind **jp@calltheguys.co** (Google SSO), ID `dfb42f13aa5410d89a963bd9fc70be70` |
| Worker `jpprieto-com` | Same account |
| Domain registrar | iwantmyname.com |
| NOT here | The `jpprietobaez@gmail.com` login (CallTheGuys / MeditateWithEve accounts) does not hold this zone |

The shell exports `CLOUDFLARE_API_TOKEN` scoped to other accounts. It cannot see this zone.
Prefix every wrangler command:

```sh
env -u CLOUDFLARE_API_TOKEN npx wrangler <cmd>
```

Auth is wrangler OAuth. To re-login: log into dash.cloudflare.com as jp@calltheguys.co in the browser, then `env -u CLOUDFLARE_API_TOKEN npx wrangler login`.

## DNS hard rules

The zone is load-bearing for a private homelab. See README "DNS rules" for the full list. Short form:

1. Never change, delete, or proxy `*.jpprieto.com → A 192.168.50.99` (DNS only).
2. Never touch the API token `caddy-acme-homelab` or `_acme-challenge` TXT records.
3. Add records only. A specific record beats the wildcard, so additions are safe.
4. Never point any record at `192.168.50.99`, `100.79.142.98`, or a residential IP.
5. No CAA records unless they include `letsencrypt.org` for `issue` and `issuewild`.
6. ~40 subdomains are reserved for internal services. Do not claim existing ones. When you add a NEW public subdomain, report it to the owner for dnsmasq/AdGuard exceptions.

## Local dev gotchas

- `run_worker_first: true` in `wrangler.jsonc` is required. Without it, static assets serve before the Worker and the www→apex redirect never runs.
- The www redirect is untestable in `wrangler dev` — `request.url` hostname is always `localhost` there. Validate in production.
- On the owner's machines, DNS for this domain goes through the tailnet to the homelab. To test the public site from such a machine, force public IPs:

```sh
A=$(dig @1.1.1.1 jpprieto.com A +short | head -1)
curl -sI --resolve jpprieto.com:443:$A https://jpprieto.com
```

## Deploy and validate

```sh
env -u CLOUDFLARE_API_TOKEN npm run deploy
```

After every deploy, run all three checks:

```sh
dig @1.1.1.1 jpprieto.com A          # site record exists
dig @1.1.1.1 foo123.jpprieto.com A   # MUST return 192.168.50.99 — wildcard intact
curl -sI --resolve www.jpprieto.com:443:$(dig @1.1.1.1 www.jpprieto.com A +short | head -1) https://www.jpprieto.com   # 301 → apex
```

If `foo123` stops resolving to `192.168.50.99`, you broke the wildcard. Restore immediately: `*.jpprieto.com` A `192.168.50.99`, DNS only, TTL 5 min.

## Future: React Router portfolio

The plan is to replace `public/index.html` with a React Router (framework mode) app deployed to the same Worker. Keep the Worker name `jpprieto-com` and the custom domains — replacing the build output changes nothing in DNS. Keep the www redirect behavior.
