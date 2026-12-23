---
tags:
  - mkulima
  - changelog
updated: 2026-12-23
---

# Mkulima Updates

Back to [[Mkulima]]. Newest first. Open items are in [[Mkulima To-do]].

## 2026-12-23 — Sales counts, full crop list, crop search (pull request 6)
- The Sales sign-in sees how many orders there are, not the totals: list, day buttons and print-out. Each receipt still shows its own amounts.
- Sowing Book: the month lists every crop (it stopped at 8). Spellings that differ only in capitals count as one crop.
- Sowing Book: **Search** lists everything sown before, in stock or in the catalogue, and fills in the unit, seeds per tray, seed company and ready date. The quantity is always typed.
- Fixed: the sale form moved the cursor to the address 50 ms after choosing a handover, which could swallow a price typed very fast.

## 2026-12-23: Management and Inventory sign-ins (waiting for approval)
- Five sign-ins: Loise, **Management**, Sales, **Inventory**, Sowing Team. See [[Mkulima Roles & Access]].
- **Restore** shows how many sales, customers and bookings there are now and in the backup, downloads a copy of the current data first, and never touches Loise's expenses unless she restores her own backup.
- **Fixed: Settings → Reset deleted every record for everyone.** It now clears only that device and downloads the data again.
- Deleting a stock line asks first and is in the audit trail.
- Database migration `management_inventory_roles`. Tests: `tests/roles.e2e.js`, `tests/roles.sql`.
- Data: 12 of Martin Njoroge's 13 repeated KES 600 deposits (18 December) were removed.

## 2026-12-23: Booking balances, sales by day, weekly expenses (waiting to be merged)
- **Bookings:** Delivered or Picked with a balance asks **what the customer paid** and records it in Income. Anything left stays owed (**Receive balance**, and a **Balance not paid** filter). Stock can't go out twice, and a handover can be undone.
- **Deleting a booking** asks whether its money should leave Income. Before, the deposit always stayed, which is how Martin Njoroge's repeats were left behind.
- **Order book:** Today / Yesterday / This week / This month / All dates, ‹ › arrows, and a strip of days with sales to tap. Shows paid and owed totals.
- **Attendance:** time in starts at 08:00 and sign out at 16:00.
- **Weekly expenses** (Accounting, Loise only): one sheet per week with 16 categories; any week can be corrected later. Expenses by category on the page and in the report.
- Branch `feat/bookings-balance-expenses`. Test: `tests/money.e2e.js`.

## 2026-12-23: Sowing Book, find and fill in old records (live)
- **‹ › day arrows** on the planting date, on **Find what was planted** and in the day pop-ups, plus a **Today** button. The date is also written in words (Tuesday 15 December 2026, 8 days ago), so day and month can't be mixed up.
- **Forgotten records:** the form shows an "Old record" badge and what is already recorded for that day. After saving, every list moves to that day and month, so the record is on screen.
- **Find what was planted:** one day at a time, or search every date by crop, person or seed company.
- **Seeds planted per week** is its own card: one week at a time, Monday to Sunday, with arrows, crops and the last 6 weeks. Weeks that cross two months now count all seven days.
- **Fixed:** the form stayed filled in after Save, so a second tap saved everything twice (it happened for 15 December). It now empties, and asks before saving an identical record.
- **Fixed:** a sync moved the page back to the current day and month while someone was looking at an old one.
- **Fixed:** a zero quantity, an impossible date (year 0026) or a ready date before planting is refused, and nothing is half saved. Deleting a sowing asks first and is in the audit trail.
- Merged into `main` (commit `660544d`, pull request 3). Test: `tests/sowing-days.e2e.js`.

## 2026-12-23: Full browser storage (live)
- One computer had an empty menu and sales stopped being saved after 17 December, because the browser's storage was full of daily copies. The copies are gone, a full browser no longer stops the app, and a stuck browser repairs itself before it uploads.
- Merged into `main` (commit `fe15e8e`, pull request 2). Test: `tests/storage-full.e2e.js`.

## 2026-12-10: Propagation receipt, propagation in reports (live)
- **One propagation receipt per visit:** when a client brings several varieties, the receipt lists every variety (job number, seed source, seedlings, fee, paid, balance, status) with totals. Jobs saved before this change are grouped by client and date received.
- After saving a propagation job the app offers to print its receipt.
- **Reports:** the daily summary has a **Propagation** line (Cash / M-Pesa / Bank) counted in **Total cash received**. The monthly sales report lists the month's propagation payments and ends with sales + propagation received.
- Daily summary labels fixed: "Total cash received" and "Credit paid" (they read "Receive paymentd Total").
- Merged into `main` (commit `57566d1`).

## 2026-12-09: Sales, SeedPro, Sowing, stock clean-up, auto log out (live)
- **Dashboard is Loise's only.** Sales and the Sowing Team open their own first page instead.
- **SeedPro:** a sale can hold several items (**+ Add item**). Products bought at least twice show as quick buttons and fill in their last price.
- **Offline filling:** forms being filled (orders, bookings, SeedPro, sowing, propagation) are kept as drafts, so a dropped WiFi or a reload loses nothing. Records saved offline upload when the internet is back.
- **Served by** on orders can be typed (for someone helping who isn't an employee). The order book shows who served and **at what time**; receipts, reports and exports use the same name.
- **Sowing Team** now has the **full Propagation page** (clients, jobs, payments) and signs in with a **password Loise sets** in Settings → Password → Sowing Team. It sees only propagation customers and propagation payments. The old open sign-in was switched off in the database.
- **Stock clean-up** (runs once on Loise's device, audit entry "Tidied stock"):
  - Duplicate stock lines merged with **quantities added together** (e.g. ONIONS — REDCOACH and Onions — red coach).
  - Agreed as the same: Spinach Fordhook / Giant / Fordhook Giant → **Spinach — Fordhook Giant**; Onions leeks / giant leeks → **Onions — Giant leeks**. Mint tropical and Gloria star / Gloria F1 stay separate.
  - Every stock line now has a catalogue product with a crop and variety (e.g. Mint — Chocolate, Tray deposits — Black tray, Gravelia, Lemon Grass).
  - Past sales, bookings, price history and sowing records are renamed, not removed; deleting an old receipt still returns stock to the merged line.
- **Auto log out:** Loise chooses the time (5 minutes to 4 hours) in Settings; the running setting (20 minutes) is marked "(current)".
- **Sowing data:** the two entries marked as trays (Chives 3 Dec, Nova 4 Dec) were changed to seeds. Chives holds 114, not the 3,010 it showed earlier (edited on 8 Dec); to confirm.
- Merged into `main` (commit `93b9c55`); database migration `sowing_propagation_password` applied.

## 2026-12-09: Sowing analytics, logo fix (live)
- **Seeds planted** card in the Sowing Book:
  - **By day:** a month calendar with the seeds planted each day (darker green = more) and a week total on each row. Tap a day to see what was planted and by whom.
  - **By week:** one bar per week, Monday to Sunday.
  - Totals for the month, this week, average per planting day and the best day, plus bars for **who planted** and **which crops**.
- **Sowing form:** new **Sown by** box (names are suggested once used). Choosing **trays** asks for the tray size (128, 200, 336 or 442 cells) so trays count as seeds. Seeds is now the default unit. Entries that can't be counted as seeds (grams, trays with no size) are listed under the calendar, not guessed.
- **Logo on printouts:** the logo is now a fixed-size picture (some phone browsers, notably iPhone Safari, could shrink the old one to nothing), and printing waits until it is ready. The wait announced on 8 December had not actually been saved; it is now.
- Merged into `main` (commit `e30bd91`).

## 2026-12-09: Blank sowing sheet, Propagation for the Sowing Team (live)
- **Blank sowing sheet** button in the Sowing Book: one A4 page with the company header and logo and an empty **Date / Name / Crop / Quantity** table (26 rows) to fill in by hand, replacing the hand-ruled paper.
- **Sowing Team** now has **Propagation** in its menu: a view-only list of jobs not yet collected (variety, seedlings, date received, expected ready, seed source and expiry, status). No fees, payments or customer details; jobs show their job number.
- Merged into `main` (commit `9ad22c1`).

## 2026-12-08: SeedPro wording (live)
- SeedPro sells **foliars and fertilizers**, not seedlings. The product box example and the page hints now say so.

## 2026-12-08: Leave, printouts, catalogue detail, bookings cards (live)
- **Attendance:** marking **Leave** asks for the date the worker is back, and every day until then is filled in as leave. **Present** asks only for **time in** (time out removed). Marking an early return as Present removes the rest of that leave.
- **Printouts:** the logo is embedded in the page so it also prints offline; the logo file is now kept for offline use.
- **Catalogue:** each variety can have a **description** and **days to be ready**, and shows its **stock on hand**. Each crop shows its price range and total stock. Varieties are stacked rows, so nothing scrolls sideways on a phone. The printed price list includes the new detail.
- **Bookings:** one **card** per booking, each product on its own line (quantity × price and amount), total / deposit / balance in three boxes, pick-up date, delivery place and Via underneath. Deleting a booking now asks first.
- Merged into `main` (commit `34fd1bc`).

## 2026-12-08: Propagation totals, receipts, Via, Already delivered (live)
- **Propagation:** every variety row shows its own fee, and the total fee, paid and balance update as rows are added, changed or removed. Money paid is now spread across the jobs in order (it used to go only to the first job, so anything over its fee was lost from the records). Paying more than the total fee asks before recording only the total.
- **Receipts:** the PAID/CREDIT stamp and the customer signature line are gone. "Served by" stays. Invoices and quotations keep theirs.
- **"Contacted via" is now "Via"** (Kupitia in Swahili), everywhere the label appears.
- **Sales:** a third handover choice, **Already delivered**, takes the destination, delivery price and date delivered. The order is saved as delivered, shows as "Delivered" in the order book and creates no delivery reminder.
- Merged into `main` (commit `b5f3d78`).

## 2026-12-08: Product clean-up ran on the live data
- Loise opened the new version and the one-off clean-up ran (audit trail entry "Tidied products"): **110 duplicate catalogue entries removed, 1 stock line merged, 61 catalogue products added to stock, 10 sold product names unified**.
- Live counts afterwards: catalogue 62 (was 172), stock lines 72 (was 12).
- Nobody has recorded a SeedPro sale yet.

## 2026-12-08: Products, receipts, welcome card, SeedPro (live)
- Catalogue duplicates removed; new devices can't add them back.
- Loise can add a **new product with several varieties**, or a **variety** to an existing crop.
- Every catalogue product has **one stock line**.
- Products sold under different spellings are **merged into one name**.
- The **sales picker** shows each product once, with its stock count.
- Loise can **edit** a receipt (seller, payment method, M-Pesa code) or **delete** it; deleting also removes its income and puts back stock. Sales can no longer edit or delete receipts.
- **Welcome card** for Loise on the dashboard.
- New **SeedPro** page, kept out of Mkulima totals (see [[Mkulima Modules#SeedPro]]).
- Merged into `main` (commit `6da024f`).

## 2026-12-08: Data restored
- Restored **1,620 records** from the 6 December Excel backup. Only missing records were added; nothing entered since 4 December was changed.
- Orders with several products show one "Restored from backup" line, because the Excel backup doesn't keep product lines.

## 2026-12-07: Phone layout fix (live)
- Sowing Book, Dashboard and Accounting no longer run off the side of phone screens.

## 2026-12-04: Supabase project replaced
- *shamba-sokoni* was deleted and a new project started. Records from before 4 December were missing until the restore above.
