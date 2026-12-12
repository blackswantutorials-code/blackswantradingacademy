# Cloudflare staging deployment trigger

This file is intentionally placed in the Worker project directory so a Git-connected Cloudflare Worker configured with project path `/worker` can detect a change.

Runtime entry point: `src/index.ts`
Wrangler config: `wrangler.toml`

Staging branch trigger refreshed after Cloudflare Production branch was set to `feature/blackswan-agency-platform`.

Admin dashboard and bootstrap-status endpoint are now included in the staging Worker source.
