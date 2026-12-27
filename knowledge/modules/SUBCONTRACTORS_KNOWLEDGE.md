# Sub-contractors (web, Operations): knowledge base

Figma file **WLA: Operations – Sub-contractors** `akcbDM4gFJpqv2um88fv2k` (legacy). Different module from Sub-contractor *Driver* (`SUBCON_DRIVER_KNOWLEDGE.md`), but built from the same legacy template, so the SCD migration recipe and routines apply (`MIGRATION_PLAYBOOK.md`).

## 1. Legacy inventory (17 Dec 2026, read-only)
| Page | Ticket | Screens (1440 wide) |
|---|---|---|
| `8001:29` ✏️ MOVE-583 View Sub-contractors Details | MOVE-583 | 4 |
| `4001:7` ✏️ MOVE-562 Create Sub-contractor | MOVE-562 | 7 |
| `8001:9` ✏️ MOVE-577 Edit Sub-contractor | MOVE-577 | 13 |
| `8001:14` ✏️ MOVE-579 Approve/Revert Creation | MOVE-579 | 8 |
| `8052:568789` ✏️ MOVE-584 Suspend | MOVE-584 | 5 |
| `8052:574479` ✏️ MOVE-585 Unsuspend | MOVE-585 | 4 |
| `8001:19` ✏️ MOVE-578 Deactivate | MOVE-578 | 6 |
| `8001:24` ✏️ MOVE-580 View List | MOVE-580 | 19 |
Total 66 screens (before de-duplication). Every screen is a `Page Wireframes` instance (key `fcb234ab…`) holding `Page Interaction Section` + `Side Navbar` (all 66), `Toaster Pop-up Message` (10), `Table Modal with Overlay` (4), `Drawers` (1).
- No ticket snapshot for this epic in `knowledge/jira/` yet: read tickets in Jira when available, else ask the user.

## 2. Plan (user rule 16 Dec: legacy untouched, flows identical, only DS changes)
**Format decided by the user (17 Dec 2026): follow the Route Point Manager file, all on ONE page.** RPM page `14708:496103`: one white section per flow (`<n> · <flow> (MOVE-…)`), each row = `OLD · <n.m> <state>` clone at x 100 and `NEW · <n.m> <state>` at x 1740, rows 1800 apart; on the right of the same page a dark `Updated` worksheet section and a white `🧩 <Module> Pattern Components` section.
1. New page `🧭 Sub-contractors — COMPASS side by side`: one section per ticket, OLD clones of every legacy screen (`src` plugin data = legacy id), in legacy order.
2. NEW column: pilot one screen per type (listing, details drawer, create/edit form, modal, toast) → user approval.
3. Roll out with local `SC/…` pattern components (reuse SCD routines), then `parityAudit` (text, states, render height, on-screen, icons) + key audit = 0 old components.
Status: inventory only; nothing created in the file yet.

## 3. Side-by-side page built (17 Dec 2026)
Restore point "Before Sub-contractors COMPASS side-by-side page (17 Dec 2026)". Page `9018:383098` `🧭 Sub-contractors — COMPASS side by side` (after the MOVE-580 page). Sections, OLD clones at x 100, rows 1800 apart, NEW column (x 1740) empty for now:
`9019:383099` 1 · Listing (19) · `9019:432002` 2 · Details (4) · `9019:442261` 3 · Create (7) · `9019:456024` 4 · Edit (13) · `9019:486180` 5 · Approve / Revert (8) · `9019:509768` 6 · Suspend (5) · `9019:524528` 7 · Unsuspend (4) · `9019:536305` 8 · Deactivate (6). Each OLD clone is named `OLD · <n.m> Page Wireframes` and carries plugin data `src` = legacy id (66/66). Empty `Updated` (dark) and `🧩 SC Pattern Components` sections at x 3800. Legacy pages verified unchanged (66 screens). Plan + order in root plugin data `scPlan`.
Next: pilot NEW screens (one per type), user approval, then rollout and parity audit.

## 4. Pilot (17 Dec 2026)
Libraries: COMPASS and ATOM Business Component are **not enabled** in this file (enabled: "ATOMS Design System (DO NOT TOUCH)", "Components and styles", "Subcontractor Templates"). Importing by key still works through the official Figma MCP `use_figma` (`importComponentSetByKeyAsync`); the desktop plugin import timed out. Imported sets are parked as `IMPORT · <name>` at x -6000 on page `9018:383098` (keep them: swaps reference their set ids).
Method: clone OLD → `detachInstance()` the clone → `deepMigrate.js` (repo `tools/figma/routines/`, root plugin data `deepMigrate`, swap map `scSwap`, navbar `9022:145304` = COMPASS Side Navbar with the "Route Point Manager" item hidden).
Pilot NEW frames (x 1740 next to their OLD): 1.1 listing `9023:798961`, 2.3 details drawer `9023:821910`, 2.4 full details page `9023:844407`, 3.2 create form `9023:852549`, 3.4 listing + toast `9023:861173`, 6.4 suspend modal `9023:883917`. Pairs in root plugin data `scPilotPairs2`.
Checks after fixes: key audit **0 old-library components**; unknown-library parts: only 4 `_Image / Operation Icon` (Edit Image modal, 3.2: no COMPASS equivalent, ask the user); `parityAudit` (text on screen, control states, render height): **6/6 clean**; icon diff: equal; screenshots compared for 1.1, 2.3, 2.4, 3.2, 6.4.
Fixes found during the pilot (now in the routine or listed): ATOM BC sets default to `Library=Old` → set COMPASS; match the target variant by property values; ATOM BC Date Selector `Type=Last Updated` stacks its label (64 px) → use one-line `Type=Date` and write the texts back; legacy first-column notes ("Need to …", "Currently managed …") are hidden in legacy and must stay hidden; Website `Input / Pre Post Tab` prefix "https://"; old `Button Close` (`a04688f1`) → COMPASS Button Close `9027:16` (added to `scSwap`).
Restore points: "Before Sub-contractors listing pilot (17 Dec 2026)", "Sub-contractors pilot screens on COMPASS + ATOM BC (17 Dec 2026)".
Next: user approval of the pilot, then roll out to the other 60 screens with the same routine + parity / key / icon audits per section.

## 5. Rollout pass 1 (17 Dec 2026, user: "ya betul lanjutkan")
Restore points: "Before Sub-contractors rollout (17 Dec 2026)", "Sub-contractors rollout: before nested swap (17 Dec 2026)", "Sub-contractors: 66 NEW screens on COMPASS + ATOM BC, rollout pass 1 (17 Dec 2026)".
- **All 66 NEW frames built** (`NEW · n.m` at x 1740 next to each OLD; plugin data `src` = legacy id, `oldClone` = OLD clone id, `v1b`=1). Pairs in root plugin data `scAllPairs` ([oldCloneId, newId, num]). The 6 pilot frames were rebuilt too (same routine), ids changed.
- Routine: `deepMigrate.js` (v1) inlined (eval is blocked in the plugin), resumable by section; ~5–8 s per screen.
- `scSwap` additions: `d99a863d` old `_Form / Form Item / Vertical` → COMPASS Form Item `9024:106398`; `f310bd7a` old InfoCircleFilled → COMPASS `9022:136352`; `910d6343` old Form Label → COMPASS `9022:139842`; `03406020` old Input Caption → COMPASS `9022:124606`.
- Post-fixes: legacy notes ("Need to … / Currently managed by Denise and team") hidden where legacy hides or clips them (visibility + clip-aware count); Website prefix `https://` and Post Tab off on 3.2, 3.3, 4.4, 4.5.

**Key audit (top level, visible): 18 old-library instances left**
| Component | Count | Screens | Why |
|---|---|---|---|
| `Icon / CloseOutlined` (old, inside detached `Tag / Basic` filter chips) | 10 | 1.5–1.11 | COMPASS `Tag / Basic` and `Icon / CloseOutlined` are not in the file; desktop import times out |
| `_Upload / Upload List Item / Picture card` | 8 | 3.3, 3.6, 3.7, 4.4, 4.5, 4.10, 4.12, 4.13 | No COMPASS equivalent in the catalog (only Upload / Button, Drag and Drop, Files List): ask the user |

**Swap targets lost from the file:** `9025:256` (COMPASS AutoComplete), `9025:1037` (AutoComplete With Button), `9024:106374` (MinusOutlined), `9024:106378` (ReloadOutlined) no longer exist. Imported library components with no instance are dropped by Figma: always park one instance (`IMPORT · …`) per imported set. Re-import them through the official Figma MCP (`use_figma`), which this Mac session did not have.

**Parity (visible text, clip-aware): 48/66 clean.** Open:
1. Filter popover open state lost (1.3–1.9): the ATOM BC `Table Filter with Buttons 2.0` swap drops the legacy open popover (Filter, Subcontractor Status, Approval Status, Clear all filters). Same problem SCD solved with Filter Bar 3.0's built-in popover synced from `src` (SUBCON KB §8.13+).
2. Table rows (1.5–1.11, 1.14, 1.15, 1.18, 1.19): legacy empty / filtered rows become COMPASS default rows ("Westpoint", "Tar Tong Transport"). Needs a column-by-column refill like `scdTableParity.js`.
3. Form Items `Type=Autocomplete` (Postal Code + Search, Country of Operation, Payment Date "5th of every month") on 3.6, 3.7, 4.10, 4.12, 4.13: COMPASS Form Item has no Autocomplete type, so the swap falls back to Text and loses the value. Fix = keep the old Form Item, detach it and swap its parts (needs the re-imported AutoComplete sets).

**Nested old instances (inside COMPASS parts, by key):** the v1 swap keeps instance-swap overrides, so COMPASS parts still hold old nested parts (e.g. Input `5ee57331` inside Form Items → values look like placeholders; Avatar / Badge / Select Menu inside table cells). This was also true of the approved pilots. A blanket nested swap (tried 17 Dec) dropped overrides and broke screens (reverted by rebuilding all 66); `deepMigrate2.js` (override replay) also failed. Needs a per-component fix (Input state/value first).

## 6. Re-check (17 Dec 2026, audit only, nothing edited in Figma)
Read-only re-check of page `9018:383098` against `scAllPairs` (66 pairs), run through the Desktop Bridge (Local Mode, `fileKey`). No plugin data was written (parity run in memory, not in `parity:<key>`). Screenshots compared for 1.5 and 4.10 (file was active).

**Leftovers are not 0.** Top level: 18 old instances (as expected). Nested: ~2,000 old instances inside COMPASS / ATOM BC parts on all 66 screens.

### 6.1 Key audit, top level (visible, not descending into instances)
All other top-level sets are COMPASS (Breadcrumb, Title, Button, Input, Table cell / Header Item, Pagination, Side Navbar, Form Item, Pre Post Tab, Avatar, Button Close, icons) or ATOM BC (Date Selector, Table Filter with Buttons 2.0).
| Component (key) | Library | Count | Screens |
|---|---|---|---|
| `Icon / CloseOutlined` (`8bf173da`) | old | 10 | 1.5–1.11 (detached filter chips) |
| `_Upload / Upload List Item / Picture card` (`43a88843`) | old | 8 | 3.3, 3.6, 3.7, 4.4, 4.5, 4.10, 4.12, 4.13 |
Nothing else: matches §5.

### 6.2 Nested audit (descending; a nested set counts when its key is not part of the outer component's own master tree, i.e. an override kept from legacy)
| Old key | Name | Inside | Count | Screens |
|---|---|---|---|---|
| `f3f4d98b` | Tag / Status (old, catalog) | COMPASS Table cell | 1024 | all 56 table screens |
| `8ae652dc` | Avatar (old, catalog) | COMPASS Table cell | 512 | all 56 table screens |
| `910d6343` | _Form / Form Label Vertical (old, catalog) | COMPASS Form Item | 199 | 3.2, 3.3, 3.6, 3.7, 4.4, 4.5, 4.10, 4.12, 4.13 |
| `5ee57331` | Input (old, catalog) | COMPASS Form Item | 116 | same 9 forms |
| `91fddb1e` | _Breadcrumb / Breadcrumb Link (old, catalog) | COMPASS Breadcrumb | 56 | all table screens |
| `7218275b` | Icon / PlusOutlined (not in catalog, foreign) | COMPASS Button | 56 | all table screens |
| `d6c4e368` | Input / Pre Post Tab (foreign) | COMPASS Form Item | 18 | 9 forms |
| `fe1de237` | _Pagination / Pagination Item / Number (foreign) | COMPASS Pagination | 14 | 1.15, 1.19, 4.2, 4.3, 4.7, 4.9, 8.6 |
| `ef0cbe50` | Icon / UploadOutlined (foreign) | COMPASS Form Item | 9 | 9 forms |
| `0ddce5a0` | _Form / Form Label Vertical (foreign) | COMPASS Form Item | 8 | upload screens |
| `a8a8966d` | Table Header Buttons (foreign) | ATOM BC Table Filter 2.0 | 7 | 1.5–1.11 |
| `d50cf848` | Loader (foreign) | COMPASS Form Item | 4 | 4.5, 4.10, 4.12, 4.13 |
Also seen nested but native to their parent (not counted): old-catalog keys `2ea8fa92` Select Menu (5: 5.4, 5.7, 6.3, 7.3, 8.3), `4c64fbf4` Badge / Basic and `57695fc0` UserOutlined inside COMPASS Side Navbar. Check the Select Menu parent before fixing.

### 6.3 Parity (parityAudit logic, clip-aware): 45/66 clean (was 48: state checks now also catch disabled states)
| Group | Screens | Finding |
|---|---|---|
| Filter popover lost | 1.3–1.9 | legacy open popover (Filter, Subcontractor Status, Approval Status, options, Clear all filters) missing; disabled states lost |
| Placeholder table rows | 1.5–1.11, 1.14, 1.15, 1.18, 1.19 | legacy empty rows → COMPASS default rows (Westpoint, Tar Tong Transport…) |
| Pagination size changer | 1.5–1.11, 1.14, 1.18 | legacy `10 / page` disabled → enabled in NEW |
| Address fields disabled | 3.3, 3.6, 3.7, 4.4, 4.5, 4.10, 4.12, 4.13 | Postal Code, Street Address, Unit No., Building Name disabled in legacy, normal in NEW |
| Autocomplete values | 3.6, 3.7, 4.10, 4.12, 4.13 | `618781` + Search button lost (shows "Input"), Payment Date "5th / 6th of every month" lost |
| Odd text diff | 3.6 (lost "Billing Details", added "UEN No. *"), 4.10 (added `67767667`, `🇸🇬`, `+65`) | scroll / clip position differs; check visually |
No render-height or size differences.

### 6.4 Visual spot check
- **Placeholder-looking values (grey where legacy is black)**: every filled value on 3.3, 3.6, 3.7, 4.4, 4.5, 4.10, 4.12, 4.13 (names, email, UEN, address, Country of Operation). Cause: old nested `Input` `5ee57331` inside COMPASS Form Item.
- 4.10: Country of Operation loses its × clear icon; Postal Code loses value + Search button; form content shifted (Business Contact row cut differently).
- 1.5: filter popover gone; two extra Westpoint rows with photo avatars below the 8 legacy rows.
- Prefixes (`#`, `https://`, `+65`) and carets present where checked.

### 6.5 Legacy
All 8 ✏️ MOVE pages present with 4 + 7 + 13 + 8 + 5 + 4 + 6 + 19 = **66** `Page Wireframes` screens; every NEW frame's `src` resolves.

### 6.6 Prioritised fix list
1. Form values: replace old nested `Input` / Form Label / Pre Post Tab inside COMPASS Form Item with COMPASS parts per component, writing value + state back (fixes grey values, disabled address fields). 9 screens.
2. Autocomplete fields (3.6, 3.7, 4.10, 4.12, 4.13): needs COMPASS AutoComplete re-imported (official Figma MCP), then rebuild Postal Code + Search and Payment Date.
3. Filter popovers 1.3–1.9: rebuild open state (Filter Bar 3.0 approach from SCD), plus Tag / Basic + CloseOutlined chips (needs import).
4. Table rows on 10 listing screens: column-by-column refill like `scdTableParity.js`; then Tag / Status + Avatar nested in Table cells (1,536) swapped to COMPASS.
5. Pagination `10 / page` disabled state; Breadcrumb Link, PlusOutlined, Pagination Number, Table Header Buttons, Upload / Loader nested leftovers.
6. Upload Picture card (8): ask the user (no COMPASS equivalent in catalog).

## 7. Form fix after the re-check (17 Dec 2026, user: RPM migration is the quality bar)
- On the 9 form screens (3.2, 3.3, 3.6, 3.7, 4.4, 4.5, 4.10, 4.12, 4.13) the nested old `Input` (`5ee57331`) and old `_Form / Form Label Vertical` (`910d6343`) inside COMPASS Form Items were swapped to COMPASS (Input `9022:124533`, Label `9022:139842`), one at a time with a fresh lookup after each swap (ids under a swapped instance change), copying unambiguous properties (State, Text, booleans) and the visible texts. Frames marked `fiFix`=1.
- Grey "placeholder-looking" values came from a **text fill override at 0.25 opacity** left on the Input text, not from the state: COMPASS `State=Filled` is 0.88. Fixed by copying the text fills from the instance's main component (14 per screen).
- Still open on these screens: the legacy inputs carry an extra × (`Icon / CloseOutlined`, allow-clear) that COMPASS Input does not have; needs COMPASS CloseOutlined (import) for `Icon Right`. Autocomplete fields (Country of Operation, Postal Code + Search, Payment Date) wait for the AutoComplete re-import. 3.6 shows a slightly different scroll offset than legacy.

## 8. Finishing pass (18 Dec 2026, part 1)
Restore points: "Before Sub-contractors table + nested parts fix (18 Dec 2026)", "Before removing hidden Edit Image modal from Sub-contractors NEW forms (18 Dec 2026)". Tool: figma-console Desktop Bridge, Local Mode (`fileKey`). Screenshots: `figma_capture_screenshot` only sees the active file, so pairs were checked with `node.exportAsync` (JPG, base64 returned, decoded locally).
- **Old-key definition.** Root plugin data `scOldKeys` = every component key in the 66 OLD clones minus the COMPASS / ATOM BC target sets (`scSwap` targets + `IMPORT · …`). A nested instance is a leftover when its main differs from the node at the same index path inside the outer instance's own main **and** its key is in `scOldKeys`. Needed because COMPASS / ATOM BC masters themselves use some old-catalog parts natively (Side Navbar → old Avatar, ATOM BC Date Selector → old Button, Filter 2.0 → old Tag / Status); those are library-owned and not counted.
- **Tables.** Legacy blank rows (cells with no text) had become COMPASS default rows (Westpoint, Tar Tong Transport) on 1.5–1.11, 1.14, 1.15, 1.18, 1.19: the NEW cell frame is now emptied (276 cells; frame plugin data `blankRows`). Nested Tag / Status, Avatar, Breadcrumb Link, PlusOutlined, Pagination Number, Table Header Buttons, Pre Post Tab, Form Label → COMPASS on all 66 screens with `scNestedFix.js` (repo `tools/figma/routines/`; frame marker `nestFix`=1). Tag colour mapped from the label (Active / Approved → Success, Pending Approval → Processing, Suspended → Warning, Deactivated / Rejected → Error, others Default) and the legacy label written back (1,024 tags). The old tag carried the row Actions menu (Select Menu) inside it: rebuilt as `Actions menu (COMPASS Select Menu)` at the legacy position on 5.4, 5.7, 6.3, 7.3, 8.3. `10 / page` set Disabled where legacy is (1.5–1.11, 1.14, 1.18).
- **Filter popover (1.3–1.9).** ATOM BC `Table Filter with Buttons 2.0` `Active=True` (its own Dropdown 2.0): date selectors and Text items hidden, the first two `Type=Select` Form Items relabelled Subcontractor Status / Approval Status, Select `Active` / `Placement` and Select Input `Type=Multiple` + `State` copied, values written into the multiple-selection chips (extra chips hidden), open menu items copied. Header button set to the legacy `State=Filtered, Version=Icons Only Filtered One/Two` so the count (1 / 2) shows.
- **Filter chips (1.5–1.11).** COMPASS `Tag / Basic` imported (set `9022:136847`, parked `IMPORT · tagBasic`) and `Icon / CloseOutlined` (`9022:124726`, `IMPORT · closeOutlined`); the 10 detached chip frames replaced by `Variant=Closeable, Border=Yes` with the legacy text.
- **Allow-clear ×:** COMPASS Input `Icon Right`=true + `Icon Right Name`=CloseOutlined on every input whose legacy twin shows the ×, 14 per form on 3.3, 3.6, 3.7, 4.4, 4.5, 4.10, 4.12, 4.13.
- **Scroll offset:** the `Forms` frame inside `Form Content Wrapper` is 32 px lower than legacy on 3.6, 3.7, 4.12, 4.13. Set to the legacy y on 3.6 ("Billing Details" back, UEN scrolled out as in legacy). On 3.7, 4.12, 4.13 the legacy y clips a field that legacy shows (the Autocomplete fields are shorter in NEW), so they stay at -1256 until the Autocomplete rebuild; re-check the offset after it.
- **Hidden Edit Image modal removed** from the 9 NEW form frames (`Modal / With Overlay`, hidden in all 9 legacy twins; held 36 old `_Image / Operation Icon` + hidden old Rotate / Swap / Minus / Reload icons). Same precedent as SCD §8.14 (hidden legacy layers removed).
- **Parity note:** the `[D]` state difference on Postal Code / Street Address / Unit No. / Building Name (3.3–4.13) is an audit artefact: legacy wraps the Billing address block in a `… Input` variant named `Filled (Disabled)` / `Disabled (Filled)`; the inner Inputs are `State=Disabled` on both sides.

**Imports that time out (desktop `importComponentByKeyAsync`, 45 s guard; catalog keys in `migration-catalog.json`):** Icon / MinusOutlined `5871fedb`, AutoComplete `d46ceddf`, Input / Search `d777a03a`, AutoComplete / With Button `3aedc7c8`, Icon / UploadOutlined `4c9becb3`; not tried yet: ReloadOutlined `2a27ae8a`, RotateLeft `becd64bd`, RotateRight `740b1a45`, SwapOutlined `93b795ba`, Spin `f6c1c04b`. Tag / Basic and CloseOutlined imported instantly because the file already held them. Asked the user (18 Dec) to enable COMPASS in this file and drop one instance of each off-canvas as `IMPORT · …`.

**State after part 1:** text parity 61/66 (clip-aware); left: 3.6, 3.7, 4.10, 4.12, 4.13; the state check also flags the address `[D]` artefact above on 3.3–4.13. Open items on the form screens: (Postal Code `618781` + Search button, Payment Date "5th / 6th of every month" and Country of Operation value grey = Autocomplete fallback; Loader spinner in Street Address on 4.5, 4.10, 4.12, 4.13 replaced by the × because COMPASS Input has one right-icon slot). Key audit: top level only the 8 accepted Upload picture cards; nested only `Icon / UploadOutlined` (old, `ef0cbe50`) in the Logo upload Button on 9 forms.

## 9. Finishing pass, part 2 (18 Dec 2026): migration complete
User (18 Dec): "COMPASS is already added to the library". It was: a retry with a 130 s guard imported AutoComplete in 17 s, and the rest followed in about 2 s. The earlier 45 s timeouts were the first library fetch being slow, not a missing library. **Lesson: when an import times out, retry once with a long guard before asking the user.** Parked: `IMPORT · autoComplete` (set `9045:576227`), `autoCompleteBtn` (`9045:576145`), `inputSearch` (`9045:575996`), `upload` (`9045:575988`), `spin` (`9045:576498`), `minus` (`9045:575986`), `reload` (`9045:576521`); `scSwap` updated.
- Nested old `Icon / UploadOutlined` in the Logo upload Button → COMPASS (9 forms).
- **Autocomplete Form Items** (Country of Incorporation on 3.2, Country of Operation, Country of Business, Postal Code ×2–3, Payment Date; 51 fields on 9 forms): the COMPASS Form Item's Input slot swapped to COMPASS `AutoComplete` (Button=False) or `AutoComplete / With Button` (Postal Code + Search), same `Active / Size / Type` as legacy, inner Input / Input Search properties and visible texts copied (Suffix "of every month", × where legacy has it, value colours from legacy).
  - Gotcha: swapping a nested instance keeps the old slot's own overrides (stroke, padding 12, fill), giving a double border and a grey box. `resetOverrides()` on a nested instance also **reverts the instance swap** to the native component, so don't use it after a swap. Fix: copy fills / strokes / paddings / radius from the new main component onto the swapped root and its inner Input.
- Inputs whose fill override hid the COMPASS Disabled grey (3 per form, Billing address) reset to the main fills.
- **Loader:** Street Address (business block) on 4.5, 4.10, 4.12, 4.13 shows COMPASS `Spin` (Size=Small, label hidden) in `Icon Right`. COMPASS Input has one right-icon slot, so the legacy × next to the spinner is not shown there. This is the only known visual difference.
- Scroll offset: `Forms` y set to the legacy value on every form (3.6, 3.7, 4.12, 4.13); with the Autocomplete heights now 70 as legacy, nothing is clipped differently.
- Billing Postal Code (disabled in legacy): COMPASS `Input / Search` has no Disabled state; text and Search button are greyed from legacy, the input box stays white. Minor, listed.

**Final audits (18 Dec 2026):** parity (visible text clip-aware, render height, frame size) **66/66 clean**. The address `[D]` flag (§8) is an artefact. Key audit across all 66 NEW frames: top level **only the 8 accepted `_Upload / Upload List Item / Picture card`** (user decision 18 Dec, no COMPASS equivalent). Nested: **0**. Legacy pages were not touched (read only through the OLD clones). Screenshots checked: 1.5, 1.6 (OLD/NEW), 4.10, 4.12 (OLD/NEW).

## 10. Empty `Updated` and `🧩 SC Pattern Components` sections (found 21 Dec 2026, user: "kok ini ternyata belum ada isinya")
Read-only check. Both sections (`9019:554011` Updated, `9019:554012` 🧩 SC Pattern Components, x 3800, 8000 × 4000) were created as empty placeholders on 17 Dec (§3) and **never filled**. Why: the migration route changed in the pilot (§4): every OLD clone was **detached** and its parts swapped straight to COMPASS / ATOM BC (`deepMigrate.js`), so there is no repeated local component to collect. Legacy also has **no local components** (its parts came from the "Subcontractor Templates" library, now detached). Plan step 3 ("roll out with local `SC/…` pattern components") and the RPM-style worksheet were skipped and not logged. The 66 NEW screens are finished and audited (§9); only these two sections are missing.
Repeated detached blocks found across NEW screens (candidates for `SC/…`): Table Module 1156w (56 screens: header, frozen + scrollable columns, pagination), Highlights Card / Grid 795w (45) and 566w (11), the sub-contractor form `Forms` 684w (9 Create/Edit screens, 16 fields), Table Modal with Overlay / Modals 600w (4), Page Interaction Section 1204w (66). Waiting for the user: what `Updated` should hold (RPM worksheet vs production duplicate) and which blocks become `SC/…` components.

## 11. `Updated` section built (21 Dec 2026, user chose "a copy of the original design with the new screens")
Restore points "Before Sub-contractors Updated section build (21 Dec 2026)" / "Sub-contractors Updated section built (21 Dec 2026)". The original design is 8 `User Flow` sections, one per ticket page (580 `8052:567308`, 583 `8037:669219`, 562 `8038:28144`, 577 `8039:54505`, 579 `8052:538118`, 584 `8052:568790`, 585 `8052:574480`, 578 `8057:433180`). Each was cloned into `Updated` `9019:554011` as `MOVE-… — Updated` (plugin data `copyOf` = original section id; routine `figma.clientStorage` `scCopySec`), then its 66 `Page Wireframes` screens replaced by clones of the NEW screens at the same child index, x/y and name (plugin data `fromNew`; routine `scUpdReplace`, checks name + x against the original before replacing). Sizes all 1440×1024 = original. Arrows, texts and background rectangles untouched (no component instances in them). Sub-sections packed into a near-square grid (Updated 35,760 × 37,188 at x 3800, y 0); `🧩 SC Pattern Components` moved below it (y 37,788), still empty. Parked `IMPORT ·` instances re-gridded into 2 columns left of x −800 (they overlapped). Collision check: 0. Originals on the ticket pages untouched.
Still open: `🧩 SC Pattern Components` (needs the user's choice of blocks, §10).

## 12. `SC/…` pattern components (started 21 Dec 2026, user: "Ya, buat komponennya")
Plan (method = RPM KB §2.5–2.6 + `MOBILE_PATTERN_COMPONENTS.md` §7): build each component from one real block of the `Updated` copies, data differences as overrides, variants only for structural differences; apply on a clone of each screen, keep the swap only when the 2× PNG export is byte-identical, else leave the screen and list it. Candidates (§10): Table Module 1156w (56), Highlights Card / Grid 795w (45) + 566w (11), `Forms` 684w (9), Modals / Table Modal with Overlay (4). Apply to the `Updated` copies; side-by-side NEW frames stay as migration evidence (ask the user if they want those swapped too).
**Done 21 Dec 2026.** Restore points "Before SC pattern components (21 Dec 2026)" / "SC pattern components applied (21 Dec 2026)". Section `🧩 SC Pattern Components` `9019:554012` (x 3800, y 37,788):

| Component | Id | Variants | Uses in `Updated` |
|---|---|---|---|
| `SC/Highlights Card` | `9050:914040` | none; text property `Title` | nested ×2 in the grid |
| `SC/Highlights Card Grid` | `9050:915788` | Layout = Full `9050:914101` (795, gap 16) / Compact `9050:915785` (566, gap 24) | 56 |
| `SC/Table Module` | `9050:916810` | Filter Tags=0: View = Default `9050:916808`, Scrolled `9052:996292`, Filter open `9052:996480`; Filter Tags=1 `9052:996104` and =2 `9050:916809`, both View = Filter open | 56 |
| `SC/Sub-contractor Form` | `9052:1019218` | Mode=Create State=Empty `9052:1019057`, Create Filled `9052:1019133`, Edit Filled `9052:1019217` | 9 |
| `SC/Confirm Modal` | `9052:1027943` | Type = Confirm action `9052:1019238` / Unsaved changes `9052:1027942` | 4 |

125 blocks swapped. **Proof: all 66 `Updated` screens are byte-identical PNGs to their NEW screens** (NEW cloned to the same canvas position before export, otherwise sub-pixel offsets differ by a few bytes; `figma.clientStorage` `scCmpCode`). Side-by-side NEW frames were not swapped (migration evidence). Not published. The form still holds the 8 accepted old Upload Picture cards (§9). The 1- and 2-tag table masters are built from filtered tables, so they hold fewer rows than the 0-tag one.

**Routine** `figma.clientStorage` `scApply4` (args COMP, IDS): inserts an instance at the block's index, copies visibility, nested main + properties, text, fills and strokes by path (pair by name, then position), hides extra component layers, compares PNG bytes, removes the original only if identical.
Gotchas:
- `figma.skipInvisibleInstanceChildren` stays set between calls; set it to false or hidden layers break the pairing.
- Repeated `loadFontAsync` during the copy hung whole runs (timers included). Load the fonts once at the start; then 3–10 s per table.
- A call that passes the bridge timeout keeps running; starting another one meanwhile gave 4 duplicate instances (screens 4.1, 4.6, 5.1, 1.15). The per-block check could not see them, the full-screen comparison did; removed.
