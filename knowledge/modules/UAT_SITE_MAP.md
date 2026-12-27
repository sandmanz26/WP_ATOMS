# UAT site map and measurements (22 Dec 2026)

> **Newer and complete numbers (23 Dec): `UAT_SPEC.md`.** The notes below are the first pass.

Read-only exploration of the UAT web app (`wl.uat.move.westpointbus.com.sg`, user signed in themselves in the built-in browser). Viewport set to **1440×1024** (the size our app pages are checked at). Screenshots (pane-scaled to 1243×883): `docs/screens/uat/routes-listing.jpg`, `docs/screens/uat/account-management-listing.jpg`.

## Menu (UAT, 32 entries)
Staff · Account Management · Human Resources (Employees, Leave, Claims) · Role · Operations (Operations Calendar, Roster, Daily Schedule, Trips, Routes, Route Point Manager, Live Tracking, GPS Trip Reports, Inspection, Incidents, Sub-contractors, Sub-contractor Contracts, Sub-contractor Drivers, Fleet, Service & Maintenance, Customer Notification) · Sales (Customer, Quotation, Customer Contract) · Accounts (Subcontractor Payments) · App Management (Passenger Announcements, Driver Announcements, Passenger User Account, Driver App Accounts).
**Not in our app yet:** Account Management (`/account-management`), Routes (`/routes`). Our app has Sub-contractor Fleet which UAT has no menu entry for.

## Shell measurements at 1440×1024
| | UAT | Our app (Inspection page) |
|---|---|---|
| Sidebar | 250 wide | 250 wide |
| Top bar | 53 high (search, English, help, bell, avatar) | none |
| Page title | x 266, y 111, 30px Helvetica Neue | x 268, y 50, 31px Helvetica Neue |
| Content | x 266, width 1158 | x 268, width 1148 |
| Table row | 71 high | 72 high |
| Body font | "Helvetica Neue" 16px | system stack (-apple-system …) |
So our content sits ~61px higher (no top bar) and 10px narrower; fonts differ.

## Routes (`/routes`)
Title "Routes". Cards (131×136 each): Draft 2, Ready for proposal 1, Pending approval 2, Rejected 1. Toolbar: "Last Updated On:" date range, "Search Routes", filter icon (32×32), "+ Create Route" (130×32). Table x 266 w 1158, rows 71 high, columns (width): Route Code 150, Customer Code 143, Bus Label 168, Route Type 112, Route Overview 221, Linked Trips 102 (count + link icon), Route Status 143 (tags Draft / Approved / Pending Approval / …), Last Updated On 145 (date + "N days ago"), Action 80 (download icon). Pagination "You are now viewing 1-10 of 17 routes", 10 / page.

## Account Management (`/account-management`)
Title "Account Management". Tabs: Accounts, Activity. "Create Account" button top right (123×32). Toolbar: "Last Updated On :" date range, "Search Accounts", filter icon. Columns (width): Full Name 200, Account Type 180 (Sub-contractor Driver / Employee), Access Roles 320, Last Login 170, Account Status 140 (Active / Deactivated tags), Last Updated 170 (date-time + "N days ago"). Rows 71 high. Pagination "You are now viewing Accounts 1 – 10 of 36", 10 / page.

- 2026-12-22 Typography = UAT: body/AntD fontFamily now `"Helvetica Neue", Helvetica, Arial, sans-serif` (src/theme.ts, src/index.css; Storybook shares theme.ts). Quotation title 32->30px. Measured 1440x1024: titles 30px x266 y111 on Staff/Customer/Fleet/Trips/Quotation/Leave; rows Staff 78, Customer 72, Fleet 78, Trips 77 (was 93), Quotation 70, Leave 75 (UAT 71 — content-driven, not forced). Open: tables inside padded cards on Staff/Customer/Fleet/Trips/Leave sit at x282 w1126 vs UAT x266 w1158 (per-module layout, not changed). Smoke 29 modules 0 errors.

## Shell matched to UAT (22 Dec 2026)
`src/components/layout/AppTopBar.tsx` (new) + `AppLayout.tsx` frame. Measured at 1440×1024: top bar x 250 y 0 w 1190 h 53 (UAT 53); title x 266 y 111, 30px (UAT x 266 y 111 30px; before x 268 y 50 28px). Sidebar now "ATOMS" + "Search menu" input (input does not filter yet); collapse toggle + avatar moved to top bar. Full-height pages had `calc(100vh - 48px)` / `- 96px` offsets; bumped by 53 (quotation, service-maintenance, fleet, live tracking). Open: page bodies keep their own horizontal padding (Trips table x 283 w 1124 vs UAT 266/1158) — per-page padding change still to do; `src/components/trips/` not touched.
- 2026-12-22 Page frame = UAT. Measured 1440x1024 after change: table x266 w1158 on every listing (x267 w1156 where the table sits in a 1px-bordered DataTable card at x266 w1158: Fleet, Trips, Leave, Claims, Invoice, Notification, Contract). Rows 71 on Staff, Customer, Employees, Fleet, Leave, Claims, Invoice, Quotation, S&M, Inspection, Sub-contractors, Sub-con Drivers/Fleet/Payments, Passenger User Account. Still taller by content: Trips 77 (out of scope), Customer Contract 84, Notification 84-107, Incidents 90-109 (3+ lines). Stat cards 131x136: Inspection, Sub-contractors. Not changed: Fleet 7 cards fill width (different pattern), Role stat grid (131 high, grid layout), Trips highlight cards. Row rule: `.uat-rows .ant-table-tbody > tr.ant-table-row > td { padding-block: 8px; height: 71px }`.

