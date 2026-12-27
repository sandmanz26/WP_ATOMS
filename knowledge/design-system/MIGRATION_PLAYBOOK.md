# Migration playbook: old design to the new design system

Read this before moving any Figma file from the old libraries to **COMPASS** and **ATOM Business Component (`Library=COMPASS`)**. Written 1 Dec 2026 from the ATOM Business Component, Sub-contractor Driver, Route Point Manager and Fleet migrations.

Companions: `migration-catalog.json` (keys and old-to-new map), `tools/find-component.py` (lookup), `tools/figma/routines/` (reusable scripts), `COMPONENT_MAP.md` (which component for which UI), `ATOM_BC_SAFE_MIGRATION.md` (rules for editing the library itself).


## 0. Definition of done (user, 14 Dec 2026) — read first

The goal of a migration is **zero old-library components** on the migrated page. Nothing less counts as done.

1. **No silent skips.** If a screen or state is hard (open popover, open picker, special header, nested legacy part), it is still in scope. Do not mark it "kept" or "for review" and move on. Either migrate it in the same pass, or stop and ask the user, naming each screen.
2. **Audit by key before saying "done".** Run the full-page audit:
   - list every visible top-level instance (do not descend into instances);
   - check each set key against `migration-catalog.json` / `tools/find-component.py`.

   Anything that is not COMPASS, ATOM BC (`Library=COMPASS`) or a local pattern built from them is a leftover. **An ATOM BC instance with `Library=Old` counts as a leftover** (user, 18 Dec 2026): read `instance.componentProperties.Library.value` for every ATOM BC instance.
3. **"No equivalent" needs proof.** Search the catalog (`find-component.py "<name>"`) in COMPASS **and** ATOM BC before keeping an old part. The Sub-con Driver side navbar was wrongly kept: COMPASS `Side Navbar` exists.
4. **Every report includes the audit table** (component → library → count) and the count of leftovers. If leftovers are above 0, the report says so first, in the first line.

Incident that created this rule: Sub-con Driver, 30 Nov–1 Dec. 14 open-filter screens, header-menu screens, 13 open pickers and the side navbar were skipped and flagged. They were never revisited, and the progress was reported as complete. The user found them on 14 Dec.

## 1. The user's method (follow in this order)
1. **Group** the screens (by flow, then by screen type).
2. **Duplicate and update** components, one pilot screen per type.
3. **Re-arrange** on a clean worksheet; old pages stay untouched.
4. **Collect repeated patterns**.
5. **Convert to business components**, then apply to every screen.

**Scope of step 5 (user, 16 Dec 2026):** the business components are applied **only to the re-arranged worksheet** (our new 1–2 pages). Legacy pages stay exactly as they are and are never edited. The new pages must stay aligned with legacy: **no flow may change** (same screens, same steps and order, same states, same copy; only the design-system parts are swapped). Anything that differs from legacy is either a ticket-backed change the user approved or a finding to report.

**Ticket-backed differences (user, 16 Dec 2026):** a difference that comes from a Jira ticket (copy, removed column, renamed label) or a screen that exists only because a ticket asks for it may stay, but it must be **marked**: prefix the frame name with `🎫` and put a `🎫 Ticket change` memo under the frame (ticket key, what differs from legacy, date). Everything else must match legacy. Feature (ticket) audits are a separate step after the DS migration.

Always: restore point before bulk edits, a note on the canvas for what changed and what needs confirmation, repo notes in the same turn, ask when there is no equivalent. Show the pilot and get approval before rolling out.

## 2. Day-one checklist (about 10 minutes)
1. `figma_list_open_files`. The user opens the Desktop Bridge plugin in the target file. The server is shared by all sessions: **always pass `fileKey`**.
2. **Check before any other work (user, 18 Dec 2026):** in the target file, import one small COMPASS key (e.g. `Icon / CloseOutlined` `bf9c6d12…`) and one ATOM BC set with a 30–45 s race. A timeout means the library is not enabled in that file: ask the user to enable COMPASS and ATOM BC (Assets → Libraries) **first**, before inventory or page work. `teamLibrary.getAvailableLibraryVariableCollectionsAsync` is not proof: COMPASS was enabled and still not listed. Origin: Route Template, where the pilot stalled after the page was built.
2. Is ATOM Business Component **published**, and are it and COMPASS **enabled** in the target file? (`getPublishStatusAsync` in the library; official MCP `get_libraries` for the file.) Enabling a library does not publish its changes.
3. Look up keys: `python3 -I tools/find-component.py "<name>" --variants`, old parts with `--old`.
4. Bring components in through the **official Figma MCP** `use_figma` (section 3). Do not import through the desktop plugin: it hangs.
5. **ATOM BC → `Library=COMPASS` (18 Dec 2026):** every ATOM BC set defaults to `Library=Old`. After each create or swap, `instance.setProperties({Library:'COMPASS'})` and check it. Inventory: `ATOM_BC_SAFE_MIGRATION.md`, "Library=COMPASS inventory".
6. Inventory the legacy composites and their used variants (`scdInvCode.js`): that list is the pattern list.

## 3. Importing components (the fast way)
`create_session` first; load the `figma-use` and `figma-generate-design` skills; then in `use_figma`:

```js
const page = await figma.getNodeByIdAsync(PAGE_ID);
await figma.setCurrentPageAsync(page);
const keys = { a: '<variant key>', b: '<variant key>' };
const res = await Promise.allSettled(Object.values(keys).map(k => figma.importComponentByKeyAsync(k)));
let y = 0; const ids = [];
for (const r of res) { if (r.status !== 'fulfilled') continue; const i = r.value.createInstance(); i.x = FREE_X; i.y = y; y += i.height + 80; ids.push(i.id); }
return ids;
```
Do **not** append them inside frames there: the server has no SF Pro Text, so the call fails and rolls back. Move them with the desktop plugin afterwards. Ten components take one call.

## 4. Desktop plugin: what works and what breaks
| Do | Because |
|---|---|
| Load only `SF Pro Text` Regular and Semibold, `SF Pro` Semibold (add what `getRangeAllFontNames` reports) | Loading other SF Pro styles hung a script |
| Small steps, time marks, a time budget per loop, progress in node plugin data | A hung script cannot be stopped; re-runs must be safe |
| `timeout` up to 300000; after a timeout inspect first | The script may still finish |
| **Verify persistence after every batch** (count the processed nodes in a new call), then `saveVersionHistoryAsync` | On 30 Nov a crash lost 123 converted screens that had been reported done |
| Clone one big section per call | Cloning 8 large sections at once disconnected the plugin |
| Screenshot a few screens (clone into a temporary frame), never a whole big section | Large `exportAsync` disconnected the plugin |
| Screenshot with `exportAsync` + `base64Encode` through `figma_execute` | The active file is shared between sessions |
| Re-apply text after changing a nested variant (`Library`, `Line`, `Type`) | The switch resets nested overrides |
| `detachInstance()` outer to inner; expect up to 13 s for a listing screen | Needed to replace composite parts |
| Compare old and new by screenshot, not by name | Same name, different job (see section 6) |
| Read source texts by walking `children` by hand, never truncate them in a scan | `findAll` skipped text inside nested instances; 40-character slices produced cut-off copy |
| After building variants, compare every instance's visible text with the source scan | Screenshots alone missed dropped tags |
| Never pass a node's `fontName` with `variationSettings` to `loadFontAsync`; load `{family, style}` | The call never returns |
| In dropdown / menu instances filter to `visible` rows before editing | Hidden sample rows sit between the visible ones |
| "Unable to establish connection to Figma" in the plugin: wait, retry once, read through `use_figma` meanwhile | The desktop connection dropped for about a minute and recovered |

## 5. Routines (`tools/figma/routines/`)
Each file is a function body. Run with
`(new Function(<arg names>, 'return (async()=>{' + code + '})()'))(...)`, or keep it in root plugin data. Node ids inside them belong to the file they were written for: edit them first.

| File | Arguments | Use |
|---|---|---|
| `scdSigCode.js` | `pid, figma` | Signature per screen to detect duplicates |
| `scdBuild.js` | `figma` | Build a consolidated flow page from a plan |
| `scdInvCode.js` | `figma` | Inventory of legacy composites and variants |
| `scdFieldsCode.js` | `figma` | Build field business components from COMPASS form items |
| `scdConvH.js` | `figma, only, limit` | Per screen: detach, replace header, highlights, filter row; resumable |
| `scdFieldScan.js` | `figma, limit` | Full text scan of each form field into screen plugin data |
| `scdFieldVariants.js` | `figma, limit` | Build / rebuild one variant per field state in place (keeps component ids); supersedes `scdFieldsCode.js` |
| `scdFieldApply.js` | `figma, limit, only` | Replace a form wrapper with field instances; open-picker fields are detached and kept; resumable |
| `scdDrawerApply.js` | `figma, limit, only` | Replace legacy drawers with the module drawer component, keeping status tags and open menu; resumable |
| `atomAddVariants.js` | `id, figma` | Add `Library=Old` / `COMPASS` variants to a set or component |
| `atomMigrate2.js` | `root, figma` | Swap old library parts inside one variant, restore text |
| `atomSwapLib.js`, `atomRestoreDeep.js`, `atomRestoreLib2.js` | see file | Earlier swap map; copy overrides from the old twin |

## 6. Traps (same name, different job)
- Old `Switch` in Inspection Item is a Yes / No **segmented control**: do not swap to COMPASS Switch.
- Old `Activity Table DatePicker` has a **preset menu**; COMPASS DatePicker does not.
- Remote `Date Selector` is one line; the local ATOM one stacks the label.
- ATOM HeaderWrapper `Type=Create` shows a **detail** header; the create / edit form header is `Type=Edit`.
- `Filter Bar 3.0` with `Table Filter with Buttons Active=True` carries an open dropdown: hide it when the popover is closed.
- Underscore components (`_Breadcrumb / …`, `_DatePicker Input`, form labels) are not published: take them from a nested instance of the parent.
- COMPASS `Tag / Status` has only Success, Processing, Error, Warning, Default.
- ATOM BC COMPASS variants may not respond to component properties (found 1 Dec, see the audit doc): check the text changed, otherwise type on the layer.
- COMPASS `_Select / Select Input` shows tags only with `Type=Multiple`; extra "Item" chips stay visible, so hide the unused ones.
- `Input / Pre Post Tab` comes in size Small (24 px) inside COMPASS Form Item: set `Size=Default`.
- Character counter = Input `Show Count`; clear icon = `Icon Right` + `Icon / CloseOutlined` (`bf9c6d12f0def3a0c11c2d5499b70a110b6c5aee`); delete = `Icon / DeleteOutlined` (`e3db3fabfe884e4286f954bc887416129ff455ae`).
- A tag beside a form label cannot go inside the label instance: wrap the item in a frame and position the tag absolutely.
- The COMPASS file also holds `BC/…` components (Group Content Cell, Drawers Template, Detail Page Template, Sales/Row Content, Tabs) under page "Create Quotation". The migrations used ATOM Business Component; **ask the user which is the source of truth** if it matters.

## 7. Old to new map (parts found in ATOM Business Component)
Full keys: `migration-catalog.json`, key `legacyToNew`. `no-equivalent` and `unmapped` need a decision.

| Old component | Old key | New | Method | Note |
|---|---|---|---|---|
| Activity Table DatePicker | `4a6572f4` | DatePicker | partial | closed state: DatePicker Input Range=True (nested in COMPASS DatePicker). Open preset menu has no equivalent: keep |
| Anchor | `6fd7598b` | Anchor | swap | library import hung once |
| Avatar | `8ae652dc` | Avatar | swap |  |
| Badge / Basic | `4c64fbf4` | - | unmapped |  |
| Breadcrumb | `cda5ef02` | Breadcrumb | swap |  |
| Breadcrumbs | `715466d3` | Breadcrumb | swap | then hide unused links |
| Button | `da2f6b04` | Button | swap | same name in both libraries: compare keys |
| Button Close | `a04688f1` | Button Close | swap |  |
| Buttons | `7e119cac` | - | unmapped |  |
| Checkbox | `c1b98c9e` | Checkbox | swap |  |
| Content Cell | `c8ced438` | Content Cell (ATOM BC) | swap |  |
| Date Selector | `180c01cd` | Date Selector (ATOM BC) | check | remote Date Selector lays out in one line, local one stacks the label: screenshot before accepting |
| Document Upload Input | `c68b3c85` | - | no-equivalent | ask the user: keep or rebuild as a business component |
| Driver Card | `c4bb16ea` | - | no-equivalent | ask the user: keep or rebuild as a business component |
| Form / Form Item / Vertical | `733d5311` | Form / Form Item / Vertical | swap | slow for Type=Select: swap one, clone the rest |
| Group Content Cell | `dd3b7f40` | Group Content Cell (ATOM BC) | swap |  |
| Icon / ArrowLeftOutlined | `8a25a580` | Icon / ArrowLeftOutlined | swap |  |
| Icon / CarOutlined | `1789f6ea` | Icon / CarOutlined | swap |  |
| Icon / CaretDownOutlined | `50e8b84c` | Icon / CaretDownOutlined | swap |  |
| Icon / EditOutlined | `243ab6b3` | Icon / EditOutlined | swap |  |
| Icon / ExpandAltOutlined | `26c41637` | Icon / ExpandAltOutlined | swap |  |
| Icon / HomeOutlined | `a4d1a253` | Icon / HomeOutlined | swap |  |
| Icon / RightOutlined | `dd0f6b08` | Icon / RightOutlined | swap |  |
| Icon / SearchOutlined | `2d7c3bd5` | Icon / SearchOutlined | swap |  |
| Icon / UserOutlined | `57695fc0` | Icon / UserOutlined | swap |  |
| Input | `5ee57331` | Input | swap |  |
| Pagination | `241f0aad` | Pagination | swap |  |
| R - Section Anchor | `01de5f38` | - | no-equivalent | ask the user: keep or rebuild as a business component |
| R/Table Cell Content Future | `f6f77803` | - | no-equivalent | ask the user: keep or rebuild as a business component |
| R/Table Header Future | `e2b510a8` | - | no-equivalent | ask the user: keep or rebuild as a business component |
| R/Table Header Route | `21751885` | - | no-equivalent | ask the user: keep or rebuild as a business component |
| RT-Detail Header Text | `243cf2e3` | BusCom-Header Text (ATOM BC) | swap |  |
| RT-Details Action Button 2.0 | `138e2230` | BusCom-Details Action Button 2.0 (ATOM BC) | swap |  |
| RT-Details Button 2.0 | `72896dce` | - | unmapped |  |
| RT-Details Content | `5fe46e81` | - | no-equivalent | ask the user: keep or rebuild as a business component |
| RT-Details Content Row | `a4177a5f` | - | no-equivalent | ask the user: keep or rebuild as a business component |
| RT-Section Header | `41d1c0f0` | - | no-equivalent | ask the user: keep or rebuild as a business component |
| Radio | `78d39215` | Radio | swap |  |
| Schedule Item 2.0 | `7e43538f` | - | no-equivalent | ask the user: keep or rebuild as a business component |
| Select | `aa11c007` | Select | swap |  |
| Select Menu | `2ea8fa92` | Select Menu | swap |  |
| Slot / Icon | `9d23d94f` | Slot / Icon | swap | library import hung once |
| Sub-header | `f8d9a832` | - | detach | old Sub-header: detach to plain text |
| Switch | `be7285d9` | Switch / Basic | check | if the old Switch is a Yes/No segmented control do not swap (candidate: COMPASS Segmented, needs approval) |
| Table Filter Group | `2970e234` | - | no-equivalent | ask the user: keep or rebuild as a business component |
| Table Filter Group Header | `dfec759a` | - | hand-built | Table Filter Group Header: detach, name "(hand-built)" |
| Table Filter with Buttons | `396fe391` | Table Filter with Buttons 2.0 (ATOM BC) | swap | match Version / Active |
| Table Header Button | `92329763` | - | unmapped |  |
| Table cell | `2e57cc0c` | - | no-equivalent | ask the user: keep or rebuild as a business component |
| Table cell 2.0 | `f17bd782` | - | no-equivalent | ask the user: keep or rebuild as a business component |
| Tag / Basic | `cddf046a` | Tag / Basic | swap |  |
| Tag / Status | `f3f4d98b` | Tag / Status | swap | status map: Active=Success, Suspended=Warning, Pending Approval=Processing, Pending Information=Default, Deactivated/Rejected=Error |
| Text | `a0729167` | - | detach | old Text: detach to plain text |
| Title | `c5c9463d` | Title | swap |  |
| Trip Form | `7dfd38f4` | - | no-equivalent | ask the user: keep or rebuild as a business component |
| _Breadcrumb / Breadcrumb Link | `91fddb1e` | - | from-parent | private COMPASS part: take _Breadcrumb Link from a nested COMPASS Breadcrumb instance |
| _Breadcrumb / Breadcrumb Separator | `fd69e048` | - | from-parent | private COMPASS part: take Separator from a nested COMPASS Breadcrumb instance |
| _Dropdown Menu / Dropdown Divider | `22054ecd` | - | swap |  |
| _Dropdown Menu / Dropdown Menu Item | `b057b076` | - | swap |  |
| _Form / Form Label Vertical | `910d6343` | Form / Form Label Vertical | swap |  |
| _Form / _Form / Form Label Horizontal | `fdd2d607` | Form / Form Item / Horizontal | from-parent | Form Label Horizontal is private: take it from COMPASS Form Item / Horizontal |
| _Select / Select Input | `a483e772` | - | swap |  |
| _Table / Table Item / Dropdown Trigger | `d8f056ce` | - | no-equivalent | ask the user: keep or rebuild as a business component |

## 8. Legacy screen libraries (module templates): pattern recipe
Seen in "Sub-contractor Drivers Template"; Fleet and others follow the same shape.

| Legacy part | Replace with |
|---|---|
| `…-Page Wireframes`, `…Interaction Section` | detach |
| `Header Wrapper` on a form | ATOM HeaderWrapper `Type=Edit` `f5ddc8ac…` |
| `Header Wrapper` + `Highlights Card Grid` on a listing | local business component "<Module>/Listing Header" |
| `Table Header` (filter row) | Filter Bar 3.0 `bfc40a82…` |
| `Table Filter Dropdown` | Table Filter Dropdown 2.0 `dc8ed86b…`, hide unused fields |
| `…-<Field> Input` composites | local "<Module>/Field · <name>" component set, one variant per state, built from COMPASS Form Item (`scdFieldScan` → `scdFieldVariants` → `scdFieldApply`) |
| `Drawers` | local "<Module>/Details Drawer" from Drawers Template + Group Content Cell |
| `Table Modal with Overlay` | local "<Module>/Confirm Modal with Overlay" from COMPASS Modal / Information |
| `Toaster Pop-up Message` | COMPASS Message |
| `…-Table Module` | COMPASS Table (not built yet) |
| `Side Navbar` | no equivalent: keep and note it |

### 8.1 Pattern page for a module already on COMPASS (Payroll, 1 Dec 2026)

When screens are already COMPASS (Payroll, RPM, Fleet), step 4 is a pattern page: building blocks first (headers, toggles, rows, footers), then tables, containers, forms, modals; nest the small ones; keep library instances unwrapped; bind hand-built colours; leave Production alone until the user reviews. Reference: PAYROLL_KNOWLEDGE.md "Pattern components (1 Dec 2026)".

## 9. Time guide (Sub-contractor Driver, 125 screens)
Collect and group about 10 min; inventory 2 min; field components 1 min once imported; header and filter row on 125 screens about 5 min in batches. What cost hours: library imports through the plugin, heavy single swaps, and crashes from oversized calls. Sections 3 and 4 remove most of that.

Form fields: with these routines, scan 10 s, build 44 variants 1 min, apply to 61 screens 1 min.

## 10. Keep this up to date
New legacy part or new trap: add it to sections 6-8 and to `legacyToNew`. Refresh the catalog when COMPASS or ATOM Business Component changes (export name, key and variants of every published component from both files).
