---
tags:
  - mkulima
  - access
---

# Mkulima Roles & Access

Back to [[Mkulima]].

| Role | Pages | Can't |
| --- | --- | --- |
| **Loise** | Everything | — |
| **Sales** | Dashboard, Sales, Bookings, Inventory, Catalogue, Sowing, Propagation, Manure, Customers, Attendance, SeedPro, Reports | See expenses; manage employees; edit or delete receipts; edit the catalogue |
| **Sowing Team** | Sowing Book | See money, customers or sales |

- **Loise only:** edit or delete receipts, add or edit catalogue products, expenses, employees, deleting SeedPro records.
- The database enforces the same rules (row-level security on `records`), so another role can't get round them from a device.
- Signing in with a different role on the same device clears that device's copy of the data, unless it still has changes waiting to upload.
