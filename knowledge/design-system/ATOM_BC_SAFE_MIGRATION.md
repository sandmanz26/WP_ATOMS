# ATOM Business Component → COMPASS: safe migration method (30 Nov 2026)

File `ZpEYnJ4POb86CDMAM3BWCG` ("💎 ATOM - Business Component"). Status of each component lives in `ATOM_BUSINESS_COMPONENT_AUDIT.md`; this file is the **method** to follow.

**Goal (user, 30 Nov 2026):** the business components must be built from COMPASS (the new DS). Some still use the old ATOM DS. Never break existing screens while migrating, so the old build stays and a COMPASS build is added next to it.

**Naming decision (user, 30 Nov 2026):** use the existing property `Library` with values `Old` and `COMPASS` (not "Old Version / New Version"). Example: set `Style = Pop Up A / Pop Up B` becomes `Style=Pop Up A, Library=Old`, `Style=Pop Up B, Library=Old`, `Style=Pop Up A, Library=COMPASS`, `Style=Pop Up B, Library=COMPASS`. `Library=COMPASS` is what the user calls "version 2.0 / New".

## The rules

1. **Never edit the old variant's content.** Existing instances in other files must look and behave the same after the migration.
2. **Detect first, by key, not by name.** Names lie ("Tag / Status" exists in 5 libraries). For each top-level library instance, compare `mainComponent.parent.key` (component set key) with the COMPASS keys from `search_design_system` restricted to the COMPASS library. Classify: ✅ all COMPASS · 🟡 mixed · ⚠️ no COMPASS · ℹ️ only local BCs or hand-drawn (inherits from its parts).
3. **Only components with ⚠️ or 🟡 get a COMPASS variant.** ✅ components are left alone.
4. **Add the `Library` property once per set**, then rename every existing variant to `…, Library=Old`. Do it in two steps: create the variants, then name them (a stray "=" inside a frame name before `createComponentFromNode` / `combineAsVariants` breaks the variant parse).
5. **Clone each Old variant** under it as `…, Library=COMPASS`, then swap its sub-instances with `swapComponent`, matching by variant name first, then by best-matching property set. Overrides survive the swap.
6. **Order: bottom-up.** Convert atomic parts first (Content Cell, Tab Item…), then components built from them (Group Content Cell, Tab Group…), then composites (HeaderWrapper, Filter Bar, Drawers Template…). A composite that nests a local BC must nest that BC's `Library=COMPASS` variant.
7. **Duplicates:** if two masters share a name (Tab Item, Tab Group, Table Filter Dropdown 2.0), migrate both and note it; do not merge them in this task.
8. **No COMPASS equivalent?** Detach top-level old `Text` / `Sub-header` to plain text; leave nested ones; hand-built parts get COMPASS variables bound; name anything hand-made `(hand-built …)`. Record every case in the audit.
9. **Status tags:** COMPASS `Tag / Status` has only Success / Processing / Error / Warning / Default. Mapping: Active→Success, Suspended→Warning, Pending Approval→Processing, Pending Information→Default, Deactivated→Error. Keep the tag text. Pair layers by **layer path**, not list order.
10. **Info box per component** next to it (red ⚠️ / yellow 🟡 / blue ℹ️ / green ✅ "Library=COMPASS variant added"). Update or delete the box after each swap by re-running the key check.

## Safety procedure (every batch)

1. `figma_diagnose`; confirm the file is the ATOM BC file.
2. `figma.saveVersionHistoryAsync('Before ATOM BC migration <batch> (<date>)', …)`. No AI or tool name in the title. Tell the user the title.
3. One component set per call (heavy swaps freeze the bridge). Import COMPASS sets once: `importComponentSetByKeyAsync` takes ~50 s the first time, ~1 s after. Cached ids are in `figma.root` plugin data `compassSets`.
4. After each component: screenshot Old vs COMPASS side by side; check that Old is untouched (same child count, same instance keys as before).
5. After a timeout, inspect before retrying (half-applied swaps leave duplicates).
6. Write the result into the audit, `HANDOFF.md` §0.1 and `CHANGELOG.md` in the same turn.

## When to switch the library over

A screen moves to the COMPASS variant only when the screen's owner chooses (swap the instance's `Library` property). Remove `Library=Old` variants only after no file uses them, and only with the user's approval.

## Progress

- Done (24–25 Nov): Atomic zone, 13 components (see audit).
- Done (30 Nov): Content Cell (see audit).
- Done (30 Nov, round 2): Group Content Cell link, BusCom-HeaderWrapper, Table Filter Dropdown 2.0, Sales/Row Content (audit 'Round 2' has ids and the pending parts).
- Done (30 Nov, round 3): BusCom-Detail Header Content, Table Filter with Buttons 2.0.
- Done (30 Nov, round 4): GPS Tracking (RightOutlined icons pending an import).
- (Superseded by round 5) Next was: Filter Bar 3.0 (needs 'Table Filter with Buttons/Icons Only/False/Main/Route/Operations' `b6864cc5` first), Date Selector, then `443:73991` Detail Pages & Drawers, `443:73992` Operations; and the pending parts of round 2.

- Done (30 Nov, round 5): all remaining components have `Library` variants; open items in audit "Round 5".

## Round 5 routines and lessons

Root plugin data: `atomAddVariants(id)` (adds Old/COMPASS to a set, or turns a component into a set), `atomMigrate2(root)` (swap old top-level parts, switch local BCs, detach old Text, restore texts), `atomRestoreDeep(pairs)` (copy nested props, visibility, text from Old twin). Imported ids in `compassExtra`.

20. Pass `timeout` up to 300000 to `figma_execute`; a timed-out script keeps running, so inspect before retrying.
21. A cached id of an imported but unused remote component can return null after the plugin reconnects: re-import by key.
22. Underscore-prefixed COMPASS parts are not published; take them from a nested instance of the parent component.
23. Swapping a dropdown `Form Item` (Type=Select) can take minutes; swap one, then clone it for the others.
24. Same name does not mean same job: old "Switch" is a segmented control, old DatePicker has a preset menu, remote "Date Selector" differs in layout from the local one. Screenshot before accepting a swap.

## Tool setup (learned 30 Nov)

Several `figma-console-mcp` servers (one per Claude session) can listen on ports 9223-9232; the plugin connected to a stale server on IPv6 while this session's server listened on IPv4, so `figma_list_open_files` stayed empty. Fix: stop stale `figma-console-mcp` node processes, reopen the plugin. Screenshots use the *active* file: `figma_navigate` (lock) to the ATOM BC file first.

## Reusable routines (stored in the ATOM BC file's root plugin data)

Run with `(new Function('root','figma','return (async()=>{'+figma.root.getPluginData(NAME)+'})()'))(root,figma)` (plain `new Function` + async IIFE; the `AsyncFunction` constructor is not available).
- `atomSwapLib`: for every top-level instance (id not starting with `I`) in `root`, swap old library sets to COMPASS by key prefix (map inside; Tag / Status mapped by the status table). Uses cached COMPASS nodes first (`compassSets`, `compassIcons`, `compassExtra`), imports only when missing, with a 90 s timeout. Add entries to its `MAP` as keys are found. Returns what it swapped and what it skipped (skipped = no mapping yet).
- `atomRestoreLib2`: `pairs=[[oldVariantId,newVariantId],…]`. Copies text, text fills (colours such as red Delete) and visibility of nested instances from the Old twin to the COMPASS variant by node order. **Run it after every `setProperties({Library:'COMPASS'})`** on a local instance.

## More rules learned (30 Nov)

11. **Switching `Library` on a nested local instance resets the overrides of the instances inside it** (they become different nodes). Re-apply from the Old twin (`atomRestoreLib2`) and compare screenshots.
12. **Clone variants, never edit Old; place the COMPASS clones in the same grid, shifted down, and resize the set** (layoutMode NONE does not grow by itself). The set does not need a layout change.
13. **A timed-out call can still finish in Figma**: take the screenshot after the plugin answers `return 1`, not right after the timeout.
14. **A library import that hangs blocks later imports** until the plugin reconnects. Prefer components already in the file (cached ids), import in separate small calls with a timeout, and never batch imports in a long loop.
15. **Compare structure, not names:** old and COMPASS sets can share a name and differ only in key (`Button` `da2f6b04` vs `300259f9`). Look up the COMPASS key in the COMPASS file.
16. After swapping, check **visibility bindings** of the COMPASS variants against the Old twin (found missing in `BusCom-Header Text`).

## Per-component recipe (fast path, 30 Nov)

1. Inventory top-level instances by set key (`id` not starting with `I`): which are old (not COMPASS key), which local BCs already have `Library=COMPASS`.
2. Add `Library` variants (rename to `…, Library=Old`; clone as `…, Library=COMPASS`, shift down, resize set).
3. Run `atomSwapLib` on each COMPASS variant (add new old→COMPASS keys to its `MAP` first; cached targets only if imports hang).
4. Local nested BCs: `setProperties({Library:'COMPASS'})`, then `atomRestoreLib2` with `[oldId,newId]` pairs.
5. Detach old `Text` instances that have no COMPASS equivalent (top-level only).
6. Screenshot Old vs COMPASS; check Old keys unchanged; update the info box; write audit row, HANDOFF, CHANGELOG, lessons.

17. **Pure-local composites are the fast case** (no imports): clone variants, `setProperties({Library:'COMPASS'})` on each local instance, `atomRestoreLib2`, screenshot. Do these first; leave composites that need old remote parts (Filter Bar, Detail Pages, Operations) for when imports work.
18. The restore routine pairs nested instances by node order; when the structure differs (`mism` > 0 in its result) check that instance by eye and fix the few differences by name (colour, visibility).
19. **Imports can stay stuck for the whole session** (an icon import still timed out hours later). Do not retry in a loop: do the import-free part, record the COMPASS key and node id in the audit, and finish the swap in a session where the plugin was just reconnected (first call of the session: import all needed keys one by one, then swap).

## Library=COMPASS inventory and standing rule (18 Dec 2026)

**Rule (user, 18 Dec 2026):** every ATOM Business Component instance we place must use its COMPASS variant: `Library=COMPASS`. The default variant of every set is still `Library=Old`, so a fresh `createInstance()` or a `swapComponent()` lands on Old. After every create or swap run `instance.setProperties({Library: 'COMPASS'})` and read `instance.componentProperties.Library.value` back. In audits, an ATOM BC instance with `Library=Old` is a leftover (`MIGRATION_PLAYBOOK.md` §0).

**Source:** file `ZpEYnJ4POb86CDMAM3BWCG`, page `💎 Business Components`, scanned read-only 18 Dec 2026. The node the user pointed at, `484:40914`, is the variant `Type=Detail, State=Default, Status=Sender, Version=Default, Library=COMPASS` of `BusCom-HeaderWrapper` (`143:5467`), in section `🟡 Composite · Header, Filter Dropdown, Sales Row (Old + COMPASS, open items)`.

**Coverage:** 32 component sets, all 32 have a `Library` variant property (`Old` | `COMPASS`, default `Old`), and every combination of the other variant properties has a `Library=COMPASS` twin. No set lacks a COMPASS variant. No set in the file is without `Library`.

| Set | Node id | Set key | Variants | Other variant props |
|---|---|---|---|---|
| Frontend Only App | `497:108924` | `731438197de6ee56c63c422075367306c98d4bc8` | 2 | — |
| Content Cell | `240:14314` | `09202586a9fe7fa231f1808143d542a27a0a3efd` | 16 | Property 1, Line |
| BusCom-HeaderWrapper | `143:5467` | `ab0c3af22788905d1feb217fabc8fba61620ffff` | 10 | Type, State, Status, Version |
| Table Filter Dropdown 2.0 (a) | `44:15720` | `15dce08020e1515dc615a2a9431a8aca86064926` | 6 | Type |
| Table Filter Dropdown 2.0 (b) | `424:16538` | `5622be030fbc0b425394ddc44eafd0982dd3e957` | 2 | Property 1 |
| Sales/Row Content | `240:14372` | `64740d49ad02cda1d572b2852480a335a1830f8d` | 20 | Property 1 |
| Tab/Tab Item (a) | `240:15025` | `f635d4747693def14de9c29ec647feed2fa283e8` | 4 | State |
| Tab/Tab Item (b) | `424:16514` | `58aa534263817c6027a49f7dd20ed9c52134f77b` | 4 | State |
| Tab/Tab Group (a) | `240:15032` | `cf9cf2522d8f82453cc926990b1dd139b9d7c495` | 2 | Property 1 |
| Tab/Tab Group (b) | `424:16506` | `f9dcb40ab9a4287e495fb7840183fd9de50e0aac` | 2 | Property 1 |
| Detail Drawer Status | `42:12620` | `99a30402a416a2751028f52ff61885d710150620` | 8 | Property 1 |
| Content Type | `68:22361` | `ce4d0e1ea5c1b6f992bf5d6651e72b768cb4851c` | 4 | Property 1 |
| Title Detail Pages | `31:25533` | `360e78843f6d17fa1ad5916d580ff9414408408b` | 6 | Style |
| Group Content Cell | `240:14278` | `4e4f3c9ee280f209d611ee069794316324bbdade` | 14 | Item, Column |
| BusCom-Header Text | `1:5560` | `45364ad1cbbba31a555e417975c783a5e6b89abd` | 6 | View Type |
| BusCom-Details Button 2.0 | `1:5676` | `59944652a0408228eee4ea3e10961dbd5b8c570e` | 2 | Property 1 |
| BusCom-Details Action Button 2.0 | `1:5656` | `6930a763e4a46ce5b2955ce1d80cd0d5e1a1447f` | 6 | Property 1 |
| Filter Selected 3.0 | `40:15976` | `a8c93ef1617d87326d30ac691709eb2d396eff52` | 2 | Property 1 |
| Table Header Buttons | `44:28754` | `a83601fa273d48c8373e8cfb2e15f7c6486295d8` | 24 | Type, State, Version, Active |
| BusCom-Detail Header Content | `1:5587` | `67621848a7563f125fb9e4f8fa6c90cb311f13fe` | 4 | View Type |
| Filter Bar 3.0 | `21:9490` | `68a47412f8bed4c42e0e3f0a099230869809f36a` | 4 | Version |
| Table Filter with Buttons 2.0 | `44:15777` | `0f3913fd98629b3dab39f4afc6fd5cc2ee5b3608` | 8 | Version, Active |
| Date Selector | `293:12713` | `73979e893a114ca570ea8be3d9ffd336decb45f4` | 20 | Type, State, Status, Version, Menu Opened, Table, Sub-Module, Module |
| Content Detail Pages | `27:99317` | `096633df20e8f7d04e72e591019e1cbc628679b0` | 16 | Type |
| Detail Page Template 2.0 | `240:14948` | `f62e22510763b4b112e6159a0b866a47b4f701d8` | 6 | Property 1 |
| Detail Pages Template - Old | `496:43340` | `f1c80cda0ca8f3255b6c244259683f530e4dfdbe` | 2 | — |
| Drawers Template | `496:46301` | `8c76aa3bac22e7f1c354fa924bfbe71f4cf01504` | 2 | — |
| Inspection Item | `114:4957` | `39459d322f09d6fc776e5d5537dfef61ab898835` | 32 | Property 1, Type |
| Feedback | `117:4961` | `a8a38d051594b3588663b79e5203afef2eddd16b` | 12 | Property 1, User |
| GPS Tracking | `136:5461` | `ed0840cb57336871a56ff19cb97db1c5bf10e303` | 4 | Property 1 |
| GPS Tracking/Bottom Panel | `497:107765` | `bb10df08618b70bcf4bdd5f41a2745c0cefe6a81` | 2 | — |
| GPS Tracking/Map | `497:108426` | `57a1e00a3a7ddfb25d62b8d9c4a626fd7f4a690e` | 2 | — |

Duplicates (same name, different set): Tab/Tab Item, Tab/Tab Group, Table Filter Dropdown 2.0. Pick by key, not by name. Nested local BCs inside COMPASS variants already point at `Library=COMPASS`.

**COMPASS variants that still nest old parts (listed only, not fixed).** Nested remote keys were checked against the `oldKey` column of `migration-catalog.json` → `legacyToNew`. Keys missing from the catalog were not classified, so this list is a lower bound:

- Frontend Only App: Anchor, Badge / Basic, Trip Form.
- BusCom-HeaderWrapper: `_Breadcrumb / Breadcrumb Link`, Icon / HomeOutlined (old copies next to the COMPASS ones).
- Table Filter Dropdown 2.0 (a) `44:15720`: Table Filter Group, Form Item / Label, Select, Select Input, Select Menu, Input, Icon / UserOutlined, Tag / Status.
- Table Filter Dropdown 2.0 (b) `424:16538`: Form Label Vertical, Button, Icon / Search, Icon / Right.
- Table Filter with Buttons 2.0: Form Label Vertical, Select Menu, Tag / Status.
- Sales/Row Content: Schedule Item 2.0, Tag / Status, Content Cell (old), Text, Button, icons.
- Date Selector: Activity Table DatePicker, Dropdown Menu Item / Divider, Button, icons.
- Content Detail Pages, Detail Page Template 2.0, Detail Pages Template - Old: Table cell / Table cell 2.0, R/Table Header Route / Future, R - Section Anchor, Anchor, Avatar, Badge, Driver Card, Schedule Item 2.0, RT-Details Content, Button, Text, icons.
- Drawers Template: Button Close, RT-Section Header, RT-Details Content Row, Title, Text, icons.
- Inspection Item: Document Upload Input, Form Item / Label, Input, Select, Select Menu, Switch, Radio, Button, icons.
- Feedback: Table cell 2.0, Table Dropdown Trigger, R/Table Header Route, R - Section Anchor, Anchor, Avatar, Badge.
- GPS Tracking/Map: Slot / Icon.

No old part found by catalog key in: Content Cell, Tab Items, Tab Groups, Detail Drawer Status, Content Type, Title Detail Pages, Group Content Cell, BusCom-Header Text, Details Button 2.0, Details Action Button 2.0, Filter Selected 3.0, Table Header Buttons, Detail Header Content, Filter Bar 3.0, GPS Tracking, GPS Tracking/Bottom Panel. The section name itself says "open items": treat the list above as the library's backlog; in screen audits these nested parts belong to the library (ask the user before fixing them in the library).
