---
title: 2026-12 Data Restore
tags:
  - mkulima
  - incident
status: restored
date: 2026-12-08
---

# 2026-12 Data Restore

Back to [[Mkulima System]].

> [!danger] What happened
> The old Supabase project *shamba-sokoni* was deleted and a new one started on **2026-12-04**. Everything from before that date went with it. Deleting a Supabase project also deletes its backups.

## Restore (2026-12-08)
- Source: the Excel backup dated **6 December** (covers 30 Nov to 6 Dec).
- **1,620 records added**: orders, income, customers, employees, attendance, payroll, staff loan, expenses, bookings, sowing calendar, stock, price history, audit trail.
- **Only missing records were added.** 10 records already in Supabase were left as they were, and nothing entered since 4 December was changed.
- Method: a temporary password-protected database function, removed straight after.

> [!warning] What the Excel backup could not bring back
> - **Product lines on orders.** Excel drops the list of products on each order. Orders with a single product were rebuilt exactly from price history. Orders with several products show one line, "Restored from backup —" followed by the product names, with the correct total but no per-product quantities.
> - Delivery details and part-payment history on old orders.
> - A full JSON backup (`Mkulima_Full_<date>.json`) keeps everything. Use that next time.

## Still to sort out
- [ ] **Duplicate customers.** About 80 customers have two records (one restored, one re-entered after 4 December), with their orders split between them. Merge them, keeping the newer record.
- [ ] Records from **before 30 November** are still missing. They could come from an older backup file or a device's saved copy.

> [!tip] Restoring in future
> Don't use **Settings → Restore** to add missing data. With the JSON file it replaces all shared data, and with the Excel file it skips most records. Add only the missing records straight into Supabase instead.
