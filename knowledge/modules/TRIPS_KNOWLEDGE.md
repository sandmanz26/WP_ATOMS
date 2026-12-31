# Trips knowledge base

**Business rules from Jira (MOVE-129, read 27 Dec 2026), sample data and negative cases: `TRIPS_JIRA_RULES.md` and `OPS_SALES_SAMPLE_DATA.md`.**

Figma "🧩 Trips" `6eXKTOkWGg2T8aMLNI4mSU`, page 🟢 Production `5591:536400`, section "Iteration 4.0" `13061:77958`. Read-only so far. The repo's Jira snapshot has no Trips epic, so there is no ticket source yet.

## 1. Figma map

| Area | Frames |
|---|---|
| Listing, filter, download | `13103:389669`, `13288:54542`, `13286:54611`, `13288:56380` (tags) |
| Drawer, delete | `13296:160716`, `13671:162579` |
| Details: current / upcoming / passed / no data | `14183:196848`, `14349:233627`, `14349:234888`, `14349:235694` |
| Schedule preview, route points | `13747:195209`, `13686:133221` |
| Create trip (schedule, blackout, drivers, linked route) | from `13194:450657`, x 4085 to 48000, y 8500 to 26000 |
| Edit, future edits | from `14364:706278`, y 34000 to 45300 |
| Batch blackout | `15829:178166`, `15829:180812`, `15850:183142`, `15850:184173`, `15903:185134` |
| Copy | `13891:300247`: the wording table for repeating patterns, **not** a duplicate-trip feature |

## 2. Coded version (21 Dec 2026), `src/components/trips/`

Operations > Trips. User: "sesuaikan dengan figma ya". Every screen was compared side by side with its frame.

| File | Holds |
|---|---|
| `pattern.ts` | Repeating patterns: which dates run, and the wording of the Figma table |
| `tripsData.ts` | Mock data, rules (periods, gaps, overlaps, clashes, holidays), changes |
| `TripsPage.tsx` | Listing, filters, CSV; `TripBlackoutPage` = batch blackout |
| `TripFormPage.tsx`, `TripModals.tsx` | Create and edit, and their dialogs |
| `TripDetailPage.tsx`, `TripDrawer.tsx`, `designs/`, `view.tsx` | Details page and drawer: Figma version and eight designs; `view.tsx` holds the logic they share |
| `TripHistoryPage.tsx` | Change History |
| `trips.css` | Sizes and colours read off the Figma frames |

**Flows:** create (opens the drawer with a toast) · edit per field, today or as a future edit · active days, drivers, blackout days, route · batch blackout · change history · mark as reviewed · delete. Saving is blocked while the schedule has a gap, an overlap, dates outside the trip or a clashing driver.

**Not built:** role rights, real API, duplicate trip (not in Figma).

### Assumed, to confirm with product
- "Ending" = ends within 30 days. "Unassigned" = an active day in the next 60 days has no driver, or nothing is scheduled.
- Week 1 is the Monday to Sunday week that contains the start date; month 1 is the calendar month of the start date.
- Public holiday: None = no trip, All = always a trip, Active days only = as on any other day.
- One driver or vehicle can't be on two trips at overlapping times (checked one year ahead).
- One future edit per field; a new one replaces the old. Start and end date change directly, not as a future edit.
- Every saved edit puts the trip under Review Changes until someone picks "Mark as Reviewed" (this menu item is not in Figma).
- Batch blackout skips trips the dates don't fit, and leaves out trips that are over.

### Differs from Figma, and why
- Sidebar, page background, title size, table and pagination are the app's shared parts. Listing columns can be sorted.
- "Mon to Tue, Fri" follows the wording table; the detail frames still say "Mon, Tue, Fri".
- No "See Details" on driver cards (older create frame `13692:139170` only): the card already shows everything.
- Edit says "Blackout Days" like the other frames, not "Blackout Schedule". Actions menu follows the newer drawer (Delete, View Change History), not "Edit, Delete".
- The holiday line also shows on details and edit; the frames show it on create only.
- Listing columns and drawer say "Customer Code", not "Client Code". Typos in Figma copy are corrected.
- The Trips page has no change history frame; the columns follow Fleet's.
- Figma uses both "Active" and "Current" for the trip status; the code uses Active for a trip and Current for a schedule.
- Placeholders, because Figma says `{{refer to masterlist}}`: toasts after create, save, delete and batch blackout, and most error messages.

## 3.A Details page and drawer: Product and Figma-faithful versions (22 Dec 2026)

**Removed later the same day (user: "remove checklist, calendar, summary, overview, timeline, two column di selector termasuk di detail juga"):** Checklist, Calendar, Summary, Overview, Timeline and F3 Two columns are gone from both switchers and from the code. Left: Product, F1 Refined, F2 One sheet, F4 Label rows, F5 Section nav, F6 Section cards, Ticket, When who where, Split, Figma. F labels keep their numbers (no F3).


User: "untuk label tolong jangan diganti ... buatkan beberapa variasi lagi ... yang masih sama dengan figma hanya lebih rapi saja dan clean ... 6 version ... untuk drawer jangan lupa update dan detail page". Product team also sent a page and drawer design (references in the session scratchpad `product-ref/`).

Switcher groups (page bottom and drawer left share one choice): **Product** (P1, opens first), **Figma** (F1 to F6), **New** (the eight designs of §3 plus "Figma", the original).
- Code: `src/components/trips/figmaclean/` — `P1.tsx`, `F1.tsx` … `F6.tsx`, each exporting `Page` (inside AppLayout) and `Drawer` (whole drawer content); registered in `designs/index.tsx` (`DesignEntry.Page` / `.Drawer`).
- F1 Refined, F2 One sheet, F3 Two columns, F4 Label rows, F5 Section nav, F6 Section cards: Figma's sections, order, labels and facts word for word; only spacing, grid, type and tables cleaned. F6 moves Customer Requests next to Instructions to Driver inside Trip Details (label unchanged).
- P1 follows the product design and its labels (Service time, Effective period, Edit trip, Change history…), the app blue instead of navy, 12-hour times; blackout reason does not exist in the data (shows the day count).
- The eight designs of §3 now use Figma labels again; their headings are Figma's (page: title with time; drawer: customer code).
- Checked: 7 versions, drawer + page for ASL Shipyard 1, pairing, Figma labels on the page, Edit opens the edit page, no page errors.

## 3. Details page and drawer: eight designs (22 Dec 2026)

Every earlier option (six looks, bento boards, six designs with drawers, five clean designs) was rejected and deleted: "tidak ada yang cocok … ulangi clean up semuanya … buat 8 versi lagi". Brief: free to change structure, content order and layout "asalkan make sense"; must be tidy, readable, easy to understand, clean. Do not bring the old ones back.

Code: `src/components/trips/designs/` (`kit.tsx` shared parts, `bodies.tsx` the eight, `index.tsx` list, page and switcher), `TripDrawer.tsx`. **Page and drawer render the same body** and share the choice. "Figma" in the switcher is the original page and drawer.

| Design | How it explains the trip | Suits |
|---|---|---|
| 1 Ticket | From A to B with times, like a boarding pass | Anyone who thinks in journeys |
| 2 Checklist | "Ready to run" or "2 things need attention"; each line opens | Checking trips one by one |
| 3 Calendar | Pick a day, see who drives | Planners |
| 4 Summary | Plain sentences, lists below for reference | New users, handover |
| 5 Overview | Four numbers and the next 14 days | Daily operations. **Recommended**, opens first |
| 6 When, who, where | Three questions, three columns | Quick look-ups |
| 7 Split | Topics left with their answer, detail right | Short page, small screens |
| 8 Timeline | Schedules, blackout days and future edits in date order | Seeing what changes when |

- The Current / Upcoming / Passed tabs are gone: `Schedules` lists every schedule, the relevant one open. Differs from Figma on purpose.
- Title is the route code without the time; the customer sits under it. "Capacity" reads "Passengers" in some designs.
- `checksOf` decides what needs attention: no active days, missing drivers in the next 30 runs, route removed / not approved / not linked, trip ending within 30 days. Assumed, for product to confirm.
- `Pair` puts the booking card under the shorter column so no card has a hole.
- Checked: 12 trips against the Figma version, five trip states by eye, actions and dialogs, widths 900, 1440, 1920.

## Drawer UX audit from Figma (22 Dec 2026, design-revamp step 3)

> Latest audit (24 Dec 2026, original against the current Default, with UX cases): Figma Screen Compare, page "Audit" `324:204`, https://www.figma.com/design/EVqdri0sSnM2610T4reZYM/Screen-Compare?node-id=324-204.
> The page is now a design thinking process: personas `327:1821`, audit `327:1819`, directions `327:2116`, parts `327:2329`, test plan and open points `327:1820`, result `327:2635`. Newest counts (UAT data): 40 findings, 20 solved, 11 partly, 9 open.
Reference frames (Trips file, legacy page, section Iteration 4.0): `14343:177242` (TR - Drawers component instance, latest), `13296:160716`, `13671:162182`, `13671:162591`, `13871:156150` (To Review: Actions = Set as Reviewed), `13821:149348` (role with privileges: Actions = Delete, View Change History).
Findings shared with the user (discussion only, nothing built):
1. Trips Detail is a flat 2-column grid of 11 fields with equal weight and dividers under every row; contract data (Contract ID, Booking Type) comes first, the operational facts (time, dates, capacity) sit lower.
2. Inconsistent labels/values across frames: "Trips Detail" vs "Trip Details", "Contract ID" vs "Contract Id", "Created On" vs "Created at", "Date Start" for Start Time, 3:25 PM vs 15:25, Linked Route shown as a link vs text + "See detail".
3. Empty fields show "-" and still take full rows (Contract ID, Booking Type, Instructions, Next Future Edit, Customer Requests all "-" in 14343:177242).
4. Actions menu changes by state (Delete/View Change History; Edit/Delete duplicates the Edit button; Set as Reviewed for To Review) - "Set as Reviewed" is the key task for To Review but hidden in a menu.
5. Schedule: only the first period is shown with "See 3 more schedule"; driver cards repeat the same driver and show dates outside the period (02 April - 20 May 2025 under a 2026 period) in the mock; "Schedule Clashed" and "No Driver Assigned" exist in 13296:160716 but are deep inside the cards.
6. Status tag colour differs between frames (blue Upcoming vs grey Upcoming).
7. Drawer has no route stops; Linked Route is just a name.
Open questions to the user: main user and task of the drawer; whether label inconsistencies should be unified to one Figma frame (which one is the source of truth: 14343:177242).

## Drawer UX options A–C (22 Dec 2026)
Built after the audit above (design-revamp steps 6–7), in the **staging copy** while the user presents; to be synced into WP_ATOMS afterwards.

Files (staging, `/Users/chandra/WP DS/WP_ATOMS-staging/src/components/trips/`):
- `drawerux/parts.tsx` (shared facts: clashes, days without a driver, slot groups, Figma pattern chip, route summary, next future edit text; head and Actions), `drawerux/A.tsx`, `drawerux/B.tsx`, `drawerux/C.tsx`, `drawerux/drawerux.css`.
- `designs/index.tsx`: group `DRAWER_UX` ("Drawer UX": `da` "Drawer A — Figma reordered", `db` "Drawer B — Grouped", `dc` "Drawer C — Problems first"); page = F1's Page for all three.
- `figmaclean/F1.tsx`: `DrawerBodyProps` gained optional `onNavigate`, `onChanged`, `onDeleted`; `TripDrawer.tsx` passes them. Other drawers ignore them.
- `tripsData.ts`: two mock trips added at the end: **Pioneer Link 3** (Marina Foods; Josh Lee and Tony Goh both on Wednesday = Schedule Clashed, Friday has no driver, upcoming period and a Start Time future edit) and **Kallang Adhoc 1** (Marina Foods, Adhoc, upcoming; Contract ID, Instructions to Driver, Customer Requests empty, no future edit). The code mock had no driver dates outside their period (finding 7 is a Figma mock issue only).

What each option changes (audit finding numbers from the section above, as briefed: 1 flat grid, 2 empty fields, 3 Set as Reviewed hidden, 4 problems buried, 5 only one period, 6 route only a name):
- **A Figma, reordered**: same head, section order and Figma schedule card. Trips Detail reordered (Start/End Time, Start/End Date, Capacity/Linked Route, Customer Code/Trip Type, Contract ID/Booking Type, Instructions/Customer Requests, Next Future Edit), no row dividers (1); empty fields collapse into one small "Label -" line at the end (2); "Set as Reviewed" button next to Edit for To Review, also in the menu (3); Schedule Clashed / No Driver Assigned lines at the top of Schedule with Manage Driver / Assign Driver (4); Linked Route shows first → last stop, times, stop count (6). Keeps "See N more schedule".
- **B Grouped**: label-left rows in spaced groups without extra headings (when / capacity + route / customer and contract / notes) (1); empty Instructions and Customer Requests hidden, Contract ID shown as "-" only on Term trips (2); Set as Reviewed button (3); every period listed: current open, others one line that opens in place, with the problem flag on the line (4, 5); Next Future Edit shown under the field it changes (orange small text) instead of its own row; Blackout Days (page label) under the periods.
- **C Problems first**: attention list under the head only when needed: To Review (Set as Reviewed), Schedule Clashed (Manage Driver), No Driver Assigned (Assign Driver) (3, 4); compact strip with Start Time, End Time, Start Date, End Date, Capacity, Linked Route (1, 6); Schedule as the body: running period by pattern day, consecutive days with the same driver merged, clash and empty days flagged, then upcoming periods one line each, Blackout Days, "See N more schedule" for passed periods (5); Trips Detail (remaining fields, "-" kept) and a folded Additional Information (2).

Assumptions: drawer = quick check from the listing by a dispatcher/planner; reference frame 14343:177242 (labels "Trips Detail", "Set as Reviewed", "Schedule Clashed", "No Driver Assigned", "Assign Driver", "Manage Driver", "See N more schedule"). "To Review" is shown as a second tag next to the status (the data has `needsReview`, not a status value). Assign Driver / Manage Driver open the Edit page (the drawer has no driver form). Detail texts such as "Josh Lee and Tony Goh are both on Wed" and "Edited by …" are derived sentences, not labels. Figma bridge was not connected during the build, so labels come from the audit notes, not a fresh read.

Open questions for the user: which option (or mix); is "To Review" a status value replacing Active/Upcoming in Figma, or an extra tag; should Assign Driver open the driver dialog directly; should B's hidden empty fields be visible; should the detail page follow the chosen drawer's order.

Verification (22 Dec 2026, port 5174, 1440×921): Playwright `dx.mjs` in the session scratchpad opened each option for ASL Shipyard 1, Beng Hui 1 (To Review), Pioneer Link 3 (clash/gap), Kallang Adhoc 1 (empty), checked all Figma labels, Set as Reviewed, See full details, Edit; the 10 older versions open; 0 failures, no console errors; tsc clean.

## Drawer + page options D1–D4 (22 Dec 2026)
Second round after A–C, driven by the product-team feedback (skill `design-revamp` rule 4): drawer = **quick view of selected details**; say how each idea helps or does not help; **2-column** basic/additional info (not B's label-left column); **less white space**; **no tabs**; container or not both fine; principles written as a **reusable template** for other modules. Rule 3: each drawer has an **aligned detail page** (same section order, grouping, labels, 2-column grid; the page only adds depth). Labels word for word from 14343:177242 / the Figma page (audit above); the Figma bridge was not connected on 22 Dec, so no fresh read.

### Shared template (applies to Trips, Fleet, Customer, …)
Five slots, always in this vocabulary; an option only changes their order, container and density:
1. **Header** — "See full details" + close; record name (Trips: Customer Code) with status tag and a second tag for a review state ("To Review"); on the right the state's main action as a button (Set as Reviewed while To Review), Actions menu (Figma items), Edit (primary). Never more than three controls.
2. **Key facts** — at most 6 operational fields the user checks on every open (Trips: Start Time, End Time, Start Date, End Date, Capacity, Linked Route), 2 columns, label over value. Pairs that belong together sit on one row (start/end).
3. **Problem area** — only when something is wrong, one line per problem: icon, Figma wording (Schedule Clashed, No Driver Assigned), a derived detail, one action link (Manage Driver, Assign Driver). No tinted banners. Absent when nothing is wrong (no "All good" filler).
4. **Main section** — the record's main child list (Trips: Schedule; Fleet: assignments; Customer: trips/contracts). Drawer: the running item in full, the next ones one line each, older ones as a link to the page. Page: every item in full.
5. **Reference info** — record fields and audit (Trips: rest of Trips Detail, Additional Information), 2 columns, quieter.
Rules: 2-column grid everywhere (page too); 8 px grid; one type scale (20/16/14/12); row gap 12–16 in the drawer, 16–20 on the page; no row dividers; drawer 684 wide, full height, body scrolls and **ends with its content** (no padding-bottom over 24 px); the page repeats the drawer's sections in the same order and adds: all periods, Blackout Days, Route Details stops, Future Edits list, Change History link.

### D1 — Key facts first (no container)
- **User & task:** dispatcher/planner opening a trip from the listing to confirm *when, how big, where* (time, dates, capacity, route) before answering a customer or a driver.
- **Problem solved:** audit 1 (flat grid, contract data first, operational facts lower), 3 (empty fields take full rows: here they stay "-" but in a tight 2-column grid), 5 (problems buried in cards), 7 (route only a name: first → last stop and stop count). Feedback: 2 columns, less white space.
- **Principle:** order by frequency of the question (key facts → problems → schedule → reference). Flat sections separated by one hairline, no boxes.
- **Helps:** the most-asked facts sit in the first screen without scrolling; predictable positions (every field always in the same place, "-" when empty) so repeat users scan by position. **Does not help:** someone coming for "who drives" must scroll past 13 fields; empty fields still cost rows on sparse trips (Kallang Adhoc 1).

### D2 — Schedule first (no container)
- **User & task:** operations/roster staff checking *who drives which days, and is any day uncovered or clashing* — the task behind the listing's "Unassigned" highlight.
- **Problem solved:** audit 5 (only one period, clash/no-driver deep in cards), 4 (Set as Reviewed hidden). Problems are shown **inline on the day row they belong to**, not in a separate list, so the fix is next to the fact.
- **Principle:** the main section leads; key facts reduced to one compact 2-column block above it; empty optional fields collapse into one muted line.
- **Helps:** coverage questions answered in one look (day → driver → flag → action); no duplicated problem text. **Does not help:** contract/customer fields sit lower; a problem in an upcoming period is a small flag on a one-line row, easier to miss than D1's list.

### D3 — Section cards (container)
- **User & task:** same users as D1, but the template is aimed at modules with more sections (Fleet, Customer) where blocks must be told apart quickly.
- **Problem solved:** audit 1 and 5 as D1; feedback "container or no container both OK" — this is the container answer, with tight 16 px card padding so cards do not add white space.
- **Principle:** one white card per slot on a light grey drawer body; the problem area is its own card at the top; the page uses the same cards in the same order (visual 1:1 between drawer and page).
- **Helps:** strongest grouping, easiest to map drawer ↔ page ↔ other modules; each card can be reused as a component. **Does not help:** borders and card padding cost ~8–10 % more height than D1; looks heavier with many short cards.

### D4 — One screen (dense, selected details)
- **User & task:** someone going down the listing row by row (e.g. reviewing To Review trips or checking tomorrow's runs) who wants each trip answered **without scrolling the drawer**.
- **Problem solved:** feedback "quick view of selected details" and "too much white space"; audit 3 (empty fields: hidden, named in one muted line), 5 (all non-passed periods one line each).
- **Principle:** fit the whole drawer in about one 921 px viewport: still 2 columns, but inside each column the label sits beside the value (104 px label), 4–8 px gaps, problems at the top, Linked Route as the code only (stops on the page), Blackout Days on one line, Additional Information as small text without the "ago" line; selected details only — the page holds the depth.
- **Helps:** fastest row-by-row checking, almost nothing below the fold (measured 921–970 px for the four test trips vs 1029–1422 for D1–D3). **Does not help:** label beside value is closer to B's look the product team found less comfortable (here it is 2 columns, not one); long labels wrap (Instructions to Driver); long texts clamp to two lines; route stops only on the page.

## Drawer + page v3 E1–E4 (22 Dec 2026)
Third round after the user rejected A–C and D1–D4 as "kaku … membosankan seperti hanya ai slop" (design-revamp rules 5–6). Same five-slot template; adds data-carrying visuals. Files: `src/components/trips/drawerux3/` (`kit.tsx` = StoryHeader + SummaryChips, WeekStrip, RouteLine, PeriodBar, StatTiles, Avatars; `index.tsx`; `drawerux3.css`), reuses `drawerux2/kit` (Grid, Section, Problems, ScheduleSummary/Full, RouteStops now exported). Switcher group "v3 expressive". Rationale tip: `designs/RationaleTip.tsx`, text in `DesignEntry.why` (also filled for DA–DC, D1–D4); shows beside the drawer switcher / above the page switcher when the option changes (not on mount or page open), hides after 8 s or on click.
Shared header: route code · route type eyebrow, Customer Code h1 + status + To Review, chips: time window ("6:40 – 7:30 AM" + duration), Capacity "N pax" (+ next capacity edit), Booking Type, repeat (everyLabel), driver avatars + count, problem counts (red Schedule Clashed / orange No Driver Assigned). Figma field labels unchanged in the grid.
- **E1 Story + week:** Mon–Sun strip (week of today, or of the first run for trips not started) with driver initials, gaps, clashes (red ring), blackouts (hatched), holidays off; problems listed under it. For coverage checks. Trade-off: one week (page: two).
- **E2 Route line:** Linked Route as hero, stops on a line with times, kind, pax (wait time on page). For "where/when does it stop" calls. Trade-off: coverage lower; 7+ stops squeeze names. Trips Detail omits Linked Route (label is the hero's title).
- **E3 Timeline:** Schedule first with one bar for the trip: periods (Current/Upcoming/Passed; orange underline = problem), today line, blackout ticks, next future edit diamond. Trade-off: open-ended end estimated (+30 days after last schedule).
- **E4 Dashboard:** 4 tiles (Start Time – End Time, Capacity, Drivers, Next run), problems card, cards on grey; compact week strip inside Schedule. Start/End Time and Capacity removed from the Trips Detail grid (live in tiles).
Open: no booked-pax data, so no capacity meter (route pax per stop ≠ bookings); Kallang Adhoc 1 route data repeats Buona Vista as last stop (seed data); info map not discussed with the user first (built on request).

## Listing table explorations X1–X5 (22 Dec 2026)
User: "table style saya juga kurang suka, kamu jangan terpaku dengan component yang ada kamu bebas bervariasi bermain dengan component nya. coba explorasi lain lagi untuk table". Built in the app as a group **"Explorations"** in the table switcher. Same data inventory, users and problems as "Listing table — data inventory and rules" below; same page behaviour (search, filters, highlight cards, sort, pagination, empty state, row click / Enter opens the drawer, open trip marked).

Files: `src/components/trips/tables/explore/` — `xkit.tsx` (shared pieces: `SortHead` header button that cycles ascend/descend/off, `STATUS_COLOR` + `StatusDot`, `WeekDots` (this week Mon–Sun from drawerux3 `dayState`), `MiniRoute` (inline or `stack`), `Crew` (avatars + name, or "No driver"), `Pax`, `Flags` (Figma wording; drops "No Driver Assigned" when the Driver cell already says "No driver"), `QuickActions` (View / Edit on hover or focus), `rowA11y`), `X1.tsx`…`X5.tsx`, `explore.css` (prefix `tx-`). Rows are CSS grid, not AntD Table. `TripTableProps.onEdit` added (TripsPage passes `trip-edit`). Rationale tip: `TableTip` in `tables/index.tsx`, styles from `designs/designs.css` (`.why-tip.below`), shown on switching to an X option, **no timer**, closes on click.

Briefs (Idea / For / Solves / Trade-off also in the tip):
- **X1 Rich rows** (data changed 22 Dec 2026, user: "Table X1 ok tp data harus disesuaikan dengan yang original"). Look kept: 64 px rows, 3 px status colour edge (now on the pinned Start Time cell), 14/12 type, status dot, View/Edit on hover. Content = the Current table word for word: Start Time, Customer Code, Booking Type, Route Code (+ "Removed from system"), First Point, Last Point (full descriptions, 12 px, clamp 2 lines, full on hover), Fleet Owner (+ phones), Vehicle, Driver (avatars + names, phones under), Next Future Edit (date + "in N days"), Status, Last Updated On (date + ago). Lists use the original "A, B, +N more". Sortable keys same as Current. Middle scrolls sideways inside the table; Start Time pinned left, Status + Last Updated On pinned right. **Removed** (not in the original): pax under time, booking pill, stacked route connector + "N stops between", "This week" dot strip, problem flags (Schedule Clashed / No Driver Assigned / To Review), "No driver" warning (now "-" like the original).
- **X2 Split + preview.** Dispatcher answering a call. 440 px list (time, route, status, flag icons) + sticky preview of the hovered/focused trip (summary chips, week strip, route line, Vehicle, Fleet Owner, Next Future Edit, Last Updated On, Edit / Open details). Trade-off: fewer trips compared side by side.
- **X3 Board.** Shift start: "how much work is waiting?". Lanes Needs attention → Active → Upcoming → Ending → Inactive with counts; cards with stacked route, crew, week dots; flags only in the attention lane. Trade-off: lanes cover the current page only; sort via chips above.
- **X4 Week coverage.** Planner checking the week. Gantt-like Mon–Sun cells with driver avatar + first name, "No driver", "Clash", "Blackout"; today column tinted; a trip with no run this week shows one spanning note ("Starts Mon, 28 Dec" / "No trip this week"). Trade-off: only this week.
- **X5 Command center.** Power user. 44 px rows grouped by time of day (Early morning / Day / Evening / Night) under sticky headers with counts; chevron expands route line, week strip, Vehicle, Fleet Owner, Next Future Edit in place. Trade-off: groups follow start time, other sorts order inside groups.

Verified (22 Dec 2026, 1440×1024, Playwright `tbl/xx.mjs` in the session scratchpad): each X switches and stores, tip shows and closes, 10 rows, no horizontal scroll, row click and Enter open the drawer, page 2 (4), Review Changes (2), sort by Route Code, search "Marina" (2), no result + Clear Filter, X5 expand; tsc clean; 0 console errors. Screenshots `tx/<key>.png`, `-tip`, `-hover`, `-full`, `-empty`, `x5-expand`.
Open questions: which concept (or mix) to keep; whether week dots/avatars belong in a listing for other modules; time-of-day bucket edges; whether the board should span all pages.

## Original styles S1–S6 (22 Dec 2026)
User: "lakukan exploration lagi dengan tetap menggunakan original tapi ganti misal nya radius nya, kemudian table header color nya coba saja berbagai variasi minor". The Current table (same `tripColumns`, `DataTable`, AntD Table, columns, data, layout, behaviour) wrapped in a `div` with a class from the registry (`TABLES[].className`, `TripsPage.tsx`); all styling in `tables/tables.css` (prefix `ts-`, `!important` only where DataTable sets its frame inline). Switcher group **"Original styles"**, rationale tip (Idea / For / Solves / Trade-off, no timer) on pick.
- **S1 Square, white header** — radius 0; header #fff, 600, 2 px #d9d9d9 bottom rule, no column dividers; hover #fafafa.
- **S2 Radius 4, grey header** — radius 4, border #e8e8e8; header #fafafa 600; column lines in header and body (#f0f0f0); zebra rows #fafafa; hover #f0f0f0.
- **S3 Radius 12, blue-tint header** — radius 12, border #e6ecf5; header #f0f5ff, text #1d3a6e 600, bottom #d6e4ff; hover #f5f9ff.
- **S4 Radius 8, navy header** — radius 8, border #1f2a44; header #1f2a44, white 500 text, light sorter arrows, faint white dividers, sorted/hovered header #2b3857; hover #f5f6f8.
- **S5 Borderless, line header** — no frame or radius, transparent header on the page grey, 12 px uppercase 600 rgba(0,0,0,.45) labels + .04em tracking, 1 px #d9d9d9 bottom line, no dividers; white rows, hover #fafafa.
- **S6 Radius 16, soft grey** — radius 16, no border, shadow 0 1px 2px / 0 4px 16px; header #f5f7fa rgba(0,0,0,.65) 500, padding 14/16; body cells 18/16 (roomier); hover #f8fafc.
Verified (22 Dec 2026, 1440×1024, Playwright `tbl/ss.mjs` in the session scratchpad) for Current, S1–S6 and X1: header labels equal Current's 12 labels in order, 10 rows, row click opens the drawer, page 2 (4), sort by Route Code, Review Changes card (2), search "Marina" (2), no result, tip shows/closes; tsc clean; 0 console errors. Screenshots `tbl/ss/<key>.png`, `-tip`, `-hover`, `-empty`, `x1-scrolled.png`.
Open: which radius/header to make the DataTable default (would change every listing, needs the user's yes).

## Listing table — data inventory and rules (T1–T5 removed 22 Dec 2026)
T1–T5 (Figma refined, Compact, Attention first, Two-line, Pinned + columns) were **removed** on the user's request ("T1 - T5 buang saja"): files `T1.tsx`…`T5.tsx`, their registry entries, CSS blocks, the `arrange` hook in TripsPage and the AntD helpers in `shared.tsx` that only they used (`FlagTag`, `StatusCell`, `List`, `Point`, `DriverCell`, `RouteCode`, `dateAgo`, `sortable`, `onTableChange`, `rowProps`…). The analysis below stays valid for every table option. Replaced by "Original styles S1–S6" below.

### Data inventory (listing)
12 Figma columns, labels unchanged: Start Time (stored, sortable), Customer Code (stored, may be empty), Booking Type (Term/Adhoc, may be empty), Route Code (from linked route; "Removed from system" under it when the route was removed; empty when no route), First Point / Last Point (route stop descriptions, 50–90 characters "(kind) name, address"), Fleet Owner (+ phone), Vehicle, Driver (+ phone) — all three derived from the current schedule's drivers (else upcoming, else last), several per trip (Life 045 AP has 5), Next Future Edit (earliest effective date + "in N days"), Status (derived: Active/Upcoming/Ending/Inactive), Last Updated On (+ "N days ago"). Default sort Last Updated On, descending. Search (customer, route, driver, vehicle, owner), Last Updated range, filter popover (8 selects + 2 ranges), 3 highlight cards (Unassigned, Review Changes, Trips Ending), filter tags + Clear Filter, CSV download, 10/20/50 per page. Row click opens the drawer. No tabs and no row actions on the listing.
Not shown in the current table although the data has it: **To Review** (`needsReview`), **Schedule Clashed** (two drivers on the same pattern day), **No Driver Assigned** (`isUnassigned`, same rule as the Unassigned card), what the next future edit changes.

### Users and task (assumed, to confirm)
Operations dispatcher / planner. Opens the listing many times a day to find the trip to act on (a problem to fix, a trip to check before it runs) or to answer a call about one trip ("which driver is on BP Shuttle tonight?"). Decision: open which trip. The table is for finding and comparing; reading long text belongs to the drawer.

### Problems in the current table (evidence: screenshot at 1440×921, 22 Dec)
1. The table is 2,400 px wide in a 1,124 px area: only 6 of 12 columns are visible; Driver, Status and Last Updated On need a horizontal scroll.
2. First Point and Last Point take 600 px and wrap to two lines, so rows are 77–113 px: about 5 rows fit on the screen.
3. Problems are invisible in the row: To Review, Schedule Clashed and No Driver Assigned exist in the data and the cards but the row shows nothing; a trip without a driver just shows "-".
4. Phones under Fleet Owner and Driver add a second line to every row though they are only needed when calling.
5. The open trip is not marked in the table, and rows can't be opened with the keyboard.

### Reusable table rules (all variations, for every module's listing)
- **Density:** one line per value; long text as a short name with the full text on hover and in the drawer; dates with "N days ago" as a grey second line only where recency matters.
- **Column priority:** identity (time, code) first and pinned left; status pinned right; long text columns last or hidden by default.
- **Status display:** the status tag stays the Figma tag; problem flags sit next to it, one line, first flag + "+N" with all reasons on hover.
- **Problem flags:** derived, with the Figma wording; never repeated in another column of the same row.
- **Row actions:** whole row opens the drawer (click and Enter), focus ring, the open trip stays marked (blue tint + left bar).
- **Empty / no result:** "No trips match the search or filters." + Clear Filter when a search or filter is on; "There are no trips yet." otherwise. Loading: AntD `loading` on the same table (not built, no API).

**Built (22 Dec 2026, in WP_ATOMS, port 5173):** `src/components/trips/drawerux2/` — `kit.tsx` (the template: field lists `keyFacts` / `recordFields` / `additionalFields`, `Grid`, `Section`, `Problems`, `ScheduleSummary` (drawer) / `ScheduleFull` (page), `RouteStops`, `makeDrawer(layout)` / `makePage(layout)`), `index.tsx` (the four `Layout`s: order facts/schedule, cards, empties dash/collapse, problems schedule/top/inline), `drawerux2.css` (prefix `dz-`). Reuses `drawerux/parts.tsx` (head, Actions with Set as Reviewed button, problem detection, route summary, slot groups) and `FutureEdits` from `figmaclean/F1-parts.tsx`. Registered in `designs/index.tsx` as group **"Drawer + page v2"** (`d1`–`d4`, names "D1 — Key facts first", "D2 — Schedule first", "D3 — Section cards", "D4 — One screen"); nothing else changed, older versions untouched.
- Page = same sections in the same order with the same 2-column grid (max 960 px), plus: every period in full (Current, Upcoming, Passed) with Public Holiday and driver/owner phones, all Blackout Days with their period tag, Schedule Preview, Route Details (Route Code, Bus Label, Route Type, Route Status + stops with Point Description / Pax / Timestamp), Future Edits table, View Change History button. Set as Reviewed button on the page too while To Review.
- D1 puts the problem lines at the top of Schedule; D3 and D4 in their own block under the header; D2 on the day row (flag + Manage Driver / Assign Driver), clashes with another trip listed under the schedule.
- **Checked** (Playwright, 1440×921, ASL Shipyard 1, Beng Hui 1 / Life 045 AP (To Review), Pioneer Link 3, Kallang Adhoc 1): every Figma drawer label present in all 16 drawers, page labels on all pages, Set as Reviewed visible and clears, Schedule Clashed + No Driver Assigned in drawer and page, See full details opens the same option's page, Edit opens the edit page from drawer and page, the 13 older versions still open; 0 console errors from these files; tsc clean. Screenshots in the session scratchpad `dz/`.
- Assumptions: page title stays Figma's (route code with time), drawer title the customer code; "To Review" is a second tag; Assign/Manage Driver open Edit; Figma bridge was offline, labels from the audit notes.
- Open questions: which option (or which slot rules) to keep; is label-beside-value inside two columns (D4) acceptable; should the template be applied to Fleet next.

## Tables de-stiffened (22 Dec 2026)
User: tables still "kaku" (stiff); fix every version. "Current" stays the baseline.

**Diagnosis (why they felt stiff):** every cell had the same 14 px weight and colour, so nothing led the eye; First/Last Point dumped the raw string ("(Bus stop) 01012 Hotel Grand Pacific, 249 Alexandra Rd, Singapore 159935") wrapping to two 12 px lines, so every row was the same heavy 71–77 px block; header column dividers + header fill + row lines + frame drew a grid everywhere; header and body had the same density; status was a bordered AntD Tag; booking type plain text; S4's #1f2a44 bar was the darkest thing on the page; X header #fafafa fills and 600 weights everywhere; hover actions sat on top of the date.

**Rules applied (all variants):** primary value 14 px #1f1f1f (time and route code 500); qualifiers 12 px #8c8c8c (point type, address, phones, "N days ago"); point = small grey type tag + stop name, address muted under it, each line one-line ellipsis, full description in a tooltip; booking type pill (Adhoc purple); status soft dot pill (S) or dot (X); header 44 px, 12 px grey 500, no column dividers (S2 keeps faint #f5f5f5 lines by identity); row lines #f5f5f5, last row none; 16 px side padding (S6 20 px), rows ~62 px; hover background only, 120 ms; tabular numbers; X containers 12 px radius + soft shadow; quick actions replace the date on hover (X1, X5); X1 rows 62 px, X2/X4 60, X5 48.

Code: `tables/cells.tsx` (`softTripColumns`, `PointCell`, `SeveralCell`, `DateCell`, `StatusPill`), `cells.css`, S rules in `tables.css`, X layer at the end of `explore/explore.css`. Not done: sticky header for S1–S6 (DataTable wrapper has `overflow: hidden`, which breaks AntD sticky); AntD rows have no keyboard focus (X rows do). Before/after images were in the session scratchpad only.

## Schedule section redesign (22 Dec 2026)

User: Schedule "masih sangat jelek" — choose smarter what to show. Built `src/components/trips/drawerux3/ScheduleSection.tsx` (drawer + page mode), used by E1–E4.
The section answers, in order: (1) who drives which day of the current cycle, (2) is any day uncovered/clashing, (3) what changes next.
- **Kept**: "Schedule" title; caption = period tag (Current/Upcoming) + "Every N weeks" + date range; Figma labels "No Driver Assigned", "Schedule Clashed", "Assign Driver", "Manage Driver", "Blackout Days", "Upcoming".
- **New**: cycle grid (rows Week 1..N, cols Mon–Sun): initials avatar per active day, orange dashed = no driver, red ring = clash, light = no trip, fully empty week = one hatched "No trips this week of the cycle" bar; current cycle week tinted + "This week", today outlined (only when N > 1). Driver legend once, with "x of y days".
- **Dropped**: the long pattern chip and the per-week "Week 1 | Mon, Sat — driver plate · owner" rows (the grid is the pattern); bare blackout list in the drawer; vague "See 1 more schedule".
- **Moved**: plate + fleet owner → tooltip in drawer (cell + legend), shown in the page legend with phone; passed periods + all blackouts → page only; upcoming periods → one line each (dates, short pattern, avatars or ⚠ No Driver Assigned), max 2 in drawer; next blackout only, "+N more"; footer link names what the page adds ("All 4 periods and 2 Blackout Days ranges on the details page").
- Non-weekly patterns (day/month/no repeat) fall back to one text line + avatars.
- Per variant: E1 week strip removed (grid marks this week + today, same answer twice otherwise), Schedule moved first. E3 drawer: timeline carries later periods/blackouts, so Next rows + blackout line hidden. E4: problems already at top → grid's issue lines hidden; compact week strip removed. Page mode shows everything incl. Passed with mini grids and Public Holiday rule.

## Drawer v4 compact + UX roast (22 Dec 2026)

User: "user itu cuman butuh data informasi compact, karena ada detail page … buat 5 - 10 variasi lagi … roast lagi soal UX nya". Principle: the drawer is a quick view; it answers what trip / when / how big / who drives this cycle / anything wrong / what changes next, and links to the page for everything else.

**Compact rules (shared, `drawerux3/compact.tsx`, apply to every module's drawer):** each fact once (title = Customer Code, chips/tiles/visuals remove their fields from the grid; a capacity future edit shown in the pax chip removes Next Future Edit from the grid); empty fields hidden (page keeps "-"); Instructions to Driver / Customer Requests clamped to 2 lines with full text on hover; Additional Information becomes one muted line "Updated … by … · Created …" (four fields stay on the page); upcoming periods and blackouts in the drawer become the Schedule footer link.

**E1–E4 changes:** drawer Trips Detail uses the compact grid with per-concept skips (all: Customer Code, Start/End Time, Capacity, Booking Type; E2 also Linked Route; E3 also Start/End Date); Repeat chip dropped (schedule caption states it); E4 chips drop problems (problem list on top) and repeat; E1/E2/E4 drawers hide the Upcoming rows + blackout line (link instead); Additional Information → one line. Pages unchanged.

**New C1–C7** (`drawerux4/index.tsx`, group "Drawer v4 — compact"): pages reused by section order (C1/C4/C5 → E1 page, C2 → D4, C3/C7 → E4, C6 → E2).

Heights (content, 1440×1024; normal / review / clash / empty): E1 886/804/872/592 · E2 1004/976/1044/764 · E3 952/870/938/658 · E4 1043/917/1017/705 · C1 788/738/774/580 · C2 789/751/721/539 · C3 718/677/745/512 · C4 761/791/761/633 · C5 551/599/569/379 · C6 722/670/776/512 · C7 834/784/820/626. (Before the fix E1 was 1100, E2 1272, E4 1257 on ASL Shipyard 1.)

### UX roast (first pass)
| Variant | Works | Still fails | Score | Verdict |
|---|---|---|---|---|
| E1 Story + week | Grid answers "who drives" immediately; no duplicate facts now | Problems in a later period only show as a chip; Instructions/Requests still take 4 lines | 7 | keep |
| E2 Route line | Route stops are unique value | Still > 920 px (1004–1044): route line + grid + schedule is three heroes; route belongs to page | 5.5 | iterate (or drop) |
| E3 Timeline | Shows time context nothing else does | Timeline + grid = two schedule visuals; legend is cognitive load | 6 | iterate |
| E4 Dashboard | Problems at top, tiles scan fast | Tallest (1043); tiles + chips + grid = three weights; drivers tile repeats grid | 5.5 | iterate |
| C1 Glance | Chips → grid → 3-col facts; one screen; one problem place | Issues chip + issue lines repeat for current-period problems (kept on purpose: gaps in later periods are otherwise invisible) | 8 | keep |
| C2 Dense sheet | Every filled field in one 3-col sheet, easy to compare trips | No character; small grid is hard to read; health only as a count | 6 | drop |
| C3 Exceptions + next | Problems + dated "what changes next" is the most decision-oriented view | No grid, so "who drives Wed?" needs the page | 7.5 | keep |
| C4 Next run | Next run card answers the phone question | Week strip mostly empty on multi-week cycles; health line counts problems outside this week (misleading) | 6 | iterate |
| C5 Side by side | Shortest (379–599), everything above the fold, facts vs schedule split matches the two questions | Narrow left column wraps long text; footer link wraps | 8 | keep |
| C6 Ticket | Strong identity, from/to with times | Who drives which day missing; ticket stub repeats dates/pax the page also shows big | 6.5 | iterate |
| C7 Status first | To Review gets context (who, when) | Band duplicates the To Review tag; for normal trips the band is filler | 6 | drop for normal, merge band into C1 as a review-only line |

### Iteration on the top 3 (C1, C5, C3) and re-roast
- C1: footer "details page" link removed (Schedule link already does it); Next Future Edit hidden when the pax chip shows it. Re-roast 8.5 — keep. Remaining: issues chip duplicates the issue lines when the problem is in the current period.
- C5: same footer fix; heights 379–599. Re-roast 8.5 — keep (best density). Remaining: left column 236 px wraps Customer Requests to 2 lines; on a narrow viewport it must stack.
- C3: Trips Detail back to 3 columns with Trip Type / Contract ID / Instructions (they were hidden too aggressively, the drawer felt empty); Next Future Edit stays in "What changes next". Re-roast 8 — keep. Remaining: needs a one-line "who drives" (drivers chip helps but not per day).

Recommendation: C1 as the default quick view, C5 if the drawer can stay ≥ 684 px, C3 as the pattern for supervisor/To Review views. Verification: tsc clean; Playwright 1440×1024 on the 4 trips × 11 variants, 187 checks, 0 failures, 0 console errors (tip shows, Edit opens edit, Set as Reviewed clears, See full details opens the page, no Created By/Updated By in drawers).

### C1–C7 detail pages (22 Dec 2026)
- 22 Dec 2026 · C1–C7 own detail pages (drawerux4 CPage): same StoryHeader (page mode, tinted band), same chips, same Body in page mode, so section order, devices (cycle grid, problem lines, next-changes, next-run card, week strip x2, ticket, status band, C5 two columns) and labels match the drawer; page adds all periods incl. Passed with grids, all Blackout Days, Public Holiday, drivers with plate/fleet owner/phone, Route Details, Future Edits, Additional Information + View Change History; empty fields '-'. Roast fixes: problem lines untinted in C (icon + text + link), drivers chip added to C1 and C6, C5 future-edit note one line with ellipsis. E1–E4 pages already share Sections() with their drawers (same order); unchanged. Test: scratchpad dx/px.mjs (44 flows, 0 fails).

**X2–X5 removed (22 Dec 2026, user: "remove x2 - x5 untuk table").** Files `tables/explore/X2–X5.tsx` deleted and their registry entries removed; X1 stays. Leftover `.tx-x4/.tx-x5` rules in `explore.css` are unused. A stored choice of a removed key falls back to Current.

## Drawer v5 ATOM deep (A1–A4, 22 Dec 2026)

Trigger: user on C7 "saya tidak suka konsep merah border begitu" (tinted red callout with thick left border) and "explore 4 drawer lagi tetap menggunakan atom ... lebih deep". Code: `src/components/trips/drawerux5/` (index.tsx, drawerux5.css), registered as group "Drawer v5 — ATOM deep" in `designs/index.tsx` (`DRAWER_V5`, keys a1–a4, rationale `why` each). Each has its own page (`APage`), same header/order/labels; page header and body share max-width 1040.

Rule for all four: no tinted boxes, no coloured left borders. Problems = Badge status in the header/section extra, Badge dot on the day avatar, Timeline dot colour, icon + text + fix link inline.

- **A1 Descriptions**: Trips Detail as AntD Descriptions (vertical, 3 cols drawer / 4 page), Schedule with Segmented This cycle / Next period (Badge dot on the segment that has problems), Avatar cycle grid with Badge dots. Page: Segmented over all periods, drivers as List (plate, owner, phone), Blackout Days Tags, Public Holiday. Roast 7.5/10 — KEEP. Most balanced; facts-first pushes coverage down.
- **A2 Timeline**: Schedule as AntD Timeline: Now (pattern Tag, Avatar.Group, grid, coverage = dot colour) then next Future Edit / New schedule (dot orange/red if that period has problems) / Blackout Days / End Date. Page: every period + every change sorted by date. Roast 8/10 — KEEP. Best answer to "what changes next"; tallest drawer (~920px on ASL Shipyard 1).
- **A3 Statistics**: Statistic row (Start Time – End Time, Capacity + Progress of route pax vs capacity, Drivers Avatar.Group, Next run + Badge if that run has a problem), grid, facts. Roast 6.5/10 — ITERATE. Progress is derived and turns red when route pax > capacity (ASL Shipyard 1: 24 vs 20) with only a tooltip explaining it; drawer ~940px.
- **A4 Day list**: AntD List of coming runs grouped by week in Collapse (drawer: 2 weeks, first open; page: 6 weeks, 2 open), Badge count on weeks with problems, fix link per day. Roast 7/10 — ITERATE. Best for "who drives on date X"; loses the pattern view; page rows repetitive for simple weekly trips.

Heights (drawer, 1440×1024): A1 583–830, A2 575–919, A3 653–942, A4 654–791.
Also: page design switcher now collapses to a small "Design: …" pill bottom-right by default (toggle in `TripDesignSwitcher`; down-arrow button hides it again).

## Design sets O1–O10 — brief (O1–O5)
User (22 Dec 2026): "saya masih kurang oke dengan table, drawer dan detail page. buatkan 10 opsi lagi … drawer itu membantu user melakukan quick scanning … reading experience kamu harus pastikan aman. kecuali table ya, table itu tidak boleh dikurangin tapi kamu bisa gabungkan". Each set = table + drawer + page designed as one system. O1–O5 in `src/components/trips/sets1/` (O6–O10 by a second agent in `sets2/`).

**Users and top tasks.** Dispatcher / planner (daily, many times): *listing* — find the trip to act on (time, route, customer, who drives, status, what changed); *drawer* — confirm in ~5 s: when, how big, from where to where, who drives this cycle, is anything wrong, what changes next, and act (Edit, Set as Reviewed); *page* — read or audit everything (all periods, blackouts, stops, future edits, history).

**Field decisions (drawer).**
| Field | Drawer | Reason |
|---|---|---|
| Customer Code | title | identity; never repeated in the body |
| Status, To Review | header tags; Set as Reviewed button | state + the To Review task |
| Start Time, End Time | one value "Start Time – End Time" + duration | always read together |
| Start Date, End Date | one value "Start Date – End Date" | a range, read together |
| Capacity | keep ("20 pax", capacity future edit inline) | "how big" |
| Linked Route | keep as code + first → last stop names | route code alone says nothing |
| Booking Type | keep (short) | Term vs Adhoc changes how you treat it |
| Next Future Edit | keep only when one exists, with what it changes | "what changes next" |
| Instructions to Driver / Customer Requests | keep when filled, 2-line clamp, full on hover | operational, but long |
| Trip Type, Contract ID | page only | reference; not used to decide anything while scanning |
| Drivers (this cycle) | keep: avatar, name, vehicle; fleet owner + phones on hover / page | "who drives" |
| Later + passed periods, all Blackout Days, Public Holiday | page only (drawer: next blackout at most) | planning depth |
| Route stops, Future Edits list | page only | audit / planning depth |
| Additional Information | drawer: one muted line "Updated … by …"; page: four fields + View Change History | audit |

**Table rule.** All 12 columns' data stay (incl. phones and "N days ago" lines); merging allowed with both labels in the header (e.g. "Route Code · Customer Code", "First Point → Last Point", "Driver · Vehicle", "Status · Last Updated On"). Sorting, search, filters, pagination and row click → drawer unchanged. Derived problem flags may be added, never replacing a value.

**Reading-experience rules.** Values ≥ 14 px (#1f1f1f / rgba(0,0,0,.88)), meta 12 px #595959–#8c8c8c (AA on white), labels 12–13 px; line length ≤ 72ch (page content max 960 px, prose max 64ch); 4/8 spacing; one weight change per level; no truncation of a critical value without a tooltip; no tinted callouts / coloured left borders (problems = icon + text + fix link, Badge dots).

## Design sets O1–O10 — brief (O6–O10)
Built by a second agent in parallel with O1–O5 (22 Dec 2026). Code: `src/components/trips/sets2/` (`kit.tsx` shared atoms, `index.tsx` drawers + pages + rationale `SETS2_WHY`, `tables.tsx` five tables, `sets2.css` prefixes `o2-` / `o2t-`). Registered in `designs/index.tsx` (`SETS_O6_O10`, group "Sets O1–O10") and `tables/index.tsx` (group "Sets O1–O10", keys o6–o10).

**Users and top tasks.** Dispatcher / planner from the listing, many times a day: (1) when does it run and how big, (2) who drives (this cycle), (3) is anything wrong (Schedule Clashed, No Driver Assigned, Removed from system, To Review), (4) what changes next (Next Future Edit, next run), (5) where (first → last stop). Reviewer: Set as Reviewed. Everything else (contract, audit, all periods, all stops) is a page task.

**Per field — drawer / page only / table.**
| Field | Drawer | Page | Table | Reason |
|---|---|---|---|---|
| Customer Code | title | title | kept (paired with Booking Type in O6/O8/O9/O10) | identity |
| Status, To Review | tags in header | same | kept (O10 paired with Start Time, O8 with Last Updated On) | state |
| Start Time–End Time, Capacity, Booking Type | header line / chips (O7 in When/Customer group) | same | Start Time + Booking Type kept | question 1 |
| Start Date–End Date, repeat | one line | + all periods | – | question 1 |
| Drivers (+vehicle, days) | crew list | + periods with plate, owner, phone | Driver + Vehicle paired (O6/O8/O9/O10), separate in O7 | question 2 |
| Fleet Owner (+phone) | dropped (hover only on table) | kept | kept | calling a fleet owner is rare from a drawer |
| Problems | icon + text + fix link, no box | same | icon after Start Time / Route Code, reasons on hover | question 3 |
| Next Future Edit, Next run (derived) | kept | + Future Edits table | Next Future Edit kept (O10 paired with Last Updated On) | question 4 |
| Route: First Point / Last Point | names (O9/O10 rail with times) | + Route Details, all stops | kept (O8/O10 stacked, O9 one "First → Last" line, full text on hover) | question 5 |
| Linked Route code | header kicker | Route Details | Route Code kept | identity |
| Instructions to Driver | clamped 1–2 lines, only when filled | full | – | sometimes needed on the phone |
| Trip Type, Contract ID, Customer Requests | moved to page | kept | – | contract data, not scanning |
| Blackout Days, passed periods | moved to page | kept | – | planning, not scanning |
| Created/Updated By/On | one muted line "Updated … by …" | Additional Information + View Change History | Last Updated On kept | audit |

**Reading rules applied.** Values 14 px rgba(0,0,0,.88); labels/meta 12–13 px **#595959** (7:1; #8c8c8c is only 3.3:1 so not used for text that must be read); big numbers 16 px 600; prose ≤ 64ch, fields ≤ 72ch, page max 960 px; 4/8 spacing; truncated names have the full description on hover; no tinted callouts.

**Concepts.** O6 Mono + one accent · O7 Grouped grid (table column groups = drawer groups) · O8 Summary sentence · O9 Route first (stop rail) · O10 Stacked cards (mobile-inspired). Roast: see "Design sets O6–O10 — roast" below.

## Design sets O6–O10 — roast (22 Dec 2026)
Verified: tsc clean; Playwright 1440×1024 (scratchpad `setsB/t.mjs`, run against the dev server on 5181 because 5173 was down): 120 checks, 0 failures, 0 console errors. Each table shows all 12 data labels in its header, 10 rows, sorting, empty search, row click opens the drawer. Each set's drawer and page were checked on the 4 test trips: tip, Set as Reviewed, See full details opens the matching page, page labels, Edit. All drawer values are at least 14 px.
Drawer heights (normal / review / clash / empty): O6 745/581/673/531 · O7 927/815/907/705 · O8 577/539/581/431 · O9 781/645/737/595 · O10 831/689/789/659.
Iteration fixes: the problem-line icon had been stretched by flex (text pushed right); the pills in table cells were stretched; the O10 rows were 130 px and are now 74 px (one line per point, inline dates); the sentence no longer lower-cases the pattern; the page dropped a duplicated period header; O7 columns widened and an "Trips Detail" h2 added on the O7 page.

| Set | Works | Still fails | Score | Verdict |
|---|---|---|---|---|
| O6 Mono + one accent | Calmest; the problems are the only colour, so they are found first; 10 columns, Status pinned | Grey avatars are hard to tell apart; Next run and dates have equal weight to the problems | 8 | keep |
| O7 Grouped grid | Table and drawer share groups, so a fact is in the same place in both; all 12 columns kept separately | Tallest drawer (927); the group rail costs 112 px width; 5 group heads are heavy for simple trips | 6.5 | iterate (fewer groups) |
| O8 Summary sentence | Shortest drawer (431–581); reads well on a phone call; table has 7 paired columns | The sentence wraps to 3 lines with long stop names; scanning many trips is slower than with a grid | 7.5 | keep |
| O9 Route first | The rail answers "where and when"; the table's one-line First → Last column is a strong scan line | Long stop names get cut in the table (hover only); no route = empty hero | 7 | iterate |
| O10 Stacked cards | Clear rhythm, one question per card; card rows feel modern | Grey background + cards are heavier than the content; 2-column cards need ≥ 600 px; table rows are 74 px | 7 | iterate |
Recommendation: use O6 as the base and borrow O8's sentence for the page header.

### Sets O1–O5 built (22 Dec 2026)
Code: `src/components/trips/sets1/` — `kit.tsx` (Head, merged values `timeValue/datesValue/capValue/routeValue/editValue`, `Facts` (Descriptions), `CrewList`, `Journey`, `Health`, `NextRun`, `Notes`, `Additional`, page-only `PageSchedule/PageRoute/PageEdits`, `makeDrawer/makePage(SetDef)`), `index.tsx` (O1–O5 bodies + `SETS1_WHY`), `tables.tsx` (O1Table–O5Table on AntD Table, sorting via `onSort`, row click/Enter → drawer, active row marked), `sets1.css` (prefix `o-` / `ot-`). Registered in `designs/index.tsx` (`SETS_O1_O5`, group "Sets O1–O10") and `tables/index.tsx` (keys o1–o5).
- **O1 Calm ledger** — table 9 cols (Route Code · Customer Code, First Point · Last Point, Driver · Vehicle merged; Status + Last Updated On pinned right). Drawer: Trips Detail 2-col merged values → notes → Drivers (+ days) with problems inline → "Updated … by …".
- **O2 Ops console** — table 7 cols, dense, problem flags beside Status, crew cell = Driver + phone + Vehicle + Fleet Owner + phone. Drawer: chips (time, pax, booking), 3 tiles Coverage / Next run / Next Future Edit, this week strip, route + dates + notes.
- **O3 Editorial** — table 6 roomy cols, identity cell (16 px time + route + customer). Drawer: one lead sentence (repeat, time, pax, booking, from → to, route, dates), Who drives (2 cols), Good to know.
- **O4 Schedule first** — table adds derived "This week" dots + flags (all 12 data kept). Drawer: cycle grid (ScheduleSection, `later={false}` → upcoming periods behind the link), then facts.
- **O5 Split** — table route-first (Route Code over First → Last). Drawer: journey (first/last stop, times, pax, "N stops between") beside facts; drivers under both. Page: all stops on the journey line.
- Pages: same header, same order, plus every field ("-"), full Schedule (all periods, blackouts, Public Holiday), Route Details, Future Edits, Additional Information + View Change History. O1/O3/O5 pages hide the schedule legend (the Drivers section already lists drivers with owner and phones).
- Verification (Playwright 1440×1024, own server on port 5181 because 5173 was down): every O table vs Current row by row — all 12 columns' text tokens present; values ≥ 14 px; sort, search, row → drawer; 4 trips × 5 drawers: Set as Reviewed present (drawer) and clears (page), See full details → own page, page labels incl. Trip Type / Contract ID, Edit opens edit; 0 console errors after fixing a Tooltip `overlayStyle` deprecation. tsc clean.
- Drawer heights (normal / review / clash / empty): O1 864/752/840/601 · O2 746/786/806/640 · O3 751/693/727/483 · O4 913/843/887/633 · O5 937/879/913/645.

### Roast O1–O5 (head of design, after 2 iterations)
| Set | Works | Still fails | Score | Verdict |
|---|---|---|---|---|
| O1 Calm ledger | Most readable: merged ranges cut 4 fields to 2, one weight; table pairs feel natural | Driver · Vehicle cell still cut by the pinned Status at 1440 (tooltip has all); drawer is quiet — no "next run" | 8 | keep (default candidate) |
| O2 Ops console | Coverage, next run, next change answered in the first 300 px; flags in the table row | Tiles + chips + week strip = three devices; clash day in week strip is a red tint (old component) | 7.5 | iterate: drop chips or tiles, untint the strip |
| O3 Editorial | Shortest drawer (483–751); the sentence reads aloud well on the phone | Single values are slower to find; long stop names make the sentence wrap 3 lines | 7 | keep as alt for support roles |
| O4 Schedule first | Who drives which day is unbeatable; facts short | Tallest with O5 (≈ 900); two schedule depths (grid + link) on the drawer | 7 | iterate (narrow grid on drawer) |
| O5 Split | Journey + facts side by side is the clearest "where and when" | 684 px is narrow for two columns: facts column becomes a long list; ≈ 940 px | 6.5 | iterate: facts to 2-col under the journey, or drop |
Iterations done: (1) label→value gap in Descriptions halved, double divider under notes removed, page "2:03pm2 months ago" spacing, schedule-section text raised to 14 px with #595959 meta, O3 headings no longer uppercase 13 px, driver tooltips always on, Driver column widened; (2) O4 drawer 1109 → 913 by moving upcoming periods behind the page link, status pill no longer stretched in merged cells.

## Sets P1–P5 (22 Dec 2026)
User: "buatkan 10 variasi lagi" after O1–O10 (same goals: modern and neat; drawer = quick scanning, shorten/move data freely; reading safe; table keeps all 12 data, may pair two per column). P1–P5 in `src/components/trips/sets3/` (P6–P10 by another agent in `sets4/`). **Keys are `sp1`–`sp5`** in both switchers (`p1` is already Product); names "P1 — …". Code: `kit.tsx` (re-exports the sets1 kit + `MetaRow` (flex-gap meta row, no hand-written separators), `Sentence` (O8 sentence, page only), `NextRunLine`, `Envelope` (label-left rows), `ComingUp` (dated: next run, Next Future Edit, next blackout, End Date), `Attention` (flags incl. To Review, icon + text + fix link), `TripCard` (P4 listing card and P4 drawer), `CrewLines`, `FromTo`), `index.tsx` (bodies + `SETS3_WHY`), `tables.tsx` (P1Table–P5Table; `SortBtn`/`Sorts` let each label of a merged column sort on its own), `sets3.css` (prefix `p-`, `pt-`). Drawer/page classes come from sets1 `makeDrawer/makePage` (`.o-p1`…`.o-p5`).
Lessons from the O roasts applied: status colour kept everywhere (O6 lost it); meta rows built with flex gap (O6 stray "·"); merged headers `nowrap` and separators after a label, never at a line start; sentence only on the page (O8 wrap); no red shading or bordered callouts; values ≥ 14 px, meta 12 px #595959; drawers ≤ ~950 px.

| Set | Table | Drawer | Page |
|---|---|---|---|
| P1 Ledger + next run | 8 cols; Start Time cell adds "Next Mon 28 Dec" (derived); Driver · Vehicle moved beside the route so the pinned Status · Last Updated On no longer cuts it; flags under the driver | "Next run" line + problems first, then O1's 2-col sheet of merged values + notes, Drivers with days, Updated line | same order, all 13 fields in 3 cols, full Schedule, Route Details, Future Edits, Additional Information |
| P2 Mono pro | 9 cols, greys, status pill keeps colour, one red icon after Start Time marks a problem (reasons on hover), stops one line each with address muted | header meta row (time window, repeat, pax, Booking Type); problems; 4 facts (dates, Next run, Linked Route, Next Future Edit); crew lines | page header adds the O8 sentence above the meta row |
| P3 Inbox | **4 columns, no horizontal scroll at 1440**: Start Time · Status / Route Code · Customer Code · Booking Type + First → Last Point / Driver · Vehicle · Fleet Owner (+phones) / Next Future Edit · Last Updated On; each label sorts | reading pane: subject "first stop → last stop", problems, envelope (When, Size, Route, Drivers, Next run, Next edit), notes as prose | envelope + all facts + depth |
| P4 Card grid | 3 cards per row (auto-fill ≥ 320 px), every data on the card, sort bar with 7 sort buttons, active card ringed, Enter opens | the same card (header duplicates hidden) with a meta row incl. dates, problems, Coming up (3), Drivers, notes | card + Coming up (6) + all facts + depth |
| P5 Attention first / Brief + coming up | Status · Last Updated On pinned **left** with a problem icon | three icon lines (when + dates, who + vehicles, where = stops + route code), problems, Coming up (3), notes | + all facts, Drivers with phones, depth |

**Verified** (Playwright 1440×1024 on 5173, scratchpad `p/p.mjs`): 125 checks, 0 failures, 0 console errors — every row of every P table contains every token of the Current table's 12 cells; table values ≥ 14 px; sort (header or sort button "Next Future Edit"); search "Marina" = 2 rows; row/card → drawer; 4 trips × 5 drawers: values ≥ 14 px, Set as Reviewed in drawer (Beng Hui 1) and clears on the page, See full details → own page with all page labels, Edit opens edit. tsc clean. Horizontal scroll at 1440: P1 408 px, P2 402, P3 0, P4 0, P5 342.
Drawer heights (normal / review / clash / empty): P1 915/807/891/681 · P2 715/736/768/555 · P3 717/738/770/501 · P4 898/919/951/639 · P5 834/919/919/639.
Iterations: (1) P3 date column cut "2 days ag" → widened; P4 card crew wrapped 4 lines of phones → one line each with ellipsis + tooltip; P4 foot "· in 24 days" orphan dot → stacked without separator; duplicate No Driver Assigned (crew + flag) removed; P5 Linked Route duplicated with the brief → removed; heights P4 1320 → 969, P5 1043 → 919. (2) P4 drawer card hides time/route/customer (already in header), Drivers above notes; P5 dates into the brief; merged headers in P1/P5 wrapped with a leading "·" → `nowrap` + wider columns, separators placed after a label.

### Roast P1–P5 (vs O1 = 8, O6 = 8)
| Set | Works | Still fails | Score | Verdict |
|---|---|---|---|---|
| P1 Ledger + next run | O1's calm plus the missing "when is the next one" in both table and drawer; problems on top with fix links | Still the tallest calm drawer (≈ 900); points column still scrolls under pinned Status at 1440 | 8 | keep (O1 successor) |
| P2 Mono pro | Calmest; status colour back; meta row clean; shortest useful drawer (555–768) with Next run | Table still scrolls 400 px; mono greys make Term/Adhoc harder to tell apart | 8.5 | keep (default candidate) |
| P3 Inbox | Only table with no sideways scroll; one row answers everything; drawer reads top-down in ~720 px | Label-left envelope (product team preferred 2 cols); 3-line rows → ~8 trips per screen; header with 4 sort labels is busy | 8 | keep |
| P4 Card grid | Long stop names and multi-driver crews fully readable; drawer recognisable from the card | ~6 trips per screen; comparing one column across trips is slow; drawer ≈ 900–950 | 6.5 | iterate or drop for desktop (good for tablet) |
| P5 Brief + coming up | Status-first table and the dated Coming up list answer "is it fine / what next" fastest | Icon lines without labels need learning; 920 px on problem trips | 7.5 | iterate (Coming up is worth borrowing into P2) |
Recommendation: P2 as the base, with P3's 4-column table as the listing and P5's Coming up in the drawer.

## Sets P6–P10 (22 Dec 2026)
User: "buatkan 10 variasi lagi" (after O1–O10). P1–P5 are another agent's (`sets3/`); P6–P10 live in `src/components/trips/sets4/` (`index.tsx` drawers + pages + `SETS4_WHY`, `tables.tsx`, `sets4.css`, prefixes `p4-` / `p4t-`). They reuse the `sets2/kit` atoms. Registered as `SETS_P6_P10` (designs, switcher group "Sets P1–P10") and table keys p6–p10.
Rules applied from the O roasts: Next run is in every drawer; only Start Time is pinned (no merged cell is cut); status is always a coloured dot and word; header meta uses flex gap with no "·" separators; no tinted or red-bordered callouts; labels are 13 px #595959 and values 14 px.
- **P6 Sheet + mini-nav**: table has 9 columns (Customer Code/Booking Type, Driver/Vehicle and Status/Last Updated On are merged). The drawer has a header meta line, problems, a 2-column sheet (dates, next run, first and last point, next edit, drivers, instructions) and "Updated … by …". The page shows the same sheet plus a sticky left mini-nav (Overview, Trips Detail, Schedule, Route Details, Future Edits, Additional Information) with scroll-spy.
- **P7 Status colour**: each status has one hue (green, blue, orange or grey). It shows as the table's row edge, the drawer header accent bar, the page header top rule and the next-run value. The drawer has a 3-stat row (time window and repeat, capacity and booking, next run).
- **P8 Typography-led**: the time window is the hero at 28 px. Driver, Route and Coming up are lines of bold names, with no icons or boxes; problems are a coloured bold label. In the table the time is 16 px, rows have no lines and alternate rows are tinted.
- **P9 Grouped, lighter**: table groups are Trip, Route, Assignment and Record, with sentence-case headings and no fill. The drawer uses the same 4 groups as plain headings over 2 columns, with drivers in 2 columns.
- **P10 Now / Next / Always**: the drawer is ordered by time. Now = time window, repeat and drivers. Next = next run, next edit and next blackout (derived). Always = route, dates, booking and pax. The page adds the full stop rail.
Verification: Playwright at 1440×1024 on 5173, 125 checks, 0 failures and 0 console errors, run twice. Every table row holds all 12 Current data tokens; sort, search and row-to-drawer work. For each set and each of the 4 trips: the drawer, values ≥ 14 px, Set as Reviewed, See full details opens the page, page labels, and Edit. Drawer heights (normal/review/clash/empty): P6 777/643/731/469, P7 795/643/731/529, P8 641/603/643/499, P9 916/832/870/718, P10 850/736/774/640.
Iterations: (1) drivers set in 2 columns in P9 and P10, which cut 46 px; Repeat moved under Booking. (2) P6 page header widened to the 1120 px mini-nav layout. The bottom link was renamed "Open details page" because the bar already has "See full details".
| Set | Works | Still fails | Score |
|---|---|---|---|
| P6 | O1's calm plus next run; mini-nav makes the long page usable | Plain drawer; the shared AllFacts glues "2027Capacity" | 8 |
| P7 | Status findable from across the room; problems are still the only red | Table rows with paired points are ~110 px tall | 7.5 |
| P8 | Shortest drawer (≤ 643); reads cleanly | Coming-up line is long; weaker column scanning | 8 |
| P9 | Same groups in table and drawer; much lighter than O7 | Tallest (916), above the 800 target | 6.5 |
| P10 | Answers "what happens next" first | Unusual order; 850 px | 7 |

**Table headers are one line; tables P7–P9 removed (22 Dec 2026, user).** Use `H` from `tables/heads.tsx` for a column with two or three data and pass the columns through `fitHeads`. No stacked labels, no row of group headers. Trade-off: merged columns are wider, so tables with pairs scroll sideways more (more than before). P7, P8, P9, O1, O3–O7, O9, O10 exist only as drawer + page (their tables were removed at the user's request).

**Tables still in the switcher (22 Dec 2026, after the user's clean-up):** Current, S2, S3, S4, S6, X1, O2, O8, P1, P5, P10. S1 and S5 removed too.

**Drawers and detail pages P1–P5 removed (22 Dec 2026, user).** Tables P1 and P5 stay and open whichever drawer design is chosen.

**Table options are parts now (22 Dec 2026, user).** `tables/mix.ts`: columns (Original, Clean, X1, O2, O8, P1, P5, P10) plus nine style parts; see `TABLE_STYLE_RESEARCH.md`. Stored under `trips.table.mix`.

## Table: start style and frozen columns (23 Dec 2026)
- Mixing starts from **Sky** when nothing was picked before (user, 23 Dec 2026). "Default" is the original table, the same as UAT.
- Freeze (`tables/freeze.tsx`) keeps Status and Last Updated On in view: 280 px as two columns, 222 px as one. For Original and Clean only. A new table part goes last in `PARTS`, because custom links store the parts in order.

## Theme and Customize (23 Dec 2026) — current
- **Theme** is one choice for all modules, **Customize** is per module. A part is theme when it can look the same whatever the data (header model, background, facts look, layout, finish). It is content when it names the module's data (schedule, route, drivers, order).
- A new shared part goes in `detailmix/parts.ts` and `THEME_PARTS`; a new Trips part in `drawermix/mix.ts`. `tidy` runs on every mix, and the panel greys out what it would undo.
- Header colour: fill (`band`) times tone (`tone`), values in `detailmix.css` (`data-tone`: t1 light, t2 deeper, t3 second colour). A new tone needs label #595959 and link #0958d9 at 4.5:1 on all three. No red, no dark header.
- Details section: look = theme (`detail`), which fields = content (`FIELDS`). A new label in `detailsOf` must also go into `FIELDS`, or it cannot be hidden.
- Row below the header (`under`) and tables inside (`table`) are theme. Each module says which facts go in the row (`UNDER_FIRST` in Trips, `underOf` elsewhere). The panel repeats it as "Table style" under Customize, below the last section that is a table (user, 24 Dec 2026); it is the same theme value, so all tables keep one look. Table looks work through data attributes from `tableAttrs`; their CSS variables start with `--dt-`.
- Extreme data: "Try with" in the panel, `data=` in the address, `trips/samples.ts`. Test every new option with `data=all` and `data=empty`. A list that can grow uses `useCap`, written text uses `Long`; days without a driver and the last stop are never behind the button.
- Title colour: `ink` (which) and `inkat` (main title or section titles too). New theme parts go last in `THEME_PARTS`, and `style=` accepts links that lack them.
- Content color, typography, font (`paint`, `type`, `font`): `LOOK_MORE` in `parts.ts`, css in `detailmix/look.css`. Drawn things ask for a colour by variable with the old colour as fallback (`var(--a1, #eaf2ff)`; list at the top of `look.css`). A new block must do the same, or it stays blue under "Schedule and icons". Never put chips, links, warnings or a selected state on these variables.
- Fonts are only those that come with Mac and Windows; nothing is loaded.
- Row below the header: notes go beside the value (12 characters or less) or beside the label, never on their own line. `brief` on a `Fact` is the shorter note for that row.
- (28 Dec 2026: in Trips only `periods` is left, tabs belong inside the Schedule section; `tabs` holds its place in the address.) Tabs: parts `tabs` (all modules) and `periods` (Trips), page content only, last in the page parts. `Tabbed` and `TabBar` in `detailmix/blocks.tsx`; the groups are listed in each page (`groups`). A tab without content is left out. Never in a drawer.
- Alerts: `detailmix/alerts.ts` (`ALERTS.keep` filters before drawing, so no empty box stays). A new kind of issue needs its key in `kinds`.
- Sample cases: `defineSamples({ cases, sets })`. Each case changes one thing and builds on the ones before it; opposites go in `not`.
- Main table freeze is css (`tables/mix.css`, "Frozen columns"): right columns are only sticky under `.ant-table-ping-left`, or `data-moved` in X1.
- A new header model: add it to `MODELS` (`parts.ts`) and `Model` (`blocks.tsx`), and list what it already says in `factsOf` (Trips), `SAID` (Incident) and `IN_MODEL` (Contract), so no fact shows twice.
- **Default (user, 24 Dec 2026)** is the mix the user pasted, `DEFAULT_MIX` in `detailmix/theme.ts`. `style=default` opens it, `style=uat` the UAT original (theme off), `style=product` the product team's design. `resetAll()` behind the Default button also clears content, fields, alerts and sections of every module.
- Row color (`rowtone`): variable `--rb` in `detailmix.css`. Every value was checked at 4.5:1 on the 11 tones and all looks of the row.
- Sections: `detailmix/sections.ts`, one `SECTIONS` per module, ticked apart for drawer (`sections=`) and page (`pagesections=`); one shared choice made Route vanish from the page and its bento after it was hidden in the drawer (user, 24 Dec 2026). `extra` ones start off. A hidden section is not named in "Also on the details page". A body must cope with any subset: filter on `node`, and no column without a section.
- Several schedules (page part `periods`): `drawermix/several.tsx`. Values list, line, pills, bar (tabs per period) and aside, table, fold, cards, dates, select (one schedule at a time). The page passes `{ ...trip, schedules: [chosen] }` on, so Schedule and Driver always agree. With one schedule nothing of it shows. Looks that count from today fall back to the driver list for a schedule that is not current. Blackout days belong to the trip and stay below.
- Schedule, page only (page part `wide`): `drawermix/widelooks.tsx`. "As chosen above" uses the shared Schedule look; picking a Schedule look sets it back (`onSet`). In the panel it stands after Schedule, in the address last (`address` in `linkPage`).
- Notes for the driver (`notes`) and Other schedules (`others`, drawer) are content, last in `CONTENT`; links without them take the style's suggestion.
- `trips/designs`: with the theme off, Default (`f1`) or the product team's design (`product`, `figmaclean/P1.tsx`, kept to compare); otherwise the mix. `design=` in old links is still read, no longer written.

## Classic, roster looks and missing data (23 Dec 2026) — current
- **Classic** (17th style) repeats the Trip Details concept the product team is happy with: `facts: 'details'`, drawn by `DetailGrid` in `detailmix/blocks.tsx`, filled by `detailsOf` in each module. It replaces the header facts, the notes and the reference fields.
- **Schedule without a calendar** (`drawermix/roster.tsx`): card, cards, lines, words. They start from the driver, as UAT does, and list the open days as "No driver". On the page card, cards and lines hold the phone too, so the Driver section is left out.
- **Route "Code only"** (`route: 'code'`): no Route Details; "Linked Route" joins the key facts and opens the stops. A drawer with it gives a page with it.
- **Data is often missing.** Our copy of UAT, 123 trips: 40 without a route, 96 without a Contract ID, 1 without a customer. `fit()` and `hasStops()` in `drawermix/mix.ts` guard this: no customer means no "Customer first" headline, no stops means no route section. Missing fields are named on one line.
- Three designs exist: Default (`f1`, the same as UAT), Product (the product team's own, back on 23 Dec 2026 to compare) and the mix. Older sections of this file describe designs that were deleted.
- Assign Driver switcher: `AssignSwitch` in `assign/index.tsx`, on the form page and in the dialog.

## UX audit (23 Dec 2026) — current, basis of every mix-and-match option
User: "option mix and match itu harus didasarkan ux audit juga". Style names were made the same in every module on 23 Dec 2026 (`detailmix/styles.ts`): Calm, Sky cards, Airy, Blue, Numbers, Grey top, Soft, Story, Inset, Side titles, Tiles, Grouped, Ticket, Outline, Lean, Two up, Classic. Old names in older sections map through `OLD_NAMES`.

**Default drawer and page, problems:** days without a driver are not shown (t1 has none, the drawer is silent); who drives which day sits in small bullets per driver card; the next run is missing; stops are one click away; 5 of 14 fields are empty and the same dates stand 3 times; on the page, Upcoming and Passed hide in tabs.

**Measured per option** (trip t119, 1440 px, distance from the top): open days, driver names, next run, stops, height. Removed because they failed:
| Option | Why |
|---|---|
| Headline Big time, Day bar | Push the open days down 50 to 70 px and add no answer |
| Schedule Timeline | Repeats the trip dates |
| Schedule Day list | Shows one run, the rest needs clicks |
| Schedule Day letters | T and S stand for two days each |
| Schedule Coverage, Periods | Repeat the notice on top or the dates |
| Problems By the schedule | Notice 136 px lower |
| Key facts Icon strip, Icon cards | Icon cards push the notice to 311 px; both drop notes such as time left |

**Rule:** a schedule look that shows initials only always has the driver list beside or below it (`NAMES` in `drawermix/mix.ts`).

### Assign Driver styles
Question: which days have no driver, and who can take them? Problems in the current dialog: open days are not named; taken days are grey without a name; busy drivers show only after Save; Vehicle and Driver are locked without a reason. All rules are in `useAssignDriver`, never in a style. Circles and buttons always come with the open days written out. A table never sits beside the form. Worst case to test: long names, one word without spaces, 12 drivers, 4 weeks with all days. Weak spots: Side titles gets long with 12 drivers over 4 weeks; Circles name a driver only on hover.

## UAT data (23 Dec 2026) — current, replaces the Figma sample trips
- Source: UAT listing, drawer and details page, read on 23 Dec 2026. UAT lists 126 trips; 122 are here. Three are left out because UAT cannot open them (see below), and one was missed because UAT's paging shifts between equal update times.
- **Title:** route code (start time), "WP1 (6:00 PM)"; no route: "(4:00 AM)". One helper, `tripTitle`. Nothing above the title; Customer Code is a labelled fact.
- **Values:** Booking Type "Not applicable" is a real value, not empty. Statuses are Active, Upcoming, Inactive. "Ending" (within 30 days) is our own note, `isEnding`.
- **Schedules on UAT are simple:** weekly or daily, no cycles of several weeks. The four-week cycle and driver clash examples are therefore gone; create one in the form to see those states.
- **Second source:** UAT screenshots of 7 Dec 2026, Figma Screen Compare page `23:2`, frames TRP-* and RT-* (then 98 trips). They show only two trips opened: QATEST-R1 (10:00 AM), used here, and QATEST-R1 (12:00 PM), a test trip deleted that same day (TRP-DEL-02), not used.
- **Unassigned card (inferred):** on 7 Dec UAT counted 1, the only Upcoming trip, while two Active trips had no driver; creating an Upcoming trip without a driver made it 2. So the card counts Upcoming trips without a driver on duty (`isUnassignedCard`). To confirm with the product team.
- **Not known, left empty:** schedules of Upcoming trips (except QATEST-R1 12:00 AM), schedules of Inactive trips (except QATEST-R1 10:00 AM), stops between first and last point and pax per stop (except WP123 and QATEST-R1). The screenshots of A1 and UAT-DANIEL-2 show other points than the trips do, so they are not used. Bus label and type come from the Routes module; A&A East comes from TRP-CRT-19; A&A Toa Payoh is in neither, so it shows "-" (status assumed Approved).
- UAT shows the DRROUTE future edit as 01 Nov 2027 in the listing and 31 Oct 2027 on the page; we use the page's date.
- UAT itself returns "Requested data could not be found" for three trips without a customer (7:01 AM Upcoming; 3:11 PM Term and 1:00 AM Ad-hoc, both A&A East, Inactive). Their end time, capacity and dates are unknown, so they are not in our data.
- Drivers and phones are made up. Names of staff are never copied from UAT.

## Drawer and page in one style, page versions (23 Dec 2026) — current
User: drawer and page were not in sync; the drawer is the reference, the page gets "Calm v1", "Calm v2".

- `LINK` in `drawermix/mix.ts` (`linkPage`). Shared with the drawer: headline, header colour, key facts, problems, schedule, sections, titles, radius, spacing, outer padding (`gutter`, default 16 px; 32 was too big for the user). Page only: layout, header layout, drivers, route, future edits. Store `trips.page.version`; the design choice is shared in `trips.design`.
- Schedule "In words" exists only in the drawer; the page then shows its default schedule.
- Versions: v1 info on right (closest to the drawer; "titles on left" drawers get one sheet), v2 bento, v3 info on left with facts on the edge, v4 halves with facts beside the title, v5 bento with floating facts, v6 info on right with a next-run card. Next up style already shows the next run, so its v6 has no second card.
- Schedule looks added: Next runs, Today and next, Day ranges, Week bar, Day letters, Driver table, Coverage, Periods (`drawermix/looks.tsx`). Patterns that are not weekly fall back to Day ranges.
- The drawer keeps 2 columns in all 16 styles (part `columns`).
- Details pages P6 to P10 are gone; picking such a drawer shows the page mix (`hasPage` in `designs/index.tsx`).

## Drawer mix and page mix, second round (23 Dec 2026) — page presets replaced by the section above
User: chips must stay the current component; 8 more drawer styles; smarter decluttering; the details page was still ugly and needs its own mix and match; same for Incident and Customer Contract.

**Code.** Shared kit `src/components/detailmix/` (`engine.ts` defineMix and shared parts, `MixPanel.tsx`, `blocks.tsx`, `detailmix.css`; that css imports `trips/drawermix/drawermix.css` first, nothing else may import it, or the order flips with the first screen opened). Trips: `drawermix/mix.ts` (DRAWER, PAGE, LINK), `view.ts` (what to show), `sections.tsx`, `boards.tsx` (driver rows, day blocks), `MixBody.tsx` (drawer), `PageBody.tsx` (page), `DrawerSwitch.tsx`.

**What was wrong with the page:** the drawer made wide. Right half empty, 2,194 px tall for a weekly trip, start time shown 3 times, route name 4 times, future edit 3 times. Now about 1,030 to 1,350 px (One sheet 1,740).

**Data rules (`view.ts`):**
- Always: time, pax, who drives, problems, what changes next.
- Only when it matters: "3 days left" or "Starts in 3 days"; review line; notes that are filled in; schedule dates that differ from the trip's; period chip when it is not the current one.
- Said once: repeat lives in the schedule, not in key facts; next run leaves "Coming up" where headline or schedule shows it; one driver on all days is not repeated per day; weeks without trips become one line.
- On the page only, named in one muted line in the drawer (or behind "Show more"): Contract ID, Trip Type, Bus Label, all stops, other periods, record history. Page fields left empty are named in one line.

**Drawer mixes added:** Next up, Side titles, Tiles, Grouped, Boarding, Crew board, Lean, Two up (16 in all). New parts: Layout (stacked, titles on left, side by side, grouped list), Next run headline, Inset card header, Strip / One line / Label rows facts, Driver rows and Day blocks schedule, With phone drivers, Journey route, Extra details. Removed: Status part and Chips facts.
**Page mixes (replaced by versions v1 to v6):** Info on right, Next up, Bento, Journey, Crew board, One sheet, Two halves, Compact. The page follows the drawer until something is picked on it; "Same as drawer" goes back.
**Trade-offs:** Bento can leave some empty space beside a long schedule; One sheet is the longest; Lean does not show which driver has which day.

## Drawer mix (22 Dec 2026) — replaced by the section above where they differ
User: "untuk drawer saya juga mau model mix and match, tambahkan lebih banyak variasi." Drawer and page are one body with parts: Headline, Header colour, Status, Key facts, Problems, Order, Schedule, Drivers, Route, Coming up, Notes, Sections, Titles, Radius, Spacing.

Rules that hold in every mix:
- Each fact once: what the headline says leaves the key facts; the timeline replaces "Coming up"; a capacity change shows only under Next Future Edit.
- Problems are never hidden, only placed: on top, in one line, or by the schedule. No tinted box, no coloured edge.
- The drawer is a quick check. Contract ID, Trip Type, phones, passed periods, Blackout Days in full, all stops with the table, Future Edits and Additional Information are on the page.
- The page keeps the drawer's order and look, then adds that depth; the current period is not drawn twice.
- Values 14 px, labels 13 px #595959; nothing under 12 px except initials in avatars.

Ready-made mixes: Calm, Sky cards, On time, Journey, Numbers, Planner, Roster, Call notes. Drawer height for ASL Shipyard 1 (four-week cycle, the longest) is about 810 to 1,090 px; for a weekly trip about 780 to 1,000 px.

### Header variants (23 Dec 2026)

User, on the "Big time" header: "header saya tidak suka, coba berikan lebih banyak varian". What was wrong: the start time stood in the title and again in the big line, two bold lines competed, and "Not applicable" had no label. Eight headlines were added to the Headline part (`drawermix/sections.tsx`), shared by drawer and page. Each has one subject; `factsOf` drops what the headline already says, so Key facts still mixes with it.

| Headline | Answers | Trade-off |
|---|---|---|
| Slim | everything, each value with its label | two lines in the drawer |
| When and who | time and dates beside customer, pax, booking | no Key facts left to style |
| Two boxes | time and dates | taller |
| Start to end | from where to where, how long | no stops when there is no Linked Route |
| Day bar | what part of the day; goes past midnight | short trips are a small mark |
| Date progress | how far the trip is; grey once ended | "Ongoing" trips have no share |
| Calendar tile | next run; else first or last day | next run then leaves Coming up |
| Customer first | whose trip it is | initials are derived, not data |

**Long titles (23 Dec 2026, user: "harus memikirkan worstcase juga").** Chips follow the title's last word; in the drawer the title runs around the buttons, so line two has the full width (`Head` in `detailmix/blocks.tsx`, class `flow`); "(10:00 PM)" never breaks. On the page a route code or customer over 32 characters moves the facts from beside the title to below it. In every other Trips design the title and route link wrap (`trips.css`, end).

"Booking Type: Not applicable" now shows its label in the icon row and one-line looks. Big time stays until the user names it for removal. On the page, "Facts on the edge" and "Floating facts" fall back to "Facts below" when a headline leaves no facts.


## Table look for all modules (24 Dec 2026)

User: "untuk table itu apply ke semua ya jadi tidak hanya table trip tapi semuanya". The Trips table mix is now the look of every table in the app.

- `common/LookTable.tsx`: `TableLook` (frame with the `data-*` attributes), `LookTable` (AntD's Table inside it), `useFrozen` (Freeze: from Status or Last Updated On to the end, when they are among the last three columns).
- Not shared: Columns and Status style, which belong to the Trips listing.
- The panel shows when a table is on the page itself; it hides on a mixed details page, where the Design panel has "Tables inside". "Same as main table" now follows the shared choice in Incidents and Customer Contract too.
- "Both in one column" (Freeze) freezes the columns as they are outside Trips.

## Bottom sections (24 Dec 2026)

User: "saya mau bisa membuat terpisah untuk bottom area berikan option apakah mau 2 column atau 1 column". Theme part `bottom`: As the layout, 2 columns, 1 column. It covers the sections marked `bottom` that stand at the end of the drawer. Trips: Coming up, Route Details, Notes for the driver, Additional Information. Incidents: notes, Additional Information. Customer Contract: Other Charges, Customer Details, Contract Remarks, Additional Information. In 2 columns one without a partner takes the full row; Route as a stop line and Charges as a table stay wide. Drawers only.

## Schedule options removed from the drawer (24 Dec 2026)

User: "remove option … di drawer option trip". Out: Driver rows, Day blocks, Avatar dots, Cycle grid, This week, Next runs, Today and next, Next run 1 to 4, Day ranges, Week bar, Driver table. Left in the drawer: Schedule card 1 to 6, Driver cards 1 to 7, Driver lines, In words, Text. The details page keeps all of them. It follows the drawer's schedule until another is picked on the page; that pick is the page's own (last value of `parts=`) and does not change the drawer. This replaces what earlier sections say about these options in the drawer.

## Route and Coming up have one look in the drawer (24 Dec 2026)

User, with a screenshot of the Route row: "remove ss1", "coming up option juga remove di trip". Both rows are gone from the panel. Route Details is always the stop list, Coming up always columns. Hiding a section still works under Sections, and the order "Coming up first" stays. The details page keeps its own Route option.

## Notes layout and width (24 Dec 2026)

User: "ketika posisi note punya own section ada masalah karena notes layout tidak berfungsi", "harusnya klo own section dia ada opsi width juga 100% atau 50%". Drawer only.

- Notes layout (side by side, stacked, label on left) works for own section, quote, short, steps and icon rows. A dialog has no layout.
- Notes width: 50% stands beside the next short section, 100% takes the row. Without a section to stand beside, 50% still fills the row.
- Side by side needs the full width: picking it sets 100%, picking 50% sets Stacked.
- One column in the theme (Bottom sections, or layout "Titles on left") always gives 100%; 50% is then greyed out.
- Both rows are left out of the panel when the notes stand with the trip details or below the driver.

## Spacing per element, notes box, order of sections (24 Dec 2026)

User: "tambahkan option spacing per element berlaku global", "tetap mau di dalam section details tapi dibuatkan container sendiri", "bisa mengatur urutan section di drawer".

- **Spacing** (theme, all modules, drawer and page): between sections, inside a section, below a title, between items, label to value. "As Spacing" follows Compact / Medium / Roomy. With a line between items the space is split over both sides. "Inside a section" is greyed out for section looks without a box. Shuffle leaves spacing alone. New lists: add their class to `detailmix/spacing.css`.
- **Notes in a box** (Trip drawer only): grey box, outlined box, color box, box with title, box per note. Notes layout works in all of them. The page shows the notes with the trip details. Without the details section the notes get a section of their own.
- **Order of sections** (drawer, each module its own): the panel lists what is on screen. The row "Order" gives a ready-made start; picking one there replaces the user's own order. A section that appears later goes behind the one it normally follows. Which ones pair up follows the new order.

## Bento map (24 Dec 2026)

User: "saya kok masih belum oke dengan bento nya klo bisa ada semacam mapping tool untuk bento nya only if user choose bento".

- Shown at the top of Customize on a details page, only with "Bento grid" or one of the ready-made bentos, and without tabs. Trips, Incidents and Customer Contract each keep their own map. The drawer has none (it has "Order of sections").
- The first change copies the bento on screen. Rows are 12 wide, a cell is 3 or more wide, at most 4 cells in a row, boxes can be stacked in a cell. Everything the mouse does also works with the buttons below the map.
- Picking a ready-made bento, another layout or tabs puts the map aside; "Use my bento" brings it back. "Default" and "Use suggested" remove it.
- Boxes without content for a record are left out and their width goes to the rest; the map keeps their place.
- "Box height": As the content (standard) or Fill the row (level edges, may leave white space). User, 24 Dec 2026: "tinggi setiap section itu wrap content". Holds for every bento and for sections side by side in a drawer; the section look "Group" keeps level edges. Links from before (without `_fill`) now wrap too.

## Compact schedule cards (24 Dec 2026)

User: "pikirkan design card schedule yang lebih baik … scrolling panjang dan tidak bagus apalagi di drawer yang lebih sempit". The listing cards grow with every driver (8 schedules of 3 to 12 drivers); these do not. `trips/drawermix/compact.tsx`, options "Compact card 1 to 6", drawer and page:

- 1 a line per driver (3) · 2 faces, one driver open below · 3 a line per week with its drivers · 4 small tiles (4) · 5 all days covered or which are open, then names · 6 drivers, active days, days without a driver.
- All: "All N drivers" opens a list with full names, vehicle, owner, phone, days and the Public Holiday rule. A day without a driver always shows on the card, Assign Driver stands in the last line (also with one schedule).
- The same days in every week are written once ("Every 2 weeks, Mon to Fri"); the year once when both dates share it; "W1, W3 Mon" in narrow places, written out in the list.

## Schedule cards and schedules per row (24 Dec 2026)

User: "tinggi card schedule nya harusnya sama tinggi saja" and "tambahkan juga opsi schdule nya 1 row mau berapa di trip juga".

- Cards in a row are equally high. Schedule card 5 (opens on a click) is equally high in all rows while every card is closed; opening one lets its row grow. The frame is the grid item `.ss-one.bare`, so Assign Driver is inside the card. Spare room goes between the text and the drivers.
- A schedule card narrower than 440 px puts the drivers below the text (container query, so also on the page).
- Drawer part `per` (1 to 3): works with Other schedules "Same as the current one" (`same`, all schedules through `schedules.tsx` with `drawer`) and "Compact cards". Choosing 2 or 3 with rows, count or page switches to `same`; those ways always have one per row. The page has its own `per` (1 to 4).
- Older links with compact cards keep two per row (`before` in `defineMix`).
- The map lists what is hidden under Sections, with a button to show it. A section without data for this trip has no box.
- "Future edits: Table" is a table in every layout. In a box narrower than 560 px field and author move into the "Edit Made" column. Never let a layout silently replace a look the panel shows as chosen.
- "Stays while scrolling" (theme, under Page layout, only with a bento; `arrange=bento.below.right`): Nothing, Left side, Right side, Both sides. A side stays as long as the box beside it is longer, so the longest box of a row never sticks and full-width boxes are left out. A side higher than the window sticks once its end is in view. It wins over "Fill the row", which leaves no room to move. Below 1180 px the boxes stand below each other and nothing sticks.
- A box adapts to its width: price, trips table, charges, history and the stops change to a narrow form (`adapt` in each page body). A new wide section needs a line there.

## Color of the row below the header (24 Dec 2026)

User: "secara global dibawah header itu juga butuh variasi color". Theme, so all modules, drawer and page.

- "Row color" (`rowhue`): as the header, or one of the 11 header colors. It is `data-tone` on `.dm-under` (also the price row of Customer Contract), so every rule that uses `--t1/--t2/--t3/--tk` follows.
- "Row fill" (`rowtone`, was called "Row color") says how: five were added, Strong, Fade down, Two colors, Every other box, Each box another. Picking a color while the row is plain sets it to Light, otherwise nothing would show.

## Title row: buttons and status chips (24 Dec 2026)

User: "kalo saya set long name action nya terhambat dan memang ada beberapa drawer yang action nya sampai 3 ... ini adalah setting global ya".

- **Buttons** (`actsAt`): beside the title, in the top bar (next to Close, the title gets the full width), below the title, below in full width, bottom of the drawer (stays in view while scrolling).
- **Buttons as** (`actsAs`): all, Edit and menu, joined, one button, icons, small. "Set as Reviewed" has a button of its own only with all, icons and small; it is always in the menu too.
- **Status chips** (`chipsAt`): after, below or above the title. With the headline "Contract title" they stay beside the number.
- A details page has no top bar and no bottom bar: the buttons stay beside the title. Full width becomes a normal row below. Page headers "beside", "slim", "cards" and "next" always keep them beside.
- A new module passes its actions to `HeadActs` (`menu`, `edit`, `extra`); what is in `extra` must be in `menu` as well.

## Row below the header: shape, color, fill (24 Dec 2026)

User: "saya pilih white strip tapi tidak bisa pilih color pun juga white tidak ada". The color sat in three places and they overruled each other: "White strip" with fill "Light" was blue.

- **Below header** is the shape only. Grey, White and Color strip are now one "Strip".
- **Row color** decides the color: as the header, White, or one of the colors. New themes start with White: the light grey ran into the grey sheet (user, 24 Dec 2026). Grey is now #f0f0f0 with a #d9d9d9 line.
- **Row fill** says how the color is used. It is greyed for White, which has nothing to fill with.
- Older links and saved themes are converted by `rowed` in `detailmix/theme.ts`.

## Theme colors: Ant Design palettes (24 Dec 2026)

User: "color scheme jgn lupa ambil dari standard ant design system ya". No colors of our own in drawers, details pages and Assign Driver.

- Each theme color is an Ant palette: light = 1, deeper = 2, lines = 3, marks = 7 or 8, text = 9 (purple 8). Text on "deeper" is at least 6:1, links 4.5:1.
- Greys are Ant neutrals: sheet #f5f5f5, soft fill #fafafa or #f5f5f5, lines #f0f0f0, borders #d9d9d9, secondary text #595959.
- Red is left out: it reads as an error.
- Old names: sky and teal are Cyan, sand Gold, peach Orange, lilac Purple, indigo Geek blue, stone Grey.

## Sample data: short notes (24 Dec 2026)

Many records have no notes, so switching off "Long: Notes" emptied them. It now switches to "Also: Short notes" (`off` in `detailmix/samples.ts`); "Without: Notes" does the same. A record with notes of its own keeps those. "This record" still shows the real record, notes or not. Same in Incidents ("Short notes") and Customer Contract ("Short remark").

## Schedule in two layers, more route looks (24 Dec 2026)

User: "schedule sendiri ada variant nya, tapi content didalem nya ada variant nya sendiri", "route detail buatkan beberapa variasi".

- `schedule` is the card (No card, Compact card, Schedule card 1 to 6), `inside` the drivers in it (`drawermix/inside.tsx`, 16 looks). Any card goes with any drivers, drawer and page. Schedule card 4 is split per week and brings its own drivers; the page's boards (Driver rows, Week bar ...) too: the panel then hides the second row.
- Old values (`d7`, `k1`, `lines` ...) are split by `split` in `mix.ts`, through `migrate` in `defineMix` and `linkPage`. Old links and stored choices look the same.
- Below 400 px of card width a driver's days go under the name (container query), whatever the number per row.
- Route on the page (`drawermix/routes.tsx`): Opens on click, In a side panel, Key stops (first, last, waiting, busiest), In columns, Per hour. Page only; the drawer keeps none of them.

## Default design (24 Dec 2026)

User sent a copied configuration: "ini gunakan sebagai default ya untuk drawer ya". It replaces the default from earlier that day.

- Theme, every module (`DEFAULT_MIX`): side by side, Fade down in Geek blue, white strip, soft fills, Edit joined with the menu; 12 between sections, 16 inside, 12 below a title, 24 between items.
- Trip drawer (`suggested['Sky cards']`), sent again later on 24 Dec 2026 ("simpan ini ya sebagai default untuk drawer trip"): Trip Details, Notes for the driver (own section, full width), Schedule; Schedule card 5, other schedules as a count, extra details behind "Show more". Route Details and Coming up are off in the drawer: `start` in `SECTIONS`, per style. The user's drag order is stored as Order "Notes first", which gives the same screen.
- Sections: nothing stored means the design's `start`; an empty list (`sections=all`) means everything on. `takeOverTrips` in `detailmix/theme.ts` clears older Trips drawer choices once, kept under `before.`.
- The page takes over the notes as "Own section", because notes are shared with the drawer; its other sections stay.
- The details page follows the theme and the schedule look, and keeps its own arrangement.

## Locked design in Figma (24 Dec 2026)

Figma, Screen Compare, page "Locked designs" (`327:3104`), built from the running app (Default). Parts: `328:4024`, tables: `328:4025`.

- Drawer `328:4026`: Normal `329:5751`, Schedule open `329:5901`, Several schedules `329:6067`, Little data `329:6174`, A lot of data `329:6319`.
- On the listing `329:8968`. Table with all columns `329:7777`; scrolled, sorted, Start Time frozen `329:8359`.
- Known difference: with a lot of data, Trip Details is 3px taller than in the app.
- Texts follow the UAT form data (99 pax, notes of at most 120 characters), updated 24 Dec 2026.

## Default 2 (24 Dec 2026)

User: "simpan ini sebagai default 2 ya". A second saved design beside Default: white, Grey gap between sections, titles with icon, key facts as a strip, schedule card 5 (opens on click) with driver cards 7, other schedules as compact cards, two per row. It is the Trips content suggested for Tiles plus a theme (`DEFAULT_2` in `detailmix/theme.ts`), address `style=default-2`. The theme counts for every module; the other modules show their own Tiles content.

## UAT form (read 24 Dec 2026, view only)

| Label | Control | Options and rules |
|---|---|---|
| Trip Type* | dropdown, closed in the form | Internal Operations on create ("Internal Ops" in the list); Fixed, One-day, Shuttle, Disposal come from a contract |
| Booking Type, Contract ID | closed | Ad-hoc, Term, Not applicable; from the contract |
| Customer Code | dropdown | optional; closed on edit |
| Capacity* | number | two digits, 99 at most |
| Start Time*, End Time, Start Date*, End Date | time, date | End Time is required on create; Start Date closes once the trip runs |
| Instructions to Driver, Customer Requests | textarea | max 120. Customer Requests is only in the edit form |
| Active Days: Effective Date*, End Date* | date | |
| Repeat Every | number and unit | Day(s), Week(s), Month(s). A one-off trip shows "Day", closed; ours says "No Repeat", from Figma |
| Public Holiday | radio | None, All, Active days only |
| Blackout: Effective Date Range* | date range | |
| Reason for blackout days | text | max 50, "e.g. Office closure" |
| Assign Driver: Effective Date*, End Date, Fleet Owner*, Vehicle*, Driver* | date, dropdowns | Vehicle and Driver open after Fleet Owner; chips All Active Days, Weekdays, Weekends, Clear Selected |
| Route Type (filter) | dropdown | Office In, Office Out, Shift In, Shift Out, Lunch In, Lunch Out, School In, School Out, Shuttle, Disposal, Standby, Driver Training, Fetch Staff, App Testing, Others |
| Trip Status (filter) | dropdown | Active, Ending, Inactive, Upcoming, Cancelled |

Not opened: Link Route.

Updated the same day with a second configuration: sections Schedule, Notes for the driver, Additional Information; Driver, Route Details, Coming up and all three alerts are off. A day without a driver still shows in the schedule card. The same content belongs to the style Tiles. The alerts are off on the details page too; its sections are its own.

Rule for schedule cards that open: one at a time ("accordion buka 1 tutup lainnya"). One per row: height follows the content. Two or more per row: equally high while closed.

Drawer width (user, 24 Dec 2026: all drawers the same size): 600 px, no longer 684. Older notes above that say 684 are history.

Route Details on the details page (user, 24 Dec 2026, with a UAT screenshot; read in UAT the same day): one row with Route Code (link to the route), Customer Code, Bus Label, Route Overview, Actions. The stops are only in the dialog behind the eye, titled "Route Details" (number, Point Description, Pax, Timestamp). Route Status, Route Type, First Point and Last Point are not there. Code: `drawermix/routes.tsx` `RouteRow`; option "Stops in a dialog, as UAT" (`route: 'row'`) is what v1 of every style, Default and Default 2 start with; the other options show the same five values with the stops below. Narrow box: the same as fields. Customer and overview come from the Routes module; it does not have A&A East and A&A Toa Payoh, so their overview is "-". The UAT data was replaced since 23 Dec: of the sample routes only "UAT" is still listed there.

Trips header round (user, 24 Dec 2026; theme, so Incidents and Customer Contract follow):

- The line "Edited by …" under the title is gone from the Trip drawer and the details page. Who changed it stays in Additional Information and Change History; "needs review" still shows through its button.
- Four light gradients in Background: Light fade down, Light fade right, Light two colors, Light from the corner (`lfade`, `lside`, `lduo`, `lcorner`; step 1 of the Ant palettes).
- Breadcrumb and Return to Listing no longer have a row of their own on themed details pages. Theme part `nav`: In the top bar (new standard, also in Default and Default 2), Above the title, Arrow beside the title, Row of its own (UAT). The arrow is Return to Listing. Code: `layout/PageNav.tsx`, prop `back` of `AppLayout`. UAT, Product, listings, forms and other modules keep the row.
- "While scrolling", theme part `keep` for drawer and page: Nothing (standard), Title and buttons, Title and key facts, Title and section links, Section links only, Whole header. Code: `detailmix/pin.tsx`. The part "Stays while scrolling" is now "Side stays" and also works with Info on right, Info on left and Two halves. Both defaults keep Nothing until the user picks one.
- `--shell-top` is the height of what stands above the page; use it for anything sticky, do not measure `.shell-crumbs`.

Listing: variants of what stands around the table (user, 24 Dec 2026, from the page "Component Compare" of the Figma file Screen Compare, node 290:2). Trips only, as a trial; input fields left out on purpose; table look, drawer and chips already had variants, so they are not repeated.

- Code: `src/components/listmix/`. `listMix.ts` holds the options and the store (`trips.list.mix`, address `list=cards:strip.pager:inside`); one component per part: `Cards`, `Toolbar` + `Filters`, `RowActions`, `Pager`, `Empty`. A part that is not set is the original, so the listing did not change.
- Panel "Table style" on Trips has two tabs: Table, and Around the table. "Default" resets both. Shuffle works on the open tab.
- Options and the problem each answers:
  - Highlight cards (three wide cards take 98 px and a zero looks as important as 25): Small as UAT, Number beside label, With icon, One strip, Slim buttons, In the toolbar. Zero is quiet; the active one is light blue with Clear. Card hover: Shadow, Blue outline, Light blue.
  - Toolbar (search, filters and page buttons in one undivided row): Search left buttons right, In a card, Joined to the table, Two rows. Highlights in the toolbar always give two rows.
  - Filter (the popover covers the table; how many filters are on is not shown): Side drawer, Opens above the table, Always visible (Customer Code, Booking Type, Driver, Trip Status).
  - Page buttons: Create and a menu, Create with arrow, Second as link.
  - Row actions (Edit, View Change History and Delete are only in the drawer today): Icons, Three dots, Edit and three dots, Icons on row hover. Always visible at the right; a click never opens the drawer. "Set as Reviewed" only in the two menus.
  - Pagination: On the right as UAT, Inside the table, Centered, Previous and next, Load more.
  - No results: Text only, Icon and button, Active filters each removable. "Try with" shows no trips or three.
- Row actions and No results need the columns Original or Clean; the other column sets draw their own table.

Below the header of a trip (user, 24 Dec 2026: "ada 3 section untuk second header, kadang ada 2 juga"): Customize Trips has "Below the header", none to four items, each to choose (`trips/drawermix/headstore.ts`, `underOf` in `sections.tsx`), as Incidents and Customer Contract had. Standard three. An item the trip does not have leaves no gap: the next one takes its place.

Every design keeps its own changes (user, 24 Dec 2026: "save state drawer itu tidak boleh tercampur"). Before, what was changed in Default (items below the header, sections, fields, alerts, content, bento) also showed in Default 2 and in every style.

- `theme.ts`: `slot` is the open design (`default`, `default-2`, or a style's word); `saved` keeps the theme of the others. Module choices use `designStore`, one value per design; plain `store` only for what is the same in every design. A changed default stays apart from the style it is made of (Default is not Sky cards).
- A Default button opens that default as it was left; pressed again it goes back to how it was saved. A style works the same for its look.
- Address: a changed default is `style=default.<parts>`, so a refresh or a copied link stays in Default. What was stored before belongs to the design that was open.
- Drawer and details page of one module still share their content, as asked on 23 Dec 2026; sections are apart for each.

Listing, second round of variants (user, 24 Dec 2026: "perbanyak lagi"): cards With share of all trips, With the first trip, First one large, As tabs with All, One line of text; hover Lifts up, Arrow appears, Light grey; toolbar Large search first, With number of trips, Icons that open, Stays while scrolling; filter A button per filter, Add one by one, Popover in groups, In a dialog; page buttons Others as icons, Others grouped, Create floats at the corner; row actions Text links, Edit button, Three dots in front, Bar over the row; pagination Stays at the bottom, Above the table, With go to page, Page as a list; no results Picture, Short on the left, Faint rows behind. New part `confirm` (Delete question): With the trip, Small at the button, Centered; seen with any row action.

## Rules from Jira (read live 23 Dec 2026, merged from GitHub 28 Dec 2026)

Epic **MOVE-129** "WLA: Operations - Trips"; not in the 26 Nov Jira snapshot.

### Drawer vs details page: schedules and future edits
- **MOVE-1059 Trip Details Drawer** (Done, updated 21 Mar 2026): shows trip details as on Create Trip (MOVE-1055) **excluding schedule preview, route details and future edits**. "For schedule, show only **current active days rule + drivers assigned under that rule**." Also shows "Date of next future edit" ("-" if none), status, created/updated on/by. Actions: View details page, Edit, Mark as reviewed (non-internal-ops, status "to review"), Delete (internal ops, start date not passed), View change history.
- **MOVE-1060 Trip Details Page** (Done, updated 9 Mar 2026): shows **all schedules (active, upcoming, passed)** with the driver(s) per schedule, schedule preview, linked route details and **future edits**, plus date of next future edit.
- So: multiple schedules → drawer = only the currently active rule (+ its drivers); page = all of them. Future edits → drawer shows only the date of the next one; the edits themselves are on the page.
- Not answered by the tickets (ask PM): what the drawer shows when no rule is active today (trip not started yet / between rules / ended); whether two rules can be active on the same day and, if so, whether the drawer shows both.

### Create Trip rules that answer the drawer questions (MOVE-1055, updated 25 Aug 2026)
- **Linked route: one route per trip at any one time** ("Each trip can be linked to only one route at any one time"; optional). The Route Details table on the details page therefore has one row. Link Route modal shows only Approved routes of the trip's customer code; a linked route is not auto-unlinked if its status changes later.
- **Active days rules:** a trip needs at least one; more than one is allowed but **effective periods must not overlap**, so **only one active-days card is "Active" at any time** (answers the "two rules active on the same day" question: not possible). Cards sorted active → upcoming → inactive.
- **Drivers:** each active days rule can have **one or more** fleet owner / vehicle / driver assignments (split by days, e.g. Mon–Fri vs Sat, or by period); assignments must not overlap in both active days and period; **more than one driver card can be active at once**.
- Still open: what the drawer shows when no rule is active today.
- **Open for the user (28 Dec 2026):** our trip drawer also shows Other schedules, while MOVE-1059 asks for the active schedule only.

## Drawer options, round of 28 Dec 2026 (user, eight points)

- **Data:** a trip opens with "Everything at once" (12 schedules, 14 drivers, 32 stops, 8 future edits, 9 blackout periods, long notes, 99 pax, needs review), without long names and without the one long word. `start: 'all'` in `trips/samples.ts`. The real record is "This record", in the address `data=none`. Forms and the listing keep the real record.
- **Removed:** "Show more" at the end of the drawer; headlines From and to, Next run; orders Route first, Coming up first; Schedule card 6, Text; Driver cards 2, 4, 6. Drawer and page. The other cards keep their number. Links and stored choices that name one fall back to what the design suggests.
- **Last line** (was Extra details): What the page adds, or None. Default has None; Last Updated is in the section Additional Information.
- **Driver section:** had no effect because the schedule already names the drivers. Now every look but "None, in the schedule" adds a Driver section below the schedule (vehicle, phone). The Driver tick under Sections is gone for the drawer, one control is enough. The part `crew` has no row: it marks choices made since this date, so older ones keep their look.
- **Notes for the driver, eight more:** First sentence large, Bullet points, Messages, Note paper, One banner, Cards with title, Divided by a line, Rows that open. "With the driver" needs a Driver section.
- **In words:** first how many drivers cover how many days, then days without a driver, then a sentence per driver with face and marked days.

## Create and Edit Trip form, mix and match (28 Dec 2026)

User: "Halaman add edit trip juga butuh variasi mix and match." UAT is unchanged (`style=uat`). The themed form is in `trips/form/`: `mix.ts` (parts, suggestions per style, `tripAudit`), `TripForm.tsx`, `schedule.tsx`, `route.tsx`, `form.css`. State, rules, messages and dialogs stay in `TripFormPage.tsx` for both. Address part: `form`.

- **Audit, and the option that answers it:** one long list of fields, overnight trip not noticed (Basic Information: pairs, topics); disabled fields look unfinished (as text, in one line); days without a driver not named (rows, drivers in rows, cards, table); two add buttons away from their lists (beside or below each list); Start Date and Customer Code only asked for after a click (what is needed first, box); stops behind a click (all or key stops); schedules hidden in another period tab (tabs with numbers, one list); a field does not say it will change later (planned value below the field).
- Default keeps the two columns and the blocks of UAT. Default 2: summary on the right, time and dates in pairs, cards.
- Blackout days take the shape of the active days. Rows for periods and planned changes show only when editing.
- One floating bar at a time: Assign Driver opens from the Trip form panel (Customize) or Manage Driver, and brings its own bar. `?drivers=1` still opens it.
- `TripModals`: `ThemeSize` lets the theme's Input size decide in the themed form; `FieldInput` takes an `id` for the error links.
- **Start Time and End Time (user, 28 Dec 2026: "Ya, ikuti tiket", MOVE-1055):** in the new designs, with a linked route, changing one time moves the other by the route's duration; linking a route with only End Time filled in sets Start Time. The field that moved is in warning state with "Updated from the duration of the linked route" (our wording, the copy list was not available). UAT's look is unchanged. Open: a future edit of one time does not add one for the other; the ticket does not say. MOVE-1055 asks for at least one active-days rule; the form saves without one (same in UAT).

**Decided (user, 28 Dec 2026: "Biarkan seperti UAT"):** a trip can be saved without active days, as in UAT, although MOVE-1055 asks for at least one. Do not block Save for it.

## Listing table locked (user, 28 Dec 2026)

`LOCKED` in `src/components/trips/tables/mix.ts` (table, all modules) and `list/listMix.ts` (highlight cards, Trips only). Everyone starts from it: the stored choice has a new name, so an older mix in a browser does not hide it. The panel stays for comparing: Default = locked, UAT = the original table and cards.

- Kept: columns Original, Clean, X1; radius 12 and 16; frame Shadow and None. Ready-made looks removed; old links to them (`table=sky`) open the locked look. O2, O8, P1, P5 and P10 are deleted from the code (in git before this change).
- The user's locked configuration has Frame Border while the options to keep were only Shadow and None. Asked; the user decided: "Tetap Border" (28 Dec 2026). Shadow and None stay as options.
- Pill status is Trips only; other modules keep the current status chip.

## Header options trimmed (user, 28 Dec 2026)

Theme, so it holds for the drawer and page of Trips, Incidents and Customer Contract, and for the forms. Lists in `src/components/detailmix/parts.ts`; the full list of what went is in design-revamp rule 8.

- Old links and saved designs still open: `OLD` in `detailmix/theme.ts`, `OLD_HEADS` and `OLD_TONES` in `parts.ts` give the nearest option left (Sentence to Title, When and who to Two boxes, Calendar tile to Two calendars, Purple to Geek blue, padding 8 and 12 to 16).
- Styles that used a removed model: Soft to One box, Story to Title, Inset to Two calendars, Two up to Two boxes.
- Default looks the same (title color "As the header" was Geek blue there). Default 2 had a black title; it is Blue now.
- Soft blue is geekblue 1 (`#f0f5ff`), Soft grey is gray 2 (`#fafafa`). Flat colors: "Row fill" does not count for them, nor for White.
- Detail look "Lines" had no label color, so labels were as dark as values. Every Detail look now has grey labels (`--mut`). "Color: all" colors the values and leaves the labels grey.
- "Row lines" (`rowline`, `ROW_LINES` in `parts.ts`), for "Below header: Strip" only: Full height (both defaults), Short, Short dashed, Dots, No lines, Closed box, Closed box with full lines. The user found that lines from edge to edge look like a row that scrolls sideways.
- "Created and updated" (`rec`, `REC` in `parts.ts`, drawn by `detailmix/Record.tsx`): how Additional Information shows who and when. Four fields (UAT labels, both defaults), Name then date, Date then name, With initials, One row each, One line of text. In the five short looks "View Change History" stands beside the title. Incidents adds Cancelled or Reopened with its reason, and its own choice under Customize goes first.
- Key facts (`facts`): `details` only since 28 Dec 2026; old links and saved designs open with it. The code still asks `facts === 'details'` in places, which is always true now.
- "Label and value" (`inks`, css at the end of `look.css`): colours of label and value as one pair, from Ant Design blue 8, geekblue 8 and greys. "As content color" is the default.
- "Breadcrumb and back" (`nav`, `layout/PageNav.tsx`): those in `NAV_IN_HEAD` are drawn by the page header, the others in the top bar. "With the name" sends the header's title to the top bar. Listings of themed modules show theirs in the top bar too, except with "Row of its own, as UAT".
- Around the table: the locked default is `LOCKED` in `listmix/listMix.ts` (share, shadow, pages inside the table).
- Drag and drop map of the details page (`detailmix/bentomap.tsx`): needs the layout Bento grid. "Drag and drop the sections" in the panel (under Page layout, and on top of Customize) switches to it from any layout and opens the map.

## Around the table and navbar for every module (user, 28 Dec 2026, local)

- Code: `src/components/listmix/`. `now.ts` says what the listing on screen has (cards, row actions, delete), so the panel leaves out what does not apply. The shared kit `components/uat` (`StatCards`, `ListToolbar`, `ListTable`) draws it, so a module gets it without own code.
- Per module: `StatCards total=` gives "With share of all" its total; `ListTable rowActs=` gives the row's actions. Without `rowActs` a row shows "See details". A module's own Action column gives way when `rowActs` is set and a look is chosen; Staff keeps its own.
- No total on purpose: Inspection (counts schedules) and Subcontractor Payments (UAT counts). "With the first record" exists in Trips only.
- Not covered: Invoice, Daily Schedule, Roster, calendars (no shared table).
- Global: `layout/globalMix.ts`, address `global=surface:card.items:center.crumb:title`, `global=uat` for UAT. The panel shows it on every module's first page, also without a table. Breadcrumb places inside the header work only on pages with the theme's header; elsewhere the breadcrumb falls back to the navbar.
- `--bar-h` is the height of the navbar with the space around it, `--shell-top` everything sticky above the page. Never write 53 px.
- `nav` in `THEME_PARTS` only holds its place, because the theme in an address goes by position.
- Search in the panels (`trips/mixui.tsx`, `MixTabs`): `MixRow` filters itself. Anything else in a tab needs `Findable text="..."` or `useHit()`, or search leaves it out.
- The 17 ready-made themes are no longer offered in the panel (user, 28 Dec 2026). `detailmix/styles.ts` stays: Default is built on Sky cards and Default 2 on Tiles.
- "Label and value" holds for every label with something below it, also written text (`.dm-notes`, `.dm-lab + div`, `.cmx-note`). A new look for notes puts its text in `.txt`, `.one` or `blockquote`, or it misses the colour. Value colours: black, `#434343` (dark grey), `#595959` (grey), blue-8, geekblue-8.
- Route Details (28 Dec 2026): `LINKED` in `drawermix/routes.tsx` sets out the one linked route, `ROUTES` its stops; the two combine. Areas as a path splits Route Overview on the hyphen, so an area name with a hyphen in it would be cut in two.
- Defaults (user, 28 Dec 2026): `table: 'inset'` for every design, both defaults included; `periods: 'line'` on the page. Driver names use `Cut` (`detailmix/Cut.tsx`): one line, full name on hover only when cut. New looks with a driver name use it too. In a table the cell needs class `nm`, or the column grows with the name.

## Details page: own default (28 Dec 2026)

- `BOXES` in `drawermix/bento.tsx` has `start.default`: the map the user sent. It is for the design slot Default only. The text they sent named "Bento 1"; with a map on, Bento 1 to 4 have no effect, so the default leaves that row at "As the page layout" and the page looks the same.
- `PAGE_ALERTS` (`mix.ts`): the page's alerts, apart from the drawer's `ALERTS`; all off in Default and Default 2. The address uses the same name, `mute`, on both screens. `linkPage({ alerts })` is there for other modules too.

**Notes layout on the details page (28 Dec 2026).** Page part `noteLayout`: `auto` (By the space, default), `columns`, `stack`, `left`. The last three are the drawer's part `fields`; the page keeps its own choice. No effect, so no row, with the notes in the trip details, in a dialog or as rows that open.

**Showing the stops (28 Dec 2026).** One control at most. `RouteRow` has `opens`: `dialog` (Route stops "Stops in a dialog, as UAT"), `side` (the panel, a timeline, `StopTimeline.tsx`) or nothing, when the stops are on the page or behind "Show 32 stops"; then there is no button and no Actions column. The dialog stays UAT's table.

## Backlog, Trips drawer and details page (28 Dec 2026)

Status: **done** the same day, after the user said "kerjakan backlog kita tadi".

1. Blackout days in the Schedule section: `drawermix/blackouts.tsx`, part Blackout dates (one line with the next one, list, with the week days, own tab or block). The same under every period tab; nothing when there are none. "Coming up" leaves them out when Schedule is shown.
2. Text position in driver rows: `drawermix/driverrow.tsx`, part Driver row (days right, left, below the name, fixed columns, by week). Only for Rows and Lines; the page-only looks and Schedule card 4 have rows of their own.
3. Header while scrolling: the bar has the header's band and tone; full details and close stay in the drawer with every `keep` option. With "Nothing" the bar holds only those two. Status chips that do not fit are left out of the bar.
4. Full details and close: theme part `ways`, last in `THEME_PARTS`, for every module.
5. "driver logo name": **assumed** to be the initials without a name, answered by the part Driver names (`drawermix/saying.tsx`). First names use the first word, which for a Chinese name is the family name. The user has not confirmed this reading.

**Stops timeline.** Two first, two last, the rest behind "Show n more route points" from 7 stops. "first dan prev" was read as first and last.

**Create Trip.** Rows `place` of Route Details and open points before saving are last in the address. Starting a trip as a copy of another is new behaviour, not a variant: ask first.

**Create Trip, ready-made combinations (28 Dec 2026).** `combos` in `trips/form/mix.ts`: Quick entry, Guided for new users, Everything in view, Check before saving, Schedule first, Route first, Compact, Editing a long trip. Each sets every form part and no theme part. A new form part needs a value in each of them.

- Driver picture (28 Dec 2026, user): `face` (10 looks, None) and `faceOn` (schedule, driver rows, both) in `trips/sets2/face.ts`. Off, or a dot or icon, the head of a schedule tells the number of drivers. Where initials are the only name (week strip, driver picker) `Ava` gets `must` and they stay.

## Details page, five points (29 Dec 2026)

- **Future edits: one per field.** `plannedEdits(trip)` in `tripsData.ts` keeps the edit that was made last for each field (`on`, then `effectiveOn`) and sorts by effective date. The list, "Next Future Edit", the listing and the counts read it. The stored data keeps all edits. User: "tidak boleh mengulang data yang sejenis ... edit name sebelumnya kita bisa remove". Consequence: with capacity 45 from March and 60 from June, only the last made one shows.
- **View Route Details is a section button** (`RouteButton`, `actions` of the section). Never put a section's button in its content: the theme rows Section button and Section button as cannot reach it there.
- **Start and end**: `endsAs` (Side by side, Timeline down or across, Two columns, Two boxes, One line, Fields, Table) and `endsMore` (All, Route code and area, Route code only, Hidden). `endsAs` shows only when the stops are in a dialog, side panel or folded; otherwise the first and last stop are on the page already.
- **Blackout dates**: Table, Dates side by side (reason on hover), Dots on a line, By month, Count, Sentence. Drawer and page.
- More blackout looks (29 Dec 2026): Date and reason in columns, By reason, Two columns, Next one large, Notice bar, Months of the year, Small calendars, Count with a dialog. `offWhen` hides "In 20 days"; Now and Passed always show. A new look that says the days goes into `OFF_COUNTS`, else the row hides.
- "Days without a driver" (29 Dec 2026, part `noDriver`): Hidden removes the gap from cards, lists and tables through `useRowsOf`. Counts and sentences still use `rowsOf`, so nothing claims that every day has a driver. A day cell or next run without a driver keeps "No driver", because that is its value.

## Repeat and active days, Blackout Days tab (29 Dec 2026)

- `cycle` (drawer and page): how the repeat and the active days read in the head of a schedule. Greyed out where the look has its own (Schedule card 4, Compact card, week and day grids). Boxes, grid and strip are for weekly patterns; monthly and "every N days" fall back to "Same weeks together".
- `offTab`, `offOld` (page): the look inside the "Blackout Days" tab and where passed periods stand. They count only when the blackout days are a tab: period tabs, and "Own tab or block" here or in the drawer. In the tab the columns come from the page's own "Blackout columns". "Sentence" always gives passed periods a sentence of their own.
- Samples: `weeks` (weeks that differ), `oldBlackouts` (4 passed, one without a reason).

**Default, 30 Dec 2026 (user, pasted config):** the "No driver" alert inside the schedule is hidden in Default, drawer and page (shared part). Default 2 shows it.

**Details page Default, 30 Dec 2026 (user, pasted config):** `noteLayout: 'left'`, `linked: 'card'`, `route: 'tips'`, `off: 'own'`, in `starts.default` of `LINK` (`drawermix/mix.ts`). Counts for v1 of Default only.
- Same day: `recHere: 'pair'` (Last Updated and Created side by side) joined `starts.default`. `routeAs` joins the route's soft card with "Start and end only" so all text starts on one line; it counts only with `linked: 'card'` and `route: 'tips'`.

## Trips drawer in Figma, file "Untitled" (30 Dec 2026)

**31 Dec 2026: the parts named below were moved, renamed and partly merged. Current names and ids: FIGMA_SECTION_COMPONENTS.md.** The state frames are the same.

User: build the agreed Trips drawer in the open Figma file with COMPASS, with its states. File `p1VutRj3s8FIbt2oJ7r7C8`, page `0:1`. Source: the running app, `style=default`, as set on 30 Dec 2026. Restore point "Before Trips drawer (30 Dec 2026)"; finished version "Trips drawer with its states (30 Dec 2026)".

Section "Trips drawer" `13:6570`, each frame 600 wide at full height:

| State | Frame | App address (`#/trips?style=default&open=t1…`) |
|---|---|---|
| Normal | `14:11549` | |
| Schedule open | `14:11816` | click the schedule |
| Schedule empty | `14:11920` | `&data=noSchedule` |
| Schedule without drivers | `14:12148` | `&data=noDrivers`, opened |
| Several schedules | `14:12264` | `&data=three,drivers` |
| Actions menu open | `14:12265` | click ⋯ |
| Long text | `14:12442` | `&data=names,notes` |
| Long text, schedule open | `14:12697` | same, opened |
| Little data | `14:12801` | `&data=empty` |
| A lot of data | `14:13091` | `&data=drivers,blackouts,oldBlackouts`, all opened |
| Header: Active, Upcoming, Inactive, To Review | `14:13141`, `14:13195`, `14:13249`, `14:13299` | header and key facts only |

- **COMPASS parts:** Button `300259f94c637d8c315c53041f8c9ed8d0ba57a3` (Primary, Link, Text), Tag / Status `20e2672c5ae34ffb3fee91caa969c9958c2058df`, items and divider of Dropdown Menu `6bd6c122d48479c83961ef99a383c4886e19b210`, icons ArrowsAlt `55ac8245e520fac12ac768681367a85b1888eb34`, Close `bf9c6d12f0def3a0c11c2d5499b70a110b6c5aee`, Ellipsis `aaf3046055355405f9ffddfd84876211fb5002c7`, Down `9e39e439342bb4dba1eeb5ddec496e0bece8f661`, Up `7bf0d0784c36710c7784fee56b498eeafc43d84b`, WarningFilled `41592cf33b8ccfefc57ada2a95e9ae2ed685ee32`.
- **Local parts,** section `12:2`: Drawer Header `13:4690`, Schedule Card `13:4820` (Closed, Open), Driver Row `13:4662`, No Driver Row `13:4667`, Blackout Row `13:4640`, Field Pair `13:4615`, Key Fact `13:4618`, Note Row `13:4631`, Split Button `13:4592`, Actions Menu `13:4601`.
- **Tokens:** colours are bound to COMPASS variables (navy title = Geekblue/9, links = Blue/7); spacing, radius 4/6/8 and text sizes 12/14/16 where a token has the same value. Card radius 16 and text sizes 13, 15, 18 have no token and stay plain values. No COMPASS text styles: they use SF Pro, the drawer uses Helvetica Neue. The labels inside COMPASS buttons, tags and menu items are set to Helvetica Neue for the same reason.
- **Differences from the app:** COMPASS icons are drawn a little smaller in the same box (cross, dots, arrows, warning); Edit with ⋯ is 1px narrower; the menu is 170 wide instead of 162, because the COMPASS item cuts "View Change History" at 162. "Inactive" has made-up dates: the app has no inactive trip to open. The Upcoming header uses the times of `t3` with a route name added.
- **Imports are slow in a new file, not broken:** the first ones took 6 to 7 minutes, and each call that waited looked like a timeout. Start them without waiting, and in the callback place an instance (or bind the variable to a shape) at once: an import nobody uses is dropped again. In an instance, nested frames cannot be resized and `minWidth` is ignored; use a variant.
- Details page Default also has `routeAs: 'one'`, `tipsAs: 'right'` (user, 30 Dec 2026: "Jadikan Default").
- **One component per section (30 Dec 2026).** `Trip / Body` `28:91199` (Stacked, Schedule beside Additional Information) holds `Trip / Trip Details` `28:88792`, `Trip / Notes for the Driver` `28:88827`, `Trip / Schedule` `28:89034` with `Trip / Schedule Content` `28:89633` and `Trip / Blackout Days` `28:88884`, `Trip / Additional Information` `28:88866`; `Trip / Key Facts` `28:89039` stands above it. **To change the structure** edit `Trip / Body`: all drawers follow. The look did not change.

## Trips details page in Figma, file "Untitled" (30 Dec 2026)

User: "sekarang kerjakan untuk detail page trip". File `p1VutRj3s8FIbt2oJ7r7C8`, page `0:1`, section "Trips details page" `18:14163`. Source: the running app, `#/trips/t1?style=default`. Each page frame is 1440 wide at full content height, at least 1240 so the whole side navigation shows. Restore point "Before Trips page and listing (30 Dec 2026)".

| State | Frame | App address |
|---|---|---|
| Normal | `19:15301` | `&data=all` |
| Schedule open | `19:15781` | same, click the schedule |
| Tab Upcoming | `19:16196` | same, click the tab |
| Tab Passed | `19:16584` | same |
| Tab Blackout Days | `19:16964` | same |
| Tab Blackout Days, all shown | `19:17382` | same, "Show 7 more blackout periods" |
| Schedule empty | `19:17708` | `&data=noSchedule,edits,notes` |
| Schedule without drivers | `19:18106` | `&data=noDrivers` (the card opens by itself) |
| Long text | `19:18593` | `&data=names,notes,edits`, schedule opened |
| Little data | `19:18818` | `&data=empty` |
| A lot of data | `19:19286` | `&data=all`, drivers and the long edit opened |
| Scrolling | `19:19554` | `&data=all`, 1440 x 900, scrolled 260 |
| Actions menu open | `19:19555` | click the dots |
| Schedule Preview open | `19:19891` | click Schedule Preview, 1440 x 1000 |
| Header: Active, Upcoming, Inactive, To Review | `19:20754`, `19:20797`, `19:20840`, `19:20880` | header and key facts only |

- **COMPASS parts:** Button (Primary, Default, Link, Text), Tag / Status, Dropdown Menu items, Tabs, table Header Item (Small) and Table cell, Modal (Slot), Select Input (year and month), icons Calendar, NodeIndex, Down, Up, Close, Ellipsis, Warning. Keys: section "Trips drawer in Figma"; added here: Tabs `7a62b1f1e9247c677d39b9bfe2710e1d83e4e79b`, Header Item `b23d1b946c67a89c051c205f34fe937bb898f4e0`, Table cell `34a6803e4fcb51f4aef756ad4070c0e845d166a1`, Modal `d138aa5f96854e6d2eddee39db005db9d3588b7e`, Calendar `9b945c77590bd6feb554a616b344f5dff090ee4b` (holds the Select Input), NodeIndex `54f9e95a859e8c466bad8b2d8ab494f666714a14`, CalendarOutlined `4b4e860531b160fa13a448e277bdf9944e4c5486`. Swapped in on 30 Dec 2026 after a Figma restart made imports work; restore point "Before details page component swap (30 Dec 2026)".
- **Local parts,** since 31 Dec 2026 on the page "Components" (was section `19:14177`). Built from COMPASS parts: Schedule Tabs `19:14943` (Active = Current, Upcoming, Passed, Blackout Days), Future Edits Header `23:50575`, Future Edit Row `19:14243`, Schedule Preview Content `23:52447` (sits in the slot of the COMPASS Modal). Without a COMPASS match: Page Header `19:14228`, Page Header, Scrolled `19:14367`, Blackout Card `19:14233`, Route Card `19:14308` (Fields = Side by side, Stacked), Note Row, Page `19:14666`, Calendar Day `19:14689` (Active, Today, Blackout, No schedule). Calendar Day stays local because the COMPASS calendar cell has a fixed 88 height and only a day and dots: no filled day, no driver, vehicle and fleet owner lines.
- **Taken from the drawer** (`12:2`): Schedule Card, Driver Row, No Driver Row, Field Pair, Key Fact, Split Button, Actions Menu. **App frame** (`18:14164`): Side Navigation `19:14368`, Top Bar `19:14480`.
- **Differences from the app:** the menu is 170 wide instead of 162; a Future Edits row with bold text on two lines is 2px less high; on Long text the Trip Details card is 7px less high. From the COMPASS parts, which cannot be changed inside an instance: the close icon of Schedule Preview is 3px further left, the arrows in the year and month pickers are 16 instead of 12. Only the blackout grey in the legend (`#d9d9d9`) and the dark layer behind the dialog are plain values: no variable has that meaning. "Inactive" and "Upcoming" have made-up dates.
- **Traps:** `setProperties` on an instance puts its width back to fixed: set `layoutSizingHorizontal = 'FILL'` after it. With `figma.skipInvisibleInstanceChildren = true` hidden rows cannot be found and switched on: set it to false first. Tab counts and Future Edits texts are no longer properties of the local parts: a COMPASS tab has one text for name and count, so edit the text inside the instance. A text in a COMPASS Header Item fills its cell and must be aligned left.
- **One component per section (30 Dec 2026).** `Trip page / Body` `28:90970` (left and right column) holds `Trip page / Schedule` `28:89434`, `Trip page / Future Edits` `28:89444`, `Trip page / Route Details` `28:89448` and the drawer's Trip Details, Notes and Additional Information. **To change the structure** edit `Trip page / Body`.

## Trips listing in Figma, file "Untitled" (30 Dec 2026)

**Decided (user, 30 Dec 2026): the listing table (cells, rows, header), highlight cards, status pills and side navigation stay local parts in Figma. Do not swap them for COMPASS unless asked.**

The Trips page (Default, table look locked) at 1440 × 1000, file `p1VutRj3s8FIbt2oJ7r7C8`, section `18:14162`. App: `#/trips?style=default`. No app code changed. Fictional names.

| Row | Frames |
|---|---|
| Listing | Normal `19:20935`, Scrolled to the right `19:21946`, Long text and missing values `19:22457`, Drawer open `19:22955` |
| Highlight cards and filters | Card hover `19:23449`, Card active `19:23943`, Filter open `19:24457`, Trip Status chosen `19:24951` |
| Filter result, dates and empty states | Filter applied `19:25461`, Last Updated range open `19:25971`, No search result `19:26466`, No data `19:26672` |
| Table and pagination | Sorted by Start Time `19:26877`, Row hover `19:27374`, Last page `19:27868`, Page size open `19:28144` |

- **Not drawn, because Default does not have them:** row actions menu, loading.
- **Local parts, since 31 Dec 2026 on the page "Components" `56:744284` as `Listing / …` and `App / …` (was section `18:14164`):** App / Side Navigation `19:14368` (resize an instance to the page height), App / Top Bar `19:14508` (Listing `19:14457`, Details `19:14480`), Nav Item `19:14329`, Trip Row `19:14842`, Trip Cell `19:14747`, Trip Header Cell `19:14707`, Highlight Card `19:14890`, Trips Toolbar `19:21614`, Trips Pagination `19:21703`, Trips Filter `19:21854`, Empty Image `21:29647`, Calendar icon `20:29355` (no longer used).
- **From COMPASS, inside the local parts and frames (swapped 30 Dec 2026):** Button, Pagination, Select and Select Menu, DatePicker field and DatePicker Menu, Input, Tag, Tooltip, Empty / Image, Avatar, all icons, and the drawer clone with its parts. Text in them is set to Helvetica Neue. Last page is put together from COMPASS page buttons, because the set has no variant with the dots first.
- **Resizing COMPASS parts:** a layer inside an instance cannot be resized, but gaps, padding and Fill can be changed. So the page size box is its own Select beside Pagination (its built-in one is hidden), and the two-month calendar is 576 × 309 through Fill, row gap 8 and top padding 13. A field put into a Fill row has to be set to Fill again, or it collapses.
- **Still local, and why:** App / Side Navigation and Nav Item (the ATOM Side Navbar has a company name, user row and notifications, other items and no search), the breadcrumb in the Top Bar (the details frames use its text), table cells, rows and header, Highlight Card, status pills.
- **Imports that hang:** on 30 Dec 2026 no COMPASS part or variable loaded, with no error, until Figma was restarted; after that each took about a second. Restore point from before the swap: "Before listing component swap (30 Dec 2026)".
- **Colours:** page grey, light blue, card track, placeholder grey and the purple pill use COMPASS variables. No equal variable: table header `#eef5ff` / `#33507f` / `#d9e7fd`, row line `#eceef1`, row hover `#e8f1ff`, green pill, menu navy `#051d39`, top bar greys.
- **Differences from the app:** the side navigation starts half a pixel higher; menu arrows are a little thinner; the arrows in Select fields and the check mark in the Trip Status list are COMPASS size, a few pixels larger; filter tags are 3 px wider; the no data frame shows 0 of 0 on the cards and Download off, as the code does without trips (the app's preview keeps the counts); the drawer is a copy of its Normal frame, so its trip is not one of the rows behind it.
- **One component per section (30 Dec 2026).** `Trips / Listing Body` `29:101423` holds `Trips / Highlight Cards` `29:100808`, `Trips / Toolbar Area` `29:100814`, `Trips / Listing Table` `29:100936`.
- **Hand-drawn in all Trips frames although COMPASS has a part:** the breadcrumb (part not loaded on 30 Dec 2026), the text links "View Change History" and "Assign Driver" (the COMPASS Link button is 24 high, so rows would move), and the parts the user decided to keep.

### Full route with "Start and end only" (30 Dec 2026)

Page parts `full` (none, place, dialog, side, always) and `fullAs` (line, short, table, list, hours, cols, key, pax, step), at the end of `address`, in `drawermix/fullroute.tsx`. They count only when `route` is `tips`; `fullAs` is idle while `full` is `none`. One control only: the link in place of "32 stops, 3 hr 6 min", or the section's `RouteButton`. The timeline is `Ends` with `full`, so it follows `tipsAs` (time left, right, above, below, or labels); looks that are not a timeline open with the time on the right. The dialog keeps UAT's table when Table is chosen. No control with two stops or fewer. "Most pax first" shows five stops first, so start and end can be out of sight there.

## Schedule Preview looks (31 Dec 2026)

User: "buatkan beberapa variant untuk ini". Reader: operations staff checking on which dates the trip runs, who drives, and which dates are blacked out (MOVE-1055, "View schedule preview": calendar by month, active and blackout days by colour, driver name per active date).

| Look | Solves | Trade-off |
|---|---|---|
| Calendar | As it was, in Default and Default 2 | Uneven rows, no blackout reason |
| Calendar, even rows | Whole month in view, whatever the names | Long names cut, full on hover |
| Calendar with driver list | Who drives this month and how often; click a driver to see only their days | Narrower days |
| Calendar, days joined | One bar while the driver stays the same | No gain when the driver changes daily |
| List by date | Every name and owner in full, equal days as one row | Week pattern harder to see; not the calendar the ticket asks for |
| Row per driver | Load per driver, days without a driver on top | Scrolls with many drivers; not a calendar |
| One week | Everything in full for seven days | One week at a time |
| Three months | Gaps and blackouts far ahead | Driver only for the clicked day |

Data rules: all from `planFor`, which gives one driver per date, so two drivers on one day show as one (also in the calendar as it was). Orange means no driver and is never a driver's colour. A driver keeps one colour in every month.

**Trip Details page Default, 31 Dec 2026 (user):** as on 30 Dec, plus Route card "One card, line between" and Full route "Button, in a side panel". Schedule Preview stays Calendar. Only in `LINK.starts.default`; Default 2 has its own.

## Order of schedules (31 Dec 2026, user approved)

Upcoming: nearest first. Passed: latest first. The one schedule a short view shows: current, else nearest upcoming, else latest passed (`mainSchedule` in `trips/view.tsx`). Never the first recorded one.

**Route side panel and its button, 31 Dec 2026 (user):** the panel has the drawer's own header (`Head`, `Shell`, `LinkBar`): title is route code and start time, below it the number of stops and the duration, close button in the same place, a bar with title and close stays on top while scrolling. "View Route Details" shows for every route with stops, also with two: the card leaves out pax, kind of point, address and waiting time. No button when there is no route or no stops, or when all stops are already on the page.

**Sample day (31 Dec 2026).** "Today" in this module is `sampleNow()` from `src/sampleDay.ts`, fixed on 31 Dec 2026 so the app and Figma show the same dates. Do not call `dayjs()` without a value here.
