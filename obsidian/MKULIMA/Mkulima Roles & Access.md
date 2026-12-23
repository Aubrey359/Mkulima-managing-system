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
| **Management** | Dashboard, Sales, Bookings, Inventory, Catalogue, Sowing, Propagation, Manure, Customers, Attendance, SeedPro, Reports, Settings | See expenses or profit; open Accounting, Employees or Purchasing; change passwords; edit the catalogue |
| **Sales** | Sales, Bookings, Customers, Catalogue, Manure | Open anything else; edit or delete receipts; edit the catalogue |
| **Inventory** | Inventory, Sowing Book; Bookings and Catalogue to look at only | See prices paid, customers, sales or money in bookings |
| **Sowing Team** | Sowing Book, Propagation (full) | See sales, expenses or customers other than propagation clients |

- **Loise only:** every password, add or edit catalogue products, expenses, employees, deleting SeedPro records.
- **Loise and Management:** edit or delete receipts, Settings (backup, restore, M-Pesa details, auto log out, audit trail, reset this device), the dashboard. Management's dashboard has no expenses.
- Sales no longer sees the other pages, but the database still lets the Sales sign-in read and save that data, so devices with older unsent changes keep syncing. It can be tightened later.
- Management and Inventory can't sign in until Loise sets their passwords (Settings → Password).
- The Sowing Team signs in with a password that only Loise sets. It can add and change propagation jobs, propagation clients and propagation payments, and get propagation job numbers (PRP-…).
- The database enforces the same rules (row-level security on `records`), so another role can't get round them from a device.
- Signing in with a different role on the same device clears that device's copy of the data, unless it still has changes waiting to upload.
