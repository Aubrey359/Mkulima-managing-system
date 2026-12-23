---
tags:
  - mkulima
  - todo
updated: 2026-12-23
---

# Mkulima To-do

Back to [[Mkulima]].

## Now (23 December)
- [x] Merged the full browser storage fix and the Sowing Book changes (23 December).
- [ ] Open the app on the stuck computer. Don't clear its browser data.
- [ ] Re-enter any **sales since 17 December** that are missing.
- [ ] Replace the Supabase token in GitHub (`SUPABASE_ACCESS_TOKEN`). The "Keep Supabase awake" job fails with error 401.

## Data
- [ ] Four delivered bookings still show a balance: Cynthia Chepkorir 8,800, Grace (Ruiru Bypass) 3,000, Eston Muya 1,300, Isaac Kamau 1,000. If they paid, use **Receive balance**.
- [ ] Loise's expense list (KES 2,089,396 without Mariira Farm) has no month on it, so its amounts are not entered yet.
- [ ] **15 December sowings are saved twice** (Kilimo 18,000, Pretoria 9,000, Faida 3,000, Sweet Georgia 1,800). Delete one of each if they were planted once.
- [ ] Finish filling in forgotten sowings. The team had reached 17 December when this was written (23 December).
- [ ] Martin Njoroge's KES 600 deposit is in income 13 times (18 December). Shadrack Waithaka is a customer 11 times.
- [ ] **Merge duplicate customers.** About 80 customers have two records (one restored, one re-entered after 4 December), with their orders split between them.
- [ ] **Records from before 30 November** are still missing. They could come from an older backup or a device's saved copy.
- [x] Same product decided (2026-12-09): Spinach → Fordhook Giant, Onions → Giant leeks; rosemary joins Herbs and spices — Rosemary. Mint tropical and Gloria star / Gloria F1 stay separate.
- [ ] Download a **full JSON backup** regularly.
- [x] The two sowing entries marked as trays were changed to seeds (2026-12-09).
- [ ] Confirm the **Chives sowing of 3 December**: it holds 114 (earlier 3,010). If 114 was trays, put it back.
- [ ] Older sowing entries have no **Sown by** name, so they show as "Not recorded" in Who planted. Names appear from new entries on.

## Bugs
- [ ] Local data grows with every sale. Move it from localStorage to IndexedDB in the coming months, before it nears the 5 MB limit.
- [x] Booking deposits were always recorded as Cash. Fixed 2026-12-23 (waiting to be merged).
- [ ] **Part-paid sales are labelled "Credit"** for money actually received in Cash or M-Pesa (`assets/js/15-sales.js`).
- [x] Picking up a booking didn't record the balance. Fixed 2026-12-23 (waiting to be merged).
- [x] `tests/offline.e2e.js` failed because it looked for an old cache name. Fixed 2026-12-09.
- [x] The restore check in `tests/forms.e2e.js` failed now and then because it read the page before the reload finished. Restore itself works. Fixed 2026-12-08.
- [x] Deleting a receipt left its payments in income. Fixed 2026-12-08.

## Check now that it's live
- [ ] Print a propagation receipt for a client with several varieties.
- [x] Loise opened the app and the product clean-up ran (audit trail: "Tidied products").
- [ ] **Loise sets the Sowing Team password** (Settings → Password → Sowing Team). Until then the Sowing Team can't sign in.
- [ ] Loise opens the app so the stock clean-up runs; check the audit entry "Tidied stock" and the merged quantities.
- [ ] Every device shows the new version (close all tabs of the site and reopen if not).
- [ ] **Print something from a phone** (e.g. the blank sowing sheet) and confirm the logo shows. If not, note which phone or browser.
- [ ] Add descriptions and days-to-ready to the catalogue varieties.
- [ ] Check the 61 stock lines added from the catalogue. They start at zero, so enter real quantities for products in stock.

## Obsidian
- [ ] Cloud sessions can't reach the PC (DESKTOP-PO20DTE): it reports "Obsidian Vault" and "seedpro system" as not available (checked again 2026-12-11). Likely causes: the Claude desktop app needs updating; cloud sessions not allowed to run commands there (Settings → Claude Code → Remote Control); or the vault sits inside a hidden folder. Or run a session on the PC itself, in the vault folder. Until then these notes live in the repo under `obsidian/MKULIMA/` and are copied into the vault by hand.
