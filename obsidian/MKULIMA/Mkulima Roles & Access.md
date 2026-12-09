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
| **Sales** | Sales, Bookings, Inventory, Catalogue, Sowing, Propagation, Manure, Customers, Attendance, SeedPro, Reports | See the dashboard or expenses; manage employees; edit or delete receipts; edit the catalogue |
| **Sowing Team** | Sowing Book, Propagation (full) | See sales, expenses or customers other than propagation clients |

- **Loise only:** the dashboard, the auto log out time, the Sowing Team password, edit or delete receipts, add or edit catalogue products, expenses, employees, deleting SeedPro records.
- The Sowing Team signs in with a password that only Loise sets. It can add and change propagation jobs, propagation clients and propagation payments, and get propagation job numbers (PRP-…).
- The database enforces the same rules (row-level security on `records`), so another role can't get round them from a device.
- Signing in with a different role on the same device clears that device's copy of the data, unless it still has changes waiting to upload.
