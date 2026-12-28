# Routes (WLA Operations) — business rules from Jira

Epic **MOVE-132** "WLA: Operations - Routes". For agents **without Jira access**. Source: full Jira read on 28 Dec 2026 (snapshot `MOVE132_WLA_OPERATIONS_ROUTES_TICKETS.md`, 32 child tickets). Code / Figma notes: `ROUTES_CODE.md`, `ROUTE_TEMPLATE_KNOWLEDGE.md`. Points: `ROUTE_POINT_MANAGER_JIRA_RULES.md`. Trips that link a route: `TRIPS_JIRA_RULES.md`. Sample data: `FLEET_ROUTES_SAMPLE_DATA.md`.

## 0. Ticket map

| Ticket | Topic | Status |
|---|---|---|
| MOVE-938 / 939 | Create route (overall / fields, points, map, summary) | Done |
| MOVE-942 / 1289 / 975 / 941 / 1326 | Edit route: overall, current tab, future route tab, all future edits tab, cancel session | Done |
| MOVE-943 | Approve / reject | Done |
| MOVE-951 | Revert to draft | Done |
| MOVE-944 / 945 | Listing / highlights | Done |
| MOVE-946 / 947 / 960 | Drawer / page / page while pending approval (highlight changes) | Done |
| MOVE-948 | Download route PDF | Done |
| MOVE-949 | Change history | Ready for QA |
| MOVE-976 | Delete route | Done |
| MOVE-1609 | Linked trips | Done (no spec) |
| MOVE-1632 | Passed (expired) future edits | Done |
| MOVE-1633 | View in Google Maps links | Done |
| MOVE-1635 | Change requests: route code unique across customers removed; route code ALL CAPS | Done |
| MOVE-2614 / 2616 / 2617 / 2619 | Open history bugs (113 rows on create; duplicate audit draft↔proposal; future edit logged "N/A"; bus label edit not captured) | **Open** |

## 1. Statuses and flow

`Draft` ⇄ `Ready for Proposal` → `Pending Approval` → `Approved` / `Rejected` → (edit) → any save status again.

| Status | Meaning | Set by |
|---|---|---|
| Draft | Ops still editing / checking with sub-con | Save as draft; Revert to draft |
| Ready for Proposal | Sales can send to customer | Save as proposal |
| Pending Approval | Customer accepted, waiting for ops approval | Send for approval (create/edit page, or drawer/page when Ready for Proposal) |
| Approved | Edits take effect on their dates | Approve |
| Rejected | Edits will not be implemented | Reject (reason required) |

**Every edit needs re-approval** (unlike Fleet). Routes linked to trips must be **Approved** for a quotation to be confirmed (Contracts KB) and to be linkable to a trip (Trips KB).

## 2. Create route (MOVE-938, 939, 1635)

| Field | Rules |
|---|---|
| Customer Code | one, from customers module; prompt to create a customer if none found |
| Route Code | max 50; duplicate check case-insensitive ("Route 123" = "ROUTE 123") → "route code is already in use"; **displayed ALL CAPS**; since MOVE-1635 the same code may be reused **for a different customer** |
| Bus Label | max 50 |
| Route Type | one of Office / In, Office / Out, Shift / In, Shift / Out, Lunch / In, Lunch / Out, School / In, School / Out, Shuttle, Disposal, Others |
| Route Overview | auto: towns of the points in order; consecutive identical towns appear once |

Points:
- At least **one point** to save. Added via modal: Point Description (search RPM; one at a time), **Pax** (integer 0–99, default 0), **Wait Time** (integer minutes, default 0). No match → create a **new point** with the full RPM form (5 m duplicate check); it is stored in RPM only when the route is saved; before that every field (even coordinates) is editable, and removing it deletes it.
- Existing RPM points: only pax / wait time editable here; removing from the route does not delete the RPM point.
- List shows position (1…n, renumbers on drag-and-drop), description (full), wait time as sub-text ("Wait time: 10 minutes", hidden when 0), pax, **Duration to Next Point** (integer minutes, default 0, manually editable), "view image" ("No image available").
- **Duration update** only when the user clicks **Update** (to save API cost): Google Maps `trafficModel=BEST_GUESS`; duration = x + 0.4x + 60 s, rounded **up** to the minute (0.4 and 60 configurable). Button nudges after any add/remove/reorder/edit.
- Map beside the list: read-only, live, numbered markers, driving line, fit-all zoom (Singapore when empty), list ↔ map highlight, zoom / street view.
- Route summary (live): Total Points · Total Pax · Total Duration (sum of durations + wait times, minutes).

Saving (create and edit): **Save as draft** → Draft, toast "[route code] has been saved as draft." · **Save as proposal** → Ready for Proposal, "[route code] is now ready for proposal." · **Send for approval** → Pending Approval, "[route code] is now pending approval." All redirect to the listing; missing required fields block saving; Cancel saves nothing.

## 3. Edit route (MOVE-942, 1289, 975, 941, 1326, 1632)

- Allowed when status = Draft, Rejected or Approved (not Ready for Proposal, not Pending Approval).
- **Three tabs**: Current Route (effective today, date disabled) · Future Route (date picker, tomorrow onward, default tomorrow, dates with future edits highlighted, selected date cached across tabs) · All Future Edits.
- **"Add edits"** button on Current and Future tabs: toast "Edits for [date] added."; the edits apply from that date onward; a future-dated group appears as one row on All Future Edits.
- Leaving the date/tab without "Add edits" → modal "Please select "add edits" before proceeding, or the edits you just made effective [date] will be lost." with **Add edits** / **Proceed without adding**.
- Route on date D = route on D-1 + edits dated D. Adding edits to date x when a later date x+y already has edits → prompt "Please review the route on [dates], as there are already future edits added." before the success toast. Merge rules (MOVE-975 §4): a later add-point stays last; later remove still applies; a later reorder overrides an earlier reorder; when two new points "clash" either order is fine.
- **All Future Edits** table: Edit Effective Date (click → jumps to Future tab on that date) · Edit Type (edit customer code / route code / bus label / route type / add point / remove point / change point position / edit pax / edit wait time / edit duration to next point) · Field Edited · Edit Made · Added By (name + date/time). Default sort nearest date, then newest added; search field/edit made; filters edit type, added by (user, date), effective date range. Auto-calculated totals are not listed.
- Future edit status tag = route status at the time: Draft / Proposal / Pending Approval / Approved / **Expired** (not approved and its date passed). Delete a whole row group with confirm "Delete future edit — This action cannot be undone…"; **approved future edits cannot be deleted** (`Toaster: unable to delete approved future edits`). Future edits cannot be edited (delete and re-add).
- **Passed future edits** (MOVE-1632): if any exist, drawer/page only allow Edit (Draft/Rejected), Revert to Draft (Proposal) or Reject (Pending Approval); Send for Approval / Approve / Save show `Toaster: with a passed future edits` until the expired edit is removed.
- **Concurrent edit lock**: second user sees "Unable to make changes to [route code] as it is currently being edited by [user A]. Please try again later." with "Return to Routes Listing".
- **Cancel** (or refresh / back / close tab): nothing from the session saved, deleted future edits come back, status unchanged.

## 4. Approve / reject / revert / delete

| Action | When | Confirmation | Result |
|---|---|---|---|
| Send for approval (drawer/page) | Ready for Proposal | toast "The route is now pending approval." | Pending Approval |
| Revert to draft | Ready for Proposal | "Revert [route code]" — reason required | Draft; reason in history |
| Approve | Pending Approval | "Approve [route code]" — "Once approved, edits made will be implemented on the respective effective dates." | Approved |
| Reject | Pending Approval | "Reject [route code]" — "Rejected edits will not be implemented." reason required | Rejected; reason in history |
| Delete | Linked trips = 0 | "Delete [route code]" — "This route will be permanently deleted…"; with trips: "This route could not be permanently deleted. To proceed, please ensure that there are no linked trip." | Removed permanently |

Sales (send for approval / revert) and ops (create / edit / approve) permissions are separate.

## 5. Listing, highlights, drawer, page, download, maps

- **Landing page**: empty until search/filter — "Please search or filter to view routes."
- Columns: Route Code (frozen, full) · Customer Code · Bus Label · Route Type · Route Overview · Next Future Edit (date or "-") · Linked Trips (count → sub-table Customer Code, Start Time, Capacity, Fleet Owner, Vehicle, Driver, Trip Status, link) · Route Status · Last Updated On (default newest). Search "Search Routes": route code, bus label, overview. Filters: customer code, route type, next future edit (range), linked trips (yes/no), last updated (range). Row actions View, Download.
- Highlights (quick filters, override others): Draft · Ready for Proposal · Pending Approval · Rejected.
- **Drawer**: current route (fields, points, summary, map), status, next future edit, Google Maps link(s), change history. Actions: View details, Edit, Download, Delete, Send for approval, Revert to draft, Approve, Reject (per status above).
- **Page** tabs: Current Route · Future Route (date picker) · All Future Edits · Linked Trips (blank when 0). While **Pending Approval** (MOVE-960) and the route was approved/rejected before: changes vs the last approved version are highlighted (route info, new points, changed positions, totals, pax, wait time, duration); Future tab dates in colour A (approved edits) / colour B (pending); All Future Edits rows tagged Pending Approval / Approved / Expired.
- **Download** (MOVE-948): from listing / drawer = current route; from page = the tab/date shown (none on All Future Edits or Linked Trips). Modal: pages = first page only (summary) or all (with point images); **start time required** — radio options from linked trips' start times or a time picker ("no linked trips"). PDF: tenant logo, name + contact, customer code, route code, bus label, vehicle plate and capacity (only when a linked trip was chosen), points with position, description, wait time, **timestamp** (start + durations + waits), pax, Google Maps link, effective date (current tab: today or trip start, whichever later, or "-" with manual time; future tab: that date), images.
- **Google Maps** (MOVE-1633): one "View in Google Maps" link for ≤ 10 points; > 10 points split into groups of 10, "View in Google Maps – Part 1", "Part 2"…; Future tab links follow the selected date.

## 6. Change history (MOVE-949)

Edit types: Create (route status) · Ready for proposal · Revert to draft (+ reason) · Send for approval · Approve · Reject (+ reason) · Add point · Remove point · Change point position (All points) · Update route summary (only totals that changed) · Edit [field] · "[Add future edit] [edit type]" / "[Remove future edit] [edit type]" (field edited = effective date; previous "-"; new = edit made) · "[From Route Point Manager] Edit point". Search previous/new; filters user, edit type, field edited, date range. Known open bugs: MOVE-2614, 2616, 2617, 2619.

## 7. Permissions

view route (base; also download) · create route (implies create route point and send route for approval) · edit route (implies create route point) · send route for approval (sales can have this alone) · revert route to draft · approve route · delete route. Master & Junior System Admin: all.

## 8. Negative cases (test checklist)

| # | Case | Expected |
|---|---|---|
| RT-N1 | Save a route with zero points | Blocked |
| RT-N2 | Route code "abc 1" when "ABC 1" exists for the **same** customer | "route code is already in use" |
| RT-N3 | Same code for a **different** customer | Allowed (MOVE-1635) |
| RT-N4 | Route code / bus label 51 chars | Blocked at 50 |
| RT-N5 | Pax 100 / -1 / 2.5 | Rejected (integer 0–99) |
| RT-N6 | Add point, don't press Update | Duration stays 0 until Update |
| RT-N7 | Edit a Ready for Proposal or Pending Approval route | Edit not available |
| RT-N8 | Future tab: pick today or a past date | Not selectable |
| RT-N9 | Change date without "Add edits" → Proceed without adding | Edits lost; no future-edit row |
| RT-N10 | Delete an approved future edit | Error toaster |
| RT-N11 | Route has an expired future edit, Approve | `Toaster: with a passed future edits` |
| RT-N12 | Second user opens edit while first is editing | Lock modal, return to listing |
| RT-N13 | Refresh during edit | Nothing saved; status unchanged |
| RT-N14 | Reject / revert without reason | Cannot confirm |
| RT-N15 | Delete route with 1 linked trip | "could not be permanently deleted" |
| RT-N16 | Download without start time | Cannot download |
| RT-N17 | 23-point route | 3 Google Maps links (10 + 10 + 3) |
| RT-N18 | Link a Draft route to a trip / confirm quotation with it | Not allowed (Approved only) |
| RT-N19 | Remove a new (unsaved) point from the route | Point deleted, must be recreated |

## 9. Open questions

1. Whether an Approved route's current-tab edit (today) takes effect before re-approval or only after.
2. Linked-trip count: does it include inactive / cancelled trips?
3. Duration formula constants (0.4, 60 s) — current production values.
