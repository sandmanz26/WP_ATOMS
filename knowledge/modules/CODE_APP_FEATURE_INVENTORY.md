# Coded app: feature inventory (21 Dec 2026)

User asked which features the coded (vibe-coded) app has. Source read only; the app was not run and types were not checked (`node_modules` missing on this Mac). Last commit touching `src/`: `00670090`, 9 Nov 2026. All data is mock; edits are lost on reload.

| Menu | Status | Notes |
|---|---|---|
| Leave | implemented | listing, leave types, employee profile, entitlement, apply / approve / reject / cancel, change history. No export |
| Claims (HR) | implemented | listing, submit, details, approve / reject / cancel / mark as paid. Figma's Pending + History split (15 Dec) not in code |
| Personal Dashboard | partial | Home, Leave, Claims done. Pay Slip is a placeholder. Approved "Home A" design not in code |
| Roster 4.0 | implemented | current version. Mock shift patterns end 31 Dec 2026 |
| Roster Calendar | old version | still in the menu |
| Fleet (added 21 Dec) | partial | listing, drawer, details page, status actions, create and edit own / sub-con vehicle. Change history not built |
| Trips (added 21 Dec) | prototype complete | listing, filters, download, drawer and details page (eight designs sharing one body, to choose from), create, edit with future edits, schedule and drivers, batch blackout, change history, delete. Role rights not built |
| Live Tracking 2.0 | partial | default page; web tracking links included. GPS Report, Daily Schedule, Announcement, Create Incident only show a message. Map needs an API key |
| Invoice 2.0 | partial | Mark as Sent and Log Payment done. Adjustment, Purchase Order, Download do nothing. Listing and detail state not shared |
| Invoice | old version | view only in practice; still in the menu |
| Customer Notification | partial | simulated email / SMS. Contract Period filter is not applied. Driver Leave mobile prototype sits behind a pill here |

- Raw `{{refer to copy master list}}` text shows in `CustomerNotificationDetailPage.tsx:442`, `InvoiceTesting2Page.tsx:612,615`, `InvoiceDetailTesting2Page.tsx:507,510`.
- Code without a menu item: Customer Contracts (listing, detail, 3 edit pages; saves only show a message), 4 older Live Tracking pages, Roster 3.0, notifications inbox, testing page.
- Figma only, no code: Incident, Service & Maintenance, Sub-contractors, Sub-con Contract & Payment, Sub-contractor Driver, RPM, Route Template, Payroll, Account Management, Quotation, Passenger Bus Booking, mobile Claims and Profile.
