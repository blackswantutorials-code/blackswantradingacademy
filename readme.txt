BLACKSWAN TRADING ACADEMY — Cloudflare deployment

This project is hosted on Cloudflare. Do not deploy it to Netlify.

Website and Finance News API:
- Cloudflare Worker configuration: wrangler.jsonc
- Worker entry point: src/worker.js
- Static website assets are served from the repository root.
- Finance News API route: /api/finance-news
- Keep index.html, finance-news.html, assets/, and the other site pages at the repository root.

Deployment:
1. Use the connected Cloudflare account and the existing GitHub Actions secrets CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID.
2. Review the intended changes and test the preview before production deployment.
3. Production deployment is performed by the GitHub Actions workflow .github/workflows/deploy-site.yml when approved changes are pushed to main, or by an explicitly authorized workflow dispatch.
4. Do not deploy this feature branch directly to production.

Finance News sources:
- Google News RSS search results for the selected language/edition.
- Official RBI, SEBI, and NSE RSS feeds.
- Language selection filters headlines by edition; it does not translate the original publisher article.

This branch contains Finance News improvements only. Merge to main and production deployment require explicit approval.
