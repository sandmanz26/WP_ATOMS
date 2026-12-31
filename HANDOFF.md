# HANDOFF: everything a new AI agent (or person) needs to continue this work

Latest session handover: **18 Dec 2026** (§0.1, current). §5-§7 rows were last fully reviewed on 10 Nov 2026 and updated selectively since. Update this file at the end of every session in which something below changes: a module's status, a new Figma file, a rule from the user, an open question.

- 22 Dec 2026: Trips Drawer v5 ATOM deep A1–A4 built (`src/components/trips/drawerux5/`, group "Drawer v5 — ATOM deep"); see TRIPS_KNOWLEDGE "Drawer v5 ATOM deep" for roast. Page design switcher collapses to a pill by default. Awaiting user pick.

The user said (10 Nov 2026): *"bangun hand off md … kalau nanti saya pindah AI tidak akan ada masalah yang terjadi … semuanya harus detail sangat detail untuk agent bisa memahami"*. This file is the single entry point. It summarises and points to the detailed docs; it does not replace them.

---

## 0.1 Latest session handover (30 Nov, updated 20 Dec 2026) — read before anything else
> **24 Dec 2026: design thinking process with the UX audit in Figma** (https://www.figma.com/design/EVqdri0sSnM2610T4reZYM/Screen-Compare?node-id=327-1821), page "Audit", sections "1 Empathize" to "6 Result". Counts, with the UAT data: 40 findings, 20 solved, 11 partly, 9 open. Unpaid taxi claims are solved. Open and high: two drivers on one day not said on the closed card, contract drawer price against month total, what happened not below the number in the incident drawer, other charges not in the contract drawer (user's choice). Ranked list, product decisions and test plan: section "5 Test" (`327:1820`). When a Default changes, retake its pictures and recount. Not tested with real users.
>
> **24 Dec 2026, LATEST: one table look for all modules, price below the header (pushed 28 Dec 2026).** Done (30 Dec 2026): Figma "Untitled" has the Fleet drawer `29:107865`, the Fleet details page `29:107866` and section components for Trips. To do there: reopen the plugin and swap the text field, file and clock icons and breadcrumb for COMPASS (keys in `FLEET_KNOWLEDGE.md`); the Pending look is still to be chosen. Newest (committed and pushed 31 Dec 2026): DONE 31 Dec, later: Figma "Untitled" has pages Components `56:744284`, Section variations `56:747801` (with Implementation) and Full screens `56:765859`; the old page Section components is gone, masters kept their ids (FIGMA_SECTION_COMPONENTS.md "Pages"). DONE 31 Dec, newest: all 12 screens on Figma page Full screens measured and matched with the app, version "Full screens equal the app (31 Dec 2026)", restore point "Before full screens equal the app (31 Dec 2026)", file is now named "ATOM 3.0 DS" (same key); sample dates of Trips and Fleet are locked to 31 Dec 2026 in `src/sampleDay.ts` (use `sampleNow()`, never `dayjs()`, in those two folders). DONE 31 Dec, before that: route side panel has the drawer header, "View Route Details" also with two stops (app and Figma), and every card on Figma page Section variations shows its cases (CHANGELOG "Route panel header"). Before that: Figma page "Color guideline" shows the colors we use with ATOM token, Ant color and example (restore point "Before colors we use (31 Dec 2026)"). Before that: Figma Fleet (page, drawer, listing, all states) equals the app, shared parts changed with it; restore point "Before matching Figma to the app (31 Dec 2026)", finished "Figma matches the app: Fleet (31 Dec 2026)"; Trips, Incidents and Customer Contract were only looked at small, not compared in detail. Before that: Figma page "Color guideline" (node ids and open color differences: FIGMA_SECTION_COMPONENTS.md). Before that: "Action(s) Taken: Pending" alert removed from the Incident drawer, app and Figma. Before that: listings of Incidents `57:785698`, Customer Contract `57:786740` and Fleet `57:787953` in Figma, also behind the drawers and in Implementation (restore point "Before listings of other modules (31 Dec 2026)"). Open there: filter popover, No data and row hover for the three. DONE 31 Dec: (1) Figma "Untitled" components atomic, one set for all modules (ids FIGMA_SECTION_COMPONENTS.md, version "Atomic components (31 Dec 2026)"); (2) config scan, 12 differences in CONSISTENCY_SCAN.md, 8 DONE in app and Figma (version "Same formats, checked (31 Dec 2026)"), rows 1, 3, 4, 11 wait for the user; (3) looks for the Manage Taxi Claims popup, user to choose the Default; (4) Service & Maintenance drawer and details page with mix and match, user to confirm the Default. NEXT after the answers: build (3) and (4) in Figma. Rule: app and Figma change together, log in FIGMA_APP_SYNC.md. 31 Dec: schedules in tabs Upcoming and Passed follow the date (`mainSchedule` in `trips/view.tsx`), app and Figma. DONE 31 Dec: same Figma page has "Guidelines" `33:164682`, 31 sheets (anatomy, padding, sizes, empty and other states), and drawer and page tables share `Table / …`; when a component or the Default changes, change its sheet too. DONE 31 Dec: Figma "Untitled" page "Section components" `32:39814`, section components of drawers and details pages grouped by function, up to date with the app Default; read FIGMA_SECTION_COMPONENTS.md (ids, grouping rule, open points). Trip Details page Default updated from the user's config (31 Dec): `LINK.starts.default` has `routeAs: rule`, `full: side`; Figma page frames updated too. Schedule Preview dialog on the Trip Details page has 7 extra looks (31 Dec; parts `preview prevSay prevTone prevNav`, `trips/drawermix/preview.tsx`; both defaults unchanged, form dialog not included; TRIPS_KNOWLEDGE "Schedule Preview looks"). 31 Dec: table mix parts `tx l1 w1 l2 s2` (cell text colours, two-line cells; `trips/tables/mix.ts`, `CELL_KEYS`); colours come from a dropdown with the full Ant palette (`trips/ColorRow.tsx`, `src/antPalette.ts`), reuse it for other colour choices. Theme `tone`, `ink`, `rowhue`, `labInk`, `valInk` use it too (`COLORS` in `MixPanel.tsx`; shades from `shadesOf`; `inks` only keeps its place in the address). Theme Default is now band `tint`, tone `gray-1`, ink `blue-9`; Trips drawer Default hides No Driver Assigned. Table Default (`LOCKED`) is now header gray-2, text gray-13, second line gray-9. 31 Dec: colour options carry Ant names (palette-step, `colorText`); DECIDED 31 Dec: UAT's shell colours replaced by Ant ones (`uatTheme.ts`, module css); Live Tracking, Roster, Leave not yet. 31 Dec: theme Default `table: 'main'` (user's pasted theme; was `soft`). 31 Dec: Fleet details page Default = user's pasted config (`fleetmix/mix.ts` `starts`, map `OWN`; `why` is page-own via `HERE_LATE`). 31 Dec: Fleet equipment covers every form answer (ICCID empty after CCTV Yes, all No; samples `noSim`, `saidNo`). 31 Dec: Fleet part `fire` (fire extinguisher also in In-Vehicle Equipment). 31 Dec: panel search is per tab (`MixTabs` in trips/mixui.tsx). 31 Dec: Theme group "Tables in drawers and details pages" (`look(...)` in MixPanel.tsx). 31 Dec, latest contract page Default: `starts.default` in conmix/mix.ts (sub-total row hidden by the user, although MOVE-2593 asks for it). 31 Dec: contract page parts `aboutPer`, `contactPer`, `paymentPer` (Fields per row), then all modules: `detailmix/PerRow.tsx`, parts named `…Per`. 31 Dec: contract page part `gaps` (line "Not filled in"), hidden in Default. 31 Dec: contract section Discount and Surcharge shows reasons only (`adjustSum: 'hide'`), Trips title shows the total price (`tripsNote: 'total'`, Default page). 31 Dec, latest Default theme: inner tables Soft card with radius 12, "Also on the details page" hidden. 31 Dec: `AlsoOnPage` moved to `detailmix/Also.tsx`, nine looks. 31 Dec: Default theme and the contract page Default replaced by the user's configuration (`DEFAULT_MIX`, `starts.default` and `BOXES` in `contracts/conmix/`), Default 2 untouched. 31 Dec: `PriceEdit.why` holds the reason for discount or surcharge, shown in Edit Made; open question to the user: sub-total rows for every contract (MOVE-2593) or lump sum only (product list). 31 Dec: contract page section `adjust` (Discount and Surcharge with reasons, `conmix/adjust.tsx`, parts `adjust`, `adjustSum`), on in both defaults. Colours of the mix-and-match designs are on the Ant palette as hex, not yet as tokens (offered to the user, no answer yet). value weight in one rule (`detailmix/values.css`; a new list of label and value goes in there); theme parts `titleSize`, `secSize`, `tabPage` (rows of every table go through `useRows`/`usePages` in `detailmix/rows.tsx`); nine Price Summary looks; contract page part `subRow`, sub-total rows for lump sum contracts, sample `data=lump`. In a bento page Price Summary "Receipt" and "Columns" draw the same thing by the width of the box, kept because Default uses it. theme parts `subAt` (Subtitle) and `also` ("Also on the details page"), Shown/Hidden, last in the address; a hidden subtitle's fact moves into a section (`useNoSub` in `detailmix/theme.ts`); off-palette colours replaced with Ant Design steps, exceptions listed in CHANGELOG. Fleet page "Rejection details" (`oneWhy`, `onefield.tsx`), the user still to pick; the same product list also asks to "update the remarks field value" in Basic Information, exact wish not known yet; "Fixed columns" (first, last, both) for every table: listings `freeze` in `trips/tables/mix.ts`, inside drawers and pages theme part `tabFix`; Fleet reason under the title has 16 looks, 8 new (`reason.tsx`), user still to choose the Default; Additional Information keeps two columns in a narrow card, every module (`detailmix.css`); open question to the user: On-board Unit Number as the last row of the equipment table (recommended) or in Specifications. Before that: new Fleet looks Financial Data "3 columns" and four plain-tick looks for In-Vehicle Equipment (`checktick`, `checkonly`, `checkcols`, `checkplain`), icons of the equipment (`equipIcon`, look `icons`), not Default yet; Fleet details page Default = the user's configuration (`starts` and `HERE` in `fleetmix/mix.ts`), the Fleet page frames in Figma `29:107866` still show the earlier Default; Fleet header reasons (Suspended, Rejected, Deactivated) have looks `whyLook` and `whyLong` (`fleetmix/reason.tsx`), defaults unchanged, the user has yet to pick; Fleet details page has an optional "Pending" section (`pend`, `pendWhat`, `fleetmix/pending.tsx`), nine looks, off by default; the user has yet to pick one. Pushed 30 Dec: every drawer opened from a listing uses the theme through `detailmix/Quick.tsx` (17 modules: `facts`, `said`, `also` on `DetailDrawer`; `plain` for forms and history), the Fleet drawer has the page's Edit and Actions, and In-Vehicle Equipment has seven checklist looks (`fleetmix/checklist.tsx`), not default; the user has yet to pick one. Before that: Incident drawer (Default) built in Figma, file "Untitled" `p1VutRj3s8FIbt2oJ7r7C8`, section `23:54843`, twelve states, one component per section, stacked in `Incident / Body` `26:83968`, in a shared shell (`23:54845`); ids and how to change the structure in the Incident KB, "Incident drawer in Figma". Before that: Trips details page, Route Details has "Full route" (`full`) and "Full route as" (`fullAs`), see `drawermix/fullroute.tsx`; both defaults still "Not shown", the user has yet to pick one. Before that: Trips listing (Default) built in Figma, file "Untitled" `p1VutRj3s8FIbt2oJ7r7C8`, section `18:14162`, sixteen states, app frame parts in `18:14164`; its pagination, fields, calendar, tags and icons are COMPASS parts, what stays local and why is in the Trips KB, "Trips listing in Figma". Before that: Trips details page (Default) built in Figma, file "Untitled" `p1VutRj3s8FIbt2oJ7r7C8`, section `18:14163`, fourteen states and four header statuses, local parts swapped for COMPASS where one matches (only the calendar day of Schedule Preview and page-only cards stay local); ids and differences in the Trips KB, "Trips details page in Figma". Before that: Customer Contract details page Default has the user's bento map (`start.default` of `BOXES`, `contracts/conmix/bento.tsx`). Before that: Trips drawer (Default) built in Figma, file "Untitled" `p1VutRj3s8FIbt2oJ7r7C8`, section `13:6570`, ten states and four header statuses; ids and differences in the Trips KB, "Trips drawer in Figma". Before that: theme part `keepPad` (side space of the bar while scrolling, `Bar` in `detailmix/pin.tsx`), Trips page parts `routeAs` (`trips/drawermix/routeone.tsx`) and `recHere` (own Additional Information look, 'pair' in Default); Default since the user's yes: `keepPad: 'text'`, `routeAs: 'one'`, `tipsAs: 'right'`. Before that: Trips details page has a new Default (`starts: { default: … }` in `LINK`, `trips/drawermix/mix.ts`; `starts` is a new option of `linkPage`, v1 only). Before that: Trips Default hides the "No driver" alert in the schedule (`noDriver: 'hide'` in Sky cards, `trips/drawermix/mix.ts`). Before that: Fleet has "Not valid only" (`fleet/fleetmix/notvalid.tsx`, parts `bad`, `badWhat`, `badAt`, off in both defaults). Customer Contract's Default page is a bento (`laidOut: { default: 'bento' }` in `conmix/mix.ts`, engine option of `linkPage`). Before that: Contract trips have Trip Status, View and Edit on the details page (`contracts/conmix/tripacts.tsx`: provider `TripActions` in `ContractDetailPage`, `TripName` in list looks; no provider, so none, in the drawer). Before that: Contract Price Summary has no text below its lines any more (`priceLines` in `conmix/view.ts` has no `note`; the percentage is in the label). Contract trips got tabs by trip type (`TYPE_TABS`, `TypeTabs` in `contracts/conmix/tripviews.tsx`: `ktab`, `kall`, `kcard`). Trips got "Repeat and active days" (11 looks, `trips/drawermix/cycle.tsx`, part `cycle`, shared by drawer and page), "Inside the Blackout Days tab" and "Passed ones in that tab" (page parts `offTab`, `offOld`, `blackouts.tsx`), samples `weeks` and `oldBlackouts`; both defaults unchanged. Before that: Fleet mix and match in `src/components/fleet/fleetmix/` (`mix.ts` parts and defaults, `view.ts` data rules, `looks.tsx` sections, `FleetMix.tsx` drawer and page) with `fleet/samples.ts`; `THEMED` in `detailmix/theme.ts` now has `fleet`; `useVehicleActions` is shared by the UAT menu and the page mix (the Fleet drawer has no buttons, as in UAT); open questions in FLEET_KNOWLEDGE "Mix and match". Before that: theme part `rowNote` (`ROW_NOTE`, drawn by `Under` in `detailmix/blocks.tsx`); contract part `sameAs` (`Same` in `contracts/conmix/parts.tsx`, shared by drawer and page); `LinkBar` in `detailmix/ways.tsx` for every drawer; `noDriver` renamed and moved below `schedule`. A theme change follows through the menu in one tab; an address with plain `style=default` opens the saved Default. Before that: theme part `tabRad` (`TABLE_RADIUS` in `detailmix/parts.ts`, `tableAttrs` sets `data-tr` and `data-trown`); page parts `off`, `offWhen`, `offCols` are no longer in `shared`: `off: drawer` follows the drawer through `pageOff` in `trips/drawermix/mix.ts`. Before that: page part `route` has `tips` "Start and end only", set out by the part `tipsAs` (`TIPS` in `trips/drawermix/routes.tsx`, drawn by `Ends`; `endsAs` stays for the linked route); sample stops are `STOPS` in `trips/samples.ts`. Before that: Trips part `dayWidth` (`DAY_WIDTH`, `useDayWidth` in `trips/drawermix/saying.tsx`, CSS `--dw`), not shared between drawer and page; panel group "Schedule and drivers" replaces "Schedule" and "Drivers". Before that: Trips part `offCols` (`OFF_COLS` in `trips/drawermix/blackouts.tsx`): a part with `checks` is drawn as ticks by `MixPanel`, its value is the letters ticked, "-" for none. Default updated: `DEFAULT_MIX`, and `Sky cards` in `trips/drawermix/mix.ts` with `SECTIONS.start`. Open question: should the reason be required in the blackout form (optional now, as in UAT)? Before that: "See full details" and close with the action buttons: looks `joined`, `beside`, `same` in `detailmix/ways.tsx` (`WithActs`; `Joined` hands the two to `HeadActs`), theme part `waysShow` (both, full, close) read by `useWays`, which every drawer header uses instead of `DrawerWays`. Before that: Title row per section: `detailmix/ownheads.ts` (`SECTIONS.heads.drawer|page`, given to `Shell heads=`, read in `Sec`), panel `HeadRows`; address `heads=` and `pageheads=`. `DEFAULT_MIX` updated from the user's theme; `DEFAULT_SINCE` not raised, so stored themes stay. Before that: Trips part `noDriver` (`useNoDriver` in `drawermix/saying.tsx`, `useRowsOf` in `roster.tsx`), drawer and page. Before that: Theme part `secIcon` (icon of section buttons, `detailmix/secacts.tsx`), all modules. Before that: Future Edits table columns on one line (`.dm-edittable` in `drawermix.css`). Before that: Trips `off` has 18 looks (`drawermix/blackouts.tsx`, `LOOKS`) and part `offWhen`, drawer and page. Before that: Customer Contract part `daysAs` (`contracts/conmix/activedays.tsx`, `patternOf` reads UAT's text, `DaysLook` context), drawer and page. Before that: Trips parts `endsAs`, `endsMore` (`routes.tsx` `Ends`), six looks in `blackouts.tsx`, theme part `recAgo` and rec looks `side`, `duo`, `four` (`detailmix/Record.tsx`), `RouteButton` as the action of Route Details, `plannedEdits` in `tripsData.ts` (one future edit per field, the last made wins). Before that: all design panels resizable, one size for all, max 700 px (`trips/panelsize.tsx`, `--mix-w`, end of `trips/mixui.css`). Before that: Trips parts `face` and `faceOn` (`trips/sets2/face.ts`, read by `Ava`; `must` where initials are the only name), theme part `ways` has 13 options (`detailmix/ways.tsx`), panel labels bold #003a8c. Before that: theme part `tcols`, all columns with sideways scroll for every table inside (`detailmix/AllCols.tsx`: `useAllCols`, `AllCols`); forms and listings do not use it. Before that: option "As Basic Information" for Customer Details, Payment Details and Additional Information (page part `record`) on the contract page (`AsBasic` in `sectionlooks.tsx`). Before that: contract page tables no longer turn into rows in a narrow box (`tight` in `Trips` and `TripTable`). Before that: Customer Contract page part `edits`, an Edit button per section, default none (`contracts/conmix/PageMix.tsx`). Before that: panel options are grouped (`groups`) and forms have ready-made `combos` (`detailmix/engine.ts`, `MixPanel.tsx`, `panel.css`); Customer Contract details page has looks per section (`contracts/conmix/sectionlooks.tsx`, `chargelooks.tsx`, `pricesum.tsx`, `pricelog.tsx`); theme group "Section title" (`detailmix/secacts.tsx`, `sechead.css`). Before that: the Trips backlog is done. New theme part `ways` and bar in `detailmix/ways.tsx`, `pin.tsx`; Schedule parts Driver names, Driver row, Blackout dates in `trips/drawermix/` (`saying.tsx`, `driverrow.tsx`, `blackouts.tsx`); folded stops timeline and more route looks (`routes.tsx`, `routelooks.css`); more Create Trip options (`trips/form/`, `formmix/`). Before that: Trips stops panel is a timeline (`drawermix/StopTimeline.tsx`), one button for the stops (`RouteRow` prop `opens`). Before that: five notes from the user went into the backlog (done since). Before that: the three dots beside Edit are heavier (`dm-dots` in `detailmix/detailmix.css`). Before that: a moved design or table style panel has "Reset position"; the details page panel is drawn in `body`, over the left menu. Before that: Incidents has the row "Other parties" (part `others`, `incmix/Parties.tsx`), seven looks, names bold. Before that: Trips details page has "Notes layout" as in the drawer (page part `noteLayout`, last in the address, default `auto`). Before that: the design panel on details pages can be dragged (`trips/tables/useFloat.tsx`, shared with the table style panel). Before that: "Tabs that scroll" is the theme page part `jump` (`PAGE_JUMP`, drawn by `Shell`), for all details pages; `tabsDo` is gone. Before that: Trips details page: the user's bento is its Default (`start` in `trips/drawermix/bento.tsx`), alerts apart from the drawer (`PAGE_ALERTS`). Before that: Design panel "Copy…" menu (theme, module or both); Incidents: 13 looks of `blocks`, ready-made page maps (`presets` in `defineBento`). Before that: Incidents details page: the user's bento is its Default (`defineBento({ start })` in `incmix/mix.ts`), tabs that scroll (`ScrollTabs`, part `tabsDo`, also Customer Contract), part `blocks` (`incmix/DetailLooks.tsx`), 14 looks of Additional Information in the theme part `rec`; see INCIDENTS_KNOWLEDGE, last section. Before that: Defaults: inset tables everywhere, underline period tabs on the Trips page, driver names cut with full name on hover (`detailmix/Cut.tsx`). Trips details page: tabs only inside Schedule (part `periods`), and six looks for the one linked route (part `linked`, `drawermix/routes.tsx`), default still the UAT table until the user picks. Also: "Around the table" is global (`src/components/listmix/`, was `trips/list/`) and the panel has a tab Global for navbar and breadcrumb (`layout/globalMix.ts`); see TRIPS_KNOWLEDGE, last section. Before that, also local: header options of drawers and pages trimmed, "Row lines", "Created and updated", "Label and value" and six more "Breadcrumb and back" options added; key facts are always the details section, user still picks one of each for the defaults (TRIPS_KNOWLEDGE, last section). Before that: listing table look LOCKED for all modules (TRIPS_KNOWLEDGE, last section; Frame Border confirmed; local, not committed). Before that: mix and match for create and edit forms, done for Trips (`trips/form/`), Sub-contractors (`subconcompanies/`) and the price and merge dialog of Sub-contractor Contracts (that module has no create or edit page). How to add one: LESSONS_LEARNED, last entry. Open: should a future edit of Start Time also plan End Time when a route is linked (today's edits already move both, new designs only); should billing follow the office address (new designs do, UAT copies once); does a new price put a Confirmed contract back to Saved. Also: trip drawer options cleaned up, trips open with sample data "Everything at once", `data=none` is the real record (TRIPS_KNOWLEDGE, last section). Before that: every drawer design keeps its own changes (`designStore` and `slot` in `detailmix/theme.ts`; use it for any new drawer choice), Trips has 0 to 4 items below the header, and the Trips listing got a second round of options (TRIPS_KNOWLEDGE, last sections). Before that: Trips listing has options for everything around the table (`trips/list/`, panel tab "Around the table"; TRIPS_KNOWLEDGE, last section). Trial on Trips; next: the user picks, then other modules, then input fields. Before that: breadcrumb and way back in the top bar on themed details pages (theme part `nav`), sticky header options (`keep`), light gradients, no "Edited by" under the Trip title (TRIPS_KNOWLEDGE, last section). Open: which sticky option goes into Default and Default 2. Before that: Trips details page, Route Details = UAT's five columns, stops in a dialog behind the eye (Default, Default 2 and UAT design; TRIPS_KNOWLEDGE, last section). Before that: all quick-view drawers 600 px (`DRAWER_WIDTH`), also where UAT differs, on the user's word; Figma "Locked designs" still has the Trips drawer at 684; new Default for Incident (Sky cards); **Default and Default 2 stay apart** (user rule, 24 Dec 2026). Default = theme `DEFAULT_MIX` + every entry keyed `Sky cards`; Default 2 = theme `DEFAULT_2` + every entry keyed `Tiles` (`suggested`, `start` of sections, alerts and header items). A configuration sent for one may only touch its own entries, never a shared value; checked by switching both ways after random changes, drawer and page of Trips, Incident, Customer Contract: identical to a clean browser; Default 2 for Incident (Tiles in `incmix/mix.ts`), row "Alerts" Shown/Hidden near the top of Customize (`AlertRows`); Incident Related Schedule "Two columns" is drawn by the shared grid (`TripLook` in `incmix/looks.tsx`), no css of its own; Incident "Category columns" (`categoryCols` in `incmix/mix.ts`, drawn in `looks.tsx`), only shown when Category and Offence Details is a table; Default 2 for Trips has the user's second configuration (style Tiles: `suggested`, `start` of SECTIONS and ALERTS in `trips/drawermix/mix.ts`), schedule cards open one at a time (`OneOpen` in `cards.tsx`); form data of Incidents, Trips and Customer Contract follows UAT (tables "UAT form" in the three knowledge files; do not invent options, extend the shared lists); "Default 2" (`DEFAULTS` in `detailmix/theme.ts`: style Tiles with its own theme; the first load stays Default; a later change to the Tiles content also changes Default 2); locked Trips and Customer Contract drawers and tables are in Figma, Screen Compare, page "Locked designs" (`327:3104`): Parts `328:4024` (29 components), Table `328:4025`, Trips drawer `328:4026`, Customer Contract drawer `328:4027`, On the listing `328:4028`; library parts could not be loaded there, so the parts are local with the COMPASS key in the description (Tag, Button); theme "Sections" has four box-free looks with room between sections (`SPLITS` in `detailmix/parts.ts`, `data-split` in `spacing.css`; the room grows with "Between sections"; not in layout Grouped list; Assign Driver shows them as Space only); Customer Contract has its own Default from the user (CUSTOMER_CODE, end); contract text beside section titles is a choice (CUSTOMER_CODE, end); looks per section for Incidents, drawer and page (INCIDENT_KNOWLEDGE §12); Incident drawer content as in UAT (INCIDENT_KNOWLEDGE §11); Incidents notes section and items below the header (INCIDENT_KNOWLEDGE "Notes section and items below the header"); period line with this month and five looks (CUSTOMER_CODE "Contract Period line"); schedule in two layers and five route looks (TRIPS_KNOWLEDGE "Schedule in two layers"); new Trips drawer Default (TRIPS_KNOWLEDGE "Default design"); "Table style" also under Customize (`tableRow` in `detailmix/MixPanel.tsx`, sets the theme's `table`); sections are hidden apart for drawer and page (`detailmix/sections.ts`, stored under `<module>.sections` and `<module>.sections.page`), tables stay tables inside a bento; a bento side can stay in view (`detailmix/stick.ts`); six Compact schedule cards (TRIPS_KNOWLEDGE "Compact schedule cards"), the user still has to pick; before that equal schedule cards, sections as high as their content, `per` (schedules per row) in the Trip drawer; see TRIPS_KNOWLEDGE "Schedule cards and schedules per row". Copy in the design panel: per tab and all; what is not a row of options comes from `extrasOf` in `detailmix/MixPanel.tsx`, so a new kind of setting needs a line there. The default design is the user's own configuration of 24 Dec 2026: `DEFAULT_MIX` in `detailmix/theme.ts` plus "Sky cards" under `suggested` in `trips/drawermix/mix.ts`. Sample cases can hand over to another when switched off (`off` in `detailmix/samples.ts`): long notes to short notes. Theme colors come from the Ant Design palettes only (`data-tone` in `detailmix/detailmix.css`, old names in `OLD_TONES`). Row below the header: `under` is shape only, `rowhue` the color (White added), `rowtone` the fill; `rowed` in `detailmix/theme.ts` converts older links. New: header buttons and status chips have places and looks in the theme (`detailmix/acts.tsx`, `actsAt`, `actsAs`, `chipsAt`). New: own color for the row below the header (`ROW_HUE`, theme `rowhue`). New: Customer Contract sets the items below the header and extra chips (`contracts/conmix/headstore.ts`). New: bento map on details pages (`detailmix/bentomap.tsx`). New: spacing per element (theme), notes in a box inside Trip Details, own order of drawer sections. Notes layout works in an own section, plus Notes width 50% / 100% (`noteWidth`, `noteFit` in `trips/drawermix/mix.ts`). Trip drawer has no Route and Coming up options any more (one look each). Trip drawer lost 14 calendar and next-run schedules, page only now (`PAGE_SCHEDULE` in `trips/drawermix/mix.ts`). Theme part `bottom` (Bottom sections, `Stack` in `detailmix/blocks.tsx`; a section joins with `bottom`, `full` keeps it wide). Trips of a contract also as 5 tables (`TripTable` in `contracts/conmix/tripviews.tsx`). Table look: store `trips/tables/tableStore.ts`, css `trips/tables/mix.css` (`.tm`, `.tm-all` outside Trips), put on by `common/LookTable.tsx`, which `ListTable`, `DataTable` and every former AntD `Table` import use. A new table must import `LookTable as Table`, never AntD's. Inside `detailmix` drawers and pages the theme's "Tables inside" decides instead. Nothing picked = Sky in every module; `table=default` is the original. Price below header: `contracts/conmix/belowprice.tsx`, part `below`. Opened at 1440 px only, 12 listings and the 10 price looks. **User decision (30 Dec 2026):** Trips listing table, highlight cards, status pills and side navigation stay local in Figma, no COMPASS swap. **Incident drawer in Figma: done (30 Dec 2026):** section `23:54843`, twelve states, one `Incident / Body` `26:83968` sets the sections, their order and visibility for all of them. Not committed. **User rule:** whatever is made local in Figma must be a main component, each drawer section its own component, because the structure may still change. **Fleet drawer and details page, Default: the pattern of Trips and Customer Contract (user, 30 Dec 2026):** `HOUSE`, `brief`, `about` in `fleetmix/mix.ts`, details in FLEET_KNOWLEDGE. **Contract drawer in Figma: done (30 Dec 2026):** section `23:54844`, 20 states, one `Contract / Body` `26:65364` sets the section order for all of them. Node ids, parts and how to change the structure: Customer Contracts KB "Contract drawer in Figma".
>
> **24 Dec 2026, earlier: new default, sections, several schedules (pushed).** Default = `DEFAULT_MIX` in `detailmix/theme.ts` (the user's pasted mix, style Sky cards), UAT original = `style=uat`. New: `rowtone` (last in `THEME_PARTS`), `detailmix/sections.ts`, and in `trips/drawermix/`: `nextrun.tsx`, `notes.tsx`, `others.tsx`, `several.tsx`, `widelooks.tsx`, `cards.tsx` (Schedule card 2 to 6, Driver cards 2 to 7), `schedules.tsx` (all schedules in one look, 1 to 4 per row), `bento.tsx` (Bento 1 to 4, Trips page only). In `contracts/conmix/`: `tripviews.tsx` (10 Trips looks), `pricehead.tsx` (Price 2 to 7), `bento.tsx` (Bento 1 to 6, page only). Checked at 1440 px in all three modules; not at 1280, 1024 or 768. Details: TRIPS_KNOWLEDGE "Theme and Customize".
>
> **23 Dec 2026, earlier: tabs on details pages, combinable cases, alerts off, calmer sentence (pushed).** `tabs` and `periods` (page content), `detailmix/alerts.ts` (`mute=`), Problems `close` and `none`, `defineSamples({ cases, sets })` (`data=a,b`). Tested at 1440 px only. Details: TRIPS_KNOWLEDGE "Theme and Customize".
>
> **23 Dec 2026, earlier: freeze on scroll, equal boxes, content color and typography (pushed).** Theme parts `paint`, `type`, `font` (last in `THEME_PARTS`, defined in `LOOK_MORE`), css in `detailmix/look.css`; notes in the row below the header sit beside the value or label (`Under`, `brief`); Trips right columns pin only after a sideways scroll (`tables/mix.css`). Tested at 1440 px in all modules, not at 1280, 1024 or 768. Details: TRIPS_KNOWLEDGE "Theme and Customize".
>
> **23 Dec 2026, earlier: below header, tables inside, extreme sample data (pushed).** Theme parts `under` and `table` (last in `THEME_PARTS`); `takeUnder`, `Under`, `useCap` (long lists) and `Long` (long text) in `detailmix/blocks.tsx`; `detailmix/tableLook.ts`; `trips/tables/tableStore.ts` (main table choice, read by "Same as main table"). Sample data: `detailmix/samples.ts` (`defineSamples`, shared long texts) and `samples.ts` in trips, servicemaintenance, contracts; a new sample is one entry there. Checked at 1440 only. The user has not picked a mix yet.
>
> **23 Dec 2026: details section with 8 looks and hideable fields (pushed).** `DETAIL` in `detailmix/parts.ts` (theme part `detail`, read by `DetailGrid` itself), `detailmix/fields.ts` (`defineFields`), `FIELDS` in each module's `mix.ts`. Only the mix uses it. The user has not said yet which fields are unimportant; nothing is hidden by default. Other modules (Staff, Fleet, Routes ...) use the kit's own `DetailGrid` in `uat/` and were not touched.
>
> **23 Dec 2026: 15 header models, 15 key facts looks, title colour, Product design (pushed).** New header models: `MODELS` in `detailmix/parts.ts`, `Model` in `blocks.tsx`, `modelOf` per module. Title colour: theme parts `ink` and `inkat`, CSS `data-ink` (`--tk` per tone for "As the header"). Product: `trips/figmaclean/P1.tsx`, `THEME.product()`, `style=product`, Trips only. Checked at 1440: worst-case data in drawers and pages, all 122 trips in Product. Not checked: under 1280.
>
> **23 Dec 2026: theme for all modules, content per module (pushed).** `src/components/detailmix/`: `theme.ts` (one store, `app.theme`), `parts.ts` (shared parts), `styles.ts` (17 looks), `engine.ts` (`defineMix`, `linkPage`: a module's content), `MixPanel.tsx` (`DesignPanel`, two sides). A new module calls `defineMix` with `suggested` content for every style and gets the theme for free. Header colour = `band` (fill) x `tone` (11 colours). The Trips table mix is not part of the theme (only Trips has it).
>
> **23 Dec 2026: Classic style, schedule without a calendar, route code only, missing data (pushed).** 17 styles now. Details: CHANGELOG top entry, TRIPS_KNOWLEDGE "Classic, roster looks and missing data".
> - The "Earlier designs" are gone (user: "agar tidak membingungkan"): `trips/designs/index.tsx` holds Default (`f1`) and `mix` only. Folders `drawerux*`, `sets*` stay because the mix and the tables use their parts. Files that were never committed cannot be restored from git.
> - Open with the user: read UAT Trips again (24 Upcoming and 59 Inactive schedules are missing)? The "Unassigned" rule needs the product team.
>
> **23 Dec 2026: mix and match is based on the UX audit (local only, NOT committed).**
> - User: every mix-and-match option must come from the UX audit; a style (Calm ...) exists and looks the same in **Trips, Incidents, Customer Contract** and Assign Driver.
> - Done: Default audited (drawer and page of the three modules, Assign Driver dialog); every option and style measured against the user's questions; failing options removed or fixed; the Design panel shows "From the UX audit of the current design" for the mix on screen. Findings: TRIPS_KNOWLEDGE, INCIDENT_KNOWLEDGE, CUSTOMER_CODE, section "UX audit".
> - Code: `detailmix/styles.ts` (16 names), `Check` in `detailmix/MixPanel.tsx`, `audit.ts` beside each `mix.ts` (Assign Driver: `assignAudit` in `trips/assign/mix.ts`). A new option needs a line there; TypeScript asks for it for schedule, route and day looks.
> - The Default (UAT) designs were audited, not changed, except names for the price history page buttons.
> - Not checked: widths under 1280 after this change, screen reader. "Open schedule" and "View Incident History of Liable Party" still lead nowhere, as in Default.
> - Test scripts (temporary folder): `/private/tmp/claude-501/s/452402059816/scratchpad/uat` (`ux.mjs`, `opt.mjs`, `def.mjs`, `oh.mjs`, `wc.mjs`) and `.../assign`.
> - **Decided (user, 23 Dec 2026): the Default designs stay the same as UAT.** Do not apply the audit findings to them; only the mix-and-match styles answer the audit.
> - **Trips table (23 Dec 2026, done):** mixing starts from Sky (`START`); new part Freeze (`trips/tables/freeze.tsx`) and style "Sky, frozen". Links: `#/trips?table=sky-frozen`, one column `#/trips?table=clean.tint.medium.-.12.border.rows.medium.blue.pill.one`.
> - Waiting on the user: read UAT Trips again?

- **23 Dec 2026, headers in three modules:** the new Trips headlines now also exist in Customer Contract (`contracts/conmix/`) and Incident (`servicemaintenance/incmix/`), shared looks in `detailmix/blocks.tsx`. Details in CHANGELOG. Not committed (user: keep local). Still open: which module the user meant as the second one (Service & Maintenance has no details drawer), whether to remove "Big time" in Trips, Assign Driver variants still being built in `trips/assign/`.

> **23 Dec 2026, latest — Trip headers and Assign Driver (local only, not committed).** Eight new headlines are done (TRIPS_KNOWLEDGE "Header variants"); waiting for the user's pick, and whether "Big time" goes. In progress: a mix and match with 12 variants for the Assign Driver dialog (`ManageDriverModal`, `src/components/trips/TripModals.tsx`), asked as "add driver, 10 - 15 varian".

> **23 Dec 2026 — Trips data = UAT (local only, not committed).** `src/components/trips/uatTrips.ts`, details and gaps in TRIPS_KNOWLEDGE "UAT data". The Screen Compare screenshots of 7 Dec are already used; they hold nothing more for Trips. Open: read the remaining Upcoming (24) and Passed (59) schedules. Blocked: after the user signed in again (23 Dec) UAT still has no records in Trips, Routes, Route Point Manager, Incidents, Inspection and Customer; the server answers "success" with 0 records. So it is not an expired session: the data was cleared or the account no longer sees it. The user is to check with their own browser or the UAT team. Do not invent them. Verification notes that mention ASL Shipyard, Pioneer Link or other sample trips refer to data that no longer exists.

> **23 Dec 2026 — every screen has its own address (local only, not committed).** `src/url.ts` + `src/routes.ts`; how to use it for a new screen: `DEVELOPER_GUIDE.md`, "Addresses". Done for all modules in the sidebar; not in the address: see the CHANGELOG entry.

> **23 Dec 2026 — drawer and page share one style (local only, not committed).** The page is a version (v1 to v6) of the drawer's style in Trips, Incident and Customer Contract: `linkPage` in `src/components/detailmix/engine.ts`. This replaces the separate page presets mentioned in the note below. Also: 8 more Schedule looks, Trips drawer keeps 2 columns, details pages P6 to P10 removed. Rules: design-revamp 4, 8, 12. Waiting on the user: which style and version to keep, and whether more modules should get it.

> **23 Dec 2026 — drawer and page mix and match (local only, not committed or pushed on the user's request).** Trips done (16 drawer mixes, 8 page mixes; TRIPS_KNOWLEDGE "Drawer mix and page mix, second round"). Shared kit: `src/components/detailmix/`. Incident (`servicemaintenance/incmix/`, INCIDENT_KNOWLEDGE §10) and Customer Contract (`contracts/conmix/`) done and reviewed: opt-in, UAT look stays the default. Contract price on the page is calculated like UAT, $ 0.00 included (user's decision). New design-revamp rules 9 to 11. Waiting on the user: which mix to keep.

> **23 Dec 2026 — UAT match done for all modules except Trips (local only, nothing pushed on the user's request).** Goal: look and interactions equal to the live UAT site, everything except Trips. Target numbers: `UAT_SPEC.md`. Shell and every module except Trips use the kit `src/components/uat/`; every listing's table position and all 25 filter popovers equal UAT. Decided (user, 23 Dec 2026): Live Tracking keeps our own status pills ("ETA Unavailable"), do not change them to UAT's. Left: AntD static `message` dev warning, flows listed as untested in CHANGELOG. Check any module with `node tools/uat-measure.mjs "<sidebar label>" <dir>`. Rules: never touch `src/components/trips`; `common/DataTable` and `leave/PaginationBar` stay as they are because Trips uses them; UAT is read-only (open forms, never save), the user signs in themselves in the built-in browser.

- **22 Dec 2026, Sets P1–P5** (`src/components/trips/sets3/`, not committed): built and verified (125 checks, 0 failures); keys `sp1`–`sp5` (p1 = Product). Roast and heights in TRIPS_KNOWLEDGE "Sets P1–P5"; recommendation P2 + P3 table + P5 Coming up. Waiting for the user to pick.
- **22 Dec 2026, Sets P6–P10** (`src/components/trips/sets4/`, not committed): built and verified; see TRIPS_KNOWLEDGE "Sets P6–P10". P1–P5 are another agent's (`sets3/`); both share the switcher group "Sets P1–P10".

- **22 Dec 2026, Trips sets O6–O10** (sets2/, uncommitted): five systems (table + drawer + page), all tests pass. Waiting for the user to pick. The roast recommends O6, with O8's sentence for the page header. See TRIPS_KNOWLEDGE "Design sets O6–O10 — roast".

- **22 Dec 2026, Trips tables de-stiffened:** all S1–S6 + X1–X5 restyled (Current untouched); S variants render `tables/cells.tsx` `softTripColumns`. Not committed (user asked background). See TRIPS_KNOWLEDGE "Tables de-stiffened".

- **22 Dec 2026, Trips drawer v4 compact:** E1–E4 drawers made compact (shared `src/components/trips/drawerux3/compact.tsx`); new C1–C7 in `drawerux4/` (switcher group "Drawer v4 — compact"). Roast + heights in TRIPS_KNOWLEDGE "Drawer v4 compact + UX roast"; top 3 = C1, C5, C3. Waiting for the user's pick; do not delete options. Not committed.

- **22 Dec 2026 — Trips Schedule section v2** (`drawerux3/ScheduleSection.tsx`, used by E1–E4 drawer + page): cycle grid replaces pattern chip / week rows / E1+E4 week strips. Not committed (user asked background, no commit). See TRIPS_KNOWLEDGE "Schedule section redesign".

- **22 Dec 2026 page frame:** every listing page now sits at x 266 w 1158 (wrapper padding 16px, not 32/24/18); single/two-line table rows 71px (opt-in `.uat-rows` class in `src/index.css` for DataTable/plain Table pages, per-module CSS elsewhere); Inspection + Sub-contractors stat cards 131×136. Trips rows (77) and drawers untouched. See UAT_SITE_MAP.md "Page frame".
- **22 Dec 2026 shell:** global top bar added (`src/components/layout/AppTopBar.tsx`), page title at UAT position; any new full-height page must subtract 101px (53 top bar + 48 breadcrumb), not 48. See UAT_SITE_MAP.md "Shell matched to UAT".

This section is the current state. Older sections below are background; where they disagree, this section wins.

- 22 Dec 2026 · Trips design sets O1–O5 built (`src/components/trips/sets1/`), next to O6–O10 (`sets2/`, other agent). Waiting for the user to pick. Notes + roast in TRIPS_KNOWLEDGE "Design sets O1–O10". Dev server 5173 was down during verification; a scratch server ran on 5181.

### A. Start here

1. Reply to the user in **Bahasa Indonesia**. Repo docs and Figma notes in English.
2. Read `CLAUDE.md`, then `knowledge/process/LESSONS_LEARNED.md`, then the KB of the work you pick (table in B). **For any old-to-new design migration start with `MIGRATION_PLAYBOOK.md`.**
3. **Two places work on this repo:** the user's Mac (`/Users/chandra/WP DS/WP_ATOMS`, Claude Code desktop) and a Claude Code **cloud** session (`session_011roZwwkX9HX4pSJaBhy9so`). Both push to `claude/magical-hamilton-RrDQJ`. **Fetch and fast-forward before reading or editing**, or you work from stale docs (on 16 Dec the Mac was 42 commits behind). See F.
4. Connect Figma (D) before editing, and save a restore point first.

### B. Work in flight
- **22 Dec 2026 Trips table options:** T1–T5 removed (user). Switcher now Current + "Original styles" S1–S6 (Current table, minor radius/header/hover changes via a wrapper class, `tables/tables.css`) + "Explorations" X1–X5. X1 now carries the original 12 columns and values (user approved its look). Waiting for the user to pick. Brief: TRIPS_KNOWLEDGE "Original styles S1–S6" and "Listing table explorations X1–X5".

**DS migration resumed (21 Dec, user: "lanjutkan masalah DS migrasi tadi … belum tuntas"):** nothing left in ATOM without a user decision. Waiting for the user to open these files with the Desktop Bridge plugin; no decision needed for any of them, in this order: 1) Fleet: finish CI-13 (92 tags left in the drawer on 2 Dec, recount first), then CI-02, CI-03, CI-05 (`FLEET_KNOWLEDGE.md` §8.3); 2) Sub-contractor Driver: parity part 2 (KB §8.18); 3) Incident: 14 icons (retry the imports, they worked in ATOM on 21 Dec). Contract & Payment icons stay postponed by the user. The connected file `CMT CTT 3.3` `3p7YV5k6PDIDsLNAbCgZbx` is not part of this work: always pass `fileKey`, never edit it.

**Trips drawer v3 (22 Dec):** E1–E4 in `src/components/trips/drawerux3/`, switcher group "v3 expressive", rationale tip on pick; waiting for the user's comments. See TRIPS_KNOWLEDGE "Drawer + page v3 E1–E4".

**ATOM unified page (21 Dec):** `509:95956` in `ZpEYnJ4POb86CDMAM3BWCG` audited and renamed, merge proposals in section `520:127023`. Waiting on the user: which merges, the blank first column in SC/Listing Table, publish. See `ATOM_BUSINESS_COMPONENT_AUDIT.md`, last section.

**Design revamp skill (22 Dec 2026):** every redesign request follows `.claude/skills/design-revamp/SKILL.md` (data first, discuss, then layout). The user will add more rules to it.

**Trip drawer mix (22 Dec 2026):** `drawermix/mix.ts` (parts, presets, store), `MixBody.tsx` (one body for drawer and page), `DrawerSwitch.tsx` (panel). The user has not picked a mix yet; "Copy" gives it as text. Never add parts that rebuild something on the removed list (design-revamp rule 8).

**Trips table style (22 Dec 2026):** mix-and-match panel, see `TABLE_STYLE_RESEARCH.md`. The user kept the looks Soft card, Inset and Sky (removed ones: design-revamp skill rule 8, never rebuild them) and has not made the final pick; "Copy" in the panel gives the combination as text. Headers must be one line (`tables/heads.tsx`). Drawers and pages of P1–P5 are removed; O1–O10, P6–P10 and the older design options stay. Design tips are short: one sentence, one plus, one minus (`designs/RationaleTip.tsx`).

**Pushed 28 Dec 2026** on the user's request, everything except the screenshots in `docs/screens` (names and phone numbers from production and UAT; in `.gitignore`, only on the user's Mac; ask the user before sharing them). The unpushed local history, screenshots included, is in the local branch `backup/local-before-push-2026-12-28`: never push that branch. Before a push load the sandmanz26 key: `ssh-add --apple-use-keychain ~/.ssh/id_ed25519_sandmanz`. **Open for the user:** MOVE-1059 says the trip drawer shows only the active schedule; our drawer also has Other schedules (TRIPS_KNOWLEDGE, "Rules from Jira").

**Staging copy (22 Dec 2026, retired same day):** during a presentation, work went into a copy `WP_ATOMS-staging` on port 5174. The user ended it; all code was synced back into `WP_ATOMS` and the copy deleted. Reuse the method if the user presents again (copy without .git, symlink node_modules, own cacheDir and port).

**Trips drawer + page options D1–D4 (22 Dec 2026):** four new options built in WP_ATOMS from the product-team feedback (quick view, 2 columns, less white space, no tabs, reusable template), each a drawer plus an aligned detail page: `src/components/trips/drawerux2/` (template `kit.tsx`, layouts `index.tsx`), group "Drawer + page v2" in the switcher. Brief, template rules, checks and open questions: `TRIPS_KNOWLEDGE.md` "Drawer + page options D1–D4". Waiting for the user to pick; not committed.

**Trips Drawer UX options A–C (22 Dec 2026):** three new drawers built **in staging only** (`WP_ATOMS-staging/src/components/trips/drawerux/`, plus small edits to `TripDrawer.tsx`, `designs/index.tsx`, `figmaclean/F1.tsx`, `tripsData.ts`), group "Drawer UX" in the switcher; **not yet synced to WP_ATOMS, sync after the presentation**. Details and open questions: `TRIPS_KNOWLEDGE.md` "Drawer UX options A–C". Waiting for the user to pick.

**Trips listing table T1–T5 (22 Dec 2026):** five table variations of the Trips listing in `src/components/trips/tables/`, switcher left of the toolbar ("Table: Current/T1…T5", stored in localStorage); "Current" unchanged. Briefs, rules and open questions: `TRIPS_KNOWLEDGE.md` "Listing table variations T1–T5". Waiting for the user to pick; Storybook entry after the pick. Not committed.

**Modules from Screen Compare (22 Dec, round 1 done):** five agents in parallel build Customer, Quotation, Service & Maintenance + Incidents, Sub-contractor Drivers + Fleet, Route Point Manager as app pages (`src/components/<folder>/index.tsx`, routed through `src/components/modules.tsx`, menu entries added) as app pages only. **User, 22 Dec: screens go in the app, components in Storybook**; the per-screenshot screen stories were removed (copy in the session scratchpad only). Screenshots in `docs/screens/` (136, from Figma "Screen Compare" pages 56:2, 56:100, 7:2, 77:60, 77:2, 144:2). User: Compare and Compare 2.0 pages are out of scope; remaining module pages come in later rounds of five. **Round 2 (22 Dec): built in staging (`WP_ATOMS-staging`), sync after presentation.** Operations Calendar (`opscalendar/`, frame `162:8`), Daily Schedule (`dailyschedule/`, `162:34`) under Operations; Staff (`staff/`, `162:60`), Employees (`employees/`, `162:82`), Role (`role/`, `162:122`) top-level. Screens `docs/screens/OPC|DSC|STF|EMP|ROL-*.png`; notes `<MODULE>_CODE.md`. Skipped (already in app): Leave, Roster, Claims, Fleet, Trips. Next round candidates: GPS Trip Reports `144:51`, Operations Listings `144:77`, Sales Listings `144:118`, Sub-contractors and Accounts `144:145`, App Management `144:179`, Tablet `137:2`. **Round 3 (22 Dec, built in WP_ATOMS, not committed):** GPS Trip Reports `gpsreports/` (frame `144:57`), Inspection `inspection/` (`144:90` + detail `164:3`), Sub-contractors `subconcompanies/` (`144:151` + `164:96`), Sub-contractor Contracts `subconcontracts/` (`144:158`) under Operations; new menu sections Accounts > Subcontractor Payments `subconpayments/` (`144:172` + `164:217`) and App Management > Passenger Announcements / Driver Announcements `announcements/` (`144:185`, `144:192`, `164:122`, `164:154`), Passenger User Account `passengerapp/` (`144:199` + `164:168`), Driver App Accounts `driverappaccounts/` (`144:206` + `164:194`). Sales > Customer Contract menu entry added for the existing Contracts listing. Screens `docs/screens/GPS|INS|SUB|SCC|ACC|SPY|APM|DAN|PUA|DAA|LIV|CNO|CCT-*.png`; notes `<MODULE>_CODE.md`. Skipped (already in app): Live Tracking (LIV-01…05), Customer Notification (CNO-01…12), Customer Contract (CCT-01), Incidents, S&M, Customer, Quotation, Sub-contractor Drivers, OPC/DSC re-captures. **Round 4 (22 Dec, UAT, not committed):** Routes `routes/` (Operations after Trips, Figma 23:2, screens `docs/screens/RT-*.png`) and Account Management `accountmanagement/` (top-level after Staff, UAT + MOVE-4449); notes `ROUTES_CODE.md`, `ACCOUNT_MANAGEMENT_CODE.md`. Open question to the user: Tablet page `137:2` is a responsive audit of production Fleet/Trips/Routes at iPad sizes, not new modules (not built).

**Storybook (22 Dec):** 54 component screenshots from Figma "Screen Compare" page `290:2` rebuilt as stories, five groups built in parallel: `COMPONENT_COMPARE_STORYBOOK.md`. `npm run storybook`.

**Coded app status (21 Dec):** **22 Dec: Trips details page and drawer have 10 versions: Product (product team), F1, F2, F4, F5, F6 (Figma, cleaner; labels unchanged) in `src/components/trips/figmaclean/`, Ticket, When who where and Split in `designs/` (labels restored to Figma), Figma. `TRIPS_KNOWLEDGE.md` §3.A; waiting for the pick.** see `CODE_APP_FEATURE_INVENTORY.md`. The user is playing with the new Fleet module (`src/components/fleet/`); what is left, and the ten design options (looks A to E, structures F to J), are in `FLEET_KNOWLEDGE.md`, last section. Trips (`src/components/trips/`) is complete as a prototype and compared with Figma. Waiting for the user to pick for both; nothing is committed yet. Preview: `.claude/launch.json` in the parent folder, server `wp-atoms`.

| # | Work | State (latest date in the cell) | Next step | Waiting on | Details |
|---|---|---|---|---|---|
| 1 | **ATOM Business Component → COMPASS** (file `ZpEYnJ4POb86CDMAM3BWCG`) | Built and **published by the user** (checked 30 Nov: 32 CURRENT, 1 UNPUBLISHED) | Apply the answers to C1; the 5 technical-pending swaps are done (21 Dec, not published); **lost component properties on COMPASS variants: marked on canvas (frame `505:110925`) and on affected screens in Sub-con and Fleet; the user checks first, do not fix without a request** (audit doc, 1 Dec) | Answers C1 | `ATOM_BUSINESS_COMPONENT_AUDIT.md` Round 5, `ATOM_BC_SAFE_MIGRATION.md` |
| 2 | **Sub-contractor Driver** (file `9gotNmv8gyNrMbzabQYWjV`, MOVE-127) | **15 Dec: migration complete.** Page `12561:1478093`: key audit **0 old-library components** (modals, toasts, 63 `SCD/Listing Table`, COMPASS Side Navbar ×123, open filters, open pickers). 15 Dec tidy-up: rows Middle (56 px), 4 no-ticket modals in section `Z · Out of ticket scope`, 77 flow arrows. The 4 "(on update | Ignore it)" pages are out of scope (user, 15 Dec) | **16 Dec legacy-alignment audit (SUBCON KB §8.17): 125↔125 screens, same order, but 44 screens differ from legacy** (table behind drawers lost the Jasmine Tan row ×13, open menus/dropdowns lost, empty states filled, expiry date changed, 54 frames clipped at 1024 px). **16 Dec: parity fixes part 1 done (SUBCON KB §8.18); part 2 open: tag/field icons, 🎫 marks, final audit to 0.** Then user review | User review; table row height Default vs Middle; 4 no-ticket modal questions | `SUBCON_DRIVER_KNOWLEDGE.md` §8.13–8.16 |
| 3 | **Route Point Manager** (file `qXIP07mlgJiPFHHmfeONIv`, MOVE-131) | Worksheet `Updated` `14724:113616` (67 screens). **15 Dec key audit:** Button (107), Side Navbar (67), Input, Tag / Basic, Button Close → COMPASS, 0 left of those. **Not yet 0 old:** 5 items sit inside detached ATOM BC copies (drawer header Buttons, Select "Actions", Dropdown items, RT-Section Header; open filter popover on 3 screens) plus 9 "library unknown" items | **16 Dec check (RPM KB):** 36 ticket-added screens not in legacy and 28 note boxes on the worksheet conflict with the user's 16 Dec rule; user decides. Also **user decision** on the 5 "⏸ WAITING FOR DECISION" cards (use real ATOM BC instances vs swap the inner parts); then check the 9 amber cards | User decision + answers C3 | `ROUTE_POINT_MANAGER_KNOWLEDGE.md` "Key audit of section Updated (15 Dec 2026)"; Review notes page `14762:160243` |
| 4 | **Fleet** `Updated` worksheet (file `0wGJrFQ9M5p24utxxvlMY5`) | 1 Dec: done, 137 screens `12055:348724`, ticket audit applied, ATOM BC switched to `Library=COMPASS` on all 207 new frames and verified | Apply the answers to the open questions | User / PM answers | `FLEET_KNOWLEDGE.md` §7.3–7.7 **2 Dec:** side-by-side frames marked ⚫ old (71) / 🟢 new (62); 19 old Create-step frames without reference; new page `Component Issue` `12076:697205` lists 14 differences vs the PD standard (High 4: toast, modal, form inputs, Tag / Status library) — KB §8. **2 Dec, High fixes in progress (KB §8.3):** CI-13 Tag / Status → COMPASS done in 6 components, drawer 92 tags left; CI-02 / CI-03 / CI-05 not started. |
| 5 | **Payroll** (file `BVlJMgTBbvNEKEuL4krzv5`, epic MOVE-3411) | 1 Dec: pattern page `🧩 Payroll Pattern Components` `43212:24665` (13 components) + screens page `🏭 Payroll — Screens (pattern components)` `43212:47162` (10 screens on the components, routine `payrollSwap`, map `payrollScreensMap`). Pending Confirmation tag = **blue** (`Tag / Status` Processing) everywhere, incl. the pattern (product feedback). Production `43004:150983` untouched | User reviews the screens page; then replace Production; fix the 7 findings (orange note `43212:101817`) | User review + C5 | `PAYROLL_KNOWLEDGE.md` "Pattern components (1 Dec 2026)" and "Pending Confirmation tag = blue" **2 Dec:** Bulk Download draft page `43225:8284` (MOVE-4483 §5), 3 open questions on Review notes `43228:259939`. |
| 6 | **Personal Dashboard** (file `1FCRdGhHru6czP5P6h06kH`) | 1 Dec: pattern page `🧩 PD Pattern Components` `41521:212528` (old draft components moved in, ids kept; new PD/Filter Popover, PD/Home Highlights `41524:807288`, PD/Recent Activity Table `41524:807692`, My Next Leave `Style=A`) + screens page `🏭 PD — Screens (pattern components)` `41521:212889` (all frames on the components; Home = **A1–A4** `41524:807794` / `810636` / `813442` / `815431`; Entry "Inside PD" `41521:227439` on Home A). Production section `41091:22331` untouched. Old draft page `41116:149163`: **keep as is** (user, 1 Dec) | User reviews; then replace section `41091:22331` with the screens page | User review + C6 | PD KB "Pattern components page + screens" and "Home: product approved A + 3 notes" **2 Dec:** double check Production vs screens page (38/51 identical, diffs listed) + page `Component issue` `41548:820706`. **15 Dec:** Claims Approvals split into Pending Approval + History (MOVE-3943), section `41691:82629`, **Option A `41691:82630` / Option B `41693:88868` waiting for the user's pick** (data source: Home A1 count 14 vs approver relationship 4). |
| 7 | **Mobile pattern components** (file `IICHGFDHLhKCvE5vMzFokS`, Driver + Passenger apps) | 1 Dec: new page `🧩 Mobile Pattern Components` `9428:23322`, 38 components with `Role` variants where the apps differ (batches 1-4; pilot: tab bar, top bar, notification row, login card, account list, greeting; batch 2: trip tabs, empty state, alert banner, next-trip banner, active card, driver trip sheet, feedback form); production untouched. Restore point "Before mobile pattern components page (1 Dec 2026)" | User reviews; second scan done 1 Dec (KB §8) and batch 4 built from it (KB §3.1, builder `mobBuildLib`); standing rule: applying components must change nothing on the screens (KB §7). Then apply flow by flow, nest components, Bus Booking patterns | User review + questions §6 of the KB | `MOBILE_PATTERN_COMPONENTS.md` |
| 8 | **Driver Leave: balance states** (MOVE-4074, file `IICHGFDHLhKCvE5vMzFokS`, section `Leave` `8515:13884`) | 2 Dec: 3 new Apply Leave frames (2 validity periods; balance negative; both) at y 5029 + green change note, answering Daniel's "missing state" on the two notes | PM: negative-balance emphasis and note copy; user review | User review | `DRIVER_LEAVE_KNOWLEDGE.md` §9 **10 Dec:** 11 Leave icons added to the Icon Set (`9589:5046`); time-off frames for MOVE-2481 (`9598:5169`, `9598:5363`); separate Start/End Time proposal for MOVE-4073 (`9622:5754`). Questions on the Mobile Review notes page `9598:5752`. |
| 11 | **Sub-contractors** (file `akcbDM4gFJpqv2um88fv2k`, MOVE-562/577/578/579/580/583/584/585) | **18 Dec: migration complete.** 66 NEW screens on page `9018:383098`. **21 Dec: `Updated` section built (copy of the 8 original User Flow sections with the 66 new screens, KB §11); 5 `SC/…` components built and applied to 125 blocks, all 66 screens pixel-identical (KB §12). Not published.** Parity 66/66; key audit: top level only the 8 accepted Upload picture cards, nested 0. Covers tables, filter popovers and chips, Autocomplete fields, allow-clear ×, Spin | Known differences: Street Address loader shows Spin without the × (COMPASS Input has one right-icon slot); billing Postal Code input box not grey | User review | `SUBCONTRACTORS_KNOWLEDGE.md` §8–9 |
| 12 | **Quotation: Trips link / create route** (file `gwDXVtNqkexmNKobJ2boHU`, Denise's image, tickets not written yet) | 17 Dec: section `30027:263612` on page Production. **18 Dec re-check against the image** (user: "belum sama"): screen 1 is now Edit Trip, row menus match (Edit New Route), Denise's note wording, Duplicate screen removed, order 1-2-3a-4a-5 / 3b-4b with the reference arrows. Kept from existing Production components (page behind, Time field, Select Route modal, no × on confirmation, placeholder map) — listed in KB §2.1–2.2 | User / Denise review of the kept differences; adjust when tickets land | User review | `QUOTATION_KNOWLEDGE.md` |
| 13 | **Route Template** (file `gm0jNGKxZAMLLDCrUoOfty`, Production `5591:536400`) | 19 Dec: **rollout done, 115/115 NEW** on page `14912:125195`; key audit 0 old at top level and nested (except inside the COMPASS Side Navbar master); parity 114/115 (1 audit artefact), icons equal; local `RT/…` components (Section Header, Table cell · Text + Icon, Table cell · Text + Tag) | User review | User review (unassigned screens stay in section 0; Side Navbar internals library-owned, user 19 Dec) | `ROUTE_TEMPLATE_KNOWLEDGE.md` §6–7 |
| 14 | **Sub-Con Contract & Payment** (file `hxfFmuRHnmfb2yqh4qr8tQ`) | **20 Dec: rollout 98/98 done** (page `22528:438374`). Parity: rest = accepted DS-header clip class; fixed 10.2/10.3 sub-header and 15.1 contract filter popover. Strict key audit: only icons left (postponed by the user), old Trip Details table on 27.1/28.1/28.2 (needs Link icon), 7.2 Input Pre Post Tab ×1, 12.4/12.7 Upload Picture card ×2. Runner `sccStepRun`: **one screen per call** (two per call hang) | Icons: user places 10 COMPASS icons by hand (KB §5), then icon swaps + Trip Details table; user review | User (icons later, user 20 Dec) | `SUBCON_CONTRACT_PAYMENT_KNOWLEDGE.md` §5–6 |
| 9 | **HR Claims listing split** (file `Gp7MfEP0XEv8YqZ9q474sj`, MOVE-3798) | 15 Dec: new section `43310:26658`, frame `43310:26659`: Pending Approval card + History card (PM answer). Production section `29013:27819` untouched | User confirms whether highlights / Search / Last Updated apply to both tables | User | `CLAIMS_KNOWLEDGE.md` 15 Dec |
| 15 | **Service & Maintenance** (file `OViP8w70ncXYp8IYpQ1vOf`, section `27255:148262` "Service and Maintenance 2.0") | **20 Dec: migration complete, 35/35** on page `27753:122596`. Parity 27/35 clean; the 8 others are accepted DS differences (disabled tabs 3.1/3.27, header-height clip 3.5–3.9, 3.13). Fixed 20 Dec: 5 legacy local masters left on 10 screens swapped to their `SM/…` twins + size/state fixes. Strict key audit 0 old (library-native excepted). 21 Dec: page re-laid as a near-square grid, 0 collisions (KB §8). 21 Dec: production dup section `27786:406344` updated, key audit 0 (KB §9) | User review | User | `SERVICE_MAINTENANCE_KNOWLEDGE.md` §5–6 |
| 16 | **Incident** (file `klLZVU6RWB07TZP3uq0n9K`, section `23691:174843` "Incident") | **21 Dec: rollout 27/27 done** on page `29895:164912`; parity 27/27 clean, icon counts equal, ATOM BC all COMPASS, legacy untouched. Left: icons ExpandAlt ×8 / More ×6 (imports blocked), rich-text toolbar kept by decision. 21 Dec: page re-laid as a near-square grid, 0 collisions (KB §8). 21 Dec: production dup section `29909:634093` updated with the NEW screens (KB §9) | Icons when imports work; user review | User | `INCIDENT_KNOWLEDGE.md` §6–7 |
| 17 | **Trips** (file `6eXKTOkWGg2T8aMLNI4mSU`, section `13061:77958` "Iteration 4.0") | **22 Dec: rollout 131/131 done** (126 screens + drawer, wide table, 3 modals) on page `16369:547557`, 26 sections, near-square, 0 overlaps. Checked all 131: text and states, pixel pairs (contact images), key audit (no unknown old parts at top level), icon counts equal. 25 case-study screens kept as documentation. Legacy position/size unchanged, Production 52. Restore point "Trips rollout: all screens checked". Review notes frame `16375:2249599` | User reviews; decide WL ATOMS background colours (#f5f7f9, 686 uses) and group 24 (case study, migrated) | User | `TRIPS_FIGMA_MIGRATION.md` §0 |
| 10 | **Mobile: new detail layout** (file `IICHGFDHLhKCvE5vMzFokS`, page 🚌 Production - Driver) | 16 Dec: Leave Details copy `9748:20029` (5 frames) and Claims copy `9748:20876` (7 Claim Details rebuilt, layout from `9734:20869`); routines `lvNewBuild`, `clNewBuild`. 15 Dec: multiple-attachments example `9710:19887` (MOVE-4432). Originals untouched | User review | User | `CLAIMS_KNOWLEDGE.md` 16 Dec |

**Personal Dashboard Home (final, 1 Dec):** product approved **Home A + 3 product notes** (note `41501:149485`: highlights sticky but only shown when they have data; My Next Leave max 2 per page; Recent Activity has no sort). Variation B (titled "Tab State" in section `41495:128636`) is a reference only. Applied on the PD screens page (row 6); **not yet on Production**. The B-states section `41495:142571`, B4/B5, C and the 30 Nov notes were deleted by product. Older history: PD KB "Variation B selected" and "Home B approved request — stopped".

Older backlog, untouched today: PD audit #2 #3 #6 #8 #11 #12 #13 (§7.1), Live Tracking COMPASS conversion, nightly Leave routine without a Jira connector (§3.3).

#### B1. ATOM Business Component: what a new agent must know
- User's goal: business components built from COMPASS, old build kept so nothing breaks. Naming decided: property `Library` = `Old` / `COMPASS`. Old variant content is never edited and stays the default.
- Today (round 5): every remaining component done; info boxes and page layout updated; confirmation frame `497:110771`. Restore points "Before ATOM BC migration round 5 (30 Nov 2026)" and "After …".
- Some COMPASS variants still hold old parts (no equivalent, or waiting for C1).
- Technical pending, needs a fresh plugin session with the import done first: Anchor (Frontend Only App), CarOutlined ×1 (Content Detail Pages), Button Close ×1 + ExpandAlt ×1 (Drawers Template), Slot / Icon ×4 (GPS Tracking/Map).
- Verified at top level only; parts nested inside library components were not checked. Compared by screenshot, not pixel by pixel.
- **Publishing:** the user does it manually (30 Nov). The agent did not publish and must not without a fresh yes. Advice given: publish the 5 new sets (Frontend Only App, Detail Pages Template - Old, Drawers Template, GPS Tracking/Map, GPS Tracking/Bottom Panel); the 3 never-published duplicates (Tab/Tab Item `424:16514`, Tab/Tab Group `424:16506`, Table Filter Dropdown 2.0 `424:16538`) may stay unticked.

#### B2. Sub-contractor Driver: exact next steps
User's task: (1) new page, (2) collect all screens, (3) recap all flows using the Jira tickets, ignoring duplicate flows, (4) duplicate everything and rebuild the copy with **COMPASS + ATOM Business Component (new, not old)**; ask the user about anything unclear or missing. Method (user, 30 Nov): group, duplicate and update components, re-arrange, find repeated patterns, turn them into business components and apply.
- Done: consolidated page `12546:1325923`; pilot (approved); updated page `12561:1478093` with headers / highlights / filter row (125 screens), form fields (61 screens) and details drawer (37), all 1 Dec. Notes frame "📝 Notes — updated screens" left of section A.
- Next, in this order: confirmation modals (14, `SCD/Confirm Modal with Overlay`), toasts (8, COMPASS Message), listing table (new business component on COMPASS Table). Side navbar stays old.
- How: `MIGRATION_PLAYBOOK.md` (import through the official Figma MCP, move with the desktop plugin, resumable per-screen script, verify in a separate call, save a version).
- Still unchecked by eye: only a sample of screens was screenshot-checked.

#### B3. Payroll and Personal Dashboard: how to resume (1 Dec)
- **Method (same for every module, RPM / Fleet / Payroll / PD):** 1) pattern components page (only states the screens/tickets need; data = overrides; small components nested in big ones; library instances stay inside; COMPASS-bound colours) → 2) screens page = clones of Production swapped to the components → 3) user review → 4) only then replace Production. **If a change needs a pattern update, update the pattern first** (user, 1 Dec). Production is never edited without a go-ahead.
- **Resume routines** in each file's root plugin data: Payroll `payrollSwap`, `payrollScreensMap`; PD `pdSwap`, `pdFrameSwap`, `pdScreensMap`, `pdVerifyCode`, `pdPosCode`. Fleet `fleetDrawerSwap`, `fleetFormSwap` (Fleet file). Usage is in each module KB.
- **Feedback rounds:** apply to Production, the pattern page AND the screens page (e.g. the Pending Confirmation colour went to all three). A `Tag / Status` variant swap resets the label; set it back, main components first.
- Both screens pages have an orange findings note (Payroll `43212:101817`, PD `41522:806613`); keep them current.

### C. Questions waiting for the user / PM

**C1. ATOM BC** (also on frame `497:110771`)
1. Old table parts (cells, headers, dropdown trigger) in Content Detail Pages and Feedback: COMPASS Table, or keep?
2. Parts without equivalent (Driver Card, Schedule Item 2.0, Trip Form, Section Anchor, `RT-*`, Table Filter Group): keep or rebuild?
3. Date menu with presets (6 Date Selector variants): build a COMPASS business component?
4. Inspection Item: segmented Yes/No "Switch" → COMPASS Segmented, Document Upload → Upload (both change the look)?
5. Filter Bar 3.0: accept the hand-built Date Selector, or add a horizontal variant?
6. Two masters named "Table Filter Dropdown 2.0": merge or rename?
7. "Detail Pages Template - Old": still needed?

**C2. Sub-contractor Driver**
1. The four "(on update | Ignore it)" pages were excluded but hold more screens (Create 82 vs 71, Listing 50 vs 27, Edit 21 vs 12, Status 63 vs 29). **Answered 15 Dec 2026: ignore for good (out of scope).**
2. No design for Change History (MOVE-648 / 1701) or licence image upload (MOVE-1016): design them?
3. Duplicate-mobile copy is old; use the MOVE-2571 copy?
4. Side navbar / menu, listing table and form layout have no business component: rebuild with COMPASS or keep?
5. Closed 1 Dec: "Suspended On / By" on an Active driver is allowed by MOVE-644 test 1.1 (driver was suspended before).
6. MOVE-4464 / 4467 have empty descriptions: include?
7. (1 Dec) Open dropdown / calendar states (13 fields) keep the previous field: build open variants, or keep?
8. (1 Dec) Copy: "Mobile number already exist" → "already exists"? Date format "15 January 2023" or "01 Nov 1993"? Button "Add Additional Licence" or "Add Additional Vocational Licence"? Is "Please enter the vehicle permit type" meant to show while the input already has a value?
9. (1 Dec) Drawer menu vs MOVE-644: some screens offer Approve / Reject / Unsuspend / Edit in statuses where the ticket does not allow them. Fix the sample statuses?
10. (1 Dec) Third drawer block labelled "Traffic Offence Record" lists permit-like values; correct label? "Vocational" → "Vocational Licence"?
11. (1 Dec) Not drawn but in MOVE-644: Change History entry on the drawer, deactivated driver (Deactivated On / By), "unassigned" vehicle.

**C3. Route Point Manager** (orange notes in Figma, KB §3.4)
1. Landing copy: MOVE-967 text (drawn) or MOVE-1332 "Please search or filter to view route points"?
2. Delete on a point in use: disabled button (737 / 738) or "Unable to delete" modal (745, drawn)?
3. Linked Routes as modal (drawn), accordion or links? Route Status values?
4. Keep date filter label "Last Updated On" after the column rename?
5. Copy needed: required fields, image over 2 MB / wrong format, failed save.
6. Edit confirm modal, success copy and landing page come from the old design: keep?
7. "Unable to create duplicate point" toast (MOVE-2868 still Open): confirm; multi-duplicate list / map?
8. Change History: search placeholder; page or drawer tab?
- Not designed until defined: MOVE-936, MOVE-2612; side-nav order from MOVE-2295 not applied. Leftovers: old AM filter bar on `241397` and behind drawers, black modal links, "Linked Routes (15)" vs 12 in the listing, placeholder date-picker months.

**C4. Fleet** (orange boxes in section `Updated`, list in KB §7.5): row actions, side-navigation order, highlight rules, drawer header buttons and Approved On / By, full page, old-screen vs ticket conflicts (safety belt, first aid, payment plan), duplicate-plate and deactivate copy, missing copy, send-from-drawer shortcut, sub-con driver fields. Earlier C4 items (required fields, re-approval, Vehicle Type, highlight count) are answered by the tickets.

**C5. Payroll** (orange note `43212:101817`, KB)
1. Replace Production with the screens page: when?
2. Draw the Breakdown **Collapsed** state and **Allowances · Empty** on screens? (MOVE-4481 says default collapsed; neither is on a screen yet.)
3. Findings to fix after review: summary in Edit 3.1 not synced with Gross header ($3,950 → Deductions $850 / Net $3,100); 3.1 Item fields still dropdown (decision 26 Nov = text input); Mode of Payment still dropdown (MOVE-4482 24 Nov = text input); "(optional)" on Unpaid Leave only in 3.2; filter popover blue border + no Apply; "Item" header cell narrower than the column; 4.1/4.2 toggle label still "Hide allowances breakdown (3)".
4. Older PM items: inline vs collapse, "remains confirmed" typo in MOVE-4482, copy master entries, Mode of Payment options.

**C6. Personal Dashboard** (orange note `41522:806613`, KB)
1. Replace Production section `41091:22331` with the screens page: when?
2. Home A notes: product's "check right screen" example for >2 next leaves does not exist — the pager in A3 is our proposal; does "sticky" mean highlights stay visible on scroll; empty-state copy for Recent Activity / My Next Leave.
3. Apply `PD/Container` to screens? Keep or delete the Claim "Pending Payment" variant (no frame uses it)?
4. Production findings: My Claims Amount column offset 58 px behind drawers (9 frames); modal placeholder copy inconsistent; Leave vs Claims table footer position; two frames without 🟢.

### D. Tools on this Mac (30 Nov)

- **Figma:** `figma-console` MCP, **Local Mode**, several files at once. The user opens the Desktop Bridge plugin in each file; check with `figma_list_open_files`. `figma_execute` takes `fileKey`; screenshots use the **active** file, so `figma_navigate` with `lock: true` first. §3.1 and `CLAUDE.md` still describe the old Southleft / Cloud Mode setup and are out of date on this point.
- Publishing a library is not possible through the plugin.
- **Plugin pitfalls:** pass `timeout` up to 300000; a timed-out script keeps running and blocks later calls, so wait and inspect before retrying (if stuck, ask the user to reopen the plugin). Library imports and some swaps hang for minutes (workaround used 30 Nov: import with the official Figma MCP `use_figma`, KB Sub-con §8.1); a timer inside the script may not fire during an import. Cached ids of imported components can become null after a reconnect. If several `figma-console` servers run, see "Tool setup" in `ATOM_BC_SAFE_MIGRATION.md`.
- Official Figma MCP: usable for reading (`create_session`, `get_metadata`, `get_libraries`) when the bridge is busy.
- **Jira:** worked for an earlier agent (cloud `e42e860c-a0bf-47e3-8f55-c39fb332b7c5`, read-only), but on 30 Nov later in the day the account `ai1@…` only reached the `bluesilosg` Confluence site — Westpoint Jira was NOT granted (same on 1 Dec for this account: only the `bluesilosg` Confluence site). Check `getAccessibleAtlassianResources` first; when Jira is missing, use the ticket summaries in the module KBs and say so. The connector still uses the V1 endpoint, removed on 1 Mar 2027: tell the user to re-add it.
- `node_modules` is absent: run `npm install` before `npx tsc --noEmit`.

### E. Fleet resume point

**30 Nov:** the single `Updated` worksheet is built and checked against the live tickets (`FLEET_KNOWLEDGE.md` §7.3–7.6). **1 Dec:** ATOM BC `Library=COMPASS` switch done and verified (KB §7.7). Remaining: PM / user answers, COMPASS swaps for locally built parts. Notes from 30 Nov – 1 Dec are committed (1 Dec). Rules from the user: UI follows the old screens; if no ATOM BC equivalent, leave it; mark anything to confirm.

### F. Git

- Branch `claude/magical-hamilton-RrDQJ` (default). The cloud session also pushes to its working branch `claude/frontend-duplication-export-ltxm0m`; both were level at `2b26728e` on 16 Dec. Push to both (§2.1).
- **17 Dec:** everything up to the Sub-contractors pilot is committed and pushed to both branches (this commit). Before working, `git fetch` and fast-forward: a cloud session also pushes here.
- Push as GitHub account **sandmanz26** over SSH: host alias `github-sandmanz` in `~/.ssh/config`, key `~/.ssh/id_ed25519_sandmanz` (passphrase; load once per boot with `ssh-add --apple-use-keychain ~/.ssh/id_ed25519_sandmanz`). Remote `origin` = `git@github-sandmanz:wp-digtal/WP_ATOMS.git`. Do NOT use `mrsandmanzz` or HTTPS user `sandmanzz` (403). Check: `ssh -T git@github-sandmanz` → `Hi sandmanz26!`. **17 Dec:** `~/.ssh/config` alias `github-sandmanz` now points to `id_ed25519_sandmanzz` (account sandmanzz, no access → push fails). Push with the sandmanz26 key directly, without touching the user's config: `GIT_SSH_COMMAND="ssh -F /dev/null -o IdentitiesOnly=yes -i ~/.ssh/id_ed25519_sandmanz" git push git@github.com:wp-digtal/WP_ATOMS.git HEAD:<branch>`.

### H. Next agent: pick up here (18 Dec 2026)
0000. **21 Dec 2026, Incident** (row 16, `INCIDENT_KNOWLEDGE.md` §7 "Resume here"): rollout 27/27 done and audited; only icons (imports blocked) and user review left.
000. **20 Dec 2026 (verified):** both files re-checked from scratch (legacy untouched, pairs complete, ATOM BC all COMPASS, strict key audit, icon-count + line-wrap checks, screenshots); fixes in SCC KB §7 and S&M KB §7. Service & Maintenance done (row 15, user review). Sub-Con Contract & Payment rollout 98/98 done (row 14); icons postponed by the user — next is the hand-placed icon list, icon swaps and the 27.1/28.x Trip Details table. Key-audit lesson: count an old part as library-owned only if the owner's main component contains that key (LESSONS_LEARNED).
00. **Service & Maintenance** (row 15, `SERVICE_MAINTENANCE_KNOWLEDGE.md` §3 "Resume here"): page with 35 OLD clones + 32 imported sets; next: `SM/…` patterns and pilot.
0. **Sub-Con Contract & Payment** (row 14, `SUBCON_CONTRACT_PAYMENT_KNOWLEDGE.md` §3 "Resume here"): waiting for the user on library check / plugin reopen and the plan questions.
1. **Route Template** (`ROUTE_TEMPLATE_KNOWLEDGE.md`, row 13): side-by-side page built, NEW column empty. Waiting for the user: (a) enable COMPASS + ATOM Business Component in file `gm0jNGKxZAMLLDCrUoOfty` (only the old libraries were enabled on 18 Dec; imports timed out), (b) the 2 screens outside any flow, (c) handling of parts without equivalent (R/Table Future/Route, RT-Section Header, Section Anchor) — proposed: as in RPM. Then pilot one screen per type → user approval → rollout.
2. **Quotation** (row 12): wait for the user / Denise on the kept differences (KB §2.1–2.2).
3. **Sub-contractors** (row 11): done (66/66 parity, 0 old except 8 accepted Upload cards); 2 small known differences in KB §8–9. User review.
4. **Sub-con Driver part 2** (SUBCON KB §8.18): Valid/Expired tag icons, field icon differences, 🎫 marks + memos, final audits to 0.
5. **Route Point Manager** (file `qXIP07mlgJiPFHHmfeONIv`): it is the user's quality bar for migrations (18 Dec). Open items unchanged (row 3). A second RPM file `hHQ2FyP8wRiz7HpSLknXA5` exists with legacy pages only; the user sent it as an example, not as a task.
Tools: only the `figma-console` MCP (Desktop Bridge, Local Mode, always pass `fileKey`); the official Figma MCP is NOT used (user, 18 Dec). Library imports by key: a first import from a library can take 15–30 s; retry once with a long timeout (≥120 s) before concluding it fails, and only then ask the user to place instances. Parity routines in `tools/figma/routines/` (`deepMigrate.js` v1, `scNestedFix.js`, `parityAudit.js`; `deepMigrate2.js` is a failed experiment).
Route Template waits on the user: copy the 30 `IMPORT · …` instances (COMPASS / ATOM BC) from Sub-contractors page `9018:383098` (x −6000) and paste them onto page `🧭 Route Template — COMPASS side by side` (the plugin cannot copy across files), or enable COMPASS + ATOM BC in the file.
Several background sessions may drive the same bridge at once (different files): never lock another file for long; navigate only right before a screenshot.

### G. Standing rules from this user

- **ATOM BC → always `Library=COMPASS` (user, 18 Dec 2026).** All 32 ATOM Business Component sets have a COMPASS twin for every variant, but the default is `Library=Old`. After every `createInstance()` / `swapComponent()` call `instance.setProperties({Library:'COMPASS'})` and read it back (swaps fall back to Old). An ATOM BC instance with `Library=Old` is a leftover in the key audit. Inventory (sets, keys, ids, nested old parts still inside some COMPASS variants): `ATOM_BC_SAFE_MIGRATION.md`, "Library=COMPASS inventory" (18 Dec 2026).
- **Match the reference exactly; ask before keeping any difference (user, 18 Dec 2026).** Whatever differs from a reference image or from legacy (title, field, order, copy, component, state, layout), even if it seems equivalent or automatic, must be asked about first. Incident: Quotation screen 1 was built as Add Trip while the reference showed Edit Trip.
- **An example file is a quality bar, not a new task (18 Dec 2026).** When the user points at another file "as an example" (e.g. RPM), ask before starting work in it.
- **Save progress continuously (user, 18 Dec 2026): tokens can run out at any moment.** After every batch, before any long script and before asking the user: update the module KB (done, node ids, plugin-data markers, next step, what waits on the user), this §0.1 row, and save a Figma restore point. A fresh agent must be able to resume from the files alone.
- **Record everything (repeated 18 Dec 2026):** every task, decision and state goes into HANDOFF / KB / LESSONS / CHANGELOG in the same turn so another agent can continue safely.

- Always write notes: every decision, state and next step goes into the repo docs in the same turn, so another agent can take over at any time (26 Nov, repeated 30 Nov).
- Ask when something is unclear or has no component, instead of guessing.
- **Migration scope (16 Dec):** legacy pages are never edited; our work lives on 1–2 new pages; those pages must match legacy flows exactly (screens, order, states, copy), only DS parts swapped (`MIGRATION_PLAYBOOK.md` §1).
- Keep Figma pages tidy (30 Nov).
- Never put "Claude" or another tool name in Figma version titles or descriptions.
- Publishing a library, committing and pushing need the user's yes.

---

## 0. Read this first: the 15-minute start

1. Read this file top to bottom.
2. Read `CLAUDE.md` (repo root). It is the binding working agreement; the tooling and the nightly routine also read it.
3. Read `knowledge/README.md`, then `knowledge/process/LESSONS_LEARNED.md`. The lessons are the reviewer's preferences and every mistake made so far.
4. Before touching a module, read its KB in `knowledge/modules/` (table in §6).
5. **No Jira access in this session?** Read the tickets from the offline snapshot in `knowledge/jira/` (index: `JIRA_SNAPSHOT_README.md`). Say in your report that you worked from the snapshot and give its date. With Jira access, refresh it with `tools/jira-snapshot.py`.
5. Before touching Figma, read:
   - `knowledge/design-system/COMPONENT_MAP.md` for which component to use;
   - `FIGMA_DESIGN_SYSTEM.md` §4 (web) or `FIGMA_MOBILE_DESIGN_SYSTEM.md` §5 (mobile) for how to build without breaking the bridge.
6. Run `python3 -I tools/check-knowledge.py`. It must print `OK`.

**Language:** the user writes in Bahasa Indonesia (often informal, with typos). **Always reply in Bahasa Indonesia.** Repo docs, commit messages and Figma notes are written in English.

---

## 1. Who is who

| Person | Role | How they show up |
|---|---|---|
| **The user** (roy.technubi@gmail.com; works as "Daniel Roy" in Figma / Jira) | Product designer / design ops. Owns this repo and the Figma working files. | Sends Figma links, screenshots of comments, Jira keys, short instructions in Indonesian. |
| **Daniel** (PM / reviewer) | Leaves Figma comments ("#CR", "#Data", "squeezy", "missing filter"…) | Comments arrive as screenshots from the user. They can be stale or made on the wrong file (see §8). |
| **Denise T.** (product) | Sends product notes that can override tickets (e.g. PD notes of 16 Oct 2026). | Forwarded as screenshots. |
| **Westpoint Digital** (Jira account) | Edits the tickets. | Visible in the Jira changelog. |

The product is **ATOMS / WLA** (White-Label App) by Westpoint: bus operations, HR modules (Leave, Claims, Personal Dashboard, Account Management), Live Tracking, and the mobile Driver / Passenger apps.

---

## 2. What this repo is

- **A front-end-only prototype ("vibe coding") of ATOMS screens.** React 18 + TypeScript + Vite + Ant Design 5. There is no backend; data is in-memory mock data. Package name is `customer-contracts`.
- **The knowledge base for the design work.** Most recent work is in **Figma**, not code. The repo holds the docs, the rules and the record of what was done.
- Code layout: `src/components/<module>/`. Structure reference: `DEVELOPER_GUIDE.md`. Business rules per module: `knowledge/modules/CLAUDE_SESSION_CONTEXT.md`.
  - Modules in code include: `leave`, `hrclaims`, `claims`, `employeeportal` (Personal Dashboard), `personaldashboard`, `roster`, `livetracking`, `driverleave`, `invoice`, `contracts`, `notification`, `sales-module`.

### 2.1 Git rules (from `CLAUDE.md`, do not deviate)

- **Default branch:** `claude/magical-hamilton-RrDQJ`. There is no `main` or `master`.
- **Working branch:** `claude/frontend-duplication-export-ltxm0m`.
- After every commit, push to **both**:
  ```
  git push -u origin HEAD:claude/frontend-duplication-export-ltxm0m
  git push origin HEAD:claude/magical-hamilton-RrDQJ
  ```
- No pull requests unless the user asks.
- Commit trailer used in this project:
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: <session url>
  ```
- **Every commit that changes something** carries:
  - a `CHANGELOG.md` entry, newest first under `## [Unreleased]`, with the ticket key and the *why*;
  - a dated row in the `LESSONS_LEARNED.md` log (one lesson per task);
  - a module KB update when frame ids or decisions changed.
- After editing docs: `python3 -I tools/check-knowledge.py`. After editing `COMPONENT_MAP.md`, add `--write`.

### 2.2 Code verification (only when code changes)

1. `npx tsc --noEmit` must be clean.
2. Verify in a browser:
   - start `npx vite --port 5199 --strictPort`;
   - drive it with a throwaway Playwright script, using `chromium.launch({ executablePath: '/opt/pw-browsers/chromium' })`;
   - read the screenshots;
   - delete the script and kill the server.
3. Sweep for dead imports by hand. `noUnusedLocals` is off, so the compiler won't catch them.

---

## 3. Tools and access (what works, what breaks)

### 3.1 Figma: two MCP servers

> Out of date for this Mac: since 26 Nov the bridge is the `figma-console` MCP in Local Mode (§0.1 D). The survival rules below still apply.

| Server | Use it for | Notes |
|---|---|---|
| **Figma Desktop Bridge** (`mcp__Figma_Southleft__*`: `figma_execute`, `figma_capture_screenshot`, `figma_diagnose`, `figma_pair_plugin`) | **All writes and all screenshots.** Renders the user's live document. | **Cloud Mode: one file per pairing.** Always run `figma_diagnose` first and check the "Active file". If it's the wrong file or disconnected, call `figma_pair_plugin` and give the user the 6-character code (expires in 5 min). They open the target file in Figma Desktop → MCP Bridge plugin → ▶ Cloud Mode → enter code → Connect. The user often just says "generate pairing code". |
| **Official Figma MCP** (`mcp__Figma__*`: `get_metadata`, `get_screenshot`, `create_session`) | **Read-only** inspection, especially of big legacy files, or when the bridge is busy. | Call `create_session` with the fileKey first. Its screenshots can be stale; trust the bridge for current state. The REST token of the Southleft server is expired (403), so `figma_get_file_data` does not work. |

**Bridge survival rules.** These are learned the hard way; full list in `CLAUDE.md` and `FIGMA_DESIGN_SYSTEM.md` §4.14.
- **One small step per call:** one frame, one component, 2–3 frames for read-only text dumps.
- Never run `findAll` over a big section. In the PD file, Production has 195 children. Use `findAllWithCriteria({types:['TEXT']})` inside one frame, with `figma.skipInvisibleInstanceChildren = true`.
  - That flag is global and persists between calls. Set it to `false` when you need hidden layers.
- **Fonts:** load once as plain `{family, style}`. Never call `loadFontAsync(t.fontName)` per node; variation settings hang the plugin.
  - PD / AM files use: SF Pro (Regular, Semibold), SF Pro Text Regular, Inter (Regular, Semi Bold, Bold) and 42dot Sans Regular.
- `importComponentByKeyAsync` (library import) times out in the PD file. Clone an instance already in the file, or hand-build and name it `(hand-built, no <X> component found)`.
- **After a timeout, inspect before retrying.** The call often half-applied. Send `return 1` to see whether the bridge is alive.
- **`getNodeByIdAsync` on a node that was deleted from the canvas can hang the bridge** (PD file, 10 Nov 2026). If an id from the docs suddenly hangs, list the section's children by name instead.
- Before bulk edits: `figma.saveVersionHistoryAsync(title, description)`, then tell the user the title. Title format `Before <change> (<date>)`; **never the word "Claude"** in the title or the description (user, 10 Nov 2026). Saved versions can't be renamed via the API.
- Frames in HR / PD files are horizontal auto-layout. Overlays, toasts, tooltips and moved buttons need `layoutPositioning = 'ABSOLUTE'`.

### 3.2 Jira (Atlassian Rovo MCP)

- **30 Nov 2026: access works again from this Mac** (see §0.1 D).
- Site **westpoint**, cloudId **`e42e860c-a0bf-47e3-8f55-c39fb332b7c5`**. `technubi.atlassian.net` does **not** resolve. If unsure, call `getAccessibleAtlassianResources`.
- **Read-only. Never edit, comment on or transition tickets.**
- Ticket edits are mostly Jira reflowing its tables. To see real edits:
  - fetch `getJiraIssue` with `expand: changelog` (the result is saved to a file);
  - run `python3 -I tools/jira-desc-diff.py <file> <YYYY-MM-DD>`, which prints only real description edits.
- Many tickets show "updated" because of Sprint field moves (e.g. 6 Nov 2026 09:32–09:37: Sprint 28 ↔ 30). Those aren't requirement changes.
- **Copy master list** (Lark wiki) is not reachable. Copy that a ticket points to is written in Figma as `{{refer to copy}}` / `{{Refer to copy masterlist}}`; that is the house rule, not a gap.
- Jira attachments return 403. Ask the user for screenshots.

### 3.3 Scheduled routine (nightly Leave Jira watch)

- Scheduled task `trig_018QHwpUxTeLJFzyR8Twr95m` "WLA Leave — nightly Jira watch". It runs at 15:00 UTC (23:00 SGT) and starts a fresh session.
  - It reads the Leave epic MOVE-3410 and builds edits into `src/components/leave/`.
  - Watermark: latest `on:` in `src/components/leave/WhatsNew.tsx`.
- **Known problem (found 10 Nov 2026):** the task has **no connectors attached** (`mcp_connections: []`), and its last run finished in 12 seconds. Its preflight stops when Jira tools are missing, so it most likely does nothing every night.
  - Fix, if the user wants: re-create it from the claude.ai Routines UI with the Atlassian connector attached.
  - This is not fixed yet. Tell the user.

### 3.4 GitHub

- Repo `wp-digtal/wp_atoms` (also written `WP_ATOMS`). There is no `gh` CLI; use `mcp__github__*` tools if ever needed. Normally only `git push` is used.

---

## 4. Design systems: never mix them

| Surface | Design system | Docs |
|---|---|---|
| **Web** (HR modules, Ops, Account Management, Personal Dashboard, Live Tracking web, Fleet rebuild) | **COMPASS** (AntD-based, file `gbSCJ7q9FcMZsZ6d5dbrRN`) + **💎 ATOM – Business Component** library (`ZpEYnJ4POb86CDMAM3BWCG`: Side Navbar, Tab/Tab Group, FilterBar 3.0, HeaderWrapper …) | `FIGMA_DESIGN_SYSTEM.md`, `COMPONENT_MAP.md` §A (rows W01…) |
| **Mobile** (Driver app, Passenger app) | **🔥🛞 Integral** (`sTpe9MCcI0HQJMmzJnXKRl`). Roboto, primary `#17334f`, 390-wide frames, bottom tab bar | `FIGMA_MOBILE_DESIGN_SYSTEM.md`, `COMPONENT_MAP.md` §B (rows M…) |
| **Legacy** (e.g. WLA Fleet file) | Old system (`Page Wireframes` instances) | `COMPONENT_MAP.md` legacy → replacement table |

Component priority when building:
1. Clone a finished Production screen in the same file.
2. Use a local or business component in the file.
3. Use the library component.
4. Hand-build only as a last resort, and name it `(hand-built …)`.

---

## 5. Figma file registry

| File | Key | Where the work is | Status (10 Nov 2026) |
|---|---|---|---|
| 👩🏻‍🚀 Personal Dashboard (HR Module) | `1FCRdGhHru6czP5P6h06kH` | Page `🏭 Production` `23691:148675`. Section **Personal Dashboard** `41091:22331` (the PD build, 51 frames). Section `Old Leave` `29013:27819` holds the Leave-module reference drawers. **Exploration** section `41195:245231` (tab layout V1/V2/V3). | Comment rounds 1 + 2 done 10 Nov; full audit 10 Nov (§7.1). **V1 tabs applied 11 Nov** (46 frames); long arrows replaced by 15 numbered links (§13.5). |
| Account Management – HR Module | `kI1rSu1FAsPpV5K1EI2HvM` | Production 3.1 section `41137:17061`; exploration section `41137:62068`; 3.6 Deactivated drawer `41138:99426` | Full audit done 9 Nov. **V1 tabs applied 11 Nov** (31 frames, §16.1.1). PM questions open (MOVE-4458 / 4451). |
| 👩🏻‍🚀 Claim (HR Module) | `Gp7MfEP0XEv8YqZ9q474sj` | `🏭 Production` section `29013:27819` | Built and reviewed (Oct). |
| 👩🏻‍🚀 Leave – HR Module | `VYGulw8yaudo3FRAWh4sEh` | Real Leave epic screens | Reference. |
| 🛞📱 Mobile Apps Design | `IICHGFDHLhKCvE5vMzFokS` | Driver app (Leave, Claims, Account/Profile); Passenger app (Bus Booking `8763:16472`, reference `1643:2000`) | Bus Booking PM rounds 3–6 done (11 Nov: 3.4b moved next to 3.4; trip-card exploration section `8915:20266` V1/V2/V3, Trip Summary per ticket `8926:21322`, and stepper exploration `8926:21800` V1/V2/V3. **12 Nov: PM picked stepper V3, now applied to all 12 Production form frames**; the trip-card exploration was tidied (Sub-total per ticket). Trip card + Trip Summary still wait for a PM pick; counter outside, Submit, alignment, label consistency; 10 Nov: Next button, no price on step 1, even stepper, Add-ons field, time picker, price on 3.1, collapsed 3.4 + 3.4b, ticket edits); Driver profile ideation done. |
| Live Tracking 2.0 – Ops Module | `XKD77FPEWx0wfQxxCWelfM` | Section `39646:74664` (web tracking links) | **Not started:** convert from mobile DS to COMPASS (asked 9 Nov). Needs pairing on that file. |
| 🚍 WLA: Operations – Fleet | `0wGJrFQ9M5p24utxxvlMY5` | Legacy. Only page `✏️ MOVE-600 Create Vehicle` has real UI; the other ticket pages are copied Sub-contractor placeholders. | Studied read-only 10 Nov. **26 Nov: COMPASS side-by-side page `12014:293731` + pattern components built; swap 61/71 (§0.1, `FLEET_KNOWLEDGE.md` §6).** |
| 🧭 COMPASS DS 2.0 | `gbSCJ7q9FcMZsZ6d5dbrRN` | Library | Read-only reference. |
| 🚏 WLA: Operations – Route Point Manager | `qXIP07mlgJiPFHHmfeONIv` | Page `🧭 Route Point Manager — COMPASS side by side`; worksheet `Updated` `14724:113616` | 30 Nov: ticket flows covered, 67 screens; questions open (§0.1 C3). |
| 🧑🏻‍✈️ WLA: Operations – Sub Contrator Driver | `9gotNmv8gyNrMbzabQYWjV` | Consolidated page `12546:1325923` | 30 Nov: 125 screens collected; new-component copy not started (§0.1 B2). |
| 💎 ATOM – Business Component | `ZpEYnJ4POb86CDMAM3BWCG` | Library, page `💎 Business Components` | **Edited 24-30 Nov**: `Library=Old\|COMPASS` variants; not yet published (§0.1 B1). |
| 🔥🛞 Integral (mobile DS) | `sTpe9MCcI0HQJMmzJnXKRl` | Library | Read-only reference. |

Node ids go stale when people move or delete frames. **Resolve the user's link and list children before trusting an id from the docs.**

---

## 6. Module status board

| Module | Epic | KB file | Where | State and next step |
|---|---|---|---|---|
| **Personal Dashboard (web)** | MOVE-3412 | `PERSONAL_DASHBOARD_KNOWLEDGE.md` (§10 playbook, §13 comment rounds, §13.3 audit) | PD Figma section `41091:22331`; code `src/components/employeeportal/` | Audit 10 Nov found the items in §7.1. V1 tabs + numbered flow links done 11 Nov (§13.5). 12 Nov: draft business components page `41116:149163` bound to COMPASS. **15 Nov: rebuilt per the user's definition: `PD/Table` (9), `PD/Container`, `PD/Drawer` (25) in sections** (KB §9) (`COMPASS_TOKENS_KNOWLEDGE.md`); text styles and radius 24/12 wait for the user. **Next:** the user decides which remaining audit findings to fix. Pay Slip tickets (3953/3954) are empty, so there is nothing to design. |
| Personal Dashboard (mobile ideation) | — | same KB §11 | Mobile Apps Design | Style 2 chosen; review rounds done. |
| **Account Management** | MOVE-4449 | `ACCOUNT_MANAGEMENT_KNOWLEDGE.md` §15–16 | AM file | Audited 9 Nov. Open PM questions: MOVE-4458 (tab label, sort, Before/After format) and MOVE-4451. |
| **HR Claims (web)** | MOVE-4021 | `CLAIMS_KNOWLEDGE.md` (**§6 = current file layout + fast path**), `CLAUDE_SESSION_CONTEXT.md` §9 | Claim file + `src/components/hrclaims/` | 10 Nov: empty-state comment solved, Remarks / Others ticket edits applied in Figma and code. Open: submit-success frame, disabled + tooltip example, highlight-active (ask first; the user removed some by hand). **Different module from PD Claims, never mix them.** |
| **HR Leave (web)** | MOVE-3410 | `CLAUDE_SESSION_CONTEXT.md`, `src/components/leave/WhatsNew.tsx` | Code + Leave file | Maintained by the nightly routine (see §3.3 problem). |
| Driver app Leave / Claims / Profile | MOVE-4113 | `DRIVER_LEAVE_KNOWLEDGE.md`, `CLAIMS_KNOWLEDGE.md` | Mobile Apps Design | Built. |
| Route Point Manager (web, Operations) | MOVE-131 | `ROUTE_POINT_MANAGER_KNOWLEDGE.md` | Figma `qXIP07mlgJiPFHHmfeONIv`, worksheet `Updated` | 30 Nov: all clearly defined ticket flows covered (KB §3), 67 screens. Next: apply PM answers (§0.1 C3). |
| Sub-contractor Driver (web, Operations) | MOVE-127 | `SUBCON_DRIVER_KNOWLEDGE.md` | Figma `9gotNmv8gyNrMbzabQYWjV` | 1 Dec: new-component page has headers, filter rows, form fields and details drawer; modals, toasts, table next (§0.1 B2). |
| ATOM Business Component migration | — | `ATOM_BUSINESS_COMPONENT_AUDIT.md`, `ATOM_BC_SAFE_MIGRATION.md` | Figma `ZpEYnJ4POb86CDMAM3BWCG` | 30 Nov: all variants built, unpublished (§0.1 B1). |
| Passenger app Bus Booking | MOVE-1963 (4569/4581/4582) | `BUS_BOOKING_KNOWLEDGE.md` | Mobile Apps Design `8763:16472` | Round 3 done 10 Nov (🟢 frames). 12 Nov: stepper V3 rolled out; the ticket check found gaps (3.1 price format, missing toasters, copy), which were reported and are waiting on the user (KB round 8). Open: add-ons ticket conflict, Refund Policy + offline banner not designed. |
| Live Tracking 2.0 | MOVE-3676 (FMS MOVE-1685) | `LIVE_TRACKING_KNOWLEDGE.md` | Live Tracking file + `src/components/livetracking/` | Code done; Figma COMPASS conversion pending. |
| **Fleet** | MOVE-125 (+ CR MOVE-2543) | `FLEET_KNOWLEDGE.md` | Fleet file | 26 Nov: COMPASS side-by-side page `12014:293731`, phases 1–3 done (Listing, Details, Create, Update, Fleet Status, Change History; KB §6–§6.2); pattern components section `12022:591644` built (KB §6.3); swap of NEW frames to instances 61 / 71 done; 10 section-5 frames left (KB §6.3 lists ids and the stored routines). Old Figma predates MOVE-797 (listing) and MOVE-2554 (one-page form). |
| Roster | MOVE-3608 | `CLAUDE.md` Roster section | Code: `Roster4Page.tsx` is the PRD one | Stable. |

---

## 7. Open items (keep this list honest)

### 7.1 Personal Dashboard audit, 10 Nov 2026

**Fixed on 10 Nov (user picked #4, #5, #7, #9, #10, the ones that could mislead devs about logic):** see `PERSONAL_DASHBOARD_KNOWLEDGE.md` §13.4. Fixing #10 also fixed #1 ("31 Sep"). **Still open:** #2, #3, #6, #8, #11, #12, #13.

The user asked to re-check every screen against the tickets. Details are in `PERSONAL_DASHBOARD_KNOWLEDGE.md` §13.3. Short list:

**Bugs on the canvas**
1. Leave Balances shows "1 Sep 2026 – **31 Sep** 2026" (Custom Leave Type). The date is invalid, and it appears on every Leave page frame.
2. Cancelled leave drawer `41092:465601` has a leftover "1 month ago" under Reason for Cancellation.
3. Reject Leave, reason filled `41114:124024`: the label reads "Days Used"; everywhere else it is "Used".
4. Apply Leave Medical Leave `41195:181488` (made 10 Nov) shows Available **14** / Balance 12. The balances table says Medical has 9 left, so it should be 9 / 2 / 7.
5. Approved leave 18–22 Oct (`41092:457308`) is not in the Leave Applications table, and Annual "Used 3" doesn't include it.
6. Submit Claim filled (Toll 3 Oct, $3.50, SBS9012C, WP 7) doesn't match the resulting claim CL20260016 (19 Oct, $2.60, SBS5678B, WP 3).
7. Docs notes still say "Approvals keeps Remarks" (`41108:314352`). MOVE-3943's 6 Nov edit removed Remarks from both tables.
8. 18 `Docs/Notes` instances still carry the component's default date "24/04/2024".

**Missing coverage**
9. **"Claim Details (own) – Pending Payment, Cancel disabled + tooltip" (`41092:312075`) is gone from the canvas**, together with its flow label and change note. It existed on 10 Nov morning. Was it deleted on purpose? MOVE-3958 requires the disabled + tooltip state.
10. No example of a leave type with more than one validity period in the year (MOVE-3948 3.3: "1 validity period = 1 sub-row").
11. No empty state for the own Leave Applications table, nor for the My Claims / Claims Approvals tables. The tickets give no copy; it's a house-standard gap.

**Style inconsistencies**
12. The claim drawer's Cancel is red / danger; the leave drawer's Cancel is a grey secondary. Both tickets say "secondary CTA".
13. Claims tables write dates with a leading zero ("05 Oct 2026"); Leave and drawers write "5 Oct 2026".

**Decisions pending (from the user / product)**
- Tab layout: V1, V2 or V3 (exploration section `41195:245231`). Production currently has the CTA in the page header (V2 style) but the tabs still stretch.
- Orange notes `41116:147347` and `41116:147362`:
  - approver cards on Home;
  - whether a pending leave counts as My Next Leave;
  - empty-state copy;
  - the pay slip "Generated on" line;
  - the Time Off End Date lock.

**Confirmed OK in the audit:**
- Remarks removed from Approvals (MOVE-3943 6 Nov edit).
- Submit Claim CTA in the page header.
- Upload standard on Apply Leave and Submit Claim.
- Every filter popover has the ticket's fields.
- Leave Approvals empty-state copy matches MOVE-3948 exactly.
- Balance drawer has View Change History and no Edit.
- Approve / Reject disabled + tooltip states.
- Confirm stays disabled until a required reason is entered.
- 5 / page (Leave) and 10 / page (Claims).
- Tabs only for approvers.

### 7.2 Other modules

- **Fleet:** rebuild in progress since 26 Nov; remaining swap + open PM questions in §0.1 and `FLEET_KNOWLEDGE.md` §6.3.
- **Live Tracking:** COMPASS conversion of section `39646:74664` not started.
- **AM:** PM questions on MOVE-4458 and MOVE-4451 (`CHANGELOG.md` Open items).
- **Nightly routine:** no Jira connector (§3.3).
- `CHANGELOG.md` has further "Open items" sections per module. Search for "Open item".

---

## 8. How the user wants work done (consolidated standing rules)

All of these come from the user and are binding. Sources: `CLAUDE.md` and `LESSONS_LEARNED.md`.

1. **Figma work means Figma deliverables.**
   - When the user gives a Figma link or says "kerjakan di figma", do the work in Figma, with no code substitute.
   - If the bridge isn't on that file, give a pairing code first and wait.
2. **Learn = write it down.** "pelajari / simpan / ingat" means write it into a repo `.md` in the same turn, then commit and push. Session memory doesn't count.
3. **Every task ends with a lesson** in `LESSONS_LEARNED.md` (dated log row, newest first).
4. **Change notes on every revision round.** **Since 10 Nov 2026 (user): mark every updated frame with a 🟢 prefix in its name, and use a GREEN note** (fill rgb(.9,.97,.92), stroke rgb(.13,.64,.35), plugin data `note=green`), so product can spot updates. The team deleted the earlier yellow notes after reading them, so don't recreate old notes. Yellow-note spec, kept for reference: Put a yellow `📝 Change note` frame directly under every changed or added frame, at y = frame bottom + 24.
   - Style: fill rgb(1, .957, .8), stroke rgb(.98, .68, .08), 2px, radius 10, padding 14/18, width 1440.
   - Text: Inter Semi Bold 20 title, Inter Regular 18 body.
   - Set plugin data `note=1`.
   - If a note already exists, append a dated block to it instead of stacking a second one. Also check for older notes that have no plugin data.
5. **Update flow labels and frame names** to match any change.
6. **End every round with a table** in Indonesian: what was updated, which frame, what changed. Also list comments that were already done and so ignored.
7. **Comments can be stale or on the wrong file.**
   - Check each comment against the current ticket and the current frame.
   - Done already → ignore it and report it.
   - New ticket edit → build it.
   - Valid miss → fix it.
8. **Re-read the tickets every time** (changelog diff, §3.2). Check related screens: a text or field change usually touches the page behind every drawer and modal too (e.g. 20 frames, not 4).
9. **Know what is standard.** House patterns:
   - upload stack = label + `Upload / Button` + "Maximum file size / Accepted file types" + uploaded-file card;
   - filter popovers;
   - page-level CTA in the page header;
   - drawers on a 40% overlay;
   - `{{refer to copy}}` for copy;
   - every filtered table gets a "filter open" frame;
   - every status gets its drawer state.
   If unsure, ask.
10. **"Same as module X" means clone X**, then remove what this context doesn't allow.
11. **Exploration goes in its own section**, with 2–3 variations, a pro/con note on each, and production left unchanged until the user picks.
12. **Save a restore point before bulk edits** and tell the user its title.
13. **Don't build a substitute and offer the real thing "next".** Ask instead.
14. **Every revision is standardised across all frames** that use the element, not just the one commented on.

Reviewer (Daniel) preferences are in `LESSONS_LEARNED.md` → "Review preferences". Examples:
- don't repeat information;
- drop squeezy columns;
- tabs hug their labels when there are only two short tabs;
- CTA outside the tabs;
- show the example state, not just the field.

---

## 9. Playbooks

### 9.1 Figma comment round (most common request)
1. `figma_diagnose`. If needed, `figma_pair_plugin` and give the code.
2. Read the module KB plus the latest tickets (diff since the last round).
3. Triage each comment: done / new edit / valid miss / unclear → ask.
4. Save a restore point.
5. Edit one frame per call, then screenshot and verify.
6. Apply the same change to every related frame.
7. Add change notes; update labels and names.
8. Update the KB section, `CHANGELOG.md` and the lesson; run the checker; commit; push both branches.
9. Report to the user in Indonesian with a table.

### 9.2 Ticket-vs-Figma audit
1. JQL `parent = <EPIC>`. For every ticket updated since the last audit, run the changelog diff.
2. Save the current descriptions (`getJiraIssue`, markdown) and make a requirement checklist.
3. List the section's frames by name (no deep `findAll`).
4. Dump the visible texts per frame, 2–3 frames per call, and check data consistency across frames.
5. Screenshot anything doubtful. Hidden layers inside instances can show up in text dumps (false positives).
6. Report findings grouped as bugs / missing / inconsistent / pending decisions. Fix only after the user agrees, unless the error is your own.

### 9.3 New module from a legacy file (e.g. Fleet)
- Study read-only first and write the KB.
- Send a plan.
- Build on a new page with COMPASS + ATOM components, one flow row at a time, following the `code-to-figma` skill's coverage checklist.

### 9.4 Code change
- Apply ticket edits to code first, then to Figma.
- Follow `CLAUDE.md` verification (§2.2).

---

## 10. Skills in this repo

- `.claude/skills/code-to-figma/SKILL.md`: the user's standard for pushing code or HTML into Figma. Covers:
  - coverage checklist;
  - layout as rows per flow, with captions and arrows;
  - docs and the report.
- `.claude/skills/figma-fidelity/SKILL.md`: checklist for building, editing or auditing against Figma. "Apply pattern X" means a full structural match, not a spacing tweak.

---

## 11. Glossary

| Term | Meaning |
|---|---|
| PD | Personal Dashboard: the employee's own Leave, Claims and Pay Slip area (MOVE-3412). |
| AM | Account Management (MOVE-4449). Replaces the old "staff" module. |
| HR module | The HR-side Leave / Claims modules (HR staff act on employees). Not PD. |
| Approver | An employee listed as someone's leave or claims approver. Only approvers see the "Approvals" tabs in PD. |
| COMPASS | Westpoint's AntD-based web design system. |
| ATOM Business Component | Shared web business components (nav, header, filter bar, tabs). |
| Integral | The mobile apps' design system. |
| Bridge / pairing | The Figma Desktop Bridge plugin connection (§3.1). |
| Restore point | A named Figma version made via `saveVersionHistoryAsync`. |
| `{{refer to copy}}` | Placeholder for copy owned by the Lark copy master list. |
| CR | Change request (ticket prefix, or a "#CR" comment). |
| KIV | "Keep in view": deferred, not to build. |
| MVP2 | Out of current scope. |

---

## 12. End-of-session checklist

- [ ] Figma changes verified by screenshot; change notes added; labels and names updated.
- [ ] Module KB updated (frame ids, decisions, open questions).
- [ ] `CHANGELOG.md` entry (ticket key + why).
- [ ] `LESSONS_LEARNED.md` log row.
- [ ] **This file updated** (status board §6, open items §7, file registry §5).
- [ ] `python3 -I tools/check-knowledge.py` → OK.
- [ ] Commit, then push to both branches.
- [ ] Reply in Indonesian with a summary table.

- 2026-12-22 Typography = UAT: body/AntD fontFamily now `"Helvetica Neue", Helvetica, Arial, sans-serif` (src/theme.ts, src/index.css; Storybook shares theme.ts). Quotation title 32->30px. Measured 1440x1024: titles 30px x266 y111 on Staff/Customer/Fleet/Trips/Quotation/Leave; rows Staff 78, Customer 72, Fleet 78, Trips 77 (was 93), Quotation 70, Leave 75 (UAT 71 — content-driven, not forced). Open: tables inside padded cards on Staff/Customer/Fleet/Trips/Leave sit at x282 w1126 vs UAT x266 w1158 (per-module layout, not changed). Smoke 29 modules 0 errors.

- 22 Dec 2026 · C1–C7 own detail pages (drawerux4 CPage): same StoryHeader (page mode, tinted band), same chips, same Body in page mode, so section order, devices (cycle grid, problem lines, next-changes, next-run card, week strip x2, ticket, status band, C5 two columns) and labels match the drawer; page adds all periods incl. Passed with grids, all Blackout Days, Public Holiday, drivers with plate/fleet owner/phone, Route Details, Future Edits, Additional Information + View Change History; empty fields '-'. Roast fixes: problem lines untinted in C (icon + text + link), drivers chip added to C1 and C6, C5 future-edit note one line with ellipsis. E1–E4 pages already share Sections() with their drawers (same order); unchanged. Test: scratchpad dx/px.mjs (44 flows, 0 fails).
