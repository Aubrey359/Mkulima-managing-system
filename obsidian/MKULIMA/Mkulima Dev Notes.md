---
tags:
  - mkulima
  - dev
---

# Mkulima Dev Notes

Back to [[Mkulima]]. Hosting and sync are in [[Mkulima Architecture & Deployment]].

## Code layout
- One page app: `index.html` loads numbered scripts from `assets/js/` (`01-core.js` … `34-sowing-stats.js`) and styles from `assets/css/styles.css`.
- New scripts must load **before** `30-init.js`, which starts the app.
- `32-products.js`: product clean-up. `33-seedpro.js`: SeedPro page. `34-sowing-stats.js`: Seeds planted analytics.

## Tests
- Playwright end-to-end tests in `tests/`, run with `npm test`.
- In cloud sessions use the pre-installed browser: `CHROMIUM_PATH=/opt/pw-browsers/chromium node tests/<name>.e2e.js`.
- `tests/products.e2e.js` covers the catalogue, receipts, welcome card and SeedPro.
- `tests/sales-fixes.e2e.js` covers the propagation totals, receipts without stamp or signature, the Via column and the Already delivered handover.
- `tests/leave-print.e2e.js` covers leave, time in, the logo on printouts, catalogue detail, bookings cards, the blank sowing sheet, the Sowing Team's Propagation page and the sowing analytics. It serves the app over a local http server, because a `file://` page can't turn the logo into an embedded picture.
- `tests/offline.e2e.js` already fails before December's changes (see [[Mkulima To-do]]).

## How things work
- **One name per product:** `prodKey()` treats spellings that differ only in capitals or plurals as the same product. Duplicate catalogue entries are removed after every sync. Seeded catalogue entries and catalogue stock lines get ids made from the product name, so two devices never create two copies.
- **One-off product clean-up:** runs the first time Loise opens the new version (`DB.meta.prodTidyV1`). It merges stock lines, adds stock lines for catalogue products and unifies sold product names, and logs what it did in the audit trail.
- **Receipts and income:** new income entries carry the receipt's id (`orderId`), so editing or deleting a receipt changes exactly its own income entries. Older entries are matched by their description, date and amount.
- **Phone layout:** grid cells and cards have `min-width: 0` so wide tables scroll inside their own box instead of widening the page.

- **Handover on a sale:** `o_hand` is `now`, `later` or `done`. Both `later` and `done` take a destination and delivery price (added to the total). `done` saves the order with `deliver.done = true` and `doneOn` set to the date entered.
- **Propagation payments:** `propSave` spreads "Paid now" across the jobs in order, capped at each job's fee, and asks before recording more than the total fee.
- **Leave:** `attSave` writes one Leave record per day from the start date up to the day before `back`; the records share a `leave` group id, so editing one day redoes the rest of that leave.
- **Logo in printouts:** `LOGO_SRC` holds the logo as a data URL (made once with a canvas and kept in localStorage as `mk_logo_data`). `logoImg()` draws it at a fixed size. `printHTML` waits for every picture with `whenImagesReady()` (`img.decode()`, 2-second limit) before `window.print()`. The service worker caches `logo-160.png` through a preload link in `index.html`.
- **Seeds counted:** `sowSeeds()` uses the quantity for seeds and quantity × `cells` for trays with a tray size; anything else returns null and is listed, not counted. Weeks run Monday to Sunday.
- **Sowing Team Propagation:** `go('prop')` shows `rPropSow()` for the sowing role and `rProp()` for everyone else.
- **Receipt look:** `receiptHTML` has no stamp watermark or signature line. Documents printed through `docPrint` skip the stamp and signature block when the type is Receipt.

## Backups and restoring
- The app's **Backup** downloads an Excel file and a full JSON file. **Keep the JSON**: the Excel file drops the product lines on orders.
- To add missing records, don't use **Settings → Restore**, which replaces all shared data. Add only the missing records straight into Supabase.
