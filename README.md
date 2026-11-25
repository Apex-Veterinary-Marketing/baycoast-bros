# Bay Coast Bros Exterior Solutions

The baycoastbros.com website: an exact replica of the client's WordPress site, rebuilt in Astro with
content collections (services, locations, blog, pages). Built from the agency's `astro-barebones`
starter. Not a veterinary site.

Read `AGENTS.md` before changing anything.

```sh
npm ci
npm run dev       # local dev server
npm run verify    # type check + token contract + build + link/sitemap check
```

Deploys to Cloudflare Workers (`wrangler.jsonc`, Worker `baycoast-bros`).
