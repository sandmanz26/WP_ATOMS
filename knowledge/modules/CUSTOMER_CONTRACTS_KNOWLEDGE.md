# Customer Contracts (WLA Sales) — knowledge base

Epic **MOVE-2397** "WLA: Sales - Customer Contracts". Written for agents **without Jira access**. Source: full Jira read on 27 Dec 2026 (snapshot `MOVE2397_WLA_SALES_CUSTOMER_CONTRACTS_TICKETS.md`, 56 child tickets) plus the two Quotation tickets it depends on (MOVE-2399 create quotation overview, MOVE-2404 confirm quotation; epic MOVE-2396 "WLA: Sales - Quotations", not snapshotted). Sample data: `OPS_SALES_SAMPLE_DATA.md`. Related: `TRIPS_JIRA_RULES.md`. Figma: Contract (Sales Module) `DI6Y8jTq9WLobiR3dBhQhn`.

Copy keys (`Toaster: …`, `Tooltip: …`, `Modal: …`, `Info panel: …`) live in the Lark copy master list (not reachable here).

## 0. Ticket map

| Ticket | Topic | Status (27 Dec 2026) |
|---|---|---|
| MOVE-2579 | Auto-create contract from confirmed quotation | Ready for QA |
| MOVE-2580 | Edit – Basic Information (+ customer details, trip date clamp) | Ready for QA |
| MOVE-2581 | Edit – Price (trips, other charges, discount/surcharge, cancel trip) | Ready for QA |
| MOVE-2938 | Edit – Payment Details | Ready for QA |
| MOVE-2582 | Group contracts (create group) | Ready for QA |
| MOVE-2583 | Edit group | Ready for QA |
| MOVE-2584 | Add contract to existing group | Ready for QA |
| MOVE-3085 | Auto-set group status Inactive (backend only) | Ready for QA |
| MOVE-2585 / MOVE-2944 | Existing-invoice checks when grouping / joining | To Define (after Invoices module) |
| MOVE-2586 | Download contract PDF | Ready for QA |
| MOVE-2587 | Void contract | Ready for QA |
| MOVE-2588 | Listing | Ready for QA |
| MOVE-2589 | Details drawer | Ready for QA |
| MOVE-2593 | Details page | Ready for QA |
| MOVE-2590 | Price change history | Ready for QA |
| MOVE-2591 | Highlights | Ready for QA |
| MOVE-2592 / MOVE-3990 | Change history / redo | Ready for QA |
| MOVE-3768 | QA: Trip – Quotation – Contract integration | Done |

## 1. Where contracts come from (Quotation → Contract → Trips)

- Contracts are **never created manually**. Confirming a quotation (MOVE-2404) creates, in one go: the **customer contract**, its **trips** (term / ad-hoc only, see Trips KB §5) and, if the customer was new, a **customer** with status "pending information".
- Confirm is enabled only when the quotation is Draft, every "optional to create, required to confirm" field is filled, and **every route linked to its trips is Approved**. The confirm modal asks for **Invoice Generation Date** and **Invoice Date** (both required).
- Quotation types (MOVE-2399):

| | Term Booking | Ad-hoc Booking | Others |
|---|---|---|---|
| Booking type | Term | Ad-hoc | `-` |
| Price type | Per month / Per trip / Per day | Per trip / Per day / Lump sum | Per month / Once-off |
| Contract end date | optional | **required** | optional |
| Trips | ≥1 required (trip end optional) | ≥1 required (trip end required) | not allowed |
| Other charges | optional | optional | ≥1 required |
| Discount / surcharge | recurring monthly | once-off on final invoice | per month → recurring; once-off → once |
| Total label | Actual Total for 1st Full Month of Service | Total Quotation (Contract) Value | per month → Actual Total…; once-off → Total … Value |
| Invoice generation schedule | **recurring monthly** (day 1–28 dropdown) | **once-off** (date picker, after contract end or today, whichever later) | per month → recurring; once-off → once-off |
| Invoice date | dropdown 1–28 | date picker (after contract end) | follows price type |

- Other numbering: quotation **QT-YYYY-DDDHHMMSS**; contract **CC-YYYY-DDDHHMMSS** (YYYY year, DDD day of year 001–366, HHMMSS time of creation). Contract no. ≠ quotation no.

## 2. Contract fields (auto-created, MOVE-2579)

- Basic: Contract No., Status, Contract Title, Booking Type, Price Type, Contract Start / End Date, Contract Remarks, Source Quotation (link), Contract Group (blank by default).
- Price summary: Sub-total (= trips + other charges), Discount ($ or % of sub-total), Surcharge ($ or %), **GST 9%** of (sub-total − discount + surcharge) when the billing company is GST-registered (else $0; rate hard-coded until tenant settings), Actual Total for 1st Full Month of Service **or** Total Contract Value.
- Customer: Customer Code, Company Name, Address, PIC Name, PIC Contact Number, PIC Email.
- Trips table (term/ad-hoc): Trip Type, Start Date, End Date, Start Time, Capacity, Active Days (ADR summary text), Trip Description, Trip Price (hidden when price type per day / lump sum), Trip Status, actions View / Edit. A contract can have many trips (none for "Others").
- Other charges: Item Description, Quantity, Unit Price, Amount (= qty × unit price), Item Remarks.
- Payment: Billing Company (hard-coded options Westpoint Transit / Coach / Tours / Rapid), Account Payable (DBS / UOB / OCBC), Invoice Generation Date, Invoice Date, Payment Terms, Termination Notice (days; default 30; not 0).
- Additional: Created On/By (= quotation confirmed on/by; change history shows creator "system"), Last Updated On/By, Voided On/By/Reason.

## 3. Contract statuses

| Status | Rule |
|---|---|
| Upcoming | start date not passed |
| Active | start passed, end not passed (or no end date) |
| Ending | **term only**: from 14 days before end date |
| Ended | end date passed |
| Voided | manual void of an Upcoming contract |

Edit (basic / price / payment) allowed only in **Upcoming / Active / Ending**; Ended and Voided are read-only (buttons disabled with tooltip).

## 4. Listing, highlights, drawer, page, download

- **Listing** (MOVE-2588): Contract No. · Customer Code · Contract Group ("-") · Booking Type (Term / Ad-hoc / -) · Contract Title (wraps) · Contract Period ("1 Jan 2026 - 31 Dec 2026" or "1 Jan 2026 - *no end date*") · Price (tooltip: actual total for full month or total contract value) · Created By · Status · Last Updated On. Default sort last updated desc; alpha sort contract no., customer code, booking type, title, status, created by; date sort contract period (start), last updated. Search "Search Customer Contracts" (contract no., title). Filters: customer code, booking type, **contract period** (overlap: shows contracts whose period intersects the range), contract group, created by (sales staff), status, last updated on. Primary CTA "Group contracts".
- **Highlights** (MOVE-2591, quick filters overriding others): Upcoming (count status upcoming) · Ending (Next 14 Days) (term only).
- **Drawer** (MOVE-2589): header contract no. + status; title, customer code, booking type, price, period, group (name + effective month sub-text for recurring; name only for once-off), remarks; trips summary (Trip Type, Start Time, Capacity, Description; 5 per page; hidden when booking type "-"); other charges summary (Description, Quantity; 5 per page; hidden when none); additional info.
- **Page** (MOVE-2593): section tabs; full basic info incl. price type; price summary; customer details; trips table (no pagination, sort by start date/time); other charges (no pagination, sort by description); payment details (invoice dates shown as "5th of the month" or a date; termination "30 days"); **price change history** table ("Contract does not have any price changes" when empty); additional info.
- **Actions** (drawer & page): Return to listing (keeps filters) · Edit ▾ Basic Information / Price / Payment Details (status upcoming/active/ending; "edit customer contract") · Edit ▾ Group (contract in a group **and** status upcoming/active/ending **and** group active; "group customer contracts") · Join Existing Group (not in a group **and** not voided) · Download · View change history · View price change history (drawer; page shows the table inline) · Void (upcoming only).
- **Download** (MOVE-2586): PDF, file name `[Customer Code]_[Contract Number]_[Current Month]`; tenant logo, billing company, company contact block (dummy UEN), To (company + address), Attn (PIC), contract number, From (created by), title, effective date (period), trip details / other charges / discount / surcharge rows hidden when empty, GST 9%, Total or Actual Total for 1st Full Month (by booking/price type), remarks, T&C. Permission "view customer contract".

## 5. Edit – Basic Information (MOVE-2580)

- Header "Edit [Contract No.] - Basic Information". Editable: **Contract Start Date** (only if not yet passed), **Contract End Date**, **Contract Remarks**, **Customer Code** (only if the contract is **not in a group**; changes company name, address, PIC options, and auto-updates the customer code on all its trips), **PIC Name** (contact & email follow). Disabled: title, booking type, price type, group, source quotation, company name, address, PIC contact/email. Trips, other charges, discount/surcharge, payment details are view-only here.
- **Trip date clamp on save**: if any trip falls outside the new contract period → modal `Modal: update trip period` with table Trip Description · Current Trip Period · Update Trip Period. Confirm → trip start = contract start when earlier; trip end = contract end when later **or blank**; change logged on the trip by "system". Cancel → stay on page, nothing saved.
- **Invalid clamp**: if clamping makes a trip end before its start (e.g. contract end moved to 4 Aug while trip 2 runs 6–10 Aug) → after Confirm show **"Unable to save edits due to invalid trip date."**; nothing saved; modal closes; stay on page.
- Save → listing + `Toaster: save edits successfully`; missing required → `Toaster: unable to save edits`.
- How to change trips instead: edit a trip via the contract page trip row; cancel a trip via Edit – Price; add a trip only via a **new quotation**.

## 6. Edit – Price (MOVE-2581) and price change history (MOVE-2590)

- Header "Edit [Contract No.] - Price". Editable: trip prices or sub-total, other charges (description, quantity, unit price, remarks; amount read-only), discount/surcharge and reasons. Summary fields recalculate live.
  - **Trip Price column** editable (sticky right) for: term + per month / per trip; ad-hoc + per trip.
  - **Sub-total (Trips)** editable instead for: term + per day; ad-hoc + per day / lump sum.
- Trip row actions: View (new tab); **Cancel** only when today < trip start **and** trip status upcoming → trip status Cancelled (stays on contract, excluded from invoice). Removing an other-charge item = set its price to $0; adding = new "Others" quotation.
- Save opens a modal: **Edit Effective Date** (required; ≥ contract start and ≥ today, whichever later; ≤ contract end; default today) + **Reason for Price Change** (required, ≤120). Confirm → listing, toaster, row(s) in price change history, **pro-rated** invoice from the effective date. Cancel modal → stay on edit page.
- Price change history: one row per edit type per effective date — Edit Effective Date · Edit Type (Trips / Other charges / Discount / Surcharge) · Edit Made ("[$100.00] One-way from Sentosa to Airport T2", "[$1,000.00] Sub-total (Trips)", "[1 qty * $50.00] Packet Drinks", "[$100.00] Contract Renewal Discount", "[$80.00] Fuel surcharge"; missing reason "-") · Reason (merged per save) · Added By (name + date/time). Sort by effective date desc, then added time desc; no manual sort.

## 7. Edit – Payment Details (MOVE-2938)

Modal; all fields required. Billing Company and Account Payable disabled (from customer). Invoice Generation Date, Invoice Date, Payment Terms editable **only if not in a group** (else disabled with tooltip; the group owns them). Termination Notice editable. New values apply **from the next invoice**: e.g. generation day 5 → 15 changed on 2 Apr = April invoice on 15 Apr; changed on 6 Apr (April already generated on 5 Apr) = next invoice 15 May. Save keeps you on drawer/page with toaster; change history row.

## 8. Contract groups (MOVE-2582, 2583, 2584, 3085, 2585, 2944)

Purpose: one merged invoice for several contracts of the same customer. Contracts stay individual (view, edit, download separately).

**Invoice generation schedule** of a contract: recurring monthly = term (any price type) or "-" per month; once-off = ad-hoc (any) or "-" once-off.

### 8.1 Create group (listing → "Group contracts" mode)

- Checkboxes appear; filter button hidden; Group / Cancel. No permission → `Toaster: no permission to group contracts`.
- Selection must pass (else error toaster, modal does not open): **same customer code** · **same invoice generation schedule** · **no voided contract** · **no contract already in a group** (a contract can belong to one group only).
- Modal: Group Name (required, ≤50) · Effective Month (month/year; required; **hidden for once-off**; first month included in the group invoice) · Invoice Generation Date · Invoice Date · Payment Terms (types follow the schedule; once-off dates must be after the latest contract end date or today, whichever later).
- Recurring: first invoice generation date (effective month + day) must not be in the past → `Toaster: first invoice generation date is past date` (e.g. today 27 Apr 2026, Apr 2026 + day 20 = 20 Apr → rejected).
- Success → modal closes, toaster, group status Active, members' group/invoice dates/payment terms overwritten. A member that has not started yet still joins (its amount is $0 until it starts).

### 8.2 Edit group

Only if the contract is in a group, group active, contract status upcoming/active/ending. Header "Edit [Group Name]". Group name (≤50), customer code and schedule read-only, invoice generation date / invoice date / payment terms (from next invoice), members table (Contract no., title, period, status, effective month [hidden for once-off], View / **Remove** → removed from next invoice; its own payment details stay as they were), removed table (… + Ungrouped date).

### 8.3 Join existing group

From drawer/page "Join Existing Group" (contract not in a group, not voided). Dropdown "Existing Groups" filtered to the same customer code, same schedule, **active groups only**. Read-only invoice details and current members.
- Recurring: if this month's group invoice date has **passed** → info panel, joins **next month** (click Save twice); if in the future → joins **this month**.
- Once-off: only if contract end date < group invoice generation date, else `Toaster: unable to join group` + field error.
- Nothing selected → `Toaster: unable to join group` + "did not select group" error.

### 8.4 Group inactive (backend, MOVE-3085)

Recurring: all members Ended and on/after the last invoice date → Inactive. Once-off: on/after invoice generation date → Inactive. Not shown in UI; blocks Edit Group and Join.

### 8.5 After the Invoices module (MOVE-2585 / 2944, not built)

Existing individual invoices for the effective month: Draft/Open/Overdue → warning, voided and replaced by the group invoice (save twice); **Paid/Partially paid → creating a group is blocked**; when joining, a paid invoice means the contract joins from **next month**. Until then the system assumes no existing invoices.

## 9. Void contract (MOVE-2587)

Only status **Upcoming**. Modal with required reason (≤120). Confirm → status Voided, Voided On/By/Reason shown, contract read-only, toaster; **all its trips → Cancelled and unassigned** (and any linked sub-con contract auto-voided); cancelled unassigned trips disappear from the daily schedule. Cancel/X/outside click → still Upcoming. Permission "void customer contract".

## 10. Change history (MOVE-2592 / 3990)

Non-price edits only (prices live in price change history). Rows: Create (updated by "system", time = quotation confirmation) · Edit [field] (one row per field; grouping actions log Contract Group, Invoice Generation Date, Invoice Date, Payment Terms) · Void Contract (contract status). Search previous/new input; filters user, edit type, field edited, date range.

## 11. Permissions

view customer contract(s) (base) · edit customer contract (basic, price, payment, create group, join group per some tickets) · group customer contracts (edit group / join per drawer table) · void customer contract. Master & Junior System Admin: all. Note the tickets disagree on which permission covers grouping ("edit customer contract" in MOVE-2582/2584 vs "group customer contracts" in the drawer/page action tables) — flag it.

## 12. Negative cases and edge cases (test checklist)

| # | Case | Expected |
|---|---|---|
| C-N1 | Edit an Ended or Voided contract | Edit options disabled with tooltip |
| C-N2 | Change contract start date after it passed | Field disabled |
| C-N3 | Change customer code of a grouped contract | Field disabled |
| C-N4 | Contract end moved before a trip's start | Clamp produces end < start → "Unable to save edits due to invalid trip date." nothing saved |
| C-N5 | Contract end shortened; trip has no end date | Trip end set to contract end (after confirm) |
| C-N6 | Cancel on the trip-clamp modal | Stay on page; nothing saved |
| C-N7 | Edit price: trip price column on ad-hoc lump-sum | Not shown; edit Sub-total (Trips) instead |
| C-N8 | Cancel a trip that already started / not upcoming | Cancel action hidden/disabled |
| C-N9 | Price edit effective date in the past or after contract end | Not selectable |
| C-N10 | Price edit without reason / reason 121 chars | Cannot save / blocked |
| C-N11 | Other charge quantity 0 | Rejected (unit price 0 allowed) |
| C-N12 | Payment details invoice fields on grouped contract | Disabled with tooltip |
| C-N13 | Termination notice 0 | Rejected |
| C-N14 | Group contracts with different customer codes | `Toaster: unable to group contracts - different customer code` |
| C-N15 | Group a term contract with an ad-hoc contract | Different schedule toaster |
| C-N16 | Group including a voided contract | `…contract voided` toaster |
| C-N17 | Group including a contract already grouped | `…contract in existing group` toaster |
| C-N18 | Group name empty / 51 chars | Required / blocked at 50 |
| C-N19 | Recurring group whose first invoice date is past | `Toaster: first invoice generation date is past date` |
| C-N20 | Once-off group invoice date before latest member end | Not selectable |
| C-N21 | Join group with different customer code / schedule / inactive group | Group not listed |
| C-N22 | Join once-off group when contract ends after group invoice date | `Toaster: unable to join group` |
| C-N23 | Join with no group selected | `Toaster: unable to join group` + field error |
| C-N24 | Join recurring group after this month's invoice date | Info panel; joins next month after second Save |
| C-N25 | Edit group of an inactive group / contract not in a group | Edit Group disabled |
| C-N26 | Void an Active contract | Void disabled (upcoming only) |
| C-N27 | Void without reason | `Toaster: unable to void contract` |
| C-N28 | Confirm quotation whose trip route is not Approved | Confirm disabled |
| C-N29 | Ad-hoc quotation without contract end / trip end | Cannot confirm |
| C-N30 | User without grouping permission clicks "Group contracts" | `Toaster: no permission to group contracts` |
| C-N31 | (Future) group when a member's month invoice is Paid | Blocked (MOVE-2585) |

## 13. Open questions

1. Which permission governs grouping / joining ("edit customer contract" vs "group customer contracts").
2. Payment-details example in MOVE-2938/2583 shows "next invoice on 15 May … invoice date 20 Apr" — probably a typo for 20 May.
3. Effective month vs contracts that start after it (allowed, amount $0 until start) — confirm that invoices show a $0 line.

## Details page, looks per section (28 Dec 2026)

- Parts in `src/components/contracts/conmix/`: `sectionlooks.tsx` (Basic Information, Contract Remarks, Customer Details, Payment Details), `chargelooks.tsx` (Other Charges, shared with the drawer), `pricesum.tsx` (`priceSum`), `pricelog.tsx` (`priceLog`). The older parts `price` and `history` only keep their place in the address.
- Price Change History is a table by default in every design (user). UAT records only the new amount: "Before" is the previous recorded change of the same item, "-" for an item's first change. "Difference" is the only number worked out here.
- Price edits come from one source, `priceEdits` in `view.ts`, for the table and for the count.
- A table that combines or drops columns must also offer all of them (theme part `tcols`, `detailmix/AllCols.tsx`; user: "km boleh rekap tp km harus berikan jika tidak rekap"). With all columns, what the trips share is a column too, not a line above.
- "As Basic Information" gives a section of fields the same grid as Basic Information (`AsBasic`): it follows the theme's Detail look and "Empty fields". Page parts `contact`, `payment` and `record`; `record: basic` wins over the theme's Additional Information look. Empty fields shown there are not named again under Additional Information.
- A table the user picked is never replaced by rows. In a box narrower than the page it gets `tight`: fewer columns, the other values below the name (user: "kenapa bisa ada table sudah di set tapi kok tidak berubah ?").
- Edit in the sections is a choice (page part `edits`, default `none`; user: "jadikan varian saja"). Trips, Other Charges and Price Summary share the Edit Price page, so `page` gives one button for the three, `all` one each. No button for Customer Details (not edited on a contract), history and Additional Information, and none on an Ended or Voided contract, where the header's Edit is off too. New section buttons go in `SecDef.actions`, not `extra`, or the theme's "Section title" does not reach them.

## Trips in tabs by Trip Type (29 Dec 2026)

Looks `ktab`, `kall`, `kcard` of the Trips section (`conmix/tripviews.tsx`, `TypeTabs`), drawer and page. Always the underline tab. The type is said by the tab only; "All first" keeps the Trip Type column in its first tab. One trip type: no tabs. What all trips share still stands above the tabs.

**Price Summary, 29 Dec 2026 (user):** no text below Discount, Surcharge or any other line, in any look. A percentage is part of the label. Do not bring the reasons back here; they are under Edit. This replaces the earlier rule "with their reason".

## Trip Status and Actions on the details page (29 Dec 2026)

`conmix/tripacts.tsx`. MOVE-2593: View opens the trip details page in a new tab, Edit the edit trip page in the same tab. A new Trips look must show both: a table through its last columns, a list through `TripName`. Drawer: none (UAT). Edit is not tied to the contract's status, the ticket names no such rule. Sample contracts are not in the Trips module by number, so their buttons open a sample trip of the same type (`linked`). Trip Price is left out where the price is per day or a lump sum (`priced` in `parts.tsx`). Not built: Cancel and View on the trip rows of the Edit Price page.

**Default page layout, 29 Dec 2026 (user):** Bento grid for `style=default`, this module only (`laidOut` in `conmix/mix.ts`). A layout picked by hand or a version v2 to v6 still wins. Default 2 keeps Info on right.

**Details page Default map, 30 Dec 2026 (user):** `start.default` of `BOXES` in `conmix/bento.tsx`, 6 | 3 | 3. The middle cell is Contract Remarks, which stands in Basic Information by default; the empty cell gives its width away, so the page shows 8 and 4. If remarks get a box of their own, three columns appear.

## Contract drawer in Figma (30 Dec 2026)

**31 Dec 2026: the parts named below were moved, renamed and partly merged. Current names and ids: FIGMA_SECTION_COMPONENTS.md.** The state frames are the same.

File "Untitled" `p1VutRj3s8FIbt2oJ7r7C8`, section `23:54844`. The agreed drawer (slot Default), built from the running app at 600 px. Local parts are in `24:54894` inside that section; `Drawer Section` `23:54846` and `Drawer Shell` `23:54855` are shared by drawers (section `23:54845`). Restore points: "Before Incident and Contract drawers (30 Dec 2026)", "Customer Contract drawer with its states (30 Dec 2026)".

| State | Node |
|---|---|
| Normal (Active) | `26:65637` |
| All trips shown / Many trips (24) | `26:69061` / `26:69653` |
| One trip, in a group / No trips | `26:71298` / `26:72101` |
| Upcoming / Ending / Ended | `26:72691` / `26:73494` / `26:74084` |
| Voided, with the reason line | `26:74820` |
| No price / No end date | `26:75623` / `26:76215` |
| Long text / Little data / A lot of data | `26:76805` / `26:77675` / `26:78267` |
| Actions menu open: Active / Upcoming | `26:79830` / `26:80433` |
| Edit menu open: Active / Ended | `26:81278` / `26:81906` |
| Price hint | `26:79202` |
| Scrolled (800 high) | `26:82680` |

**Not in the app drawer, so not drawn:** Price Summary, Other Charges, charges and discount, payment and billing, customer contact, price history (details page only, named in the last line); trip Actions and Trip Status in the trips table (details page only); tabs, collapsible sections, loading.

**Parts.** Stack: `Contract / Body` `26:65364`. Sections: `Contract / Basic Information` `26:65089`, `Contract / Trips` `26:65121`, `Contract / Additional Information` `26:65347`, `Contract / Footer Note` `25:63351`. Header: `Contract / Header` `26:64805` (Contract Status; Show Void Notice), `Contract / Header, Scrolled` `26:79137`, `Contract / Key Facts` `26:64806`, `Contract / Key Fact` `25:63249` (Show Hint), `Contract / Split Button` `25:62968` (State). Overlays: `Contract / Actions Menu` `25:63126`, `Contract / Edit Menu` `25:63248`, `Contract / Price Hint` `26:79197`. Content: `Contract / Basic Fields` `25:63310`, `Contract / Change Fields` `25:63334`, `Contract / Trips Content` `26:64871`, `Contract / All Trips Line` `25:63343`, `Contract / Trips Table` `25:64669` (Columns, Show Row 2 to 5), `Contract / Trips Table Header` `24:55377`, `Contract / Trips Table Row` `24:55574` (COMPASS cells). Reused: Field Pair from the Trips drawer; Button, Tag, Dropdown item, Tooltip, table cells and icons from COMPASS.

**How to change the structure.**
- Order of sections in all drawers: move the section inside `Contract / Body`. Tested: Trips moved to the top, four states followed with the same texts and heights, then moved back.
- Hide a section in one drawer: its Show property on the Body instance. In all drawers: the default of that property in `Contract / Body` (drawers where it was set by hand keep their own value).
- What is inside a section: edit the content component (Basic Fields, Trips Content, Change Fields).
- New section: a component with a `Drawer Section` inside, its content component in the slot, then one instance in `Contract / Body`.
- Card look: `Drawer Section`. Width, background, side space: `Drawer Shell`. Both also change the Incident drawer.
- New columns in the trips table: a new Columns variant in Header, Row and Table. No comma in a variant value: Figma then reports an error on the whole set.

**Differences from the app.** Heights are the same in every state compared, except Voided (924, app about 923). Fictional names in place of the app's sample people; one contract group renamed. Edit is 69 wide (app 66) and its arrow is the larger COMPASS icon; the three dots and the X are lighter. The menus are 200 and 144 wide (app 198 and 142). The line between Contract Period and Price stands at 353 in every state; in the app it moves up to 20 px with the text. The price hint is solid black (app: see-through dark grey). One column set is not drawn: a single trip with Active Days as a column (contract 8).

**Subtitle (30 Dec 2026, user).** The contract title under the number can be hidden (Theme > Title row > Subtitle). It then stands as Contract Title, first field of Basic Information, in drawer and page. The drawer's "Also on the details page" line can be hidden too (Theme > Sections).

**Sub-total rows (30 Dec 2026, product list and MOVE-2593).** On the details page Trips and Other Charges end with "Sub-total (Trips)" and "Sub-total (Other Charges)" when the price type is Lump Sum: there the Trip Price column is hidden, so the amount was only in Price Summary. The sum is of all rows, also when the table shows one page. A table has it as its last row, other looks as a line below; "With total" keeps its own. A contract without amounts has no row. Page part `subRow`; sample `data=lump`. MOVE-2593 wants no pagination in these two tables: "Pages in tables" > "All rows".

**Discount and Surcharge (31 Dec 2026, product list).** A section of its own on the details page gives the reasons (labels of the ticket: Reason for Discount, Reason for Surcharge). Only for contracts that have one. The reasons do not go back into Price Summary. Page parts `adjust` (look) and `adjustSum` (amount shown or not); sample `data=discount`.

**Where the reasons stand (31 Dec 2026, read from the tickets).** Reason for Discount and Reason for Surcharge: optional free text on Edit Price (MOVE-2581), view only on Edit Basic Information (MOVE-2580), part of Edit Made in the price history (MOVE-2590, "-" when empty). MOVE-2593 lists the amounts in Price Summary but no reason anywhere on the details page; the product list closes that gap with the section of its own. Not the same as Reason for Price Change, which is required and one per save. Other Charges has no reason field, only Item Remarks per item.

**Default of the details page (user, 31 Dec 2026).** Content in `starts.default` (`conmix/mix.ts`), bento map in `BOXES` (`conmix/bento.tsx`); only for the Default design, Default 2 keeps `base`. Values in CHANGELOG of that day.

**Correction (user, 31 Dec 2026).** Discount and Surcharge as a section holds the reasons only; the amounts stay in Price Summary. Beside the title Trips stands the total price, as beside Other Charges.
