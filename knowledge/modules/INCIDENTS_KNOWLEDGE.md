# Incidents (WLA Operations) — knowledge base

Epic **MOVE-137** "WLA: Operations - Incidents". Written for agents **without Jira access**. Source: full Jira read on 27 Dec 2026 (snapshot `MOVE137_WLA_OPERATIONS_INCIDENTS_TICKETS.md`, 40 child tickets; all main stories "Ready For QA Testing"). Sample data: `OPS_SALES_SAMPLE_DATA.md`. Related: `TRIPS_JIRA_RULES.md`, older code notes `INCIDENT_KNOWLEDGE.md` (daily schedule rows are the "related schedule"). Figma: Incident file `klLZVU6RWB07TZP3uq0n9K`.

Copy keys (`Toaster: …`, `Tooltip: …`, `Modal: …`) live in the Lark copy master list (not reachable here).

## 0. Ticket map

| Ticket | Topic |
|---|---|
| MOVE-2010 | Listing |
| MOVE-2011 | Details drawer |
| MOVE-2012 | Full details page |
| MOVE-2013 | Highlights |
| MOVE-2014 | Create incident (master spec) |
| MOVE-2015 | Edit incident |
| MOVE-2016 | Cancel incident |
| MOVE-2017 | Manage taxi claims |
| MOVE-2018 | Mark as resolved |
| MOVE-2019 | Reopen incident |
| MOVE-2081 | Download (Excel summary / Word per incident) |
| MOVE-2442 | Change history |
| MOVE-2998 | Bug: EOF error uploading video attachment (<10 MB) on create/edit |
| MOVE-3118 | Prevent concurrent editing — **iceboxed / MVP2** (no spec) |
| MOVE-4311 | [CR] Rename "Payment Voucher No." → "Payment Reference No."; generate claim number; claims cancelled instead of deleted; separate numbering from HR claims (To Define) |

## 1. Statuses and lifecycle

`Open` (on create) → `Closed` (Resolve) or `Cancelled` (Cancel) → `Reopened` (Reopen from Closed/Cancelled) → Closed / Cancelled again.

| Action | Allowed when | Result |
|---|---|---|
| Edit | Open / Reopened | edit page |
| Manage taxi claims | Open / Reopened | modal |
| Resolve | Open / Reopened **and** every taxi claim Paid (or none) | status Closed; Resolved On/By |
| Cancel | Open / Reopened | reason required (≤120); status Cancelled; Cancelled On/By/Reason |
| Reopen | Closed / Cancelled | reason required (≤120); status Reopened; Reopened On/By/Reason |
| View change history, See full details, Download | always | – |

Disabled actions show a tooltip (`Tooltip: … action disabled`). Resolve with an unpaid claim → error toaster `Toaster: unable to resolve incident`.

Note: the full-details-page ticket (MOVE-2012) still says "Open" only and calls Reopen "Revert"; the drawer and the action tickets use **Open/Reopened** and **Reopen**. Follow the action tickets; flag the page wording.

## 2. Incident number

Auto-generated on create, format **INC-YYYY-XXXX** (e.g. INC-2025-0003). Read-only everywhere, shown on the edit page.

## 3. Create incident — MOVE-2014

### 3.1 Basic information

| Field | Type | Required | Rules |
|---|---|---|---|
| Reported Date | date | yes | default today; past allowed; no future |
| Reported Time | time | yes | if reported date = today, no future time |
| Reported By | text | yes | max 120 |
| Incident Date | date | yes | past up to today; no future |
| Liable Party | dropdown | yes | sub-contractors, sub-con drivers, own drivers, tenant staff |
| Other Parties Involved | multi-select chips | optional | same lists |
| Incident Category + Offence Type | dropdowns | yes | offence list filtered by category (Google Sheet list); "+ Add new category" adds another pair; an offence already chosen cannot be picked again |
| Reason Provided to Customer | textarea | optional | max 1,000 |
| Remarks | textarea | optional | – |

### 3.2 Related schedule (optional, max one)

"Select related schedule" modal lists **daily schedule** rows of the chosen incident date; filters (multi-select, auto-complete): customer code, route type, route code, fleet owner, vehicle, driver. Columns: Start Time, Customer Code, Route Type, Route Code, Bus Label, Fleet Owner, Vehicle ("PC123X (23)"), Driver, Trip Status. Empty → "No schedules found for the selected date." After selection the form shows the same fields; Trip Status links to the daily-schedule trip page (new tab); remove/change buttons.

### 3.3 Incident details

- Environmental conditions (optional): Weather (Cloudy / Clear / Rain / Heavy Rain), Road Condition (Dry / Wet / Slippery / Construction), Visibility (Clear / Low / Poor).
- **Timeline table — at least one row required**: Date (required; default incident date; no future), Time (required; no future if today), Description (optional, ≤1,000), Upload File (optional; doc/pdf/jpg/png/mp4/mov/avi; ≤10 MB), delete row. "+ Add" for more rows.
- Response & Follow Up: rich text (bold, italic, underline, bullets, **HTTPS links only**), ≤1,000 chars.
- Attachments: label (text) + file, same types, ≤10 MB each, removable.

### 3.4 Penalties (appears after Liable Party + Category + Offence)

| Field | Rules |
|---|---|
| Incident history of liable party | button → overlay of that party's incidents: Incident No (link, new tab), Incident Date, Category, Offence type, Penalty amount, Performance adjustment, Status; filters incident date range + category; empty: "Select a Liable Party to view incident history records." / "No records found." |
| Penalty Amount | optional, $ 2 dp; flows to the sub-con payment voucher of the month when the liable party is a sub-con or sub-con driver |
| Performance Adjustment | **only when liable party = own driver or tenant staff**: type Penalty / Incentive + amount in $ or % (future payslip link) |
| Final Action(s) | **required**, multi-checkbox: Pending (exclusive — blocks others) · Verbal warning · Issue of warning letter · Deduction · Suspend sub-contractor · No future actions required |
| Penalty Remarks | optional, ≤1,000 |

Display: penalty adjustment shown negative (-$100 / -10%), incentive positive (+$100 / +10%); none → "-".

### 3.5 Save / cancel

Create → status Open, number generated, redirect to listing, `Toaster: create successfully`. Missing required → `Toaster: unable to create/save` + field errors, nothing saved. Cancel / close / refresh / back → nothing saved. Permission "create incident".

## 4. Edit incident — MOVE-2015

Only Open / Reopened (else button disabled with tooltip). Same validation as create; Incident No read-only; Reported Date, Reported Time (and "report type") disabled. Save → listing + `Toaster: save edits successfully`. Concurrent-edit lock was **iceboxed (25 May 2026)** → two users can currently edit at the same time (last save wins). Permission "edit incident".

## 5. Taxi claims — MOVE-2017 (+ CR MOVE-4311)

Modal (from drawer/page) to view, add, edit, delete claims while the incident is Open/Reopened (disabled otherwise).

| Field | Rules |
|---|---|
| Claim Date | required, no future |
| Receipt Date | required, no future |
| Receipt Time | required, no future time if today |
| Amount | required, $ 2 dp, default 0 |
| Attachment | **required**, JPG/PNG/PDF, ≤2 MB |
| Remarks | optional, ≤120 |
| Payment Voucher No. | optional; filled → status **Paid**; blank → **Unpaid** |
| Payment Status | auto |

- Unpaid: all fields editable; can delete. Paid: only Remarks editable; delete disabled.
- Save → modal closes (stays on drawer/page) + `Toaster: successfully save taxi claims`; missing required → `Toaster: unable to save taxi claims` + field errors.
- Drawer shows "Taxi Claims" = total $ (or "-"); page shows the claims table + Total Claims ($, 2 dp).
- CR MOVE-4311 (not built): label → "Payment Reference No.", auto claim number, cancel instead of delete, numbering separate from HR Claims.

## 6. Listing, highlights, drawer, page, download, history

- **Listing** columns: Incident No · Reported Date · Incident Date · Incident Category (first + "+N", e.g. "Feedback +3") · Customer Code · Route Code · Fleet Owner · Vehicle ("PC123X (23)") · Driver (related-schedule fields "-" if none) · Status · Last Updated On. Default sort last updated desc; alpha sort on number, category, customer, route, fleet owner, vehicle, driver; date sort on reported/incident date. Search "Search Incident" (number, customer code, route code, fleet owner, vehicle, driver). Filters: reported date, incident date, category, customer code, route code, fleet owner, vehicle, driver, status, last updated on.
- **Highlights** (quick filters, override other filters): Unresolved Incidents (Open + Reopened) · Unpaid Taxi Claims (any claim ≠ Paid) · Recently Resolved (Closed, resolved ≥ today − 7 days) · Incidents This Month (incident date this month, category ≠ Accident) · Accidents This Month (category = Accident).
- **Drawer**: header Incident No + status tag; Basic info (reported date, incident date, liable party, other parties, taxi claims total, reason to customer, remarks); Category & offence; Related schedule (or "No Related Schedule"); Penalties; Additional info (reopen/cancel/resolve fields only in that status; created/updated on/by).
- **Full page** adds reported time/by, route type, bus label, link to daily schedule, environmental conditions ("-"), timeline table ("No details added"), response & follow up ("No response provided"), attachments, incident history button, taxi claims table.
- **Download**: listing → Excel of what is visible, same columns/order **without Last Updated On**, all filters respected; drawer/page → **Word document** of that incident. Permission "view incident".
- **Change history** (MOVE-2442): rows Create; Edit [field] (one row per field); Cancel (reason, status); Resolve (status); Reopen (reason, status); Manage Taxi Claims (one row per edit). Search previous/new input; filters user, edit type, field edited, date range.

## 7. Permissions

view incident (base) · create incident · edit incident · manage taxi claims · resolve incident · cancel incident · reopen incident. Master & Junior System Admin: all.

## 8. Negative cases and edge cases (test checklist)

| # | Case | Expected |
|---|---|---|
| I-N1 | Reported date / incident date in the future | Not selectable |
| I-N2 | Reported date today, time later than now | Not selectable |
| I-N3 | Reported By empty or 121 chars | Required error / blocked at 120 |
| I-N4 | No liable party / category / offence | Cannot create; penalties section not shown |
| I-N5 | Same offence chosen twice via "+ Add new category" | Offence not offered again |
| I-N6 | Timeline with zero rows | Cannot create (≥1 row) |
| I-N7 | Timeline date before incident date default but in future | Future blocked |
| I-N8 | Attachment 11 MB or .exe | Rejected (≤10 MB; doc/pdf/jpg/png/mp4/mov/avi) |
| I-N9 | Video < 10 MB fails with EOF | Known bug MOVE-2998 (fix ready for QA) |
| I-N10 | Response & Follow Up with http:// link | Rejected (HTTPS only); >1,000 chars blocked |
| I-N11 | Final actions: Pending + Verbal warning | Pending is exclusive |
| I-N12 | Performance adjustment for a sub-con driver | Field hidden/disabled |
| I-N13 | Related schedule: no rows for date | "No schedules found for the selected date." |
| I-N14 | Edit a Closed or Cancelled incident | Edit disabled with tooltip |
| I-N15 | Resolve with one Unpaid taxi claim | Error toaster; stays Open |
| I-N16 | Cancel without reason / reason 121 chars | Cannot confirm / blocked |
| I-N17 | Reopen an Open incident | Reopen disabled |
| I-N18 | Manage taxi claims on Closed incident | Disabled with tooltip |
| I-N19 | Taxi claim without attachment / 3 MB PDF | Required error / rejected (≤2 MB, JPG/PNG/PDF) |
| I-N20 | Edit amount of a Paid claim | Read-only (only Remarks editable) |
| I-N21 | Delete a Paid claim | Disabled |
| I-N22 | Clear voucher number on a Paid claim | Becomes Unpaid (then editable again) — confirm intended |
| I-N23 | Two users edit same incident | Allowed today (lock iceboxed) — last save wins |
| I-N24 | Download listing | Same columns minus Last Updated On; filters applied |

## 9. Open questions

1. Full-details page wording "Open only / Revert" vs drawer "Open/Reopened / Reopen".
2. Clearing a voucher number on a Paid claim (reverts to Unpaid?) and how CR MOVE-4311 changes delete → cancel.
3. Whether "Incidents This Month" should exclude Cancelled incidents (ticket counts all non-accident).

## Details page: own default, tabs that scroll, more looks (28 Dec 2026)

- **Default map.** `BOXES = defineBento({ start: { default: … } })` in `incmix/mix.ts` holds the map the user sent. `start` is keyed by design slot, so Default 2 never gets it. It applies to v1 only while no page layout was picked by hand; "Back to ready-made" writes `bento=off` in the address. The record on their screenshot had no Related Schedule and no notes section, so those follow Incident Details in the wide column (our choice, open to change).
- **Tabs that scroll.** Theme part `jump` for every details page (`ScrollTabs` in `detailmix/blocks.tsx`, read from the sections on screen, so a new module has it for free). Default none. The part Tabs of this page is something else: it shows one group at a time. `tabsDo` only keeps its place in the address.
- **Incident Details.** Part `blocks`: `split` (as before), `stack`, `left`, `tabs`, `folds`, `strip`, `boxes`. The look of each block stays its own row.
- **Additional Information.** Always the theme part `rec`; `RECORD` in `mix.ts` only holds a place in the address.
- **More (same day).** `blocks` also has `aside`, `first`, `columns`, `index`, `brief`, `frame`. The whole page has ready-made maps: `presets` of `defineBento`, row "Arrangement" in the bento map; picking one replaces the user's own map of this design.

**Other Parties Involved (28 Dec 2026).** Part `others`, shared by drawer and page, `incmix/Parties.tsx`: `text` (default), `lines`, `columns`, `short`, `tags`, `people`, `types` (grouped as in the form's list: Sub-contractor, Sub-contractor Driver, Tenant Staff). Names are always bold; one name looks the same everywhere; more than seven names (three with `short`) fold behind "Show more", not in `types`. Only in Basic Information: the header facts keep one text.
