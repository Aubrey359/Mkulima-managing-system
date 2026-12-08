---
title: Known Bugs
tags:
  - mkulima
  - bugs
status: not-fixed
date: 2026-12-07
---

# Known Bugs

Back to [[Mkulima System]]. Found while checking the 3 December figures, where income was much higher than sales.

- [x] **Deleting an order leaves its payments in income.** Fixed: deleting a receipt now removes its income entries ([[2026-12 Products, Receipts and SeedPro]]).
- [ ] **Booking deposits are always recorded as Cash**, even when paid by M-Pesa (`assets/js/17-bookings.js`). This inflates the Cash total.
- [ ] **Part-paid sales are labelled "Credit"** for the money actually received (`assets/js/15-sales.js`). Money really received in Cash or M-Pesa shows as Credit.
- [ ] **Picking up a booking doesn't record the balance** the customer still owes. Stock goes down, but no order or income is created.
