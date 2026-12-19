# Mise — Pages

| Page | Route | Access | What it shows |
| --- | --- | --- | --- |
| Login | /login | Public | Logo panel + login card, guest (demo) login |
| Forgot password | /forgot-password | Public | Email field, sends reset link |
| Reset password | /reset-password | Public | New password + confirm |
| Home | / | Owner | Month overview: time off, tips, payroll estimate, low stock, supply shortages, open requests, accountant status |
| Workers | /workers | Owner | Workers table, search, active/archived filter, add worker |
| Worker details | /workers/:id | Owner | Worker info, monthly summary, daily rate history, attached files |
| Schedule | /schedule | Owner | Month calendar, day panel (status per worker, sick notes, tips per pool), month summary |
| Inventory | /inventory | Owner | Items table, stock levels, low-stock filter, add item |
| Item details | /inventory/:id | Owner | Item info, stock movement history, manual adjustment |
| Stock count | /inventory/count | Owner | Enter actual counts for many items at once |
| Suppliers | /suppliers | Owner | Suppliers list, add supplier |
| Supplier details | /suppliers/:id | Owner | Supplier info, its items, past orders |
| Order list | /orders/new | Owner | Items below minimum grouped by supplier, suggested quantities, copy list, mark as ordered |
| Orders history | /orders | Owner | Past supplier orders and their status |
| Order details | /orders/:id | Owner | Ordered vs received, shortages |
| Scan receipt | /receipts/new | Owner | Photo/upload → AI reads it → review and approve → stock updates |
| Warehouse requests | /requests | Owner, Warehouse | Internal requests list, realtime, status filter |
| New request | /requests/new | Owner | Pick items and quantities, send |
| Request details | /requests/:id | Owner, Warehouse | Lines, status actions, mark delivered quantities |
| Accountant | /accountant | Owner | Month picker, Z reports package, payroll package, send |
| Users | /users | Owner | Users and roles, invite, deactivate |
| Logs | /logs | Owner | Change history with filters and before/after view |
| Settings | /settings | Owner | Business name, emails, tip pools, POS API |
| Not found | * | Any | 404 page with link home |

## Notes

- All routes except the Public ones are wrapped in ProtectedRoute + AppLayout (sidebar).
- The Warehouse role lands on /requests after login and sees only Requests in the sidebar.
- Sidebar order: Home, Workers, Schedule, Inventory, Suppliers, Orders, Requests, Accountant, Users, Logs, Settings.

## First version (build these first)

Login, Home (workers/schedule parts only), Workers, Worker details, Schedule.
