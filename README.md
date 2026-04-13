# IRCC Processing Times Tracker

A free, open tool that tracks Canadian immigration application processing times published by Immigration, Refugees and Citizenship Canada (IRCC). Pulls the official IRCC JSON feed on a schedule, stores snapshots historically, and lets visitors subscribe to email notifications when processing times for a category change.

Built with Next.js 16, Convex, Resend, shadcn/ui, and Tailwind v4.

## Features

- Daily ingestion of the official IRCC processing times JSON feed (`flpt-en.json`)
- Historical snapshots for every category, with trend charts and "biggest movers"
- Per-category subscription flow with one-click unsubscribe
- Transactional email delivery via Resend with a welcome + change-notification template
- Rate-limited signups via `@convex-dev/rate-limiter`
- Internationalized via `gt-next`
- SEO extras out of the box: sitemap, robots, JSON-LD, OpenGraph image, `llms.txt`

## Tech stack

| Layer | Used |
|---|---|
| Framework | Next.js 16 (App Router, React 19, React Compiler) |
| Backend | Convex (queries, mutations, actions, crons) |
| Email | Resend + React Email |
| UI | shadcn/ui, Radix, Tailwind v4, Recharts |
| i18n | `gt-next` |
| Package manager | Bun |

## Data source

All processing time data is fetched from the official Government of Canada feed:

```
https://www.canada.ca/content/dam/ircc/documents/json/flpt-en.json
```

This project is not affiliated with or endorsed by IRCC or the Government of Canada.

---

## Self-hosting guide

You can run your own copy on any host that supports Next.js (Vercel recommended) plus a free Convex project. Optional: Resend for email, a domain for branded metadata.

### 1. Prerequisites

- [Bun](https://bun.sh) (this project does not use npm/pnpm/yarn)
- A free [Convex](https://convex.dev) account
- (Optional) A [Resend](https://resend.com) account for email notifications
- (Optional) A [General Translation](https://generaltranslation.com) project for multi-locale builds

### 2. Clone and install

```bash
git clone https://github.com/YOUR_USERNAME/ircc-tracker.git
cd ircc-tracker
bun install
```

### 3. Configure environment variables

Copy the example file and fill in values:

```bash
cp .env.example .env.local
```

Public variables (safe to expose, inlined in the client bundle):

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical origin, e.g. `https://tracker.example.com` |
| `NEXT_PUBLIC_SITE_DOMAIN` | Bare domain shown in the OG image footer |
| `NEXT_PUBLIC_HERO_IMAGE_URL` | Absolute URL of the hero background photo (optional) |
| `NEXT_PUBLIC_AUTHOR_NAME` | Optional "Made by" footer name |
| `NEXT_PUBLIC_AUTHOR_URL` | Optional "Made by" footer link |
| `NEXT_PUBLIC_CONVEX_URL` | Provided by `bunx convex dev` on first run |
| `NEXT_PUBLIC_CONVEX_SITE_URL` | Provided by `bunx convex dev` on first run |

Server-only secrets are set inside the Convex deployment (see step 5), not in `.env.local`.

### 4. Start Convex

```bash
bunx convex dev
```

On first run this creates the deployment, writes `CONVEX_DEPLOYMENT` and the `NEXT_PUBLIC_CONVEX_*` values into `.env.local`, and starts the local dev sync. Leave this running.

### 5. Set Convex secrets

Run these in a second terminal. Only the Resend variables are required if you want email notifications — the rest of the app works without them.

```bash
# Required for email notifications
bunx convex env set RESEND_API_KEY re_xxx
bunx convex env set EMAIL_FROM "IRCC Tracker <noreply@your-domain.com>"

# Mirror of NEXT_PUBLIC_SITE_URL — used to build absolute links in emails
bunx convex env set SITE_URL https://your-domain.com
```

### 6. Backfill historical data (optional)

The scheduled cron job fetches fresh data every 6 hours once deployed (see `convex/crons.ts`). To seed with historical snapshots immediately, run either of these from the Convex dashboard's Functions tab:

- `backfill:backfillFromHistoricData` — seeds from the JSON snapshots shipped in `convex/historicData/`
- `fetchIrcc:fetchAndStore` — grabs the latest live snapshot from IRCC once

### 7. Run the app

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 8. Deploy

Any Next.js host works. For Vercel:

1. Push your fork to GitHub.
2. Import into Vercel and add all `NEXT_PUBLIC_*` variables from `.env.local`.
3. Run `bunx convex deploy` (or wire it into your build command) to push the Convex functions to a production deployment.
4. Set `CONVEX_DEPLOY_KEY` in Vercel so the build can push Convex on each deploy.
5. Re-run `bunx convex env set` against the prod deployment to copy over `RESEND_API_KEY`, `EMAIL_FROM`, and `SITE_URL`.

Once deployed, the cron in `convex/crons.ts` will keep snapshots up to date automatically.

### Rebranding

Everything user-visible is driven by `src/lib/site-config.ts`, which reads from env vars — so forks can rebrand without touching code. Swap the hero image, site URL, domain, and attribution via environment variables alone.

---

## Project layout

```
convex/           # Convex schema, queries, mutations, actions, crons, email templates
src/app/          # Next.js App Router pages, route handlers, metadata
src/components/   # UI components (shadcn + project-specific)
src/lib/          # site-config and shared utilities
public/           # Static assets
```

Key files:

- `convex/schema.ts` — database schema (snapshots, processing times, subscriptions, email logs)
- `convex/fetchIrcc.ts` — action that fetches and normalizes the IRCC feed
- `convex/crons.ts` — scheduled job definition
- `convex/notifications.ts` — change detection and email dispatch
- `src/app/page.tsx` — homepage entry point

## Contributing

Issues and pull requests are welcome. Please open an issue before starting significant work so we can discuss scope.

## License

[MIT](./LICENSE) © IRCC Processing Times Tracker contributors
