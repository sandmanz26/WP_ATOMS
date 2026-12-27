# Routes module (Operations): code build

Built 22 Dec 2026 (round 4). Listing sizes from UAT (`UAT_SITE_MAP.md`, `docs/screens/uat/routes-listing.jpg`); every other screen from the production screenshots on Figma Screen Compare `EVqdri0sSnM2610T4reZYM` page `23:2` "Trips and Routes" (exported to `docs/screens/RT-*.png`, 1440x921).
Code: `src/components/routes/`: `index.tsx` (page state, dialogs, toasts), `RoutesList.tsx`, `RouteDrawer.tsx`, `RouteDetail.tsx`, `RouteForm.tsx` (create + edit), `RouteActions.tsx` (menu per status), `ui.tsx` (tags, info rows, points table, Linked Trips / Download / confirm / reject modals, Change History drawer), `RoutesMap.tsx` (leaflet, numbered pins, offline fallback), `routesData.ts` (17 routes), `routes.css` (`.rtx`).
Menu: Operations > Routes, right after Trips (module key `routes`).

## Screens and states
| Screen | Figma frames | How to reach |
|---|---|---|
| Listing: 4 cards (Draft 2, Ready for proposal 1, Pending approval 2, Rejected 1), toolbar, table, "You are now viewing 1-10 of 17 routes" | UAT, RT-LST-01/02 (23:6, 23:11) | menu |
| Filter popover (Customer Code, Route Type, Linked Trips, Next Future Edit), chips + Clear All + red dot, No data | RT-LST-03..07 (23:16–23:36) | filter icon / search |
| Card click filters by status (chip "Route Status: Draft") | RT-LST-15 (23:76) | click a card |
| Linked Trips modal (link icon opens Trips) | RT-LST-10 (23:51) | link icon in Linked Trips |
| Download Route modal, validation, time picker | RT-LST-11..14 (23:56–23:71) | download icon / Actions > Download |
| Drawer per status with Actions menu (Edit only for Draft/Approved/Rejected) | RT-DRW-01..11 (23:84–23:134) | row click |
| Change History drawer + filter | RT-HIS-01..07 (23:139–23:154, 23:265–23:275) | Actions > View Change History |
| Routes Details: Current Route / Future Route (date) / All Future Edits | RT-DET-01..09 (23:162–23:197, 23:255) | "See full details" |
| Approve / Reject (reason 0/500) / Delete / Revert to Draft dialogs, toasts | RT-APR-01..08, RT-DEL-01/02 (23:205–23:250) | Actions |
| Create Route: validation, Save as Draft/Proposal, Send for Approval, point rows, Create New Point modal, Calculate Duration | RT-CRT-01..19 (23:283–23:343, 132:2–132:27) | Create Route |
| Edit Route with tabs, Future Route edits, "Edits effective … have not been added" dialog, All Future Edits + Delete Future Edit | RT-EDT-01..10 (23:351–23:391) | Edit |

## Measurements (1440x1024, Playwright) vs UAT
Title 266,111 (UAT 266,111) · cards 131x136 at y166 gap 15 (UAT 131x136 y166) · search y325 · table x266 w1158, header y366 h52, rows 71 (UAT same) · columns 150/143/168/112/221/102/143/145/80 (sum 1264, scrolls; Action fixed right as UAT) · table font 12px (UAT text widths match 12px Helvetica Neue).

## Assumptions (not shown in production captures)
- Toasts for Delete ("X deleted successfully"), Revert to Draft, Save as Proposal, Delete future edit; Revert-to-Draft confirm dialog.
- Linked Trips filter options "With / Without linked trips"; remove-point icon in create/edit rows; Create New Point modal title and generated description.
- Map: OpenStreetMap (no Google key); "View In Google Map" opens Google Maps directions.
- Production bugs not copied: EDT-04 wrong toast, DET-07/EDT-09 date mismatch, stale card counts after actions.

## Open questions
- Route Status filter only via cards (popover has no status field in production) — keep?
- Draft save: which fields are required? (built: same 5 basic fields; points optional).
