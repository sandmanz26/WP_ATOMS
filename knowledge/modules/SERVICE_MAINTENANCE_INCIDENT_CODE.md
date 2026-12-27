# Service & Maintenance + Incidents: code build (from production screenshots)

Built 22 Dec 2026 from `docs/screens/SM-*.png` (22) and `INC-*.png` (16). Figma side: `SERVICE_MAINTENANCE_KNOWLEDGE.md`, `INCIDENT_KNOWLEDGE.md`.

## Where
- Code: `src/components/servicemaintenance/` (one folder, both modules). `index.tsx` default export `ModuleRoot({ module, onNavigate, initial? })`; `module` `service-maintenance` or `incident` picks `ServiceRoot` / `IncidentsRoot`, each with its own page state (list, detail, create, edit) and mock data in `useState`, rendered inside `AppLayout` (activeKey = module key, breadcrumb, Return to Listing in the top-bar slot).
- `initial` (type `ModuleInitial`, optional) opens a page in a given state (filter open, search text, section tab, Actions menu open, dialog, history drawer, form errors after a click, drawer row). The app does not pass it; it was used for the screenshot checks.
- Files: `smData.ts`, `incData.ts` (seeds, fixed clock), `ui.tsx` + `sm.css` (title, tags, list table, pagination, pill tabs, bar card, info grid, field, history drawer), `SmParts.tsx` (checklist / tyre cards, scroll-following tabs hook, confirm dialog), `SmListPage`, `SmDetailPage`, `SmFormPage`, `IncListPage`, `IncDrawer`, `IncActions` (menu + dialogs), `IncDetailPage`, `IncFormPage`.
- No Storybook stories: screens live in the app only (user, 22 Dec 2026: Storybook is for components). Open them from the side menu (Operations → Service & Maintenance / Incidents).

## Screens → screenshots
| Screen | Screenshots |
|---|---|
| SM listing (search, date range, filter popover, sort, pagination) | SM-LST-01..03, SM-CRT-05, SM-EDT-03, SM-DEL-02 |
| SM details (fixed header + tabs, cards scroll, tabs follow scroll) | SM-DTL-01..04 |
| SM Actions menu (Mark as Reviewed / Revert to Draft only for Pending Review, Delete only for Draft) | SM-ACT-01/02 |
| SM delete dialog | SM-DEL-01 |
| SM change history drawer (640) | SM-HIS-01/02 |
| SM create / edit (Save as Draft: vehicle, driver, job type; Send for Review: + end date, end time, ≥1 checklist item; error count per tab) | SM-CRT-01..04, SM-EDT-01/02 |
| INC listing with 5 highlight cards (click filters), filter popover, search, download CSV | INC-LST-01..03, INC-CRT-05 |
| INC drawer (600) with Actions + Edit (disabled when Closed/Cancelled) | INC-DRW-01, INC-ACT-01, INC-RES-01 |
| INC full details (4 tabs) | INC-DTL-01..04 |
| INC create (errors per tab, messages "<Field> is required to save incident report") | INC-CRT-01..04 |
| INC change history drawer (600) | INC-HIS-01 |

## Data
Fixed clock 07 Dec 2026 15:58 (the capture day), so "5 months ago" and the default Last Updated range (01 Jan – 07 Dec 2026) read as in production. SM: the 7 records of SM-LST-01 plus the record created in the session (`SVC-2026-341165810`, `smSeed('recapture' | 'edited' | 'blank')`). INC: the 6 visible rows; INC-2026-237164232 carries the 8 history items of INC-HIS-01.

## Assumptions (not in the screenshots)
- Statuses: SM Draft → Pending Review (Send for Review) → Reviewed; Revert to Draft from Pending Review. Confirm dialogs for review / revert / resolve / reopen / cancel reuse the delete dialog's layout; texts written by us.
- Toasts: "…has been sent for review.", "…marked as reviewed.", "…reverted to draft.", "Incident has been reopened", "Incident has been cancelled", "Incident updated successfully", "Taxi claims have been updated".
- Preventive checklist items (Inspected / Cleaned / Adjusted / Topped up / Replaced), tyre card contents (tread depth, condition), Damage / Replacement add rows, Manage Taxi Claims modal, Select Related Schedule modal (enabled once Incident Date is set), Performance Adjustment enabled when Final Action includes Penalty Imposed, option lists of selects. The checklist error for Send for Review shows only as the tab badge (production shows no inline text).
- Incident edit uses the create form ("Edit INC-…", Save) and returns to details; history items "Edit Reported Date / Time / Incident Date / Remarks".

## Differences left
- Shell: our AppLayout has no 53px top bar and a different side menu; page content sits 53px higher; breadcrumb is plain grey text (production: first crumb is a blue link). Production font Helvetica Neue is set inside the module (ConfigProvider) to keep text widths; buttons 13px as measured.
- Detail pages: a 56px spacer ends the scroll area so the last tab's section can reach the top with our taller viewport.
- Production quirks not copied: SM-DEL-02 still lists the deleted record (app removes it); INC-LST-03 shows an "internal error" toast on a search with no result (app shows just No data); INC-RES-01 highlight counts stay stale at 5 / 0 in production (app recomputes, 4 / 1); SM-DTL-04 shows Remarks "-" for a record listed with a remark. INC-RES-01 and INC-CRT-05 were captured at ~90%/102% zoom; built at 100%.
- Checklist icons are AntD stand-ins for production's custom icons.

> Screen stories removed (user, 22 Dec 2026: screens live in the app only, Storybook is for components). Any story ids above no longer exist; the module's `initial` prop stays for direct opening of a state.
