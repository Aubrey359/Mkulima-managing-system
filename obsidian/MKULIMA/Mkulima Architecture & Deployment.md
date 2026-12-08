---
tags:
  - mkulima
  - architecture
---

# Mkulima Architecture & Deployment

Back to [[Mkulima]].

## Hosting
- Static site on **Render** (service `mkulima-seedlings-system`). The domain `mkulimaseedlings.store` is registered at Namecheap and points to Render.
- **Redeploys automatically when `main` changes.** Build: `npm run build` copies `index.html`, `privacy.html`, `guide.html`, `sw.js` and `assets/` into `public/`.
- A service worker (`sw.js`) keeps a copy of the app on each device so it opens offline. **Bump its cache version** (`mk-app-vN`) whenever styles or scripts change.

## Database
- **Supabase** project `Mkulima-managing-system`, created 2026-12-04. It replaced *shamba-sokoni*, which was deleted.
- One table, `public.records`: each record of the app is one row (`coll` = list name such as `orders`, `cust`, `seedpro`; `id`; `data` as JSON; `deleted`; `updated_at`).
- Access rules per role are enforced in the database. See [[Mkulima Roles & Access]].
- GitHub Actions: `keepalive.yml` stops the free project from pausing, and `supabase-deploy.yml` applies migrations and Edge Functions (M-Pesa) when they change on `main`.

## Sync
- Each device keeps a full copy of the data in the browser and syncs every 20 seconds.
- A device uploads its own changes and downloads everyone else's changes since its last sync.
- Each device also keeps a daily copy of the data for its last 10 days.

## Cloud sessions
- The personal environment `mkulima-managing-system` lets cloud sessions reach the Supabase project directly.
