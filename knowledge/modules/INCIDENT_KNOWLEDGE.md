# Incident (web, Operations): knowledge base

Figma file **🧩 Incident** `klLZVU6RWB07TZP3uq0n9K`. Migration from the old libraries to COMPASS + ATOM Business Component (`Library=COMPASS`). Same method as Service & Maintenance (`SERVICE_MAINTENANCE_KNOWLEDGE.md`, the closest twin: same page layout, same `Aux/Create` frames), Sub-Con Contract & Payment and Route Template. Rules: `MIGRATION_PLAYBOOK.md` §0–§2. Tool: figma-console MCP only, always `fileKey`.

## 1. Legacy inventory (20 Dec 2026, read-only)
Pages: `0:1` Thumbnail · `1:71` separator · **`23691:148675` Incident** (section **`23691:174843` "Incident"**, 51 children; plus loose parts outside it: 11 `Aux/Create` frames at x 41 000–52 000, local component sets, `RT-Page Wireframes` at x 60 715) · `23691:148676` separator · `1:72` Table · `1:73` Wireframes · `5591:536400` Production (129 children, older scratch copied from other modules: Customer, RT-Page Wireframes, Iteration 1.0) · `23537:92255` Archive (empty).

**Scope (same rule as S&M / SCC):** section `Incident` only. Loose frames outside it and the Production page are out of scope.

Flows in the section (Docs/Big Title, canvas x,y) → screens:
| # | Flow | Screens (legacy id) |
|---|---|---|
| 1 | Listing Page (641,887) | `27058:26369`, `29039:18122` |
| 2 | Filter (670,4634) | `27206:20194` |
| 3 | Create (3833,887) | row y≈1650 left→right: `29220:30146`, `29087:44536`, `29068:43606`, `29079:38959`, `29087:46343`, `29118:101913`, `29141:40067`, `29141:41708`, `29278:31371`, `29118:104254` (listing after create); `29196:29474` Modal / Basic; `29278:32391`; loose `_Form / Form Item / Vertical` ×2 `29197:33084`+`29197:33085` (one row) |
| 4 | Detail Page (670,7387) | `27147:28761` RT-Page Wireframes, `29398:44824` |
| 5 | Drawer (2820,7387) | `29139:30491` |
| 6 | Manage Taxi Claim › Create (5607,7826) | `29068:46290`, `29124:110576`, `29386:35353` |
| 7 | Manage Taxi Claim › Edit (10551,7826) | `29201:34409`, `29338:41014` (the "View" label has no screen, only a note) |
| 8 | Edit (5609,10111) | `29201:36841` |
| 9 | Resolve (5609,13728) | `29050:40607` |
| 10 | Reopen (7868,13728) | `29144:27834` |
Notes on canvas (not migrated): one incident report per schedule; Liable Party single select; Other Parties Involved multi select; "Click view will be open new tab…"; "After create status will be open". Arrows: 6 vectors. `image 244` not cloned.

**Components (top level, walk stops at instances):** Table cell `2e57cc0c` 314 · Text `a0729167` 255 · **Button Icon `132d42ea` 228 (rich-text editor toolbar, 19 per screen × 12)** · _Form / Form Item / Vertical `733d5311` 112 · Table cell 2.0 `f17bd782` 76 · Button `da2f6b04` 32 · R/Table Header Linked Trips `56a699cb` 32 · Side Navbar `97e5d782` 25 · Toaster `3f91c543` 25 + `71e38f72` 12 · RT-Table Modal with Overlay 2.0 `548c530c` 25 · TRP-Header Wrapper `d38826f4` 23 · Detail Drawer Status `99a30402` 20 · Table Header Cell `ab6a9f3a` 17 · Table Pagination `aa77920f` 16 · OC-Drawers Element `74b727cd` 16 · Filter Bar 3.0 `68a47412` 12 · Anchor `6fd7598b` 12 · Button Close · Slot / Icon · Dropdown Menu Item · BusCom-Detail Header Content `67621848` 9 · RT-Details Content Sub-Section 8 · Title Detail Pages 8 · Modal / Basic 5 · Document Upload Input 3 · …
**Local module components** (page Incident, outside the section): `Incident` `908bcb20` 12 (set `21133:31073`), `Frame 2608742` `a4c7e14b` 12, `Related Schedule` `79211b05` 10, `Frame 2608729` `a4b292e0` 9, `Frame 2608736` `1aa8890a` 9, `Incident Timeline` `29e5d0f4` 9, `Penalties` `e1cb77e9` 9, `Taxi Claim 2.0` `0dcf07d7` 5.
Deep inventory of the 27 OLD clones (descending into instances): 192 sets, root plugin data `incDeepInv`. 81 old sets are already in the S&M swap map; the rest are mostly privates inside parts that get swapped whole.
**No catalog equivalent:** rich-text toolbar (`Button Icon` `132d42ea` + Text B / Italic / Underline / Strikethrough / Highlighter / H1–H5 / list / align / paperclip / code / image icons) on 3.1–3.9, 3.12, 4.2, 8.1; `RT-CP-Order` `da1e2b13` (inside Incident Timeline / Frame 2608729 / Modal); `Document Upload Input` (catalog: no-equivalent); `R/Table Header Linked Trips`, `Table cell`, `Table cell 2.0` (catalog: no-equivalent → local pattern components, Route Template way).

## 2. Side-by-side page (20 Dec 2026)
Restore points "Before Incident COMPASS side-by-side page (20 Dec 2026)" and "Incident side-by-side page with OLD clones (20 Dec 2026)". Page **`29895:164912`** `🧭 Incident — COMPASS side by side` (end of page list). 10 sections stacked (3400 wide, 400 gap), ids in root plugin data `incSections` ([[n, id]]): `29895:164913` 1 Listing, `…164982` 2 Filter, `…164998` 3 Create (13 rows; 3.11 = Modal / Basic, 3.13 = the two loose form items wrapped in one frame), `…166384` 4 Detail Page, `…167548` 5 Drawer, `…167739` 6 Taxi Claim Create, `…167818` 7 Taxi Claim Edit, `…167886` 8 Edit, `…167953` 9 Resolve, `…167981` 10 Reopen. **27 OLD clones** `OLD · n.m <name>` at x 100, y 150 + (m-1)·1800, plugin data `src` = legacy id(s, joined by `+`). Plan in root plugin data `incPlan`. Legacy section still 51 children.

## 3. Routines (copied from Service & Maintenance, 20 Dec)
Copied through `figma.clientStorage` (key `xfer_sm`, shared by the plugin across files) and renamed `sm…` → `inc…` (page id replaced): `incImportCode`, `incDeepMigrate`, `incNestedFix`, `incTopFix`, `incTagFix`, `incRoleFix`, `incParityAudit`, `incRollout`, `incModalFix`, `incTabsApply`. S&M data kept for reference: `incSmSwapAll` (S&M swap map, set ids are S&M ids → must be rebuilt with this file's imports), `incSmImports`, `incSmLocal`. Import queue `incImportQueue` = the 86 sets S&M imported (names + keys).

## 4. Imports, swap map, INC patterns (21 Dec 2026)
- After the user reopened the plugin in this file (connection time changed; a reopen in another file does not help): `incImportCode` (rewritten: tries set import, then component import; 20 s race; stops at the first timeout) parked all **86** S&M sets as `IMPORT · …` at x −6000 on page `29895:164912` (`incImports`). ATOM `Title Detail Pages`, `BusCom-Header Text`, `Filter Bar 3.0`, `Table Header Buttons`, `BusCom-Detail Header Content` hung or were taken from instances already in the OLD clones (`harvested:1`). Restore point "Incident: 86 library sets parked (21 Dec 2026)".
- Extra Incident sets: `InputNumber`, `Input / Pre Post Tab`, `Icon / ExclamationCircleFilled` (harvested after their hung imports landed). **Still missing: Icon / MoreOutlined, LinkOutlined, PaperClipOutlined, ExpandAltOutlined, Upload / Files List** (imports hang; retry after a plugin reopen, or the user places them by hand at x −6000).
- Swap map: `incSwap` = S&M map translated by set name (81) + 6 COMPASS private parts harvested from imported sets (`_Select / Select Input`, `_Form / Form Label Vertical`, `_Input / Input Caption`, `_DatePicker / DatePicker Input / Outlined`, `_Dropdown Menu / Dropdown Divider`, `_Breadcrumb / Breadcrumb Link`); `incSwapAll` = that + Radio, old Textarea `6c8db29c`, InputNumber `ab371183`, Input / Pre Post Tab `d6c4e368`, ExclamationCircleFilled + the 8 local sets → `INC/…` (100 keys). Old keys `incOldKeys` (185 = deep inventory minus target keys).
- **`INC/…` local patterns** in section `🧩 INC Pattern Components` (x 3800 on the page; `incLocal` = old local key → {src, id}): `INC/Incident` `29898:177117`, `INC/Frame 2608729` `…177382`, `INC/Related Schedule` `…177609`, `INC/Frame 2608736` `…177722`, `INC/Incident Timeline` `…177735`, `INC/Frame 2608742` `…177949`, `INC/Penalties` `…177979`, `INC/Taxi Claim 2.0` `…177998`; all run through `incDeepMigrate` (keep `132d42ea` rich-text toolbar) + `incNestedFix` (`incINCRoots`) → 0 old left. Plus **`INC/Header Actions`** `29898:343962` (Type=Create: COMPASS Button Default "Cancel" + Primary "Create"; Type=Save as: Cancel + COMPASS `_Select / Select Input` 136 w "Save as" + Primary "Completed").

## 5. Pilot (21 Dec 2026)
Pairs in root plugin data `incPilotPairs`: 1.1 listing, 2.1 filter, 3.1 create, 3.11 modal, 4.1 detail page, 5.1 drawer, 6.1 taxi claim modal, 9.1 resolve (NEW at x 1740, plugin data `src`, `oldClone`, `chain`=1). Runner **`incStep`** (args `OLDID`, `LISTKEY`; one screen per call, 4–23 s): clone → `incDeepMigrate` (keep rich-text toolbar) → `incNestedFix` ×≤3 → `incTopFix` → `incTagFix` → `incRoleFix` → `incTabsApply` → **`incLocalSync`** → **`incRichTextFix`** → **`incHeaderFix`** → **`incInnerSwap`** (ROOTS `Table Filter Dropdown 2.0`) → **`incLabelFix`** → **`incAnchorFrameFix`** → **`incCellFix`** → hide empty tag cells. New routines (all root plugin data, args `PAIRS` = plugin-data key of [[old,new]]):
- `incLocalSync`: inside instances of local module components, copies text and visibility from OLD to NEW by path (same layer name; swapped instances may differ in name). Needed because overrides on a screen's local instance (e.g. label "Remarks", empty Incident Date) are lost when the instance is swapped to its `INC/…` twin. First version copied visibility by index into swapped COMPASS parts and hid the table headers → names must match.
- `incRichTextFix`: restores the instance-swap overrides inside the kept rich-text `Button Icon` (TextB, Highlighter, H1…; they fell back to the master's Plus icon).
- `incHeaderFix`: the COMPASS variant of ATOM `BusCom-Detail Header Text` has no action buttons; where legacy shows `RT-Details Button 2.0` (3.1–3.9, 3.12, 4.2, 8.1), the header is wrapped in a frame `Header Text + Actions` (horizontal, space-between, fixed to the legacy height 66) with an `INC/Header Actions` instance (button texts copied).
- `incInnerSwap`: swaps old parts inside the open filter popover (`Table Filter Dropdown 2.0`, native old content) to COMPASS, keeping texts. `incLabelFix`: COMPASS Form Label default Mark=Optional + Tooltip=True → None / False where legacy shows neither.
- `incAnchorFrameFix`: legacy frames named `Anchor` holding old `_Anchor` items (4.1) → COMPASS `Tabs / Basic` (as `incTabsApply`); both set the tab bar to the legacy height (54, row and items FILL) so the content below does not move.
- `incCellFix`: table-cell texts that are blue in legacy (links) get the COMPASS primary colour variable `VariableID:6bc82afc…/7033:36` + legacy decoration; legacy wrapping texts (auto-height) get FILL + HEIGHT (wrap); Tag / Status `Status` copied from legacy by visible text (e.g. Paid = Success).
- Audit routines: `incParityAudit` (store `parity:incPilot`), `incKeyAudit` (strict: old part counted unless the owner's main contains that key; also visible icon count).
**Result:** parity **8/8 clean**; visible icon count equal on all 8; screenshots OLD/NEW compared for 1.1, 2.1, 3.1, 4.1, 5.1, 6.1 (identical apart from the accepted 12 px table text; 3.1 header buttons 154 vs 158 px wide from COMPASS button padding). Strict key audit leftovers: rich-text toolbar on 3.1 (kept, decision pending), `Icon / ExpandAltOutlined` ×1 on 5.1 / 6.1 / 9.1 (import missing), `Table Filter Dropdown 2.0` + `Table Filter Group Header` on 2.1 (native in the ATOM filter popover, as in SCC). Restore points "Before Incident pilot (21 Dec 2026)", "Incident pilot (8 screens) (21 Dec 2026)".

## 6. Rollout complete (21 Dec 2026, user: "oke lanjutkan")
- User approved the pilot and confirmed scope = only the side-by-side page (legacy page and other pages untouched). Rich-text toolbar kept as-is (proposal accepted with the pilot).
- Restore points "Before Incident rollout (21 Dec 2026)", "Incident rollout 27/27 (21 Dec 2026)", "Incident rollout 27/27 with audit fixes (21 Dec 2026)". Pairs in `incAllPairs` (27; pilot pairs adopted), runner `incRollNext` (next OLD of `incRollList` not in `incAllPairs` → `incStep`; one screen per call, 4–19 s each; no hang).
- **Audit after rollout** found icon-count differences on 14 screens (parity was already 27/27); fixed and added to `incStep`:
  - `incTooltipFix`: `incLabelFix` had switched off label tooltips that legacy shows (3.3, 3.12, 4.2, 7.2) → Tooltip=True where the legacy label at the same path shows QuestionCircle.
  - `incIconCellFix`: legacy `Table cell` Type=Text + Icon with the text hidden (icon-only Delete / More cells in Related Schedule and Taxi Claim tables, 3.4–3.9, 8.1, 6.3, 7.1, 7.2) had become COMPASS Type=Text without the icon → COMPASS Type=Icon (legacy Size / Bordered / Hover / Sort), icon = COMPASS icon by name, or the legacy icon component when not imported yet (MoreOutlined).
  - `incVariantSync` (NAMES `_Input / Input Pre Post Tab`): the COMPASS prefix tab fell to Type=Select (extra chevron) / Size Default → legacy Type=Basic, Size=Large (6.1, 6.2, 7.2).
  - `_Dropdown Menu Item` old `b057b076` → COMPASS private `29898:20914` (`09d8cc94`) in `incSwapAll`; `incTopFix` rerun (7.1 loose row-action menu).
  - `incFilledFix`: COMPASS Input / Textarea / InputNumber in State=Filled kept the placeholder text colour override → text fills reset to the main's (14 screens); 3.2 two textareas were State=Default with legacy dark text → set to Filled.
- **Final state:** 27 OLD = 27 NEW = 27 pairs; legacy section still 51 children; parity **27/27 clean**; visible icon count equal on all 27; 26 ATOM BC instances, all `Library=COMPASS`. Strict key audit leftovers (all known): rich-text toolbar (12 screens, kept by decision), `Icon / ExpandAltOutlined` ×8 (drawer "See full details", 5.1–10.1) and `Icon / MoreOutlined` ×6 (6.3, 7.1, 7.2 icon cells) waiting for the icon import, `Table Filter Dropdown 2.0` + `Table Filter Group Header` on 2.1 (native in the ATOM filter popover).
- Screenshots OLD/NEW compared: 1.1, 2.1, 3.1, 3.3, 3.4, 4.1, 5.1, 6.1, 6.2, 7.1 (identical apart from the accepted 12 px table text and 4 px narrower COMPASS header buttons).

## 7. Resume here
- Icons: when imports work again (plugin reopen in this file), import COMPASS MoreOutlined `40a85801…`, ExpandAltOutlined `c26d188c…`, LinkOutlined `eff0538f…`, PaperClipOutlined `15859db4…` (keys in §4), add old → new to `incSwapAll`, swap the 8 ExpandAlt + 6 More instances, rerun `incKeyAudit` on `incAllPairs`. Or the user places them by hand at x −6000.
- Then user review.

## 4a. Resume here (20 Dec, superseded by §6)
- **Blocked (20 Dec): imports time out.** COMPASS `Icon / CloseOutlined` (40 s, then 15 s), COMPASS Text set (25 s) and even ATOM `Filter Bar 3.0` (25 s, already used in the file) all time out: a first hung import blocks the rest (same as SCC / S&M). Asked the user to close and reopen the Desktop Bridge plugin in this file and to check COMPASS + ATOM BC are enabled (Assets → Libraries).
- Next after the reopen: run `incImportCode` (one call, BUDGET inside 150 s; parks `IMPORT · …` at x −6000 on page `29895:164912`, ids in `incImports`), build `incSwapAll` from `incSmSwapAll` by mapping S&M set ids → this file's imported set ids by name, add the Incident locals as `INC/…` twins in a section `🧩 INC Pattern Components` (x 3800), then pilot (1.1 listing, 2.1 filter, 3.1 create, 3.11 modal, 4.1 detail, 5.1 drawer, 6.1 taxi claim, 9.1 resolve) with the S&M chain (`incDeepMigrate` → `incNestedFix` ×3 → `incTopFix` → `incTagFix` → `incRoleFix` → `incTabsApply`) + SCC lessons (Filter Bar child visibility, Text Wrapper FILL, filled-input text colour, icon counts, one screen per call).
- Open question to the user: the rich-text toolbar has no COMPASS equivalent (proposal: keep the old toolbar as-is inside NEW, like the accepted Upload cards).

## 8. Layout tidy (21 Dec 2026, user: "layout nya dirapikan… jangan menurun kebawah… pastikan tidak ada frame yang tabrakan")
Restore point "Before side-by-side layout tidy (21 Dec 2026)". The positions in §2/§5 (x 100 / x 1740, rows every 1800) are **no longer true**. Cause of the overlaps: many screens render well below their 1024 frame (content overflow up to ~2,500 px) and `INC/Incident` (vertical auto-layout set) had a fixed height, so State2 spilled over `INC/Frame 2608729`.
- Screens: each pair = OLD then NEW (200 gap), placed by **render bounds**; pairs in a grid of **3 per row** (col gap 400, row gap 300, pad 100/150); sections shelf-packed left→right, wrap at ~21k, gap 400. Page area 17,994 × 17,491 (was 3,400 × 53,700).
- Pattern section `29898:177116` moved to x 18,794, y 0; variants inside each set re-gridded (≤3 cols, gap 40, pad 20; auto-layout sets set to hug); sets shelf-packed (max 4,800 wide).
- 89 parked `IMPORT ·` instances re-gridded into 3 columns left of x −800 (from x −4,255).
- Collision check (render bounds): page level, inside every section, variants inside every set, and every child inside its section → 0 hits.

## 9. Production dup section updated (21 Dec 2026, user: "update di section tersebut… bersih tanpa design system lama")
Section **`29909:634093` "🟢 Incident 2.0"** (page Incident, x 23243) is the user's duplicate of legacy `23691:174843` (51 children, same order and positions). Restore point "Before Incident 2.0 section update (21 Dec 2026)". Each of the 28 screen nodes was replaced by a clone of its NEW screen at the same child index, x/y and original name (mapping: NEW plugin data `src` → legacy child index → dup child index). 3.13 = the two loose form items, taken from the NEW wrapper by matching offset. Clones carry plugin data `fromNew` = NEW id. Docs titles, flow labels, notes, arrows and image 244 are untouched (they hold no old-DS parts). Routine in `figma.clientStorage` key `dupReplace` (args SEC, LEG, PAGE, START, COUNT; skips nodes that already have `fromNew`).
Strict key audit of the section: only the known leftovers from §6/§7: rich-text toolbar on 12 Create/Edit screens, ExpandAltOutlined ×8 and MoreOutlined ×6 (imports blocked), Table Filter Dropdown 2.0 + Group Header on the filter screen (ATOM-native). Screens keep the legacy layout, including legacy overflow overlaps between Create screens.

## 10. App: drawer and page mix and match (23 Dec 2026, not committed)
User asked for the Trips drawer and details-page mix and match here too. The UAT look stays the default; a style shows only after it is picked in the Design panel.

- Code: `src/components/servicemaintenance/incmix/` (`view.ts` data rules, `mix.ts` parts and presets, `parts.tsx`, `IncMix.tsx`, `incmix.css`) on the shared kit `src/components/detailmix/`. Store `incidents.drawer.mix`.
- **One style for drawer and page (23 Dec 2026, user).** The page is a version (v1 to v6) of the drawer's style: `incLink` in `mix.ts`, store `incidents.page.version`. v1 info on right, v2 bento, v3 info on left, v4 halves, v5 bento with floating facts, v6 two header cards. Picking a style on either surface turns both on; Default returns both to UAT.
- Headline options (23 Dec 2026, same family as Trips): Incident No., What happened, Sentence, Slim, When and who, Two boxes, Incident to report, Calendar tile, Liable Party first. What each one already says is left out of the facts (`SAID` in `incmix/parts.tsx`).
- **UX audit (23 Dec 2026), basis of every option.** Default problems: what happened comes after ten other fields; what is still open is not shown; days between incident and report are not shown; Related Schedule takes six fields, and on the page its table is cut off on the right; claims show a total only; empty fields take a row each. Result: category and offence stand under the title in every style (the Category section stays only for several categories), open points on top. Answers per option: `incmix/audit.ts`.
- **Notes section and items below the header (24 Dec 2026, user: "harusnya ada pemisahan juga seperti untuk section remark + reason atau specific cuman remark doang", "jumlah item dibawah header sama seperti contract bisa 1 / 2 / 3 / 0").** Part `apart` "Notes section": In Basic Information (as before), Reason and Remarks, Only Remarks; one choice for drawer and page. An empty text stays a field, so "Empty fields" decides about it. "Notes" (Own titles, Side by side, Label on left) works in the drawer's section with both texts; its row is hidden where it changes nothing. Section switch "Reason and Remarks" hides both texts. `headstore.ts`: 0 to 3 items below the header, each automatic or chosen; what is left out goes back to Basic Information. An item only the other screen has (Reported By on the page, Taxi Claims in the drawer) is automatic on this one. Shared with Customer Contract: `detailmix/headdata.ts`, `detailmix/UnderRows.tsx`.
- 23 Dec 2026: the look is one theme for all modules, the content is this module's own; see TRIPS_KNOWLEDGE "Theme and Customize".
- Style names were made the same in every module on 23 Dec 2026 (`detailmix/styles.ts`): Calm, Sky cards, Airy, Blue, Numbers, Grey top, Soft, Story, Inset, Side titles, Tiles, Grouped, Ticket, Outline, Lean, Two up, Classic. Old names in older sections map through `OLD_NAMES`.
- Data rules: reported date reads "Same day" or "5 days later"; the Liable Party is said once when it is also the Fleet Owner or Driver of the trip; taxi claims have one place (unpaid = problem, else a fact or section); open points only for Open and Reopen; empty fields are named in one closing line; Bus Label equal to Route Code is said once.
- Sample data: INC-2026-240092549 now has fictional remarks, timeline, attachments and 2 paid taxi claims, so its UAT view shows this text too. Design unchanged.
- Checked at 1440 and 1280 px: every preset, 20 shuffles per surface, Edit, Mark as Resolved, Cancel, Reopen, claims, history. Not checked: Download, widths under 1280, screen reader.

## 11. Drawer content as in UAT (24 Dec 2026)
User: "sepertinya kamu masih salah dengan content di drawer karena tidak sama". UAT drawer read live (view only, four incidents: with and without schedule, two categories, Cancelled, Reopen). It has five sections, always, also when empty:

1. **Basic Information:** Reported Date, Incident Date, Liable Party, Other Parties Involved, Taxi Claims (total or "-"), Reason Provided To Customer, Remarks.
2. **Category and Offence Details:** table Incident Category, Offence Type.
3. **Related Schedule:** Start Time, Customer, Route, Fleet Owner, Vehicle, Driver; without one the text "No Related Schedule".
4. **Penalties:** Penalty Amount, Performance Adjustment, Final Actions, Penalty Remarks. The details page calls Final Actions "Action(s) Taken".
5. **Additional Information:** Last Updated On/By, Created On/By; Cancelled adds Cancelled On, Cancelled By, Cancelled Reason; Reopen adds Reopened On, Reopened By, Reason for Reopening. A Closed incident was not in the list, so its fields are unknown.

Our copy (`style=uat`) missed 4 and 5. The Default drawer also hid 2 with one category, 3 without a schedule, the Fleet Owner or Driver who is also the Liable Party, and Taxi Claims on an open incident with unpaid claims and alerts off. All fixed while Key facts is "Details section"; other looks stay short. `HistoryItem.reason` is new. The Cancel and Reopen dialogs here do not ask for a reason yet.

## 12. Looks per section (24 Dec 2026, not committed)

User: "di incident harusnya ada variasi content ... mau dibentuk table ... begitu juga dengan detail page nya". Code: `incmix/looks.tsx`, options in `incmix/mix.ts`, one audit line each in `incmix/audit.ts`.

| Section | Looks (first = Default) | Where |
| --- | --- | --- |
| Category and Offence Details | Lines, Table, Grouped by category, Label rows, Count per category | both, shared |
| Related Schedule | Trip card, Label rows, Columns, One line, Table, Two columns, Route first, Who first | both, shared |
| Penalties | Fields, Table, One line, Amount first | both, shared |
| Additional Information | Fields, Table, One line each, Latest first | both, shared |
| Taxi Claims | Table, Rows, Cards, Totals first, Grouped by status | drawer (starts with Rows) and page (Table or Rows, by version) |
| Incident Timeline | Story, Table, Per day, Latest first | page |
| Environmental Conditions | Fields, One line, Table | page |
| Attachments | List, Table, Tiles | page |

- Category as a table has its own row, "Category columns" (user: "first columnnya terlalu besar"): Fit the text (start; the category is as wide as its longest value, on one line), Offence first, Equal (as before), One column (category small above the offence). Shared by drawer and page. A narrow column of 30% was tried and left out: in the drawer it looked the same as Fit the text.
- Related Schedule, "Two columns" (user: "harusnya sama dengan detail yang diatas"): the same grid as Basic Information, Penalties and Additional Information, so Detail look, Content color and Spacing count there too. On the details page Penalties and Additional Information keep their own rows (label on the left) beside it.
- Shared: a change on one shows on the other. Taxi Claims are apart; the page starts with the drawer's look once that is not Rows.
- A row hides when its section is off. Taxi Claims in the drawer is off until turned on under Sections, or with "Claims first".
- One category is told by the page header; a look other than Lines moves it to its own section.
- Tables are `dm-table`, so "Table style" applies. One record with many fields breaks into tables of three or two columns (`Table` in looks.tsx, container queries).
- Drawer claims table: Claim Date, Amount, Remarks, Status. In a bento box too narrow for seven columns the other fields stand under the remarks. Outside a bento, the page's Table with long remarks still falls back to rows, as before.
- "Details section" keeps empty fields as "-" in every look, unless Empty fields is off.

## UAT form (read 24 Dec 2026, view only)

Create Incident, tabs Basic Information, Incident Details, Penalties. The lists live once in `incData.ts`; seeds and samples use only these values. People and companies in the app are made up.

| Label | Control | Options and rules |
|---|---|---|
| Reported Date*, Reported Time*, Reported By* | date, time, free text | date starts as today |
| Incident Date* | date | no future dates |
| Liable Party* | dropdown, one | records in three groups: Sub-contractor, Sub-contractor Driver, Tenant Staff (`PARTIES`). Never a customer or free text |
| Other Parties Involved | dropdown, many | the same list; the liable party stays in it |
| Reason Provided to Customer, Remarks | textarea | max 1000 |
| Incident Category*, Offence Type* | two linked dropdowns, rows can be added | 14 categories, each with its own offences (`OFFENCES`, UAT's typos kept); Offence Type is closed until a category is picked |
| Related Schedule | button, then a dialog with six filters and a table | closed until Incident Date is set; a click on a row picks it |
| Weather | dropdown | Cloudy, Clear, Rain, Heavy Rain |
| Road Condition | dropdown | Dry, Wet, Slippery, Construction |
| Visibility | dropdown | Clear, Low, Poor |
| Timeline: Date*, Time*, Description, file | rows | date starts as the incident date; max 1000 |
| Response and Follow-up Actions | rich text | max 1000 |
| Attachments | label and upload | max 10MB |
| Penalty Amount | number | starts at 0.00 |
| Final Action(s)* | dropdown, many | Pending, Verbal Warning, Issue of Warning Letter, Deduction, Suspend Sub-contractor, No Future Action Required. Pending stands alone, the rest combine |
| Performance Adjustment | Penalty or Incentive, amount, $ or % | open only when Liable Party is Tenant Staff |
| Penalty Remarks | textarea | max 1000 |
| Manage Taxi Claims | rows | Claim Date*, Receipt Date*, Receipt Time*, Amount*, Attachment* (2MB; JPG, PNG, PDF), Remarks (max 120), Payment Voucher No (optional) |

Assumed: a claim is Paid once it has a voucher number; the form has no status field. Not opened: Cancel, Reopen, Resolve.

No alert for "Action(s) Taken: Pending" (user, 31 Dec 2026): it was our addition, do not bring it back; the value stands in Penalties. Default 2 (user, 24 Dec 2026): the content of the style Tiles, with Category and Offence Details as a table, Related Schedule as label rows and all alerts on. The alerts above the sections can be hidden for Incidents alone: Customize, Alerts, Hidden.

Default (user, 24 Dec 2026): style Sky cards with Related Schedule as columns, Category and Offence Details as a table, two items below the header.

## Incident drawer in Figma (30 Dec 2026)

**31 Dec 2026: the parts named below were moved, renamed and partly merged. Current names and ids: FIGMA_SECTION_COMPONENTS.md.** The state frames are the same.

File "Untitled" `p1VutRj3s8FIbt2oJ7r7C8`, section `23:54843`. The agreed drawer (style Default), built from the running app. Local parts are in `24:54859` inside that section; `Drawer Section` `23:54846` and `Drawer Shell` `23:54855` are shared by drawers, in "Shared drawer parts" `23:54845`.

| State | Node |
|---|---|
| Normal (Open) | `24:57326` |
| No related schedule | `24:57714` |
| Actions menu open | `25:61753` |
| Scrolled (1000 high) | `25:62179` |
| Long text / notes open | `25:58395` / `25:58803` |
| Little data | `24:58056` |
| A lot of data (14 offences, 9 other parties, 14 claims) | `25:59211` |
| Reopen / Closed / Cancelled | `25:60188` / `25:60608` / `25:60998` |
| Closed, Actions menu open | `25:62605` |

Not in the app drawer, so not drawn: tabs, collapsibles, a schedule that opens, a list of attachments (only counted in the last line), a list of claims, alerts (hidden in Default), loading.

**Parts.** The stack: `Incident / Body` `26:83968`, one instance per section, a "Show …" property each, section variants exposed; every drawer holds one instance, `Body Content`. Sections: `Incident / Basic Information` `24:55016` (Other Parties beside Liable Party, or on its own row), `Incident / Category and Offence Details` `24:56855` (Rows One, Many), `Incident / Related Schedule` `24:55874` (Trip, No schedule), `Incident / Penalties` `24:55017`, `Incident / Additional Information` `24:56935` (Default, Reopened, Cancelled), `Incident / Also On Details Page` `24:57115`. Header: `Incident / Header` `24:57114` (Status; Offence Summary on or off), `Incident / Header, Scrolled` `24:57252`, `Incident / Key Facts` `24:56950`, `Incident / Actions Menu` `24:57251`. Small ones: `Field Row` `24:54893` (Place First, Middle, Last), `Three Fields` `24:55575`, `Two People` `24:55588`, `Full Text` `24:55597`, `Offence Header` `24:55746`, `Offence Row` `24:55829`. Reused from the Trips drawer: Field Pair, Key Fact, Split Button. Tags, buttons, menu items, table cells and icons are COMPASS.

**How to change the structure.**
- Order, new or removed section, in all twelve drawers: one edit in `Incident / Body` `26:83968`. Move a section there and every drawer follows with its own texts (tested by moving Related Schedule to the top and back; Normal, A lot of data and Cancelled kept all texts).
- One drawer only: select `Body Content` in the drawer and switch a "Show …" property off, or pick another variant of a section. The order cannot differ per drawer.
- What is inside a section, everywhere: edit the main component in `24:54859`. Add a row by putting a `Field Row` in its Content slot. Texts typed in a drawer stay as typed.
- Card look or title style of all sections: `Drawer Section`. Width, background and side space: `Drawer Shell`.
- New section: place a `Drawer Section`, fill its slot, make it a component `Incident / <Name>`, put an instance in `Incident / Body` and give it a "Show …" property. Deleting a section in the main also drops the texts typed for it in the drawers; hide it if it may come back.

**Differences from the app.** Fictional names in place of the app's sample people. The Actions menu is 170 wide (app 162). "Resolved 07 Dec 2026" sits 3 px higher. The three dots and the X are the COMPASS icons, a little lighter. Status tags are 2 px wider. The divider after Incident Date has one width per variant; in the app it follows the text (Cancelled: 14 px to the left).

## Manage Taxi Claims popup looks (31 Dec 2026)

User: "buatkan variasi untuk multiple data add ini di incident, mix and match muncul ketika pop up ini muncul". Files `incmix/claims.tsx`, `claims.css`, `claimsmix.ts`, `claimsdata.ts`; store `incidents.claims.content`, address `claimform`; one choice for drawer and page. "As now" stays in Default, Default 2 and UAT until the user picks one.

Faults of the present popup: nine columns with cut-off dates, today and $0 look filled in, no total, a missing receipt is saved without a word, Save scrolls away with many claims.

| Look | Reason | Trade-off |
|---|---|---|
| Table, receipt first | typed in the order of the paper receipt | needs a wide dialog |
| Two-line rows | room for remarks and file names | about 3 claims in view |
| Card per claim | easiest for 1 to 3 | long with 12 |
| One open at a time (recommended) | many claims stay short | one click to change another |
| Paid ones closed | unpaid in full | numbers jump |
| List and form | list and one full claim side by side | two places to look |
| Form on top, table below | compare all while changing one | one at a time |

Rows beside it: Opens as, Add Taxi Claim, New claim starts with, Duplicate a claim, Total, Errors after Save. The new looks stop at Save when a required field is empty and go to it.
