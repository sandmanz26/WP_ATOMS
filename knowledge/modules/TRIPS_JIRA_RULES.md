# Trips (WLA Operations) — business rules from Jira

Epic **MOVE-129** "WLA: Operations - Trips". Written for agents **without Jira access**. Source: full Jira read on 27 Dec 2026 (snapshot `MOVE129_WLA_OPERATIONS_TRIPS_TICKETS.md`, 36 child tickets). Sample data shared with Incidents and Customer Contracts: `OPS_SALES_SAMPLE_DATA.md`. Figma/code notes: `TRIPS_KNOWLEDGE.md`. Related KBs: `INCIDENTS_KNOWLEDGE.md`, `CUSTOMER_CONTRACTS_KNOWLEDGE.md`.

Jira stays the source of truth. Copy keys such as `Toaster: …` / `Modal: …` refer to the Lark "copy master list" (not reachable from here); use the key as a placeholder and say so.

## 0. Ticket map

| Ticket | Topic | Status (27 Dec 2026) |
|---|---|---|
| MOVE-1055 | Create Trip (internal ops) — the master spec for fields, schedule, assignment, route | Done (upd. 25 Aug 2026) |
| MOVE-1056 | Edit Trip (internal ops) + future edits + concurrent-edit lock | Done |
| MOVE-1057 | Auto-create sales trips from confirmed quotation | Ready for QA |
| MOVE-1058 | Edit sales trip — Sales vs Ops field permissions | Ready for QA |
| MOVE-1059 | Trip details drawer | Done |
| MOVE-1060 | Trip details page | Done |
| MOVE-1061 | Trips listing | Done |
| MOVE-1062 | Trips highlights (unassigned trips) | Done |
| MOVE-1063 | Download trips (Excel) | Done |
| MOVE-1064 | Delete trip (internal ops only) | Done |
| MOVE-1065 / MOVE-3892 | Change history (original / redo) | Done / Ready for QA |
| MOVE-1373 / 1374 / 1375 / 1376 | Active days examples, options, ADR fields, assignment fields | Done |
| MOVE-1634 | Bulk add blackout days | Done |
| MOVE-2003 | Public holiday change logic | Done |
| MOVE-2138 | Active days rule (ADR) max 2 years | Done |
| MOVE-2935 | Cancel sales trip (auto, from contracts) | Ready for QA |
| MOVE-3465 | UAT bug: change history data wrong | **Reopened** |
| MOVE-3562 | Auto-end sales trip when contract ends | To Define (no spec) |
| MOVE-1709 | Customer code filter/search on listing (after Sales) | To Define (no spec) |
| MOVE-5106 | [CR] Edit sales trip — **linked route becomes required** | To Define (no spec, 22 Dec 2026) |

## 1. Concepts and vocabulary

- **Trip** = a recurring (or one-off) service run: time window + capacity + schedule (active days) + optional linked route + resource assignments (fleet owner / vehicle / driver). Trips feed the **Daily Schedule** module, which materialises one row per date.
- **Trip type**: `Internal Ops` (created manually in Trips) vs sales trips `One-day`, `Fixed`, `Shuttle`, `Disposal` (auto-created from a confirmed quotation; linked to a customer contract). Listing filter lists *One-day, Fixed, Disposal, Internal Ops*; contract tables list *Fixed / One-day / Shuttle / Disposal*.
- **Booking type** (sales trips, from contract): `Term`, `Ad-hoc`, or `-` (not applicable / internal ops).
- **ADR = Active Days Rule**: effective date → end date + repeating pattern + public-holiday option. Shown as an "active days card".
- **Blackout days rule**: date range where the trip does **not** run even on active days. Shown as a "blackout days card". Blackout overrides active days.
- **Assignment** ("driver card"): fleet owner + vehicle + driver + effective period + subset of the ADR's active days.
- **Future edit**: a scheduled change to Capacity / Customer Code / Start Time / End Time effective on a future date.

## 2. Trip statuses

| Status | Rule | Applies to |
|---|---|---|
| Upcoming | start date not passed (start date after today) | all |
| Active | start date today or passed, end date not passed | all |
| Ending | **booking type = Term** and end date within the next **14 days** | sales trips only (never internal ops, never Ad-hoc / `-`) |
| Inactive | end date has passed | all |
| Cancelled | linked contract voided, or trip cancelled via Edit Contract – Price | sales trips only |
| To review | planned for sales edits (KIV, highlight struck out) | not live |

Notes: MOVE-3892 mentions "ending 30 days before end (booking type = fixed)" and "ended"; MOVE-1057/1058 (newer spec) say **14 days, term**, status **inactive**. Treat 14 days / term / inactive as current and flag the conflict. Automatic status changes are **not** written to change history.

## 3. Create Trip (internal ops) — MOVE-1055

### 3.1 Basic information

| Field | Type | Required | Rules |
|---|---|---|---|
| Trip Type | disabled | – | always "Internal operations" |
| Capacity | number | yes | used to validate vehicle capacity |
| Customer Code | dropdown | optional | needed before linking a route |
| Start Time / End Time | time pickers | yes | with linked route: entering one auto-fills the other from route duration; selecting a route keeps start time and recalculates end time + toaster "end time auto-updated"; without route both manual |
| Start Date | date | yes | no past date |
| End Date | date | optional | must be later than start date |
| Instructions to Driver | text | optional | max 120 chars |

### 3.2 Schedule — active days rules (ADR), MOVE-1055 §2, 1374, 1375, 2138

- At least **one ADR is required**. More than one allowed, but **effective periods must not overlap** → only one ADR is "Active" at any time.
- ADR fields:
  - **Effective Date** (disabled): first ADR = trip start date; next ADR = day after previous ADR end date. If previous ADR has no end date → toaster `Toaster: end previous active days rule`, cannot add.
  - **End Date**: default = trip end date; cannot be before effective date or after trip end date (error state `Error state: active days end date > trip end date`). Since MOVE-2138 it **cannot be blank** and is capped at **2 years after ADR start**; if trip end > 2 years (or no trip end) default = start + 2 years; picking beyond → error **"Invalid date selection. Please create additional active day rule."**
  - **Repeat every** (number, default 1) + unit dropdown: Day(s) / Week(s) (default) / Month(s) / No repeat. "No repeat" cannot be chosen manually; it is auto-set (and the dropdown disabled) when ADR end date = effective date.
  - **Public Holidays** radio: None (default) / All / Active days only.
- Patterns (MOVE-1374): x days → options "1..x" (x = 1 means every day, no options); x weeks → x rows of Mon–Sun; x months → accordion per month, "on dates" (1–28) or "on days" (first/second/third/fourth/last + weekday). Week 1 starts in the week of the effective date (days before the effective date are skipped).
- Display text examples (MOVE-1373): "Every week – Mon, Wed, Fri to Sun"; "Every 2 weeks – Week 1 | Mon to Fri • Week 2 | Sat to Sun"; "Every month – 1st to 3rd, 15th to 16th"; "Every 3 months – Month 1 | first Mon, third Mon • Month 2 | second Tue to Wed • Month 3 | last Fri". Driver-card days always shown **Mon→Sun order** regardless of click order.
- Card status: Active / Upcoming / Inactive (today within / before / after the period); sorted active → upcoming → inactive.
- Edit/delete by period: before effective date → edit + delete (confirm prompt); during → edit **end date only**, no delete (error "Unable to delete as effective date has passed. You may end this rule and add new active days."); after end → neither.
- Public holiday option effect: **None** = not active on any PH even if an active day; **All** = active on every PH even if not an active day; **Active days only** = active on a PH only if it is an active day.

### 3.3 Schedule — blackout days

- Optional, many allowed. First Date default = tomorrow, cannot be today/past or after trip end; Last Date default = day after first, ≥ first date, ≤ trip end. Single day allowed (first = last).
- Same edit/delete-by-period rules as ADR (error "…You may end this rule and add new blackout days.").
- Bulk add (MOVE-1634): listing → "Add Blackout Days" → checkboxes → select trips **of the same customer code only** (error otherwise) → Proceed → modal with one or more date ranges → success toaster; rules then appear per trip and can only be edited/deleted **individually** (no bulk edit/delete). Permission "bulk add blackout days". Change history writes a Blackout Days row on **every** affected trip (MOVE-3892).

### 3.4 Assignments (fleet owner / vehicle / driver) — MOVE-1055 §3, 1376

- Optional at create. Each ADR can have **one or more** assignments; they must **not overlap in both** active days **and** period (overlap in only one is fine — e.g. driver A Mon–Fri all year + driver B Sat–Sun Jan–Jun + driver C Sat Jul–Dec).
- Fields: Effective Date (default = ADR start; within ADR) · End Date (default = ADR end; ≥ effective; ≤ ADR end) · **Fleet Owner** (tenant, "unassigned", sub-cons; suspended shown but disabled) · **Vehicle** (unassigned + vehicles of that fleet owner; format "PLATE (capacity)") · **Driver** (unassigned + drivers of that fleet owner; default = vehicle's default driver; changing driver keeps the vehicle) · **Active Days** (buttons; only days of the ADR not already taken in the overlapping period).
- Validations:
  - Vehicle capacity must be ≥ trip capacity **for the assignment period, including future capacity edits** → error "Selected vehicle does not meet required capacity", cannot save.
  - **Clash check**: same vehicle or driver on another trip with the same date and overlapping time → modal "Vehicle [and/or driver] has already been assigned to another trip with the same date and time. View trip details here." → cannot save.
  - Assignment period must stay inside the ADR period; if the ADR is later shortened/moved, the driver card shows an **error state**.
  - If the ADR pattern loses a day, assignments using it are auto-trimmed; an assignment left with no days is **auto-removed**.
- Suspension later: already-assigned suspended sub-con/vehicle/driver stays on the trip; on edit it cannot be re-selected.
- Edit/delete by period: before → edit+delete; during → end date only (error "…You may end this assignment and add new fleet owner, vehicle, driver."); after → none.
- Driver card state Active / Upcoming / Inactive; **several can be active at once**.

### 3.5 Schedule preview, linked route, save

- Preview: month calendar; active dates colour A with the assigned driver's name per date; blackout dates colour B.
- **Linked route: optional, max one per trip.** Modal lists only **Approved** routes with the trip's customer code (no customer code → "Please select a customer code first"); columns Route code (sticky), Bus label, Route type, First point, Last point, Route status; search route code / bus label / first / last point; filter route type. Route that becomes non-approved later stays linked (just hidden from the modal). View route modal shows points in order with wait time, pax, timestamp. **CR MOVE-5106 (22 Dec 2026, no spec yet): linked route will become required on Edit Sales Trip.**
- Create → redirect to listing + toaster "The trip has been successfully created." Status upcoming/active by start date. Missing required → nothing saved.
- Permissions: Master & Junior System Admin; staff with "create trip" (implies "view trip").

## 4. Edit Trip — MOVE-1056 (internal ops) and MOVE-1058 (sales)

- Editable when status = upcoming / active / ending; **inactive cannot be edited** (cancelled sales trips: no edit path either).
- Same fields/validation as create; start date not editable once passed.
- **Future edits** (Capacity, Customer Code, Start Time, End Time): clicking the field opens a modal with new value + **Edit Effective Date** (default today = immediate; future allowed; past not allowed). Future edits list (upcoming only): Effective Date · Field Edited · Edit Made · Added By (name + added date/time); delete row by row. The form keeps showing the **current** value until the date. Adding a second future edit for the same field triggers `Modal: check future edits`.
- Schedule tabs on edit page: **Current** (expanded), **Upcoming** (collapsed), **Passed** (collapsed); "no blackout days" when empty.
- **Concurrent edit lock**: only one editor; second user gets `Modal: unable to concurrently edit` until the first saves/cancels.
- Save → listing + toaster `Toaster: save edits successfully`; missing required → `Toaster: unable to create/save` + field errors; cancel/close/refresh/back → nothing saved.
- Sales trip differences (MOVE-1058): Customer Code **disabled** (follows contract; auto-updates when contract customer code changes); extra fields Booking Type (disabled), Contract ID (link to contract page, new tab), Customer Requests (optional, 120). Time rule: fixed/one-day → only start time required; shuttle/disposal → both; at least one time needed before linking a route; auto-filled time shows a warning state.
- **Permission split**: "edit trip (sales)" = Capacity, Time, Start/End Date, Customer Requests, ADRs (add/edit/delete; prompt if a gap between ADRs). "edit trip (ops)" = Instructions to Driver, driver assignments (not the ADR itself), blackout days, linked route. A user with only one permission sees the other group disabled.
- Redirect after save/cancel: to trips listing, or back to the **contract details page** if opened from there.

## 5. Sales trips from quotations — MOVE-1057, 2935, 3562

- Confirming a quotation (term / ad-hoc) auto-creates trips linked to the new customer contract. Fields copied from the quotation: customer code, contract ID, booking type, trip type, capacity, start/end date & time, customer requests, linked route (route code), active days; **Trip Description** exists only on the contract (not shown in Trips); Instructions to Driver blank; Created On/By = quotation confirmed on/by.
- Sales trips cannot be deleted; cannot be cancelled from Trips. **Cancellation happens only from Contracts**: voiding the contract, or "Cancel" on a trip row in Edit Contract – Price (only when today < trip start and trip status = upcoming).
- Cancelled trip: status Cancelled, auto-unassigned (fleet owner/vehicle/driver = unassigned), **not counted** as an unassigned trip (trips highlight, ops calendar) and **not shown** in the daily schedule's unassigned row. Still listed on the contract, excluded from invoices.
- MOVE-3562 "auto-end sales trip when contract ends" has no spec yet. Contract date edits already clamp trip dates (see contracts KB §5).

## 6. Listing, highlights, download — MOVE-1061/1062/1063

- Columns: Start Time (fixed left) · Customer Code · Booking Type · Route Code (full, wraps) · First Point · Last Point · Fleet Owner (+ PIC contact; several active → comma list) · Vehicle · Driver (+ contact) · Next Future Edit (earliest date or "-") · Status · Last Updated On (DD MMM YYYY).
- Default sort Last Updated On desc; every column sortable.
- Search "Search Trips": route code, first point, last point, route type. Filters: customer code, booking type (Ad-hoc / Term / Not applicable), trip type, route type, fleet owner, vehicle, driver, status (Upcoming/Active/Ending/Inactive), next future edit (range), start date (range), last updated on (range).
- Highlight **Unassigned Trips in Next 30 Days** (others KIV): a trip is unassigned if any ADR (starting within 30 days) has no driver, or some active-day option without a driver, or part of the period without a driver, or an assignment with fleet owner/vehicle/driver = "unassigned". Clicking a highlight **overrides** other filters. Cancelled trips excluded.
- Download: Excel of exactly what the filtered listing shows; permission "view trip".

## 7. Drawer, page, delete, change history — MOVE-1059/1060/1064/1065/3892

- **Drawer**: trip details as on create **minus** schedule preview, route details and future edits; schedule = **current ADR + its drivers only**; linked route = route code link (new tab); status; next future edit date ("-"); created/updated on/by. Actions: View details page; Edit; Mark as reviewed (KIV); Delete; View change history.
- **Page**: **all** schedules (active, upcoming, passed) with drivers per schedule, schedule preview, linked route details table (one row), future edits table, plus the same meta. Actions: Return to listing (keeps filters), Edit, Delete, View change history.
- **Delete**: only Internal Ops **and** start date not passed; confirm modal `Modal: delete trip`; otherwise `Modal: unable to delete trip`. Removes the trip from Trips and Daily Schedule permanently. Permission "delete trip". After start date: user can only end the trip (set end date).
- **Change history (redo, MOVE-3892)** — one row per field: Create Trip ("-"/"-"); Edit (field label, previous, new); Add Future Edit / Remove Future Edit (previous "-", new "value (Effective: DD MMM YYYY)", e.g. "3:30PM (Effective: 1 Dec 2026)"); Cancel Trip. Formats: dates DD MMM YYYY, times HH:MM AM/PM; Active Days "Every week - Mon to Fri [PH: active days only] (1 Jan 2026 - 31 Dec 2026)"; Blackout "Company event: 1 Jan 2026 - 1 Jan 2026"; Driver Assignment "John Tan, PC123X, Westpoint Transit [Week 1 | Wed to Fri] (1 Jan 2026 - 31 Jan 2026)". Customer code change logged only when picked manually (not when the customer record is renamed). Contract-driven date clamps are logged as edits by "system". Search previous/new input; filters user, edit type, field edited, date range.
- Known open bug **MOVE-3465** (Reopened): create logged as many rows, raw IDs/enums shown ("TRIP_TYPE_INTERNAL", numeric customer code), edits sometimes missing.

## 8. Public holiday changes — MOVE-2003

Applies to daily-schedule trips still **Pending Confirmation** and not user-edited; only dates ≥ today; past/completed trips untouched.
- PH option **All**: remove trips loaded for old PH dates, load trips for new PH dates (inside an ADR → assigned driver; outside → fleet owner/vehicle/driver Unassigned).
- **None**: hide trips now on a new PH; load back trips on dates that are no longer PH.
- **Active days only**: no change.
- Status handling: edited Pending Confirmation → stays for manual review; Confirmed → reverts to **Pending Confirmation**; Cancelled / Replaced stay; Blackout → follow rules; passed → as-is. No "PH changed" status.

## 9. Permissions summary

View trip (base for listing, drawer, page, highlights, download, change history) · create trip / create internal ops trip · edit internal ops trip · edit trip (sales) · edit trip (ops) · delete trip · bulk add blackout days. Master & Junior System Admin can do everything.

## 10. Negative cases and edge cases (test checklist)

| # | Case | Expected |
|---|---|---|
| T-N1 | Create without any ADR | Cannot save; required-field error |
| T-N2 | Start date in the past | Date not selectable |
| T-N3 | End date = or before start date | Rejected ("must be later than start date") |
| T-N4 | Instructions to driver 121 chars | Blocked at 120 |
| T-N5 | Add 2nd ADR while 1st has no end date | Toaster `end previous active days rule`; cannot add |
| T-N6 | Two ADRs overlapping in period | Not possible (effective date auto = day after previous end) |
| T-N7 | ADR end date > trip end date | Error state |
| T-N8 | ADR longer than 2 years / clear ADR end date | "Invalid date selection. Please create additional active day rule." / cannot be blank |
| T-N9 | Manually choose "No repeat" | Not selectable; only auto when end = effective |
| T-N10 | Delete ADR whose effective date passed | Error "Unable to delete as effective date has passed…" |
| T-N11 | Edit ADR pattern after effective date | Only end date editable |
| T-N12 | Blackout first date = today or past / after trip end | Not selectable |
| T-N13 | Bulk blackout on trips with different customer codes | Error; cannot proceed |
| T-N14 | Bulk-created blackout edited in bulk | Not allowed; per trip only |
| T-N15 | Vehicle capacity 30 for trip capacity 40 | "Selected vehicle does not meet required capacity" |
| T-N16 | Vehicle 43 seats valid in Feb but future capacity edit 49 from 1 Mar; assignment in Mar | Error (future edit counted) |
| T-N17 | Same driver on another trip same date, overlapping time | Clash modal; cannot save |
| T-N18 | Two assignments overlapping in both days and period | Days already taken are not offered |
| T-N19 | ADR moved from 1 Jun to 1 Jul after assigning 1 Jun–31 Dec | Driver card in error state |
| T-N20 | Remove Sun from pattern; driver D only had Sun | Driver D assignment auto-removed |
| T-N21 | Select suspended sub-con/vehicle/driver | Visible but disabled |
| T-N22 | Link route without customer code | "Please select a customer code first" |
| T-N23 | Link a draft/rejected route | Not listed (Approved only) |
| T-N24 | Link a second route | Only one route; selecting replaces |
| T-N25 | Future edit with past effective date | Past dates disabled |
| T-N26 | Two users edit same trip | Second gets `Modal: unable to concurrently edit` |
| T-N27 | Edit inactive trip | Edit not available |
| T-N28 | Delete sales trip, or internal trip after start date | `Modal: unable to delete trip` |
| T-N29 | Cancel a sales trip from Trips module | No such action (contracts only) |
| T-N30 | Cancelled unassigned trip | Not counted in unassigned highlight / not in daily schedule unassigned row |
| T-N31 | User with only "edit trip (ops)" changes capacity | Field disabled |
| T-N32 | Close/refresh/back during edit | Nothing saved |
| T-N33 | PH date changes for a confirmed daily-schedule trip | Reverts to Pending Confirmation |
| T-N34 | PH change dated in the past | Historical trips untouched |

## 11. Open questions (not answered by tickets)

1. What the drawer shows when **no ADR is active today** (not started / between rules / ended).
2. Ending threshold 14 vs 30 days, booking type term vs fixed, "inactive" vs "ended" (MOVE-1057/1058 vs MOVE-3892).
3. MOVE-5106: when linked route becomes required, what happens to existing sales trips without a route.
4. MOVE-3562 auto-end behaviour when the contract ends.
