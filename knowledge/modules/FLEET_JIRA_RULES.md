# Fleet (WLA Operations) — business rules from Jira

Epic **MOVE-125** "WLA: Operations - Fleet". For agents **without Jira access**. Source: full read of snapshot `MOVE125_WLA_OPERATIONS_FLEET_TICKETS.md` on 28 Dec 2026 (Jira re-checked: no ticket edited since the 26 Nov snapshot). Figma / build notes: `FLEET_KNOWLEDGE.md`. Sample data and fixtures: `FLEET_ROUTES_SAMPLE_DATA.md`.

The tickets were written in layers: base stories (MOVE-600…670), then "[Add. Req]" and "[Feedback CR]" changes (MOVE-780…828) that **override** them. This file gives the **net, current rule** and names the overriding ticket.

## 0. Ticket map

| Ticket | Topic | Status |
|---|---|---|
| MOVE-600 / 601 | Create / edit vehicle | Done |
| MOVE-602 / 603 / 604 | Suspend / unsuspend / deactivate | Done |
| MOVE-605 + MOVE-797 | Listing (797 replaced the columns and filters) | Done |
| MOVE-606 | Vehicle details drawer / page | Done |
| MOVE-607 + MOVE-789 | Highlights (+ road tax highlight) | Done |
| MOVE-649 → MOVE-1700 | Change history (649 superseded by 1700) | 649 "[x]" To Define / 1700 Done |
| MOVE-665…669 | Field tables per section | Done |
| MOVE-670 | Approve / reject | Done |
| MOVE-780 / 782 / 783 / 790 / 792 | Road tax field, fire extinguisher change, first aid kit change, expiry status tags, auto-suspend on expiry | Done |
| MOVE-781 | Bus check completion field | Done |
| MOVE-799 / 800 / 828 | Field changes, single view permission, multiple fleet owners + duplicate rules + vehicle code removed | Done |
| MOVE-978 | Create vehicle – in-flow assign sub-con driver | Done (no spec) |
| MOVE-726 / 727 / 750 / 751 / 779 / 784 / 786 / 787 / 788 | Ideas not built (custom columns, type-to-search, card config, currency, diesel tag by fuel, fire ext by capacity, auto-unassign driver, nearest carpark, driver licence classes) | To Define |
| MOVE-798 | Duplicate check by vehicle code only | Icebox — **reversed by MOVE-828** |

## 1. Concepts

- **Own vehicle** = Fleet Owner is the tenant (Westpoint). **Sub-contractor vehicle** = Fleet Owner is one or more sub-contractors.
- Two independent statuses:
  - **Vehicle Status**: Active / Suspended / Deactivated (operational; controls trip assignment).
  - **Approval Status**: Pending Information / Pending Approval / Approved / Rejected (data completeness / verification; controls sub-con payments).
- Two levels of required fields: **create flow** (minimum to save without approval) and **approve flow** (minimum to send for approval).
- **Expiry-date-type fields** ("[xx]"): road tax, fire extinguisher, COE, VPC, vehicle permit(s), insurance policy. Each shows a status tag and can auto-suspend the vehicle.
- **Vehicle Code was removed** (MOVE-828, BE decision 5 Feb 2025; product preferred "hide on FE"). Treat any older mention of Vehicle Code (format `WES153R-PC1234X-SG`, duplicate check, modal headers "[vehicle code]") as historical; modals now name the vehicle by licence plate.

## 2. Sections shown per fleet owner (MOVE-606)

| Section | Own vehicle | Sub-con vehicle |
|---|---|---|
| Basic Information | ✓ | ✓ |
| In-vehicle Equipment | ✓ | ✓ |
| Certificates & Permits | ✓ | – |
| Specifications | ✓ | – |
| Financial Data | ✓ | – |
| Maintenance & Service | ✓ (pending workshop module) | – |
| Trip History | ✓ (pending daily schedule data) | ✓ |
| Documents & Images | ✓ | ✓ |

(The sub-con form is therefore 3 sections on the create page — Basic Information, In-vehicle Equipment, Documents — vs 6 for own vehicles.)

## 3. Field rules (net)

Legend: C = required for create flow, A = required for approve flow, o = optional.

### 3.1 Basic Information (MOVE-665, 780, 781, 799, 828)

| Field | Type / validation | Own C / A | Sub-con C / A | Notes |
|---|---|---|---|---|
| Fleet Owner | dropdown, auto-complete | C / A | C / A | Own: fixed tenant, not editable. Sub-con: **multi-select** (>1 fleet owner, MOVE-828). All other fields disabled until chosen. |
| Chassis Number | exactly **17 characters** | C / A | o / o | Own: every other field stays disabled until a valid, unique chassis number is entered. Not editable once Approved. |
| Vehicle Licence Plate | text | C / A | C / A | Must be unique among active + suspended vehicles. |
| Country of Registration | dropdown | C / A | C / A | Default = fleet owner's country of operation. |
| Vehicle Type | dropdown: bus, lorry, van, car, others | C / A | C / A | Default bus. "Others" → free text, saved as a new option for this tenant. |
| Passenger Capacity | integer, max 2 digits | C / A | C / A | |
| Road Tax Expiry Date | date picker, **any date** (past/today/future) or "pending information" | C / A (pending not accepted for A) | C / A | Status tag Pending / Valid / Expired (MOVE-780). |
| Bus Check | checkbox | o / o | o / **A (must be ticked)** | Display "Completed" / "Pending" (MOVE-781). |
| Default Driver | dropdown, auto-complete, one driver | o / o | o / o | Own: active own drivers. Sub-con: active sub-con drivers of the selected fleet owner(s). Editing with a suspended/deactivated driver → cannot save, prompt to change/remove. |
| Purchase Date | month + year, no future | C / A | o / o | MOVE-799. |
| Registration Date | date, no future | C / A | hidden | Moved from Financial to Basic (MOVE-799). |
| Diesel Tag Number | text | o / o | o / o | |
| Diesel Tag Pin | text | o / o | o / o | Auto-cleared when Diesel Tag Number is edited. |
| Remarks | text, max **100** | o / o | o / o | Listing shows "-" if empty. |

### 3.2 In-vehicle Equipment (MOVE-666, 782, 783)

| Field | Type / validation | C / A (own and sub-con) | Notes |
|---|---|---|---|
| CCTV | radio yes/no (default blank) | o / A | "Yes" reveals SIM card ICCID number (optional). |
| GPS | radio yes/no | o / A | |
| Safety Belt Check | checkbox | o / A (must be ticked) | |
| Fire Extinguisher Expiry Date | **any date** or "pending information" | C / A (pending not accepted) | Status tag; MOVE-784 (optional if capacity < 6) not built. |
| First Aid Kit | radio yes/no (replaced the expiry date) | o / A | Display "Available" / "Not available" / "Pending". |
| On-board Unit Number | digits only, **exactly 10** | own o / A; sub-con o / o | |
| Electronic Display System | radio yes/no | o / o | |
| Speaker System | radio yes/no | o / o | |

### 3.3 Certificates & Permits — own only (MOVE-667, 799)

| Field | Validation | C / A |
|---|---|---|
| COE Number | text | C / A (made required by MOVE-799) |
| COE Expiry Date | no past date | C / A |
| Vehicle Parking Certificate (VPC) Number | text | C / A |
| VPC Expiry Date | no past date | C / A |
| Assigned Carpark: Carpark Operator, Carpark Address, Carpark Number | text | C / A each |
| Vehicle Permits (repeatable): Permit Type + Permit Expiry Date | types: ASEAN Public Service Vehicle Permit, Bas Persiaran, Malaysia Vehicle Entry Permit, Singapore Tourism Board License, Others (free text, saved per tenant); expiry no past date | o / o |

COE / VPC / permit expiry **cannot** be past or "pending" (MOVE-790), so they only become Expired by time passing.

### 3.4 Specifications — own only (MOVE-668)

Manufacturing Year (year, no future, default current year) · Vehicle Make (dropdown + others) · Vehicle Model (depends on make, + others) · Fuel Type (Diesel / Electric / Diesel-electric / Petrol / Petrol-electric) · Unladen Weight (kg, integer) · Maximum Laden Weight (kg, integer) · Height (m, 2 dp) · Battery Model. All optional.

### 3.5 Financial Data — own only (MOVE-669, 799, 800)

Insurance Provider · Insurance Policy Number · Insurance Policy Expiry Date (no past date) · Open Market Value · Quota Premium Price · Vehicle Tax · Insurance Premium (amount + payment plan per month / per year, default per year) · all money in $ with 2 dp and thousands separators ($1,111,111.00). All C / A. Since MOVE-800 everyone with "view vehicle" sees this section (no separate financial permission).

### 3.6 Documents and images (MOVE-600, 601)

| Document | Own C / A | Sub-con C / A | Edit rules |
|---|---|---|---|
| Log Card | C / A | o / A | Pending info / rejected: replace only; Approved: cannot remove or replace |
| Inspection Certificate | C / A | o / A | replace only (any approval status) |
| Road Tax | o / o | o / o | replace only |
| Others (name typed in) | o / o | o / o | add / remove freely |

PDF; size limit was left open in the ticket ("1 or 2 MB"). Images: multiple, optional, add/remove; limit suggested 2 MB. Log Card OCR auto-fill is a stretch goal.

## 4. Duplicate prevention (net, MOVE-828 overrides 600/601/798)

Checked against all **active and suspended** vehicles (own + sub-con):
- Chassis Number duplicate → **"An existing vehicle has the same Chassis Number. To proceed with saving, deactivate existing vehicle, or check that above input is correct."**
- Licence Plate duplicate → **"An existing vehicle has the same Vehicle Licence Plate. To proceed with saving, deactivate existing vehicle, or check that above input is correct."**
- Either → cannot save. Sub-con with blank chassis number is allowed (chassis optional). Deactivated vehicles do not block re-use.

## 5. Create / edit / save (MOVE-600, 601)

- Buttons: **Save without approval** (all C fields filled) · **Send for approval** (all A fields filled; can skip the save step) · **Cancel** (nothing saved; same for close/refresh/back).
- Result statuses on create: Vehicle Status **Active** (or **Suspended** if any [xx] is expired, §7) + Approval Status **Pending Information** (save) or **Pending Approval** (send).
- Edit allowed when Vehicle Status ≠ Deactivated **and** Approval Status ≠ Pending Approval.
  - Pending Information / Rejected → save without approval or send for approval.
  - Approved → just **Save** (approve-flow fields required); never needs re-approval.
- Not editable: Fleet Owner of own vehicle; Chassis Number once Approved.
- Saving with an expired [xx] shows a confirm modal (§7). Edits propagate to every module that shows the vehicle.
- Permissions: "create own vehicle" (Fleet Owner = tenant; in practice HR/accounting), "create sub-contractor vehicle" (implies "create sub-contractor driver"), "edit vehicle" (anyone who can create can edit).

## 6. Approve / reject (MOVE-670)

- Allowed when Approval Status = Pending Approval and Vehicle Status = Active or Suspended. From drawer or page.
- **The creator cannot approve their own vehicle**, even with "approve vehicle".
- Approve modal: "Approve [vehicle]" — "Once approved, you will be able to continue processing payments to [fleet owner]. To proceed, please select [action]." If an [xx] is expired, adds: "However, as [vehicle] has an expired [xx], vehicle will remain as suspended after approving. You will not be able to assign trips to [vehicle] until it has a valid [xx]."
- Reject modal: reason **required** — "Payments for [fleet owner] will not be processed until [vehicle] is approved. To proceed, please provide the reason for rejection below." Reason shows on drawer/page while Rejected.
- Approval has no effect on Vehicle Status. Approved is final.

## 7. Expiry fields and automatic suspension (MOVE-780, 782, 790, 792)

| [xx] input | Tag | Vehicle Status | Reason for Suspension |
|---|---|---|---|
| Pending information (road tax, fire extinguisher only) | Pending | Active (cannot send for approval) | – |
| Today or future | Valid | Active | – |
| Past date, or date passes | Expired | **Suspended (automatic)** | auto "expired road tax" etc.; several concatenated: "expired road tax, expired fire extinguisher" |

- Save prompt: header "Save [vehicle]", body "As [vehicle] has an expired [xx] (and [xx]), vehicle will automatically be suspended after saving. You will not be able to assign trips to [vehicle] until it has a valid [xx]. To proceed, please select [action]."
- Editing the date back to valid removes the "expired [xx]" reason and **auto-unsuspends** if every [xx] is valid, all fleet owners are active and the only suspension reason was expiry.
- Why approve an expired vehicle: so sub-con payments for completed trips can still be processed.

## 8. Suspend / unsuspend / deactivate (MOVE-602, 603, 604, 828)

| Action | Allowed when | Flow | Result |
|---|---|---|---|
| Auto-suspend | **all** fleet owners suspended and vehicle Active; or an [xx] expired | – | Suspended; no reason (fleet owner case) or "expired [xx]"; history user = whoever suspended the sub-con |
| Manual suspend | Vehicle Active, fleet owner active | If assigned to active trips → "Unable to Suspend [vehicle]" with a link to those trips (filtered daily schedule). Else modal "Suspend [vehicle]" with **required reason** | Suspended; reason shown while suspended; fleet owner and driver statuses unchanged |
| Auto-unsuspend | the suspended fleet owner becomes active **and** all other owners active **and** all [xx] valid **and** it was auto-suspended (no manual reason) | – | Active |
| Manual unsuspend | Suspended, all owners active, all [xx] valid | Confirm "Unsuspend [vehicle]" — "Once unsuspended, you will be able to assign trips to [vehicle] again." | Active |
| Auto-deactivate | **all** fleet owners deactivated, vehicle Active/Suspended | – | Deactivated |
| Manual deactivate | Active or Suspended | Same active-trip check ("Unable to Deactivate …"); else "Deactivate [vehicle]" with **required reason** and warning that it cannot be reactivated | Deactivated **forever**; reason + Deactivated On/By shown permanently; no edit |

A suspended vehicle can still be edited and approved, but cannot get new trips. Permissions: "suspend vehicle", "unsuspend vehicle", "deactivate vehicle" (each implies edit).

## 9. Listing (MOVE-605 + 797 + 828) and highlights (MOVE-607 + 789)

- Columns (current, MOVE-797): **Vehicle Licence Plate** (frozen left) · Fleet Owner (name + sub-con number below; several owners comma-separated) · Driver (name + number below; link to driver page, new tab) · Passenger Capacity · Remarks ("-") · Vehicle Status · Approval Status · Last Updated (default sort, newest first) · Updated By. Vehicle Code and Vehicle Type columns removed. All columns sortable; multi-owner rows sort by the first owner.
- Search: licence plate, fleet owner. Filters: fleet owner, driver (multi, auto-complete), passenger capacity (number range), vehicle status, approval status, last updated on (date range).
- Row actions: View (always) · Edit (status Active/Suspended and approval ≠ Pending Approval). "Create vehicle" button for create permissions; design note suggests a split button "Own vehicle" / "Sub-contractor vehicle".
- Highlights (active + suspended only, quick filters that override other filters): **Pending Information · Pending Approval · Rejected · Unassigned** (own vehicles with no driver or a deactivated driver) **· Fire Extinguisher Expiring ≤ 30 days · Certificate/Permit Expiring ≤ 30 days** (VPC, permits, COE, insurance; includes already expired) **· Road Tax Expiring ≤ 30 days**. Hide zero-count cards behind "see more" is allowed.

## 10. Details drawer / page (MOVE-606)

Sections per §2; files; status tags; Reason for Suspension / Rejection / Deactivation when applicable; Deactivated On/By. Actions:

| Action | Shown when | Permission |
|---|---|---|
| Edit | Active/Suspended and approval Pending Info / Rejected / Approved | edit vehicle |
| Approve / Reject | approval Pending Approval, Active/Suspended | approve vehicle, not the creator |
| Suspend | Active and fleet owner active | suspend vehicle |
| Unsuspend | Suspended and fleet owner active | unsuspend vehicle |
| Deactivate | Active/Suspended and fleet owner active/suspended | deactivate vehicle |
| View change history | always | view vehicle |

## 11. Change history (MOVE-1700, replaces 649)

Columns: Updated On · Updated By · Edit type · Field edited · Previous · New. Edit types: Create (Vehicle Status) · Send for approval (Approval Status) · Approve · Reject (+ reason) · Edit [field] (one row per field) · Upload / Remove document · Upload / Remove image · Suspend (+ reason) · Unsuspend · Deactivate (+ reason). Auto actions are logged under the user who triggered them on the sub-con. Search previous/new; filters user, edit type, field edited, date range. Cancelled edits are not logged.

## 12. Permissions summary

view vehicle (base; single permission since MOVE-800) · create own vehicle · create sub-contractor vehicle · edit vehicle · approve vehicle · suspend vehicle · unsuspend vehicle · deactivate vehicle. Master & Junior System Admin: all.

## 13. Negative cases (test checklist)

| # | Case | Expected |
|---|---|---|
| F-N1 | Open create page, type in any field before Fleet Owner | All fields disabled |
| F-N2 | Own vehicle, chassis 16 chars | Error; other fields stay disabled |
| F-N3 | Chassis or licence plate already used by an active/suspended vehicle | Duplicate error text (§4); cannot save |
| F-N4 | Same plate as a **deactivated** vehicle | Allowed |
| F-N5 | Sub-con vehicle with blank chassis | Allowed |
| F-N6 | Passenger capacity 100 / 12.5 | Rejected (integer, 2 digits) |
| F-N7 | Remarks 101 chars | Blocked at 100 |
| F-N8 | On-board unit 9 digits or letters | Error (exactly 10 digits) |
| F-N9 | Purchase / registration / manufacturing year in the future | Not selectable |
| F-N10 | COE / VPC / permit / insurance expiry in the past | Not selectable |
| F-N11 | Road tax = pending information, send for approval | Blocked (pending not accepted for approve flow) |
| F-N12 | Save with road tax in the past | "Save [vehicle]" warning; vehicle saved as Suspended, reason "expired road tax" |
| F-N13 | Sub-con send for approval without bus check ticked / safety belt unticked | Blocked |
| F-N14 | Edit a vehicle in Pending Approval or Deactivated | Edit not available |
| F-N15 | Edit chassis number of an Approved vehicle | Disabled |
| F-N16 | Edit own vehicle's fleet owner | Disabled |
| F-N17 | Save vehicle whose default driver is now suspended | Cannot save; prompt to change/remove driver |
| F-N18 | Remove Log Card of an Approved vehicle | Not allowed (no remove, no replace) |
| F-N19 | Creator approves own vehicle | Approve not available |
| F-N20 | Reject without reason | Cannot confirm |
| F-N21 | Suspend a vehicle with active trips | "Unable to Suspend …" with trip link; no confirm |
| F-N22 | Suspend without reason | Cannot confirm |
| F-N23 | Unsuspend while an [xx] is expired, or fleet owner suspended | Unsuspend not available |
| F-N24 | Sub-con A suspended, vehicle also owned by active sub-con B | Vehicle **not** auto-suspended |
| F-N25 | Sub-con reactivated, vehicle was manually suspended | Stays suspended |
| F-N26 | Deactivate, then try reactivate / edit | No action exists |
| F-N27 | Deactivated vehicle in highlights | Not counted |
| F-N28 | Own vehicle form shows Certificates/Specs/Financial; sub-con form | Sub-con never shows those sections |

## 14. Open questions

1. Document and image size limits (ticket says "1 (or 2?) MB" / "2 MB?").
2. Vehicle Code: removed vs hidden — modal copy still says "[vehicle code]"; current copy should use the licence plate.
3. MOVE-649 (old change-history spec, "[x]") vs MOVE-1700 — 1700 is the one built.
4. Unassigned highlight test cases mention "driver on approved leave"; the business rule only says blank or deactivated driver.
