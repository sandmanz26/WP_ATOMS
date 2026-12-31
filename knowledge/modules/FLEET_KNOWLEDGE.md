# Fleet (WLA: Operations - Fleet) knowledge base

Studied 10 Nov 2026, read-only. The user said: "pelajari file ini … tidak akan meminta kamu edit apapun … nanti saya akan minta kamu buat page di file ini yang menggunakan design system kita yang baru". Nothing was changed in Figma.

## 1. Where things are

- **Figma file:** "🚍 WLA: Operations - Fleet" `0wGJrFQ9M5p24utxxvlMY5`. It is a legacy file on the **old design system**: `Page Wireframes` instances, old side nav with Notifications, Operations > Fleet Owners / Fleets / Drivers.
- **Epic:** MOVE-125 "WLA: Operations - Fleet", Jira site `westpoint` (cloudId `e42e860c-a0bf-47e3-8f55-c39fb332b7c5`). Thumbnail: created 20 Jan 2025 by Daniel Roy, owner Brice Tan.
- **Later change requests:** epic MOVE-2543 "WLA: Change Requests". Mobile responsive: MOVE-2673 (under MOVE-2664, To Define Tasks).

## 2. Pages in the file

One page per ticket.

| Page id | Page | What is really on it |
|---|---|---|
| `0:1` | Thumbnail | Cover. Its quick links still point to Sub-contractor tickets (MOVE-562/577/578/579/580/583), a copy leftover. |
| `6002:10` | Project Info | Feature notes for approve / reject / suspend rules and the full create-field list (text `10024:135777`), plus a draft field grid `10036:57721`. |
| `10017:157404` | MOVE-600 Create Vehicle | **The only page with real Fleet work.** The template section `10017:157405` sits at the top. The real flows are below it, outside the section: Basic Information, Vehicle Equipment, Certificates & Permits, Specification, Financial Data, Document, Submit & Confirm, then listing / drawer frames (around y 25 000–38 000), then section `🧩 Component States` `10055:206705`. |
| `10030:135781` … `10021:345652` | MOVE-602/603/604/605/606/607/649/665–669/670/780/781/782 | **Placeholders.** Each has the same `User Flow` section, copied from the **Sub-contractor listing** flow (filter open/close steps). The screens show Sub-contractors, not vehicles. A stray "MOVE-604 Deactivate Vehicle" text sits on most pages. |
| `4001:8`, `4001:9`, `6002:30191` | Prototype page, Feedback, Research | Empty. |

**Reference frames that are real Fleet UI** (MOVE-600 page):
- Listing with highlights: `10046:148008`, `10091:254251`, `10099:370528`.
- Details drawer over the listing: `10092:261076`, e.g. "WES153R-PC1234X-SG" with Pending Information tags, Actions + Edit, sections Basic Information / In-Vehicle Equipment.

## 3. What the old design shows vs what the tickets say now

| Area | Old Figma | Current ticket | Use |
|---|---|---|---|
| Listing columns | Vehicle Code, Vehicle License Plate, Fleet Owner, Vehicle Type, Passenger Capacity, … | **MOVE-797:** drop Vehicle Code and Vehicle Type. Order: Vehicle Licence Plate (frozen left), Fleet Owner (+ number below), Driver (+ number; name links to driver details in a new tab), Passenger Capacity, Remarks ("-" if empty), Vehicle Status, Approval Status, Last Updated (default sort, newest first), Updated By | Ticket |
| Search / filter | Search "Search for Fleets…", date range, filter icon | **MOVE-797:** search by Licence Plate and Fleet Owner. Filters: Fleet Owner (multi + search), Driver (multi + search), Passenger Capacity (number range), Vehicle Status (multi), Approval Status (multi). Date range: Last Updated On | Ticket |
| Highlights | 5 cards: Pending information, Pending approval, Rejected, Unassigned, Certificate/Permit expiring ≤ 30 days | MOVE-607, plus MOVE-789 (Expiring Road Tax highlight) | Ticket + house rule: highlight cards → quick filters / tab counts (see `LESSONS_LEARNED.md`) |
| Create / Edit form | Multi-step tabs per section | **MOVE-2554 (CR, Done):** one page with sections and tab-like quick-access buttons that auto-scroll, like the Incidents module. Own vehicle: Basic Information, In-vehicle Equipment, Certificates & Permits, Specifications, Financial Data, Documents. Sub-con vehicle: Basic Information, In-vehicle Equipment, Documents. Edit uses the same layout. | Ticket |
| Fire extinguisher / road tax | Old fields | MOVE-2547, MOVE-782, MOVE-780 | Read the tickets before building |
| Statuses | Vehicle status: Active, Suspended (+ Deactivated); Approval: Pending Information, Pending Approval, Approved, Rejected | MOVE-602/603/604/670/792 | Ticket |

## 4. Ticket map (MOVE-125 children)

- **Done:**
  - 600 Create, 601 Edit, 602 Suspend, 603 Unsuspend, 604 Deactivate;
  - 605 Listing, 606 Details, 607 Highlights;
  - 665–669 field groups (667/668/669 shown only if Fleet Owner = tenant);
  - 670 Approve / Reject;
  - 780 Road Tax Expiry, 781 Bus Check Completion, 782 Fire Extinguisher, 783 First Aid Kit;
  - 789 Expiring Road Tax highlight, 790 Status tags for expiry fields, 792 Vehicle status logic from expiry fields;
  - 797 Listing columns / filters, 799 Field changes, 800 One view permission;
  - 828 More than one Fleet Owner per sub-con vehicle, 978 In-flow assign sub-con driver;
  - 1700 Change History (BE 2420), 1146 UAT bugs.
- **To Define Tasks / Icebox:**
  - 649 Vehicle Change History (old story);
  - 726 Custom listing view, 727 Type-to-search, 750 Customise highlight cards;
  - 751 Currency dropdown, 779 Diesel tag vs fuel type, 784, 786 (KIV), 787, 788;
  - 798 (to remove).
- **Rules from Project Info and the tickets:**
  - **Approve / reject:**
    - Only when approval status = Pending Approval and the vehicle is Active or Suspended.
    - Can be done from the details drawer or the details page.
    - Reject needs a reason.
    - Master and Junior System Admin can approve; staff cannot approve their own vehicle without a special permission.
  - **Suspend:**
    - Allowed when the sub-contractor and the vehicle are Active.
    - If the vehicle has active trips, the user must reassign them first.
    - A reason is required.
    - The change shows in Change History.

## 5. Plan agreed for the rebuild

Waiting for the user's go-ahead; see `CHANGELOG.md` Open items.
- Build in **this file**, on a new page, with COMPASS + ATOM business components (`COMPONENT_MAP.md` §A). Never with the old `Page Wireframes`.
- Follow the `code-to-figma` / Production documentation standard: rows per flow, flow labels, notes, and every state.
- **Open question:** does this file have the COMPASS and ATOM Business Component libraries enabled? Library imports timed out in the PD file. If they time out here, a starter frame must be pasted in from a Production file (the bridge sees one file per pairing).

## 6. COMPASS rebuild (26 Nov 2026)

The user asked for a side-by-side COMPASS page like Route Point Manager, then a pattern components section. **Decisions (user, 26 Nov):** NEW follows the latest tickets, with notes so readers can still see the old design; cover all tickets (NEW-only where no old frame exists). **Jira was not reachable in this session** (the westpoint cloud id was not granted), so §3–§4 of this file were the ticket source; every row note says so. Restore point: "Before Fleet COMPASS side-by-side page (26 Nov 2026)".

**Page** `🧭 Fleet — COMPASS side by side` `12014:293731` (placed before the MOVE-600 page). Same grammar as RPM: per row a bold title, grey notes, "🟢 NEW" label, NEW frames at row y + 260 with captions, OLD clones below (clones, the MOVE-600 page is untouched), blue arrows, plus a blue `Docs/Notes` (Big · Flow) "Old design vs ticket" box at the end of each NEW row.

**Templates (outside the sections, x −3000):** page shell `12014:294479` (COMPASS Side Navbar with Operations › Fleets active, BusCom-HeaderWrapper "Fleets", 6-card highlight grid) and the details drawer `12018:336061`. Clone them for new frames.

**Section 1 · Listing** `12015:304925`:

| Row | NEW | OLD clones |
|---|---|---|
| 1.1 View listing | Default `12015:304926` → scrolled right, plate frozen `12016:306306` | `12017:316042` |
| 1.2 Highlights | Pending Approval active `12016:306726` | `12017:317139` |
| 1.3 Date filter | Range applied `12016:307618` | `12017:318236`, `12017:319333`, `12017:320430` |
| 1.4 Filter | Filter open `12016:310839` → Vehicle Status = Suspended `12017:313286` | `12017:320434`, `12017:321531` |
| 1.5 Search | Result "PA24" `12017:314267`, no result `12017:315155` | `12017:322712`, `12017:323809`, `12017:324523` |

**Section 2 · Details** `12018:336274`: drawer per approval status, Pending Information `12018:336275`, Pending Approval `12018:336651`, Approved `12018:337027` (adds Approved On / By). OLD: `12018:338959`, `12018:340541`, `12018:342124`.

**How it was built:**
- Listing table: COMPASS `Table / Table cell` (Type=Text, Type=Tag) and `Header Item` (Sort=Yes), imported as single variants. MOVE-797 columns are wider than 1156, so the table is a frozen `Frozen column` (plate) + clipped `Scroll area`; "scrolled right" moves `Scroll content` to x −506.
- Highlights: the BusCom-HeaderWrapper grid holds only 3 cards, so its grid is hidden and a copy of its card frames (6 cards) sits below the header.
- Filter popover: the ATOM `Table Filter Dropdown` already has a `Sub-Module=Fleet` variant (Fleet Owner, Vehicle Type, Driver, Passenger Capacity min/max, Fleet Status, Approval Status). Placed as a frame-level instance; Vehicle Type hidden (MOVE-797), "Fleet Status" relabelled "Vehicle Status". The filter icon is the `Table Filter with Buttons` Fleet variant with `Active=True` and its built-in dropdown hidden (instance children can't be moved).
- Drawer: ATOM `BusCom-Detail Header Content` (View Type=Drawer) + COMPASS `Title` Level=5 section headings + hand-built label/value cells.

**Library import problems (important for the next session):**
- Imports work but are slow; some never return and then block every later *new* import in the same file (already-imported keys still resolve in seconds). Hung here: `Table / Table cell` as a full set (worked as a single variant after ~50 s), `Pagination`, `_Pagination` items, `Tag / Basic`, ATOM `Table Filter Dropdown 2.0`, ATOM `Drawers Template`.
- Workaround used: harvest nested main components from components already in the file (`getMainComponentAsync` on instances inside an imported set) and create instances from those. That gave Date Selector, Table Filter with Buttons (with Fleet variants), Tag / Status (ATOM set with business statuses), BusCom-Detail Header Content, Title, Select Menu, Dropdown Menu Item.
- **Hand-built because of the hung imports** (named "(hand-built …)"): table footer pagination (COMPASS Buttons), the no-result empty state (text only, no Empty / Image icon), drawer field cells (no Group Content Cell). Swap them for the real components once an import works (try a fresh Figma session).
- Screenshots: `figma_capture_screenshot` / `figma_take_screenshot` only target the active file, and the RPM file was pinned. Workaround: `exportAsync` + `figma.base64Encode` in `figma_execute` (the oversized result is saved to a file), decode it locally and read the image.

**Not done in phase 1 (open):**
- Applied-filter tags + Clear All row on 1.4.2 (needs `Tag / Basic`).
- Date picker open state on 1.3 (Date Selector `Menu Opened` variants exist; not drawn).
- Highlight cards for Rejected / Unassigned / expiring active states (only Pending Approval drawn).
- Drawer Actions menu per status (Approve / Reject when Pending Approval, Suspend / Deactivate, MOVE-602/604/670) and the own vs sub-con section rule (MOVE-667/668/669).

**Open questions for the user / PM:**
- The drawer title: old design used the Vehicle Code. MOVE-797 drops Vehicle Code from the listing; is the details title now the Licence Plate?
- Does Vehicle Type stay in the details / form (removed only from the listing by MOVE-797, or everywhere by MOVE-799)?
- Six highlight cards in one row get tight (labels wrap to two lines). Keep six, or move to quick filters / tab counts?

### 6.1 Phase 2: Section 3 · Create (26 Nov 2026)

User: "Lanjut tahap 2". Section `3 · Create (MOVE-600, 665–669, 780–783, 2554, 799, 828, 978)` `12020:350826` at y 19300 on page `12014:293731`: 19 NEW frames, 19 OLD clones. Rows are 4700 apart (NEW at row y + 260; OLD at row y + 3346 because the full-length form is ~2900 tall; row 3.8 uses + 1454).

**Defaults while the PM questions are open** (orange Docs/Notes `12020:373282` on the section): title = Vehicle Licence Plate; Vehicle Type kept in the form (Project Info create-field list); highlights stay 6 cards.

**New templates (x −3000):** create page `12019:349594` (BusCom-HeaderWrapper Type=Create with statuses and detail buttons hidden; a "Header actions" row Cancel / Save without Approval / Send for Approval; a white quick-access row of tab-like Buttons, the active one Primary · Ghost; six section cards with 2-column form grids), confirm modal `12020:353807` and success toast `12020:353829` (both hand-built).

| Row | NEW | OLD clones (MOVE-600 page) |
|---|---|---|
| 3.1 Own vehicle | empty `12020:350827` → scrolled to Certificates & Permits (1024 viewport) `12020:350966` → filled `12020:351433` | BI `10046:148008`, Vehicle Equipment `10098:365523`, Certificates `10051:189719`, Specification `10051:188438`, Financial `10055:203386`, Document `10053:201372`, Submit & Confirm `10218:334724` |
| 3.2 Sub-con vehicle | 3 sections + two Fleet Owners `12020:352569` | none (NEW only) |
| 3.3 Missing required | `12020:353332` | `10055:203886`, `10055:204121` |
| 3.4 Save without Approval | clicked `12020:353833` → drawer Pending Information + toast `12020:354102` | `10212:311498`, `10212:311499` |
| 3.5 Send for Approval | confirm modal `12020:354482` → Pending Approval + toast `12020:354642` | `10210:309632`, `10210:309873` |
| 3.6 Draft → send later | Actions › Send for Approval `12020:355690` → modal `12020:356842` → Pending Approval + toast `12020:357239` | `10212:313327`, `10212:313328` |
| 3.7 Cancel | discard modal `12020:357619` → listing `12020:357787` | `10218:321489`, `10218:321490` |
| 3.8 Multiple permits | permit 1 complete `12020:357973` → permit 2 in progress, Add permit disabled `12020:358440` | `10202:307703`, `10046:980591` |
| 3.9 In-flow sub-con driver | dropdown with "+ Create new sub-con driver" `12020:359150` → create modal `12020:362963` → selected + toast `12020:363204` | none (NEW only) |

**Components and deviations:**
- **Form items are not COMPASS-keyed.** The COMPASS `Form / Form Item / Vertical` import hung (150 s). The file already holds an AntD form-item set `_Form / Form Item / Vertical` `8035:30144` (key `733d5311…`, pulled in by the ATOM filter dropdown; not in the COMPASS file). It is used for every field (Text, Select, DatePicker, Textarea, Phone, Drag and Drop) instead of hand-drawing. Swap to COMPASS when an import works.
- Hand-built: confirm modal, toast (COMPASS Modal / Toaster imports not attempted after the hang), quick-access row (plain COMPASS Buttons, not the ATOM Tab Group).
- Required fields are assumed (Fleet Owner, Plate, Chassis, Country, Vehicle Type, Passenger Capacity, Road Tax Expiry). Error captions use `{{refer to copy}}`.
- Vehicle Code field dropped (MOVE-797). Documents section holds Vehicle Image + Documents uploads (Drag and Drop); no uploaded-file card state drawn.
- "Send for Approval" for a draft sits in the drawer Actions menu (Send for Approval / Suspend / Deactivate).
- Scrolled states are 1024 viewports with the page header hidden and the Header actions + quick-access row on top (sticky, assumed).

**Open questions (in addition to §6):** the required-field list (MOVE-665); minimum fields for the in-flow sub-con driver (MOVE-978); toast / modal copy (copy master list); is the quick-access row sticky.

### 6.2 Phase 3: Sections 4 Update, 5 Fleet Status, 6 Change History (26 Nov 2026)

User: "Lanjut tahap 3". Same rules (NEW above, untouched OLD clones below, "Old design vs ticket" note per row, defaults flagged in an orange Important note per section).

**New templates (x −3000):** edit page `12020:376030` (create page with breadcrumb "Fleets / Edit Vehicle", title = Licence Plate + status tags, actions Cancel / Save changes), tooltip `12020:377523` and reason modal `12021:396541` (hand-built modal + AntD textarea, required, with count). The confirm modal and toast are the phase 2 templates.

**Section 4 · Update** `12020:377527` (y 59000, rows 4700 apart, OLD at row y + 3346):

| Row | NEW | OLD clones |
|---|---|---|
| 4.1 Unable to edit | Pending Approval, Edit disabled + tooltip `12020:377528`; Deactivated `12020:378653` | `10091:254251`, `10092:268911` |
| 4.2 Able to edit | Approved drawer `12020:381592` → edit page `12020:381976` | `10051:196578`, `10091:216845`, `10092:262675` |
| 4.3 Pending Information / Rejected | edit with Save without Approval + Send for Approval `12020:382115` | `10092:261076`, `10142:294296`, `10142:294948` |
| 4.4 Approved | Chassis Number changed `12020:382967` → save confirm with the re-approval question `12020:383347` | `10142:297292`, `10142:294622`, `10142:294949` |
| 4.5 Cancel | discard modal `12020:383509` → drawer unchanged `12020:383677` | `10218:321109`, `10218:317160` |
| 4.6 Confirm | Save changes `12020:384061` → drawer + toast `12020:384334` | `10218:322356` |

**Section 5 · Fleet Status** `12021:396540` (y 87700, rows 4000 apart, OLD at row y + 2850). Every action runs from the drawer Actions menu (`BusCom-Details Action Button 2.0` Property 1=Active; menu items relabelled; the source menu's "Delete" item hidden):

| Row | NEW | OLD clones |
|---|---|---|
| 5.1 Suspend (MOVE-602) | menu `12021:396572` → blocked, reassign active trips `12021:397935` → reason empty `12021:398340` → filled `12021:398772` → Suspended + toast `12021:399204` | `10122:268380`, `268376`, `268378`, `268379`, `268377` |
| 5.2 Unsuspend (603) | menu `12021:402026` → confirm `12021:403341` → Active + toast `12021:403824` | `10123:278163`, `278159`, `278161`, `278162`, `278160` |
| 5.3 Deactivate (604) | menu `12021:404287` → reason filled `12021:405604` → Deactivated + toast `12021:406111` | `10099:370528`, `10099:372778`, `10122:266723`, `10106:248416`, `10122:253356` |
| 5.4 Approve (670) | menu `12021:408933` → confirm `12021:410237` → Approved + toast `12021:410634`; own vehicle, Approve / Reject disabled + tooltip `12021:411022` | `10164:363866`, `363862`, `363864`, `363865`, `363863` |
| 5.5 Reject (670) | menu `12021:412342` → reason empty `12022:417736` → filled `12022:418158` → Rejected + toast `12022:418582` | `10164:370951`, `370947`, `370949`, `370950`, `370948` |
| 5.6 Auto status (792, 790) | Road Tax expired → Suspended by "System", expiry tags Expired / Valid / Expiring `12022:421443` | NEW only |

**Section 6 · Change History** `12022:460290` (y 111500, NEW only): page `12022:460291` with filter bar (date + search previous / new input) and a COMPASS-cell table: Edit Type, Field Edited, Previous Input, New Input, Updated On + "by user", covering Create, Edit, Send for Approval, Approve, Reject and Suspend records.

**Deviations:**
- Same library situation as phase 2: AntD form items in this file (not COMPASS-keyed); modal, reason modal, toast and tooltip hand-built.
- Expiry tags use the ATOM `Tag / Status` set (Expired / Valid / Warning relabelled "Expiring in 29 days").
- Header tags on the edit page and drawers use the ATOM `Tag / Status` business statuses (Active, Approved, Pending Approval, Rejected, Suspended, Deactivated).
- 4.3 draws Rejected only; Pending Information is the same page with its own tag.
- The reassign-trips step (5.1.2) is a blocking modal; the reassignment screen belongs to the trip module.

**Open questions (in addition to §6 / §6.1):** does editing an Approved vehicle (e.g. Chassis Number) need re-approval (4.4); is a reason required for Deactivate and optional for Unsuspend; which expiry fields auto-suspend and what is the "expiring" window (MOVE-790 / 792); is Change History a page or a drawer tab, and does it list System changes.

### 6.3 Pattern components (26 Nov 2026) — swap done 30 Nov (all NEW frames)

User: "Lanjut pattern". Restore point: "Before Fleet pattern components section (26 Nov 2026)". Section `🧩 Fleet Pattern Components` `12022:591644` (y 114000), sub-sections: Building blocks `12022:591645`, Tables `12022:591646`, Containers `12022:591647`, Drawers `12022:591648`, Forms `12022:591649`, Modals & Feedback `12022:591650`. No helper text on canvas; component sets use layoutMode NONE; raw fills / strokes / text colours and radius 8 / 6 in hand-built parts are bound to COMPASS variables (186 paints, 34 radii; the link blue is not bound: colorPrimaryText did not resolve by id here).

| Component | Id | Variants / props | Nests |
|---|---|---|---|
| `Fleet/Field Cell` | `12022:591686` | Type = Plain / Sub-line / Status tag; text props Label, Value, Sub-line | ATOM Tag / Status |
| `Fleet/Table Footer` | `12022:591671` | text prop Summary | COMPASS Buttons |
| `Fleet/Toast` | `12022:591654` | text prop Message | — |
| `Fleet/Tooltip` | `12022:591660` | text prop Text | — |
| `Fleet/Vehicle Table` | `12022:594198` | State = Default / Scrolled right / No result. Scroll area is a clipped horizontal auto-layout; Scrolled right = align right. Filtered results = hide rows (overrides) | COMPASS cells, Fleet/Table Footer |
| `Fleet/Change History Table` | `12022:594248` | — | COMPASS cells, Fleet/Table Footer |
| `Fleet/Highlights Row` | `12022:594435` | Active = None / Pending Approval | BusCom card frames |
| `Fleet/Quick-access Bar` | `12022:594472` | Vehicle=Own · Active=Basic Information / Own · Certificates & Permits / Sub-con · Basic Information | COMPASS Buttons |
| `Fleet/Form Actions` | `12022:594528` | Type = Create · Draft / Edit · Approved | COMPASS Buttons |
| `Fleet/Vehicle Details Drawer` | `12022:593745` | Record = Draft / Approved / Auto-suspended × Actions = Closed / Open (5 used combos) | BusCom-Detail Header Content, Fleet/Field Cell |
| `Fleet/Permit Block` | `12022:594902` | State = Empty / Filled / Second permit in progress | AntD form items |
| `Fleet/Form Section` | `12023:596498` | Section (6) × State Empty / Filled / Error (12 used combos) | AntD form items, Fleet/Permit Block |
| `Fleet/Vehicle Form` | `12023:597316` | Vehicle = Own / Sub-con | Fleet/Form Section |
| `Fleet/Modal` | `12023:597386` | Type = Confirm / Confirm · Danger / Reason · Empty / Reason · Filled / Create sub-con driver | COMPASS Buttons, AntD form items |

**Imports retried once:** COMPASS `Empty / Image` hung again (150 s). Because a hung import blocks every later new import in this file, the Form Item, Tag / Basic and Pagination retries were not sent; all four stay known gaps (AntD form items, text-only empty state, Button pager, ATOM status tags).

**Swap status (26 Nov 2026, second round; stopped when the plugin got stuck on a long script):**
- Done (61 NEW frames): section 1 all 8; section 2 all 3; section 3 all 19 (drawer, listing, modal, toast frames and every create form frame); section 4 all 11; section 6 the Change History page `12022:460291`; section 5 `12021:396572`, `397935`, `398340`, `398772`, `399204`, `402026`, `403341`, `403824`, `404287`, `405604`.
- **Left (section 5, 10 frames):** `12021:406111`, `12021:408933` (the call for these two timed out; check them first: a half-swap leaves both the old `Vehicle Details drawer` frame and the new instance in `Overlay + Drawer`), `12021:410237`, `12021:410634`, `12021:411022`, `12021:412342`, `12022:417736`, `12022:418158`, `12022:418582`, `12022:421443` (auto-suspended).
- **How to finish:** reopen the Desktop Bridge plugin in the Fleet file, then run the stored routines (saved in the file's root plugin data): `await (new Function('FID', figma.root.getPluginData('fleetDrawerSwap')))(id)` for drawer / listing / modal / toast / tooltip frames (two per call max), and `await (new Function('FID','COPYBI', figma.root.getPluginData('fleetFormSwap')))(id, copyBasicInfo)` for form frames (one per call).
- Screenshot-checked after the swap: listing default `12015:304926`, drawer `12018:336651`, sub-con form `12020:352569` (Fleet Owner tags, plate, driver carried). Sections 4–6 not screenshot-checked yet.
- The create / edit templates at x −3000 stay plain templates (default answer, coordinator 26 Nov).
- Fixes made during the swap: `Fleet/Quick-access Bar` variants were named `Property 1=…` (an "=" inside a frame name before `createComponentFromNode` breaks the variant parse); renamed to `Vehicle=…, Active=…`. `Fleet/Vehicle Table` scroll area changed to a clipped horizontal auto-layout so hidden rows shrink the table.

### 6.4 Swap finished (30 Nov 2026)

- `12021:406111` and `12021:408933` were already fully swapped on 26 Nov (one `Fleet/Vehicle Details Drawer` instance in `Overlay + Drawer`, no leftover frame).
- The remaining 8 section-5 frames were swapped with the stored `fleetDrawerSwap` routine, at most two per call: `12021:410237`, `410634`, `411022`, `412342`, `12022:417736`, `418158`, `418582`, `421443`. Every frame kept its height.
- Check: every 🟢 frame in sections 1–6 (8 + 3 + 19 + 11 + 20 + 1 = 62) holds `Fleet/…` instances and no plain drawer frame. Text check on 5 section-5 frames: header tags match the flow (Rejected / Approved / Deactivated / Suspended by expiry / Pending Approval with the own-vehicle tooltip) and toast messages are carried over.
- Not done: a visual screenshot pass of sections 4–6 (the screenshot tool was not loaded in this session; the check was structural + text). The Rejected / Approve frames use the drawer variant `Record=Draft` with the status tag overridden; consider a `Record=Rejected` / `Pending Approval` variant if more screens need it.
- Known gaps unchanged: AntD form items, text-only empty state, pager from COMPASS Buttons, ATOM status tags, link colour not bound.

### 6.5 Visual + ticket check of sections 4–6 (30 Nov 2026)

The user asked for a visual pass of sections 4–6 and a check that the flows match the tickets. **Jira Westpoint is not reachable from this account** (the Atlassian connector only grants the `bluesilosg` Confluence site), so the ticket check used §3–§4 of this KB and the old Project Info rules. Restore point: "Before Fleet sections 4-6 visual fixes (30 Nov 2026)". All 32 frames were screenshotted (`figma_capture_screenshot`, active file pinned to Fleet).

**Matches the ticket rules:** Edit blocked when Deactivated or Pending Approval (4.1); Edit uses the one-page layout (MOVE-2554); Rejected → Save without Approval / Send for Approval; Suspend needs a reason and is blocked by active trips (MOVE-602); Approve / Reject only on Pending Approval, Reject needs a reason, own vehicle blocked with tooltip (MOVE-670); auto-suspend with expiry tags (MOVE-792 / 790); Change History logs approve / reject / suspend.

**Fixed (own errors):**
- Edit button was enabled on Pending Approval / Deactivated drawers, contradicting 4.1. Set `State=Disabled` on 10 frames: `12021:408933`, `410237`, `411022`, `412342`, `12022:417736`, `418158`, `12018:336651`, `12020:354642`, `357239`, `12021:406111`.
- Approve-disabled frame `12021:411022`: the tooltip covered the Reject item; moved left of the menu (`12034:17356` x 838 y 89).
- Change History `12022:460291`: date range end read "23 Oct 2024"; now "26 Nov 2026".

**Open findings (not fixed, need a decision or more work):**
1. `Fleet/Vehicle Details Drawer` has **no close (×) button** (RPM's COMPASS drawer has one). Needs an icon import, which tends to hang here.
2. Edit pages show **empty upload areas** for an existing vehicle; they should list the uploaded image / documents.
3. Data mismatches drawer vs edit page: GPS "NA" vs "Not installed"; Insurance Provider "NTUC" vs "NTUC Income".
4. After save / status change the drawer still shows the old Chassis Number (4.4 changed it) and the old "Last Updated On".
5. The manually **Suspended** drawer (`12021:399204`) shows no Suspended On / By or reason, while the auto-suspended one does.
6. Edit when Rejected (`12020:382115`) does not show the rejection reason.
7. Save-confirm modal (`12020:383347`) carries the open question "[Open question: does this send the vehicle back for approval?]" inside the UI copy; move it to a Docs note once the PM answers.
8. Auto-suspended frame: Suspended On 02 Nov 2026 is earlier than Created On 25 Nov 2026.
9. Change History sequence: Reject → Approve with no second Send for Approval in between; no Deactivate / Unsuspend rows.
10. The Actions menu repeats Download and Change History, which are already header buttons (reviewer rule: don't repeat).

### 6.6 Open findings fixed (30 Nov 2026)

User: "Ya, perbaiki" (findings #1–5, #8–10 of §6.5; #6 rejection reason and #7 in-UI open question wait for the PM). Restore point: "Before Fleet open findings fixes (30 Nov 2026)".

- **#1 Close button:** added `Button Close (hand-built, COMPASS import hangs)` (22×22, × in #000 45%) at the top-right of all 5 `Fleet/Vehicle Details Drawer` variants (`12022:593745`). The COMPASS `Button Close` set (key `964bded1fcbda0881bb0387048fb0c90e8c3956c`) import hung for 180 s again; swap it in when imports work.
- **#10 Menu:** Download and Change History hidden from the Actions dropdown in both `Actions=Open` variants (plus the trailing divider); every open-menu frame now lists only status actions.
- **#3 Data:** drawer GPS → "Not installed", Insurance Provider → "NTUC Income" in all variants (matches the edit form).
- **#2 Uploads:** new variant `Fleet/Form Section` `Section=Documents, State=Filled` `12038:437778` (upload areas + hand-built uploaded-file rows, fills bound to colorFillAlter / colorTextTertiary; link blue not bound). Applied to the 6 edit frames in section 4; they grew to 2960, and the two modal overlays were resized to match. Set resized to fit.
- **#4 Saved drawer** `12020:384334`: Chassis 1HGCM82633A654321, Last Updated 26 Nov 2026, 11:30am · Just now.
- **#5 Manual suspend** `12021:399204`: drawer swapped to `Record=Auto-suspended` and overridden (expiry cells back to plain sub-lines; Suspended On 26 Nov 2026, 10:12am; Suspended By Heikke Ekkieh with the reason as sub-line; Last Updated updated). Fixed a leftover Select/Icon override on the Approved tag; frame grown to 2472 with its overlay.
- **#8 Auto-suspend dates** (component variant): Road Tax expired 25 Nov 2026 → Suspended On 26 Nov 2026, 12:00am (9 hours ago) → Last Updated 26 Nov 2026, 9:15am by Sing Yeen. Dataset "today" = 26 Nov.
- **#9 Change History** `12022:460291`: rows now Create → Edit Chassis → Send for Approval → Reject → Send for Approval (Rejected → Pending Approval, 26 Nov 8:40am) → Approve → Suspend. The Road Tax edit row was dropped to keep 7 rows.
- Still open: #6 (show rejection reason on Edit when Rejected?) and #7 (in-UI open question in the save-confirm modal) — both wait for PM answers (C4).

## 7. Final "Updated" worksheet round (30 Nov 2026, in progress)

### 7.1 What the user asked (30 Nov)
- Deliverable: **one new section** on page `12014:293731` holding **every Fleet flow**, laid out like the Route Point Manager worksheet (`ROUTE_POINT_MANAGER_KNOWLEDGE.md` §3.2), built with the updated design system (COMPASS + ATOM Business Component `Library=COMPASS`). The side-by-side sections stay as reference.
- Re-read the tickets; where a screen differs, update the screen; always add notes; no note names an AI or tool.
- **UI must not change from the old screens** ("Secara UI tidak boleh ada perubahan dari screen lama"). If ATOM BC has no equivalent for a part, leave it. Mark anything that needs confirmation.
- ATOM BC: the user published it on 30 Nov (all sets used by Fleet read `CURRENT`).

### 7.2 Ticket re-read (live Jira, 30 Nov; read-only)
Jira Westpoint is reachable again. Read: MOVE-600–607, 649, 665–670, 780–783, 789, 790, 792, 797, 799, 800, 828, 978, 1700, MOVE-2547, 2554, 1828 (Fleet + B), 2295, Fleet UAT bugs 1147–1149, 1236, 1238, 1240, 1288, 1329, 1330, 1350, 1364–1366, 2051, 2053, 2054, 2255, 2267, 2339 and open bugs 1680, 1681, 1684. Not viewed: images inside tickets (header / actions / highlight card references of MOVE-1828).

Answers the tickets give to older open questions: required fields per create / approve flow (MOVE-665–669, 799); an Approved vehicle is **never** re-approved and its Chassis Number is **not editable** (MOVE-670, 601); expiry fields that auto-suspend = road tax, fire extinguisher, COE, VPC, permit, insurance, with tags Pending / Valid / Expired only (MOVE-790, 792); suspend / deactivate / approve / reject / unsuspend modal copy (MOVE-602–604, 670); duplicate Chassis / Plate copy (MOVE-828); Vehicle Code removed (MOVE-828); Vehicle Type stays in form and details (MOVE-665).

### 7.3 Result (30 Nov 2026, done)
- **Section `Updated` `12055:348724`** on page `12014:293731` (x 13000, y 0, 36454 × 50171): 137 screens, 6 title banners, one flow label per screen, 35 arrows between neighbouring steps, blue "Notes" under every screen, orange "Needs confirmation" boxes and a summary box. No overlaps. Columns: Listing · Details + Change History · Create · Edit · Status & Approval.
- Restore points: "Before Fleet worksheet and ATOM BC update (30 Nov 2026)" (`2427581088060309399`), "After Fleet Updated worksheet and ticket coverage (30 Nov 2026)" (`2427686645455754882`).
- The side-by-side sections stay as reference. They use the same components, so their screens changed too; their stale row notes were rewritten and rows re-spaced (no overlaps). Pattern section `12022:591644` re-stacked below them.
- No AI or tool name in node names or note texts (swept). Version titles could not be listed (the connector's Figma token for history has expired); the titles saved in this round contain none.

**Components changed or added** (section `12022:591644`):
| Component | Id | Change |
|---|---|---|
| `Fleet/Form Section` | `12023:596498` | Rebuilt: one column, old wording, radios and checkboxes, ticket fields; new variants Sub-con (Empty / Filled), equipment Error, Others type, Others make |
| `Fleet/Expiry Field` | `12051:892092` | New: available / pending radios, date, Valid / Expired tag, error (MOVE-2547) |
| `Fleet/Upload Field` | `12051:892358` | New: old upload layout; Image / Document / Other, empty, uploaded, no remove, locked, error, several files |
| `Fleet/Permit Block` | `12022:594902` | Old permit card, type + expiry with tag, no permit number; Others variant |
| `Fleet/Vehicle Details Drawer` | `12022:593745` | Statuses as fields, new field order, Documents, Additional Information per MOVE-1828; records Draft, Pending Approval, Rejected, Approved, Suspended, Suspended pending, Deactivated, Auto-suspended, Sub-con (+ suspended / deactivated); no Actions when deactivated |
| `Fleet/Vehicle Table` | `12022:594198` | "Updated By" removed |
| `Fleet/Highlights Row` | `12022:594435` | 7 cards, no "Filter" link |
| `Fleet/Change History Table` | `12022:594248` | Rows per MOVE-1700 |
| `Fleet/Form Actions` | `12022:594528` | Cancel / Create / Send for Approval; Edit variants Cancel / Save (/ Send for Approval) |
| `Fleet/Toast Error` | `12055:348063` | New (MOVE-2547 copy) |

Edit pages use the ATOM header variant `Type=Edit` ("Edit {plate}", approval status below, its own buttons hidden).

**Build routines** (root plugin data of the Fleet file): `fleetBuildLib`, `fleetRefs`, `fleetDrawerBuild`, `fleetModalBuild`, `fleetFrameBuild`, `fleetEditBuild`, `fleetWSBuild`, `fleetXBuild`, `fleetNormalize`, `fleetWSSpec` (rows: key, source, name, flow label, arrow, note, question), `fleetWSMap` (key → frame id), `fleetWSLayout` (rebuilds labels, notes, arrows from the spec), `fleetSideLayout`, `fleetCheck`. Run with `await (new Function('return (async()=>{'+figma.root.getPluginData(NAME)+'})()'))()`. To change a note, edit `fleetWSSpec` and run `fleetWSLayout`.

### 7.4 Coverage matrix (live tickets, 30 Nov; screen keys, ids in 7.5)
| Ticket | Flow / rule | Screens | Status |
|---|---|---|---|
| 600 | Create own / sub-con, buttons, cancel, saved, sent, documents, images, duplicate checks | C1–C9, C19–C25, C37–C40, L12 | covered; Log Card auto-fill not designed (stretch goal) |
| 601 | Edit rules per status, locked fields, driver status, documents, duplicates, save / send / cancel | E1–E23 | covered |
| 602 | Suspend manual, blocked by trips, automatic by sub-contractor, from page | S1–S5, S25, S27, D10 | covered |
| 603 | Unsuspend, not available, automatic after fixing dates | S6–S9, E23 | covered |
| 604 | Deactivate manual, blocked, automatic, no actions afterwards | S10–S14, S26, D6, D10 | covered |
| 605, 797 | Columns, sort, search, date range, filters, create access, view only | L1–L10, L13, L20–L24 | covered except row View / Edit actions (question) and filter tags |
| 606 | Drawer per status, sub-con, view only, full page and its actions, files | D1–D11 | covered; Maintenance & Service, Trip History pending build |
| 607, 789 | 7 cards and each quick filter | L1, L11, L14–L19 | covered |
| 665 | Basic fields, owner list, chassis length, type options / Others, driver options | C1–C4, C10, C29–C31, C15 | covered |
| 666, 783 | Equipment, On-board Unit validation, first aid | C7, C12, C36 | covered |
| 667, 799 | Certificates, carpark, permits and options | C13, C14, C34, C35 | covered |
| 668 | Specifications, make Others, current year default | C8, C32, C33 | covered (lists are examples) |
| 669, 799 | Financial data, payment plan, registration date | C7, C8, D3 | covered |
| 670 | Approve / reject, expired copy, own record, from page, suspended vehicle | S15–S23, S27, S28, D4, D11 | covered |
| 780, 782, 790, 2547 | Pending / available, tags, error toaster and field copy | C11, C12, C18, E16 | covered |
| 781 | Bus check, sub-con approve requirement | C7, C41, D1 | covered |
| 792, 1364 | Expired date prompts (one and two), suspended by System | C23, C42, C43, E12, S24 | covered |
| 800 | One view permission | L13, D8 | covered |
| 828, 1236 | No vehicle code, several owners, duplicate copy | L4, C5, C6, C9, C30, D7, E11, E21 | covered (copy conflict, question) |
| 978 | In-flow sub-con driver | C15–C17 | covered (fields to confirm) |
| 1700 | Table, search, no result, filters, options, date, all edit types | H1–H8 | covered |
| 1828, 2295, 1149 | Buttons, drawer layout, table, cards, filter overlay, edit header, return to listing | D1–D9, E4, E8, L1, L9 | covered; side-navigation order not applied; reference images not seen |
| 2554 | One-page form | C and E screens | covered |
| 1238, 1240 | Auto suspend / deactivate with sub-contractor | S25, S26 | covered |
| 1329, 2051, 2054 | Save prompts for pending vs approved | E6, E9, E18 | covered |
| 1330, 1365, 2053, 2097, 2267, 2339 | Driver and owner option rules | C3, C15, C30, C10, L21 | covered |
| 1288, 1350, 1366, 2255, 1680, 1681, 1684 | Server / API defects | E11 (1684) | no other UI change |
| 649, 726, 727, 750, 751, 779, 784, 786–788, 798, 2319, 2673 | To Define, replaced or removed | - | not designed (summary box) |

### 7.5 Screen ids (`12055:` unless shown) and open questions
- Listing: L1 348725, L2 348733, L3 348741, L4 348749, L5 348757, L6 348765, L7 348773, L8 348781, L9 348789, L10 348798, L11 348806, L12 348814, L13 348822; L14–L19 `12059:258687, 258695, 258703, 258711, 258719, 258727`; L20–L24 `12059:258642, 258651, 258660, 258669, 258678`.
- Details: D1–D9 348830, 348840, 348850, 348860, 348870, 348880, 348890, 348900, 348910; D10 `12059:258735`, D11 `12059:258853`.
- History: H1–H5 348920, 348928, 348936, 348944, 348952; H6–H8 `12059:258971, 258979, 258988`.
- Create: C1–C9 348960, 349024, 349088, 349152, 349216, 349280, 349344, 349408, 349472; C10–C18 349536, 349600, 349664, 349728, 349792, 349856, 349921, 349987, 350052; C19–C28 350117, 350181, 350192, 350258, 350269, 350335, 350401, 350409, 350419, 350431; C29–C43 `12059:258996, 259060, 259124, 259188, 259252, 259316, 259380, 259444, 259508, 259572, 259636, 259701, 259765, 259829, 259895`.
- Edit: E1–E14 350442, 350453, 350464, 350474, 350538, 350602, 350666, 350677, 350741, 350807, 350871, 350935, 351001, 351067; E15–E23 `12059:259906, 259970, 260034, 260045, 260056, 260120, 260184, 260248, 260312`.
- Status: S1–S13 351077, 351087, 351099, 351111, 351122, 351134, 351144, 351156, 351167, 351177, 351187, 351199, 351211; S14–S26 351222, 351234, 351244, 351256, 351267, 351279, 351290, 351300, 351312, 351324, 351335, 351345, 351356; S27 `12059:260323`, S28 `12059:260333`.

**Open questions** (each is an orange box on its screen):
1. Listing: per-row View / Edit actions (605)? Side-navigation order (2295)? Keep "Last Updated On" label? Hide cards that count 0? Expired road tax in the 789 count? Highlight copy from the 1828 image. Create menu labels.
2. Details: keep Change History / Download in the header (old drawer: Actions + Edit only)? Keep Approved On / By? Full-page layout and breadcrumb. History as page or drawer tab; System entries.
3. Conflicts between ticket and old screen: Safety Belt Check checkbox vs Yes / No / Not Sure; first aid "Not Sure"; payment plan default Per Year vs Per Month; Vehicle Status no longer in the edit header.
4. Ticket conflicts / gaps: two duplicate-plate messages (828 vs 1236); duplicate link (600 vs 828); deactivation-blocked copy says "suspend" (604); approve copy about payments for own vehicles; "[action]" button labels; reason max length; Unsuspend and Approve unavailable: hidden or disabled; image / document size limit.
5. Copy missing (`{{refer to copy}}` or drafted): field errors, success messages, tooltips, discard and send dialogs, save-without-approval body, driver-not-active message, "Others" input labels.
6. Not from any ticket: Send for Approval in the drawer Actions menu; sub-con driver fields (from struck-out 600 text).

**Known gaps:** Form items are the AntD set already in the file; dialogs, toasts, tooltip, table footer, empty state, uploaded-file rows, permit card and full details page are built locally. Applied-filter tags are not drawn. Date picker month grids and Vehicle Make lists are sample values.

- **1 Dec:** the ATOM BC parts now use `Library=COMPASS` (§7.7).

### 7.7 ATOM BC `Library=COMPASS` switch (1 Dec 2026, done)
- Restore points: "Before Fleet ATOM BC COMPASS switch (30 Nov 2026)" `2427697652955147996`, "After Fleet ATOM BC COMPASS switch (1 Dec 2026)" `2427793761409262278`.
- Switched: `BusCom-HeaderWrapper`, `Filter Bar 3.0`, `BusCom-Detail Header Content` in section `Updated`, the six side-by-side sections and the 15 `Details Drawer` variants: 207 frames, none left on `Old`. `OLD …` reference frames use none of these. The user accepted the library update in the Fleet file first.
- Checked: every frame's visible texts, positions and sizes equal the before-state; 419 component exports compared before / after, differences repaired and the repaired ones re-exported; no overlaps in any section; the saved file (read through the official MCP) shows no `Old` in `Updated`. One full screen screenshot-checked; whole screens were not pixel-compared, only the switched parts.
- Restored by hand after the switch: hidden menu items, separator and header buttons; disabled text colour on buttons; menu hover / disabled states; date-range focus border; filled search inputs with clear icon; hover colour on "Create vehicle".
- Kept as the design system draws it: status tags 22 px instead of 20 (Edit page header 2 px taller); tag variants Approved → Success, Rejected → Error, Pending Information → Default with the same colours and labels.
- Routines (root plugin data `fleetCompassLib`, `fleetCompassSwap`, `fleetCompassSync`, `fleetCompassStep`, queue in `fleetCompassQueue`; per-frame before-state `fleetSnap`) can be reused for another library switch.

### 7.6 Tool notes
- After a library update adds a `Library` property, existing instances sit on `Old`. `setProperties({Library:'COMPASS'})` loses overrides on layers that were restructured (date selector, header title, tags, hidden buttons): copy them from a clone of the old instance.
- Some swaps stall for minutes ("Unable to establish connection to Figma"); the plugin then refuses further commands until it is reopened. Keep Figma in front and the Mac on power (about 1–3 s per frame then, 25 s or more in the background), work in small batches with a stored queue so a stall loses nothing.
- Text snapshots miss state-only overrides (hover, disabled, focus, fills): export each swapped part before and after and diff the images.
- The official MCP `use_figma` cannot edit text here (`SF Pro Text` is not on the server); use it only to read.
- `loadFontAsync(node.fontName)` with unavailable fonts (SF Pro) never returns and blocks the plugin: preload `{family, style}`, once.
- `importComponentByKeyAsync` of new ATOM BC variants hangs in this file; after one hang the plugin may need reopening. Do not retry.
- Page-wide `findAll` is too heavy here: check one section per call.
- A header can hold hidden twins (two status tags): pick the visible one.

## Markers for the ATOM component defect (1 Dec 2026)
172 screens / components on page `12014:293731` badged ("⚠️ Check ATOM…"), list frame `12074:1476636`; 1 differs from the panel setting (`12055:348900`). Nothing in the design itself changed. Details: ATOM audit doc.

## 8. Side-by-side audit and component issues vs PD standard (2 Dec 2026)

### 8.1 Task 1: side-by-side audit and frame-name markers
User asked to audit page `🧭 Fleet — COMPASS side by side` `12014:293731` for misses, and to mark old frames black and new frames green. Figma can't colour a frame title, so the marker is an emoji prefix (same convention as 🟢).
- Restore point: "Before Fleet side-by-side frame name markers (2 Dec 2026)".
- Sections 1–6: **71 old reference frames renamed `⚫ OLD · <source id> (reference, unchanged)`**, **62 new frames keep `🟢`**. Per section old/new: Listing 10/8, Details 3/3, Create 19/19, Update 14/11, Status 25/20, Change History 0/1.
- **Miss:** the MOVE-600 page has 88 old `Page Wireframes` frames; **19 have no OLD reference** in the side-by-side, all from the old multi-step Create flow (Create New, Vehicle Equipment, Certificates & Permits, Specification, Financial Data, Submit & Confirm): `10046:842116`, `842488`, `849414`, `953263`, `953632`, `841761`, `967543`, `976492`, `977044`, `977534`, `10051:190738`, `191016`, `194023`, `193204`, `10046:978499`, `978927`, `10053:200836`, `10055:203651`, `10218:330200`. NEW follows MOVE-2554 (one-page form), so they were left out; add them as ⚫ under the Create row if a full comparison is wanted.

### 8.2 Task 2: Component Issue page
Page **`Component Issue`** `12076:697205` (after the side-by-side page), frame `12077:697206`. Standard = PD `🏭 PD — Screens (pattern components)` `41521:212889` + `🧩 PD Pattern Components` `41521:212528`. Scope = 199 🟢 Fleet frames (section `Updated` 137, sections 1–6 62). Compared by main-component key, plus screenshots of PD listing / modal and Fleet listing / reason modal / create form. Restore point: "Before Fleet Component Issue page (2 Dec 2026)". No Fleet screen changed.

| ID | Area | Issue | Sev | Affected (Updated / 1–6) |
|---|---|---|---|---|
| CI-01 | Shell | No top Header Bar (PD local `aaf80598`); side nav is the library Side Navbar `97e5d782` with profile + notifications vs PD local Side Navbar `61288995` | Medium | 137 / 62 |
| CI-02 | Feedback | Toast hand-built (`Fleet/Toast`, `Fleet/Toast Error`) vs library Toaster Pop-up Message `71e38f72` | High | 19 / 11 |
| CI-03 | Feedback | Modal hand-built (`Fleet/Modal`), no Button Close, no textarea count vs PD/Confirm Modal on library `Modals` + Button Close `a04688f1` + Input / Textarea `cc68fda2` | High | 20 / 14 |
| CI-04 | Feedback | Tooltip hand-built (PD/Tooltip also hand-built; align spec) | Low | 3 / 3 |
| CI-05 | Forms | Inner fields from another library: Input `5ee57331`, Select `aa11c007`, Textarea `6c8db29c`, Caption `03406020` vs COMPASS Select `f443fd21`, Textarea `cc68fda2`, Caption `dd926114` (form item set `733d5311` is shared) | High | 65 / 25 |
| CI-06 | Forms | Upload field + uploaded-file rows hand-built vs Upload / Button `889b551c` + file card | Low | 51 / 19 |
| CI-07 | Tables | Pagination footer hand-built (`Fleet/Table Footer`) vs COMPASS pagination items `fe1de237` + InputNumber + Select | Medium | 80 / 42 |
| CI-08 | Tables | Toolbar date range hand-built vs library Date Selector / DatePicker Outlined | Medium | 83 / 43 |
| CI-09 | Tables | Filter popover: Table Filter with Buttons 2.0 + detached Table Filter Dropdown vs PD/Filter Popover (Table Filter with Buttons `396fe391`, Group Header, Multiselect `cbae339d`, DatePicker, Reset / Apply) | Medium | 8 / 1 |
| CI-10 | Tables | Empty state text-only vs COMPASS Empty / Image | Medium | 2 / 1 |
| CI-11 | Drawer | `Fleet/Field Cell` vs library Content Cell `09202586` / Group Content Cell | Medium | 53 / 33 |
| CI-12 | Drawer | Header: statuses as fields, 4 header controls + expand icon vs PD tag beside title, 1–2 actions, close only | Medium | ≈86 |
| CI-13 | Tags | Tag / Status from two libraries: COMPASS `20e2672c` and ATOM `f3f4d98b` (PD: COMPASS only) | High | 94 / 49 (ATOM) |
| CI-14 | Buttons | Button keys `300259f9` and `da2f6b04` mixed (PD: `da2f6b04` only) | Medium | 61 / 20 (mixed) |

Totals: 14 issues, High 4, Medium 8, Low 2. Matching (no issue): table header item `4012586f` and table cell `14cd2d59` (same keys as PD), BusCom-HeaderWrapper `ab0c3af2`, BusCom-Detail Header Content `67621848`, form item set `733d5311`, Button Close `a04688f1` on Updated drawers, font SF Pro Text.
Not compared: pixel spacing of every block (keys + screenshots only); Highlights card spec (both Title Level=2 based, looked alike); colour-token binding inside Fleet components. Hit lists per issue are stored in the Fleet file root plugin data `ciHits`; card builder in `ciLib2`.

### 8.3 High-issue fix log (started 2 Dec 2026, user: "Ya, mulai High")
Order: CI-13 → CI-02 → CI-03 → CI-05. Fixes go into the `Fleet/…` main components (section `12022:591644`) so the screens update through their instances; ⚫ OLD frames are not touched.

**CI-13 Tag / Status → COMPASS (in progress).** Restore point "Before Fleet CI-13 fix (2 Dec 2026)".
- `importComponentSetByKeyAsync('20e2672c…')` hung 300 s even though the set is used in the file. Workaround: the COMPASS set is taken from an existing instance in `Fleet/Vehicle Table`: local copy `12014:295250` (variants Success `12014:295251`, Processing `…252`, Error `…253`, Warning `…254`, Default `…255`).
- Mapping by the ATOM tag's colour: Success / Approved / Active / Valid → **Success**; Processing / Pending Approval → **Processing**; Error / Deactivated / Deleted / Rejected / Expired → **Error**; Warning / Suspended → **Warning**; Default / Pending Information / Pending Verification → **Default**. The visible label is copied back after each swap; the `Icon` boolean is kept. 87 ATOM tags had `Select=true` but all are hidden, so no visible chevron is lost.
- Routine: root plugin data `ci13Swap` (args: root node, set id `12014:295250`, dry, limit). Each swap in a main component propagates to every screen, so a batch of 10–15 can take 5 minutes; use limit ≤ 5 per call.
- Done: Fleet/Field Cell, Fleet/Expiry Field, Fleet/Upload Field, Fleet/Permit Block, Fleet/Form Section, Fleet/Vehicle Form (0 ATOM tags left). Labels checked (none reset).
- **In progress: Fleet/Vehicle Details Drawer** `12022:593745`: 92 ATOM tags left of 138 (state 2 Dec, after a timed-out batch that fully applied). Next: continue with the routine, then sweep the 199 🟢 frames for directly placed or overridden ATOM tags, then screenshot one drawer frame.
- Not started: CI-02, CI-03, CI-05.

## Coded version (21 Dec 2026)

`src/components/fleet/` in the React app, built from the user's production screenshots; reached from Operations > Fleet. `fleetData.ts` holds mock data and rules (highlights, allowed actions), `VehicleFields.tsx` the sections shared by drawer and page, `VehicleActions.tsx` the Actions menu.

- **Production vs tickets:** production shows column order Plate, Fleet Owners, Capacity, Driver, Remarks, Vehicle Status, Approval Status, Last Updated; MOVE-797 lists Driver before Capacity and adds Updated By. The code follows production.
- "Unassigned" counts own vehicles only, and no highlight counts deactivated vehicles (MOVE-607). That explains why production's counts look lower than the table.
- **Create and Edit** (`VehicleFormPage.tsx`, `sectionNav.tsx`): layout from production screenshots, the rest from Figma section `Updated` `12055:348724`. Create-flow and approve-flow required fields differ; the `strict` ref switches the rules. Demo vehicles for Edit: PC3310M approved, PC6630H inactive driver, PC4415R expired road tax, PA3959AB rejected.
- **Open question:** are Log Card and Inspection Certificate required on Create for own vehicles (MOVE-600 table) or only on Send for Approval (Figma, current code)?
- Not built: change history, actions in the drawer. Vehicle Make / Model options are samples.

## Details page redesign: UX analysis and 5 options (21 Dec 2026)

User: "lakukan analisa secara UX coba buatkan 5 opsi redesign, work as head of product juga". Heuristic review of the production screenshots and the tickets; no user research or usage data behind it.

**Who comes here and for what:** Ops staff (can this vehicle take a trip, and what blocks it), approver (is the evidence complete and correct), anyone looking up one fact.

**Findings on the current page**
1. No answer to "can we use it?": two status tags sit among 18 equal fields.
2. Cause is far from effect: Deactivated is at the top, its reason and date at the very bottom.
3. Mostly empty: QATESTG01 shows 26 fields in the first two sections, 14 are "-" and 5 are "Pending".
4. Expiry dates that suspend a vehicle (MOVE-792) are spread over up to four sections.
5. Next step hidden in a generic Actions menu.
6. Approver has to switch tabs to compare documents with data; the empty documents tab says nothing.
7. "See full details" from the drawer repeats the drawer.

**Round 1 rejected** (user: "masih kurang puas … lebih baik lebih rapi, clean asumsikan datanya lengkap semua"). What was wrong: boxes in boxes, big tinted banners, the same data shown twice, fields still grouped by form step.

**Round 2 changed the flow** (Approve / Reject and new buttons outside the Actions menu, other tabs). User: "saya mau flow tetap sama. cuman fokus pada detail page saja".

**Round 3, current** (`src/components/fleet/redesign/`): the flow is locked to production: two tabs, same sections in the same order, the index that scrolls, every action inside the Actions menu, Return to Listing. Only the look differs: A Clean list, B Cards, C Summary (strip with statuses, next expiry, driver, owner; index as a row), D Profile (photo and contacts above the index), E One sheet (three columns, no index because all sections show at once). Images & Documents shows previews in all five.
- "Assigned Carpark X" is shortened to "Carpark X"; Basic Information gets two sub-headings; On / By / ago are one field. A tag shows only on a date that is expired or within 30 days.

**Sample data:** `sampleData.ts` fills every gap in the mock vehicles, so the listing's Unassigned card shows 0 instead of 2.

**Content structures F to J** (user, 21 Dec: "bermain main dengan content structure … buatkan 5 opsi lagi"), `redesign/structures.tsx`. Same tabs, Actions menu and index; the index follows the new groups. F Questions (Can it go on the road? Who uses it? …), G Timeline (bought, registered, in service, next renewals, history), H Teams (operations, compliance, workshop, finance), I Priority (every day, when needed, rarely; the last one is closed with a hint of what is inside), J Renewals (number, expiry date and time left in one table). Shorter labels keep production's label in `data-fact`; a fact no group claims lands in "Other". Checked: all 522 facts of the 15 vehicles appear in every structure.

**Status:** waiting for the user's pick. The page opens on F. Recommended: look C, structure F; J if renewals are the main job. The user's "bebas" was wrongly read as "you choose": the options were removed, the user asked where they were, and they were restored. Keep all options and `DesignSwitcher` until the user names one.

## Product option "K Product" (22 Dec 2026)
Product team's wireframe for the vehicle details page (reference in the session scratchpad `product-ref/fleet-wireframe.jpg`), built as `fleet/redesign/product.tsx`, first in the switcher ("Product" group) and the option the page opens on. Header with status tag, Actions and Edit; four summary cards (Approval Status, Driver, Fleet Owner, Next to Expire); left: Basic Information, Certificates & Permits (table incl. Road Tax, COE, VPC, permits with expiry tags), Financial Data, Images & Documents; right: In-Vehicle Equipment (check rows), Specifications, Additional Information (Created, Last Updated, Approved / Rejected / Suspended / Deactivated with reasons). Production labels kept; every fact of "Now" present (checked on 5 vehicles at 1440 and 1920).
Departs from production: no tabs or section index (documents are a section, as the wireframe shows); Edit shows as a button and still also in the Actions menu.

## Mix and match, drawer and details page (29 Dec 2026)

User: "fleet detail harusnya ada opsi variant juga mix and match harus lengkap juga dan pastikan konsistensi dengan yang lain. baik drawer dan detail page". Local, not committed.

**Files** (`src/components/fleet/`): `fleetmix/mix.ts` (parts, groups, 17 styles, bento map), `view.ts` (data rules), `parts.tsx` (header, alerts, fields of Basic Information), `looks.tsx` (looks of the sections), `FleetMix.tsx` (drawer, page, panels), `audit.ts` (UX audit in the panel), `headstore.ts` (row below the header), `fleetmix.css`; `samples.ts`. Hooked into `FleetPage.tsx` and `FleetDetailPage.tsx`. The theme comes from `detailmix/` unchanged.

**URLs:** `#/fleet?open=v12&style=default`, `#/fleet/v12?style=default`, the same with `style=default-2` or `style=uat`; `v=1` to `v=6` for the page; `content=`, `parts=`, `arrange=`, `under=`; `data=empty`, `data=due`, `data=many`, `data=all`; `design=b` for an earlier option (turns the theme off).

**Data rules**
- Six kinds of dates suspend a vehicle once passed (MOVE-792): road tax, fire extinguisher, COE, VPC, permits, insurance. "Next to Expire" is the first of them; 30 days or less counts as due. Once that date has passed the label reads "Expired" and the note only how long ago.
- Certificates & Permits, Specifications and Financial Data exist for own vehicles only (MOVE-606). An own vehicle without them says "Not filled in yet" in one line.
- Driver, capacity and next expiry stand below the header. What the header says leaves Basic Information; dates always stay in their section, unless "Expiry dates" gathers them.
- The reason for a suspension, deactivation or rejection stands under the title (or in the alerts, or in a section of its own) and stays in Additional Information.
- A deactivated vehicle has no alerts about dates, checks or a missing driver.
- There is no change history in the data beyond the status records, so there is no history option.

**Customize, Fleet only**

| Group | Rows and choices |
|---|---|
| Header | Headline: License Plate, Plate and vehicle type, Plate and driver. Below the header: 0 to 4 of 8 items |
| Status and approval | Status: chips in the header, one chip, in Basic Information, both. Status and approval: in Additional Information, reason under the title too, own section as rows, cards or table |
| Basic Information | One list, in groups, main fields and show more, label rows, table. Carpark and diesel tag: a field each, together. Diesel Tag Pin: shown, on click. Time ago. Vehicle photo: none, above the sections, in Basic Information. Fields on or off, empty fields |
| Owner and driver | In Basic Information, or own section as rows, cards, with initials, table. Fleet owners: one text, one per line, first two, tags, with initials. Phone numbers: hidden, below, beside. Long names: cut, in full |
| Remarks | In Basic Information, own section |
| Certificates and expiry dates | Expiry dates: in their own sections, all in one. Looks: fields, table, label rows, cards, soonest first, time left. Valid and Expired: every date, only when expired or due, tag and time left, date only |
| In-Vehicle Equipment | Fields, label rows, table, tiles, pending first, one line |
| Specifications and Financial Data | Specifications: fields, rows, table, one line, make and model first. Financial Data: fields, rows, table, vehicle and insurance apart, amounts first. Drawer: shown, show more, on the page |
| Images & Documents | List, table, tiles, with previews, images and documents apart |
| Page layout, Sections, Alerts | Drawer order: as UAT, expiry dates, owner and driver or equipment first. Tabs (the two of UAT), bento map with six presets, order and hide or show of sections, six kinds of alerts |

- The drawer has the same Edit and Actions as the details page (user, 30 Dec 2026). UAT has none there; the 29 Dec decision to follow UAT is replaced. With "Full details: In the actions menu" the link stands below the title there.
- "Phone numbers" also rules the header (Two boxes, One box). A date and time breaks after the date, never inside the time.

**Open questions**
1. "Expiry Dates", "Fleet Owner and Driver", "Vehicle and Approval Status" and "Next to Expire" are not UAT words; they only name a new place for UAT fields. Does product agree?
2. Owner and driver phone numbers are in the listing but not in UAT's drawer or page; they start hidden.
3. Default and Default 2 start from suggested content for Fleet; the user has not chosen it yet.

## Not valid only (29 Dec 2026)

`fleetmix/notvalid.tsx`, section key `invalid`, first in drawer and page. Not valid = expiry date has passed (also on a deactivated vehicle, whose tag says Expired too). Due soon = within 30 days, pending checks = Bus Check, CCTV, GPS, Safety Belt Check, First Aid Kit; both only for a vehicle in use. The title names what is inside: "Not Valid", "Not Valid and Pending". An item stands in one place unless "Shown there too" is picked; hiding the section under Sections puts the items back. The title "Not Valid" is ours, UAT has no such section: needs product's approval.

## Fleet drawer and details page, Default: the pattern of Trips and Customer Contract (user, 30 Dec 2026)

User: "km sudah tau pattern yang akan kita pakai jadi kamu bisa sesuaikan lagi yang fleet detail … termasuk juga fleet drawer". **The pattern:** a drawer is short (identity in a few fields, the main table, Additional Information, then "Also on the details page: …"); a page has a wide column with the tables people work with and a narrow one that starts with Basic Information and ends with Additional Information.

- **Page:** map `HOUSE` in `fleetmix/mix.ts`: 8 = Expiry Dates, In-Vehicle Equipment, Financial Data, Images & Documents; 4 = Basic Information, Specifications, Additional Information. `Not Valid`, when on, on top. This replaces the bento by rows made earlier the same day.
- **Drawer:** Basic Information short (`basic: 'brief'`: Fleet Owner, Chassis Number, Vehicle Type, Bus Check, Remarks; Driver and Passenger Capacity when the header does not say them), Expiry Dates, In-Vehicle Equipment, Additional Information. Diesel tag, carpark, registration, Specifications, Financial Data and files are named in the last line and stand on the page, which shows every field.
- **Expiry Dates:** every date in one table, soonest first, with time left, on both. They stood in four sections.
- New options: `basic` "Main fields, the rest on the page"; `order` "Basic Information, then dates"; page part `datesHere` "Expiry dates on this page" (now "As the drawer").
- Default 2 is unchanged. Open: the title "Expiry Dates" and the group names "Carpark and diesel tag" and "Registration" in the last line are not UAT's; product should approve.

## In-Vehicle Equipment as a checklist (30 Dec 2026)

- `equip` has seven looks starting with `check`; code in `fleetmix/checklist.tsx`. Items: CCTV, GPS, Safety Belt Check, First Aid Kit, Electronic Display System, Speaker System, and Bus Check with `busAt: 'list'`.
- State from UAT's own word, which stays visible: "Pending" is open, "Not …" is a no, empty is "Not filled in", the rest is in place. "One line" hides the word only for items in place.
- Numbers and dates (ICCID, On-board Unit Number, Fire Extinguisher date) are no checks and follow as fields.
- "Open", "In place" and "Not filled in" are not UAT's words; product should confirm.

## Pending section on the details page (30 Dec 2026)

- Options `pend` (nine looks) and `pendWhat` (Marked Pending, Also missing for approval, Every empty field), page only. Code in `fleetmix/pending.tsx`; required fields follow `FLEET_JIRA_RULES.md` chapter 3, column A, and differ for own and sub-contractor vehicles.
- Words: "Pending" for checks and for Road Tax and Fire Extinguisher without a date (as UAT), "Not filled in" for empty fields, "Not uploaded" for Log Card and Inspection Certificate. The last two and the title are ours; product should confirm.

## Fleet drawer in Figma, file "Untitled" (30 Dec 2026)

**31 Dec 2026: the parts named below were moved, renamed and partly merged. Current names and ids: FIGMA_SECTION_COMPONENTS.md.** The state frames are the same.

File `p1VutRj3s8FIbt2oJ7r7C8`, page `0:1`, section "Fleet drawer" `29:107865`. Source: the running app, `#/fleet?open=v12&style=default`, 600 wide at full height. Restore point "Before Fleet screens and Trips components (30 Dec 2026)", finished version "Fleet screens and Trips components, checked (30 Dec 2026)".

| State | Node | App |
|---|---|---|
| Normal | `30:109182` | `data=own` |
| Actions menu open | `30:117131` | click the dots |
| Sub-con vehicle | `30:111056` | `data=subcon` |
| No driver | `30:111655` | `data=noDriver` |
| Expired / Due soon / Checks pending | `30:109768` / `30:112247` / `30:112860` | `data=expired`, `soon`, `pending` |
| Rejected / Deactivated | `30:113474` / `30:115307` | `data=rejected`, `out` |
| Pending Approval / Suspended | `30:114068` / `30:114691` | records v11, v15 |
| Long text / A lot of data / Little data | `30:115918` / `30:110399` / `30:116510` | `data=names`, `many`, `empty` |
| Suspend / Deactivate / Unable to Suspend dialog, 1440 x 1000 | `30:117875` / `30:118674` / `30:119466` | from the Actions menu |

**Parts,** section `29:107867`: `Fleet / Body` `30:108907` (the stack, a "Show …" property per section), `Fleet / Basic Information` `30:108527`, `Fleet / Expiry Dates` `30:108730`, `Fleet / In-Vehicle Equipment` `30:108584`, `Fleet / Additional Information` `30:108766`, `Fleet / Also On Details Page` `30:108777`, `Fleet / Header` `30:108887` (Edit On, Off), `Fleet / Key Facts` `30:108779`, `Fleet / Actions Menu` `30:108888`, `Fleet / Dialog` `30:117874` and `Fleet / Dialog Content` `30:117749`. Used by drawer and page: `Fleet / Field Row` `29:107985` (Two, Four columns), `Fleet / Expiry Table` `30:108467`, its Header `30:108145` and Row `30:108055` (Valid, Due soon, Expired). Shared: Drawer Shell, Drawer Section, Field Pair (new types Attention, Note, Flag), `Incident / Two People`, `Incident / Full Text`.

**How to change the structure.** Order, new or removed section in every drawer: `Fleet / Body`. One drawer only: its "Show …" properties. Inside a section: its main component. Card look: Drawer Section.

**Differences from the app.** Expiry Date stays in one place; in the app it moves with the content (6 px in Expired, about 75 px in short tables). The X and the three dots are COMPASS icons, a little smaller; tags are 2 to 4 px wider. The Fleet listing is not in Figma, so the area behind the dialogs is empty. Fictional names.

## Fleet details page in Figma, file "Untitled" (30 Dec 2026)

Section "Fleet details page" `29:107866`, 1440 wide, at least 1212 high so the side navigation shows. Source: `#/fleet/v12?style=default`.

| State | Node |
|---|---|
| Normal / Actions menu open / Sub-con vehicle | `30:121663` / `30:129291` / `30:124282` |
| Expired / Checks pending | `30:122466` / `30:125100` |
| Checks pending with the optional Pending section, look "By section" | `30:125935` |
| Rejected / Deactivated | `30:126770` / `30:127583` |
| A lot of data / Little data | `30:123316` / `30:128411` |

The look of the Pending section is not chosen yet: it is in this one frame only, off in `Fleet page / Body`.

**Parts,** section `29:107868`: `Fleet page / Body` `30:121044` (Pending on top, wide column 764, narrow column 382, a "Show …" property per section), `Fleet page / Header` `30:121031` (Edit On, Off; reason line), `Fleet page / Expiry Dates` `30:120762`, `Fleet page / In-Vehicle Equipment` `30:120275`, `Fleet page / Financial Data` `30:120330`, `Fleet page / Images & Documents` `30:120865`, `Fleet page / Basic Information` `30:120431`, `Fleet page / Specifications` `30:120517`, `Fleet page / Additional Information` `30:120550`, `Fleet page / Pending` `30:120930`, `Fleet page / Pending Item` `30:120893`, `Fleet page / File` `30:120772`, `Fleet page / Icon` `30:120230`. App frame and Actions menu as in Trips and the Fleet drawer.

**How to change the structure.** Move a section between the columns or up and down in `Fleet page / Body`: every page follows. One page only: its "Show …" properties.

**Differences from the app.** Table columns stay in one place (app: up to 6 px to the left in A lot of data; wider first column in Sub-con vehicle). Title, tags and table text sit 1 px lower. Page grey is the COMPASS value `#f5f5f5`, app `#f5f7f9`. Breadcrumb text starts 4 px further left, as in Trips.

**Still local although COMPASS has a part (both Fleet sections).** The library did not load on 30 Dec 2026 (two rounds, no error), so these are drawn locally; swap them after the plugin was reopened: the text field in `Fleet / Dialog Content` (Input / Textarea `cc68fda28b588cd76050193ab1bcd2f2ed64fd4d`), the icons in `Fleet page / Icon` (FileText `90fd8b59bbb9f56489345851f78939ea5603752a`, FileImage `1b330813f13ee254c1bde889c8941bc8d67f07bb`, ClockCircleFilled `4798590c64e176c90ceb044c79ebbcebf03c7490`) and the breadcrumb of the Top Bar (`545741c7c73f64611bccd24ed4c73c8698dbda9a`). Table rows stay local: the COMPASS cell has no date with tag and time left. `#ad4e00` and `#d46b08` are plain values.

## Reason under the title (30 Dec 2026)

- The user calls these header lines "remark"; they are the reasons for suspension, rejection and deactivation, not the field Remarks. Options `whyLook` and `whyLong`, only when "Status and approval" is "Reason under the title too". Code: `fleetmix/reason.tsx`.

## Default of the details page (user, 30 Dec 2026)

- Owners one per line, phones below the name, tag on every date, equipment and documents as tables, no time ago at Registration Date, reason with an icon, no country flag; set in `starts` of `fleetLink`. What is listed in `HERE` belongs to the page, so the drawer keeps one text, no phones, tag with time left and equipment as fields.

**Reason under the title, 30 Dec 2026:** eight looks added after the user found the icon look weak: `halves`, `beside`, `panel` (two columns), `first`, `bare`, `line`, `comment`, `table`. The chip already says "Rejected", so they do not repeat it unless there are two reasons (suspended and rejected).
**On-board Unit Number** comes from MOVE-666 (Vehicle Fields: In-vehicle Equipment), row 6: exactly 10 digits, required to approve an own vehicle. The numbers shown in the app are made up.

**Rejection details, 30 Dec 2026 (product request):** on the details page Rejected, its user, date and reason can be one field in Additional Information (`oneWhy`, `fleetmix/onefield.tsx`). Page only; the drawer is as it was. Off while the status has a section of its own.

### Details page Default (user, 31 Dec 2026)

Set in `fleetmix/mix.ts`: `starts.default` and the map `OWN`. Wide column: Basic Information (3 per row), Expiry Dates, Financial Data, Images & Documents. Narrow: Specifications, In-Vehicle Equipment (tick per status, icons), Additional Information. `why` is page-own, so the drawer still shows the reason under the title. The fire extinguisher is in both Expiry Dates and In-Vehicle Equipment (part `fire`).

### Figma equal to the app (31 Dec 2026)

Every Figma state has a sample in the app, on vehicle `v12`: Expired page `expired,saidNo` (drawer `expired`), Sub-con `subcon`, Checks pending page `noEquip` (drawer `pending`), Rejected `rejected`, Deactivated `out`, Due soon `soon`, Little data = set `empty`, A lot of data = set `all` (drawer `own,owners,permits,files`). Open with `#/fleet/v12?data=<sample>` or `#/fleet?open=v12&data=<sample>`. Pending Approval is `v11`, Suspended `v15`. Dates in the app move with today; Figma shows 31 Dec 2026.
Seen in the app, not changed: with three equipment columns "Extinguisher" breaks in the middle of the word.

**Sample day (31 Dec 2026).** "Today" in this module is `sampleNow()` from `src/sampleDay.ts`, fixed on 31 Dec 2026 so the app and Figma show the same dates. Do not call `dayjs()` without a value here.
