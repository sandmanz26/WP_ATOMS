# Quotation (Sales Module, web): knowledge base

Figma file **💰 Quotation (Sales Module)** `gwDXVtNqkexmNKobJ2boHU`. Page `Production` `23691:148675` holds the big `Production` section `29013:27819` (listing, create, details, confirm / delete / expire flows) plus local components (`Trip Form`, `Sales/Row Content`, `Quotation/Drawer/Trip`, `Other Charges Form`).

Product contact: **Denise T.** sends screen references as images in chat; tickets for this work were still being written (17 Dec 2026), so field rules (required or not) may still change.

## 1. Useful Production frames (17 Dec 2026)
| What | Node |
|---|---|
| Create Quotation, full page with filled Trips table (Linked Routes column, ⋮ row action) | `29013:28804` |
| Add Trip drawer, empty / filled (has "Route Details · Link Route") | `29013:28774` / `29762:80868` |
| Select Route to Link to Trip modal over Add Trip | `29013:28842` (modal `29013:28850`) |
| Row action dropdown menu (all items) | `29102:61996` |
| Confirmation modal instance (`Modal / Confirmation`, props Title / Text) | `29013:28528` |
| Docs components: `Docs/Notes` `29101:34715`, `Docs/Flow Label` `29092:35771` | |

Create Quotation frames use a horizontal auto layout (Side Navbar + `Frontend Only App`). To show a scrolled state, set `Frontend Only App` to absolute and move it up (used −520 to bring the Trips table into the 1024 viewport).

## 2. Trips: Link Existing Route / Create New Route (17 Dec 2026)
Request: Denise's image (chat, relayed by the user) — "create a new section in quotations module, production page, for the new screens".
Restore points: "Before Trips link / create route screens (17 Dec 2026)", "Trips: link existing route / create new route screens (17 Dec 2026)".

Section `30027:263612` "Trips · Link Existing Route / Create New Route (17 Dec 2026)" on page Production (x 8262, y 16700, below the Production section). Frames (all 🟢, 1440×1024, each with a `Docs/Notes` under it, red flow arrows):
| # | Frame | Node | Content |
|---|---|---|---|
| 1 | Edit Trip (renamed 18 Dec) | `30027:269683` | Edit Trip drawer, Submit, Fixed / 20 / 01–31 Jan 2027 / "This is a trip description"; no Route Details |
| 2 | Trips — row action menu | `30027:274028` | Edit Trip, Duplicate Trip, Delete Trip, Link Existing Route, Create New Route, Edit New Route (disabled); no divider (18 Dec) |
| 3a | Link Existing Route — Select Route modal | `30027:274232` | Production modal reused |
| 4a | Existing route linked | `30027:274545` | Linked Routes = "Beng Hui 1"; open menu `30035:338015` with Edit New Route disabled (18 Dec) |
| 3b | Create New Route modal | `30028:299825` | Route Code, Route Type, points table (#, point, wait time, pax), Add Point, map preview, Cancel / Save as Draft |
| 4b | New route linked (Draft) + menu | `30028:304504` | Linked Routes "RT-NEW-001 (Draft)", menu adds "Edit New Route" |
| 5 | Replace Linked Route confirmation | `30028:310663` | Denise's copy |

Rules from Denise's image (in the notes): route linking moved out of the trip drawer (no drawer-in-drawer; new route not lost if the drawer is cancelled; con: trip time no longer auto-updates from route duration); new route = draft only; point list max height + scroll; hidden fields (effective date today, customer code from quotation, route overview from points, bus label = route code?, duration auto-calculated?); wait time & pax maybe after confirmation; only ops create new points (RPM); route created in routes DB once the quotation is created, linked to 0 trips; booking type Term → no new customer.

Assumptions to confirm with Denise: sample route code "RT-NEW-001 (Draft)" and how Draft shows in the Linked Routes cell; Duplicate Trip copy; map is a placeholder drawing (no map asset in the file); "Create customer" rule not drawn (no screen in the image).

### 2.1 Re-check against the reference (18 Dec 2026)
User feedback 18 Dec: "belum sama dengan yang ada" (screen 1 was Add Trip, reference is Edit Trip). **Rule (user, 18 Dec 2026): any difference from the reference image (title, field, order, copy, component, state, layout) must be asked about before it is kept, even if it seems equivalent.** Restore point: "Before Quotation link route screens re-check fixes (18 Dec 2026)".

Fixed on 18 Dec (clear mismatches): screen 1 → Edit Trip / Submit / reference values; row menu on 2, 4a, 4b → no divider, Edit New Route (disabled on 2 and 4a, enabled on 4b), no hover state; menu added to 4a; screen 5 copy ends "[route code]" as in the reference; notes rewritten in Denise's wording (Pros / Cons, Create route, Create customer, Hidden fields, max height + draft only, duplicate prompt).

Differences asked on 18 Dec. **User's answer: match the reference, but with what the Figma file already has; never force it so the pattern changes (design and code differ today).** Outcome per row in §2.2.
| Screen | Element | Reference | Built |
|---|---|---|---|
| all | Page behind | Customer Detail + Trips scrolled into view, anchor tabs (Other Charges active), 1 trip row, columns Trip Type / Start Date / Time / Capacity / Active Days / Linked Route / Trip Description / Action, "+ Trip" button | Production page, 5 trip rows, Start Time column, "Add Trip" button |
| 1 | Drawer fields | Separate Start Time / End Time; Trip Price under them (left); Active Days filled card (01 Jan 2027 - 31 Jan 2027, Every 1 week Mon–Fri, Public Holiday: None); helper line under Customer Request; dark overlay | One Time range field, Trip Price right, "Add Active Days" button, no overlay |
| 3a | Modal | Over Create Quotation; columns Route Code / Bus Label / Route Type / First Point / Last Point / Route Status; search + Route Type filter + Reset Filters; no "Click to choose route" | Production modal (extra Route Status filter, "Click to choose route", sticky Route Code column) |
| 3b | Create New Route | Wider modal; no "Route Points" title, no # column header; one row "Select route point", Wait Time 0, Pax 0, ⋯ row menu; real map (Map / Satellite); no helper text | 4 filled rows with inputs, placeholder map, helper text |
| 4a / 4b | Linked Route value | Unreadable in the image | "Beng Hui 1" / "RT-NEW-001 (Draft)" |
| 5 | Modal | Close × in the header | to check |
| 6 | Duplicate Trip confirmation | No screen (only the note "confirmation prompt when duplicate trip") | Extra frame `30028:316756` |
| layout | Order and arrows | Row 1: 1, 2, 3a, 4a, 5; row 2: 3b, 4b. Arrows: 1 Submit → 2; 2 menu → 3a, 3b; 4a and 4b menu Link / Create → 5; 4b Edit New Route → 3b. No 3a → 4a or 3b → 4b arrow | 5 and 6 in row 2; arrows 3a → 4a, 3b → 4b, 4b → 5, Duplicate → 6 |

### 2.2 Outcome of the 18 Dec answer
| Row | Done |
|---|---|
| Page behind | Kept the Production page pattern (5 rows, Start Time column, Add Trip): reference is the coded page, design differs on purpose |
| 1 drawer | Active Days switched to the component's `Selected` variant (01 Jan 2027 - 31 Jan 2027, Every 1 week Mon–Fri). Time range field, Trip Price position and no overlay kept (Production drawer pattern) |
| 3a | Production modal kept |
| 3b | Hand-built modal (no pattern), so matched: one empty row "Select route point" 0 / 0, no "Route Points" title, no # label, "Wait Time", no helper text, no ×, taller body (520) with map placeholder filling it (no map asset in the file) |
| 4a / 4b | Values kept |
| 5 | `Modal / Confirmation` has no close property: kept |
| 6 | Deleted (frame, note, arrow) |
| Layout | 5 moved to row 1 (x 6660, y 600). Arrows: 1 → 2, 2 → 3a, 2 → 3b, 4a menu → 5 `30036:338239`, 4b menu → 5 `30028:322917`, 4b Edit New Route → 3b `30036:338240`; 3a → 4a and 3b → 4b removed |

### 2.3 Trips page components (18 Dec 2026, user)
The user copied the Trips module page into this file (page `Production` `5591:536400`, the second "Production" in the page list) and asked to take the components that fit. Screen 1 drawer rebuilt as frame `30040:469246` "Edit Trip drawer" (absolute, x 720, over the Quotation drawer instance, which stays visible underneath; hiding it shrinks `Frontend Only App` to 484 px and breaks the page):
- header = clone of `BusCom-Detail Header Content` (Edit Trip, Cancel, Submit);
- grid = clones of `_Form / Form Item / Vertical`: Trip Type, Capacity, Start Date, End Date (no *), **Start Time / End Time = `Type=TimePicker`** (as in Trips `RT-Form Sections - A` `13558:131004`), Trip Price;
- Active Days = label + **`Schedule Item 2.0` `13733:170809` Normal** (Status, assignment buttons, 2nd row, caret off; Frame 271 set to FILL so edit / delete show) — "01 Jan 2027 - 31 Jan 2027", "Every 1 week — Mon, Tue, Wed, Thu, Fri", "Public Holiday : None";
- Trip Description / Customer Request = clone of the drawer's frame.
Checked on the Trips page and not used: `RT-Input Point` `13514:1408499` (read-only point list, the reference 3b is an input row), `RT-Table Modal with Overlay 2.0` (same table as the Production Select Route modal). No map asset on that page either.

**Correction (18 Dec 2026, user):** the hand-assembled Active Days block (plain text label + bare `Schedule Item 2.0`) looked wrong. The user had pasted the Trips **section `Iteration 4.0` `30040:343651` onto the Quotation Production page**; take blocks from there, detaching is allowed. Active Days now = clone of `Frame 345` from frame `30040:350936` "Create - Active Day Added" → `30042:988405`, card detached (`30042:989127`): caret / Current tag / Manage Driver hidden, 1 px #D9D9D9 border, radius 8, inner frames FILL, pill HUG.

**18 Dec 2026 (user: "jangan menyusun sendiri"):** Start Time / End Time in the Edit Trip drawer are now clones of the real form items from Iteration 4.0 frame `30040:343652` "Create Trip - Default" (`30043:989229`, `30043:989310`, End Time asterisk hidden as in the reference) instead of variant-swapped library items. Iteration 4.0 has no Quotation drawer, no Create New Route modal and no Quotation row menu; its "Link Route" modal `30040:350660` is the same table as the Production Select Route modal. So 3b (Create New Route) is still the 17 Dec hand-built modal: open question to the user whether to take it from another file (Route Point Manager / Route Template).

**18 Dec 2026, third correction (user):**
- Trip Description / Customer Request = clones of the "Instructions to Driver" block (label + `Input / Textarea` with resize handle and "x / 120" counter) from Iteration 4.0 `30040:343652` → `30043:1022236`, `30043:1022247`. Not the Quotation single-line inputs. The `Filled` state centres the counter, so the value text sits on `State=Default` with the normal text fill.
- End Date / End Time: label `Mark=None` (component property), not a hidden "*" text.
- Trips table in screens 2, 3a, 3b, 4a, 4b, 5: **one row like the reference** (rows 2–5 hidden): Fixed, 01 Jan 2027, 9:00 AM - 10:00 AM, 23, Every 1 week | Mon, Tue, Wed, Thu, Fri, Linked Route value per screen, This is a trip description. Headers "Time" and "Linked Route"; Customer Request and Trip Price columns hidden; button "+ Trip". Column widths cannot be overridden inside the `Trip Form` instance, so the Time value wraps to two lines.

**18 Dec 2026, fourth round (user):**
- 3a Select Route modal, Route Status column: `Table cell` switched to `Type=Tag` (Tag 2 off), inner `Tag / Status` with `Select` off. Mapping (assumption, no single rule found in the file; Draft is used with 4 different colours there): Draft = Default, Pending Approval = Pending Approval, Approved = Approved, Ready for Proposal = Processing.
- Arrows redrawn to follow the reference (section coords): `30028:322912` drawer Submit → 2 trip row; `30043:1024896` 2 Link Existing Route → 3a; `30043:1024897` 2 Create New Route → 3b; `30043:1024898` 4a Link / Create → 5 (two heads); `30043:1024899` 4b Link / Create → up into 5 (one head, joins); `30043:1024900` 4b Edit New Route → down, left under the notes, up into 3b's Save as Draft.
- A frame `30043:1018483` "Quotation" (full Create Quotation page) appeared in the section at x 100, y 2397; not made by the agent, left untouched. Ask the user what it is for.
