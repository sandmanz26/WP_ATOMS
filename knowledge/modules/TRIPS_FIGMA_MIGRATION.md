# Trips (web, Operations): Figma migration to COMPASS

Figma file **🧩 Trips** `6eXKTOkWGg2T8aMLNI4mSU`, page `5591:536400` 🟢 Production, section **"Iteration 4.0" `13061:77958`** (355 children, read only). Rules: `MIGRATION_PLAYBOOK.md` §0 to §2. Method and routines: `INCIDENT_KNOWLEDGE.md` §4 to §6 (closest twin) and `ROUTE_TEMPLATE_KNOWLEDGE.md` §6 to §7. The coded app has its own notes in `TRIPS_KNOWLEDGE.md`. Tool: figma-console MCP only, always `fileKey`.

## 0. Rollout (22 Dec 2026): built and checked, waiting for the user's review
User: "setuju tapi kerjakan di background". Pilot approved with its six differences. The case-study groups 19, 20, 21, 22, 23 and 25 (25 screens) stay documentation; group 24 (overlapping dates, 2 screens) was migrated because the decision named it, although it also belongs to the case studies (asked on the Review notes page). Loose parts migrated: drawer `13296:160716`, wide table `13284:270881`, modals `14061:663536`, `15083:252615`, `15083:253455`.

**Done: 131 of 131 (126 screens + 5 loose parts)** on page **`16369:547557` 🧩 Trips — COMPASS screens**, 26 sections in flow order (`grp` plugin data), packed near square (26,256 × 26,122), no overlaps. Pairs legacy → new in `trRollPairs`; rebuild them from the page with `trRecon` (plugin data `src`). Restore points: "Before Trips rollout", "Trips rollout: 46 screens", "Trips rollout: all screens built", "Trips rollout: all screens checked (22 Dec 2026)". Notes for the user: frame `16375:2249599` "Trips rollout · notes" on the Review notes page `16367:339693`.

Runner and fixes (code in `tools/figma/routines/tripsMigration.js`):
- `trDrive` (BUDGET ms) builds screens one at a time through `trRoll` (SRC); a global guard stops overlapping runs, errors go to `trSkip` and `trErr:<src>`. A legacy root that is an instance (the wide table) is detached after the clone.
- `trFixAll` (BUDGET) reruns `trSync` + `trCellFix` + `trTabFix` on every pair, resumable through `trFixDone`.
- Fixes added in the rollout: Filter Bar children paired by index (names differ: "Table Filter with Buttons" → "… 2.0"); input clear icon (Icon Right = CloseOutlined when legacy shows it); Driver Card compared by visible layer count, not only text, so hidden "Week 2" bullets stay hidden; Table cell Action column: `Type=Icon` or `Type=Multiple Icon` with the legacy icons; Tag cells take the legacy Status and label; Message keeps the legacy type (Success, Error); toasts are detached so the hidden inner Message stays hidden; open AutoComplete form items detached so the menu list stays.

Checks (all 131, separate calls):
- Text and state: clean except the accepted 12 px effects (more clipped text fits).
- Pixel comparison: 40 identical; most others are the accepted 12 px table text and 1 px rendering. Size: five screens 2 px taller (status tag). Group contact images `trips-roll-<group>.png` in the session scratchpad.
- Key audit: no unknown old parts at top level. Left: nested parts inside COMPASS Side Navbar (3,520 uses, they belong to the library), Filter Bar 3.0 ×7 and Filter Selected 3.0 ×2 (ATOM, Library=COMPASS), Calendar Item / Tab Item / Date Selector from the ATOM business library. Icon counts equal on every pair.
- Plain layers: 686 colour bindings to "WL ATOMS Components Library / 1. Colours" (Cloud/1, cloudLight, Cloud/2, White/1, #f5f7f9) and 952 to its "2. Dimensions". Not moved: COMPASS has no #f5f7f9 token; asked on the Review notes page.
- Legacy: all 151 frames have the same position and size as in `trPlan`; Production page 52 objects at start and end. Text count against `trBase` was not usable (different counting rule), so text content of legacy was not re-verified.

## 1. Pilot state (22 Dec 2026, approved)
8 of 151 screens are rebuilt beside their legacy copy; nothing published. Do not roll out before the user answers §5.

**Pilot checks**
| Pilot | NEW frame | Text, states, size | Old parts outside library masters | Pixels against legacy |
|---|---|---|---|---|
| P1 Listing | `16369:496436` | equal | 0 | table text, date field |
| P2 Drawer | `16369:505182` | equal | 0 | table text, 2 px shift in the drawer |
| P3 Details page | `16369:515977` | equal | 0 | table text, tab weight |
| P4 Create form | `16369:461028` | equal | 0 | Trip Type text only |
| P5 Active days modal | `16369:418602` | equal | 0 | identical |
| P6 Assign driver modal | `16369:466179` | equal | 0 | identical |
| P7 Blackout date picker | `16369:411365` | equal | 0 | corners of the selected day (40 px) |
| P8 Linked route modal | `16369:523251` | equal | 0 | table text |

- Inside library masters, still old: 27 parts in COMPASS Side Navbar on each screen (accepted by the user for Route Template), and `Icon / FilterOutlined` in ATOM Table Filter with Buttons 2.0 on P1 and P2.
- ATOM instances (Date Selector, Table Filter with Buttons 2.0, Table Header Buttons) are all `Library=COMPASS`. Icon counts equal; the close icon in the three modals only has another name inside COMPASS Button Close.
- The text and state audit does not see everything: the selected days of P5 were lost while it reported "clean". **Always compare pixels** (export both, difference above 40) and look.
- No overlaps on the page. Legacy: 173 of 173 frames have the same position, size and visible text as before the work, and the 8 pilot sources equal their copies layer by layer. `trBase` is not reliable (it counts hidden layers differently from run to run); do not use it.

**Differences to accept or reject:** listed in §5 question 7.

**Exact next step after approval**
1. Create the 32 group sections from `trPlan` with the layout of §4, clone the OLD copies, keep the 8 pilots.
2. Run `trStep` with one OLD id per call (4 to 45 s). Then `trParityAudit`, `trKeyAudit`, and the pixel comparison per screen.
3. New ground the pilot did not cover: Message toasts (`3f91c543`, `71e38f72` are detached now, not swapped), filter popover, calendar (`dadcc3e1`), accordion rows, AutoComplete, `RT-CP-Order`, Schedule Item (old set), the open Cascader.

**Imports:** 123 library parts are parked left of the pilot (`IMPORT · …`, ids in `trImports`). Imports hung again at first, on Form Item Vertical (large set), then finished on their own after about ten minutes. While waiting, most parts could be taken from nested instances of the sets that had arrived. Load `SF Pro` Regular before parking, and remember that `createInstance` lands on the open page first: a failed move left one stray instance on Production, removed the same day.

**Routines** (root plugin data; copy in `tools/figma/routines/tripsMigration.js`): the S&M chain plus
- `trSync`: walks legacy and new in parallel; copies visibility, text, font weight and **variant** overrides; restores the filled text colour; fixes the first radio button.
- `trCellFix`: table cells (wrap, link and grey text, hidden avatar, size; legacy line height only where three lines would not fit), disabled fields, chevrons, tab bar height.
- `trDeepMigrate`: maps the old cell types (Text + Icon, Empty, Quick Actions) and tag statuses.

## 2. Inventory: 151 screens, 32 groups
Order and ids in root plugin data `trPlan`. Screens are the 1440 wide frames (six drawer states are 450 high).

| Group | Screens | Group | Screens |
|---|---|---|---|
| 01 Listing | 2 | 11c Assign driver, monthly | 14 |
| 02 Download | 1 | 12 Route | 5 |
| 03 Filter | 3 | 13 Save | 3 |
| 04 Drawer | 7 | 14 Edit, current | 4 |
| 05 Delete | 2 | 15 Edit, tab states | 3 |
| 06 Details page | 6 | 16 Edit, future edit | 12 |
| 07 Batch blackout | 7 | 17 Edit, keep effective date | 3 |
| 08 Create, basic information | 5 | 18 Edit, several fields | 9 |
| 09a Active days, weekly | 4 | 19 Case: more than 2 weeks | 2 |
| 09b Daily | 4 | 20 Case: schedule accordion | 2 |
| 09c Monthly dates | 5 | 21 Case: route status changed | 1 |
| 09d Monthly day | 3 | 22 Case: driver assignment | 3 |
| 09e No repeat | 4 | 23 Case: schedule detail states | 1 |
| 09f Delete schedule | 2 | 24 Case: overlapping dates | 2 |
| 10 Blackout days | 5 | 25 Case: edit active days after driver | 16 |
| 11a Assign driver | 7 | 11b Edit driver | 4 |

**Not screens:** 97 `Docs/…` labels, titles and notes, 30 loose texts, 50 arrows, 5 images, 1 group of flow lines, 3 title rows. **18 loose parts** (detail views next to screens): drawer `13296:160716`, table `13284:270881`, modals `14061:663536` `15083:252615` `15083:253455`, driver cards `13652:149855` `13735:183465` `15036:229143` `15036:229087`, table parts `13692:139190` `13692:139235`, schedule parts `14808:339879` `14883:210627` `14883:210690` `14883:210986` `14883:223631` `14883:223911`, cascader menu `14068:698154`. Everything on the page outside the section (local sets, trials, copies of screens) is out of scope.

**Identical pairs** (compared by position, size and text of every visible layer): `13650:163560` = `15361:210845`; `14427:847896` = `14369:741949`; `13506:1386971` = `13506:1388443`; `13506:1390017` = `14713:269154`; `14854:207844` = `14883:211313`; `14707:245297` = `14883:226525`; `14713:272951` = `14883:227127`; `14862:213598` = `14862:214843`. They belong to different steps, so the proposal is to migrate both.

## 3. Key audit of the legacy screens
Deep walk, hidden layers skipped: 32,585 instances from 170 sets, **0 COMPASS**. So everything is old, and ATOM BC instances still have to become `Library=COMPASS`. Full list: root plugin data `trDeepInv` (key → name, count, count in the pilot screens).
- **72 sets have a direct target** (`trKeyToImport`): Button 2,537, Table cell 2,691, Table cell 2.0 1,459, Form Item Vertical 1,193, Table Header Item 938, Select 654, Text 636, Title 618, Radio 479, Tag / Status 467, DatePicker 355, TimePicker 238, Side Navbar 151, icons, and so on. Unlike Service & Maintenance, `Table cell` types with an icon or a tag need the Route Template way (`RT/Table cell · Text + Icon`, `· Text + Tag`).
- **98 sets without a direct target.** Most are wrappers that get detached so that their parts can be swapped (`RT-Table Modal with Overlay 2.0`, `Table Header`, `Breadcrumbs`, `Table Footer`, `R/Table …`, `RT-Details …`), or private parts (§1 step 3).
- Follow earlier user decisions: table text 12 px, RT-Section Header → COMPASS Title Level 4, `R/Table …` rebuilt on COMPASS Table cell, old parts inside the COMPASS Side Navbar master stay.

**Local sets** (the six `TR/…` twins are built, section "TR components" on the pilot page, 0 old parts, compared with their originals by image):

| Set | Use | Plan |
|---|---|---|
| Repeat Date Item `13197:454373` | 707 | `TR/Repeat Date Item`; hand-drawn, no library part inside |
| Driver Card `13600:142196` (13 variants) | 328 | `TR/Driver Card`; also "no-equivalent" in the catalog |
| Schedule Item 2.0 `13733:170809` (5) and Schedule Item `13600:142176` (main not on any page) | 135, 12 | `TR/Schedule Item` |
| Repeat Pattern `13228:90058`, Repeat Pattern Option `13197:454350` | 55, 25 | `TR/Repeat Pattern`, `TR/Repeat Pattern Option`; accordion rows: check COMPASS Collapse |
| Frame 138 `13557:109936` | 12 | `TR/Blackout Row` (dates + calendar icon) |
| TRP-Header Wrapper `7383:147630` | 149 | ATOM BusCom-HeaderWrapper; detach when the buttons differ |
| RT-Form Sections `13354:78683`, RT-Form Sections - A `13558:131004`, Trips/Modals Assignment `13486:1370509`, Table Contents 2.0 `13095:163007`, TR - Drawers `14343:177241`, RT-Detail Header Text / Content, RT-Details Button / Action Button 2.0 | 1 to 135 | detach in the pilot; decide on components after the pilot |

**No equivalent in COMPASS or ATOM BC** (searched in the catalog): Driver Card, Schedule Item 2.0, Repeat Date Item, Repeat Pattern, `RT-CP-Order` `da1e2b13` (stop number).

## 4. Pages made
- **`16366:333585` 🧭 Trips — COMPASS side by side** (`trPage`), section `16366:334030` "Pilot · one screen per type", 6,760 × 6,624, two pairs per row. OLD copies carry plugin data `src`, NEW frames also `oldClone`. Pairs in `trPilotPairs`.

| Pilot | Legacy | OLD copy |
|---|---|---|
| P1 Listing | `13103:389669` | `16366:334031` |
| P2 Drawer | `13296:169590` | `16366:334043` |
| P3 Details page | `14183:196848` | `16366:334284` |
| P4 Create form | `13194:450657` | `16366:334532` |
| P5 Active days modal | `13462:1364523` | `16366:334551` |
| P6 Assign driver modal | `13506:1383558` | `16366:334590` |
| P7 Blackout date picker | `13650:144665` | `16366:334603` |
| P8 Linked route modal | `13506:1392532` | `16366:334645` |

- **Layout plan for the rollout:** one section per group, named as in §2, pairs OLD + NEW with 200 between, 3 pairs per row (2 for small groups), column gap 400, row gap 300, placed by render bounds (long pages reach 2,352 high). Sections packed left to right, wrap so that the page stays near square.
- **`16367:339693` 📝 Review notes** with the questions below.
- Restore points: "Before Trips COMPASS migration (21 Dec 2026)", "Trips: pilot page with legacy copies (21 Dec 2026)", "Before Trips pilot build (21 Dec 2026)", "Trips: library parts placed, first pilot pass (22 Dec 2026)", "Trips pilot: 8 new screens checked (22 Dec 2026)".
- Legacy check: see §1.

## 5. Questions for the user (before the rollout, not before the pilot)
1. The 27 case-study screens (groups 19 to 25): migrate, or keep as documentation?
2. Identical pairs: migrate both (proposal)?
3. Monthly (Day) is labelled "Updated on Front End | Design not updated": migrate as it is, or update first?
4. Loose parts: migrate only the drawer, the wide table and the modals (proposal)?
5. Group 24 is labelled "on Fixing": final?
6. Stop number `RT-CP-Order` (18 uses on two create screens, none in the pilot): COMPASS Badge / Basic, the closest part but made for counts, or a small `TR/` component?
7. Accept these pilot differences? Tables 12 px instead of 14 px with wider lines in two-line cells (as in Route Template); Last Updated field 10 px wider; drawer status tag 2 px higher, so content starts 2 px lower; active tab semibold; disabled Trip Type text 16 px instead of 14 px; corners of the selected day.

## 6. Other files still waiting
Fleet, Sub-contractor Driver and Incident leftovers wait for those files to be opened with the plugin (HANDOFF, "DS migration resumed").
