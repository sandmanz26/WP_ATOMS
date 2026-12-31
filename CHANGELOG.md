# Changelog

All notable changes to this repository. Format loosely follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/); versions follow
[Semantic Versioning](https://semver.org/) (pre-1.0, so new features bump the
minor).

> **Maintenance rule:** every change that ships gets an entry here in the same
> commit that makes the change. Where a change comes from a Jira ticket, cite the
> ticket key; where it comes from review feedback or a judgment call, say so —
> the point is that the *why* survives, not just the *what*.

---

### 31 Dec 2026: Sample dates of Trips and Fleet are locked

- User: "Kunci tanggalnya". The samples counted from today, so the app moved away from Figma every day. "Now" in Trips and Fleet is `sampleNow()` in `src/sampleDay.ts`: 31 Dec 2026, 3:45 PM, running on from when the app is opened so new edits stay in order.
- Every `dayjs()` in `src/components/trips` and `src/components/fleet` uses it, so "8 days left" and "Next run" stay too. Checked with the browser clock on 20 Mar 2027: listing, drawer, details page and create page read the same.
- Not changed: the date picker of Ant Design still marks the real day.

### 31 Dec 2026: Figma full screens equal the app

- User asked for a careful check of page "Full screens" (file "ATOM 3.0 DS", before "Untitled") against the app. All 12 screens were measured (text, position, size, weight, colour) and compared by eye for icons, lines and heights.
- Fixed in Figma: Incidents details page (old data and layout), Contract details page (second fact "Price Type", column widths, dates), Contract drawer Trips columns, Trips drawer dates, Trips details people gap, Incidents row order, open "Sales" menu, page background, timeline line, chevron of the Edit button. Shared masters were edited, so Implementation follows.
- Different on purpose: fictional names, plates and e-mail. Left as is: up to 3 px in the listing date filter and the summary card bars (steps of the component).

### 31 Dec 2026: Route panel header, button for two stops, variation cards show every case
- User: the header of the route side panel must be the drawer's own header, sticky and with the close button in the same place. App: `RoutePanel` in `drawermix/routes.tsx` uses the shared `Head`, `Shell` and `LinkBar`. Figma: `Route / Route Panel` is a set with `Scrolled=No` and `Scrolled=Yes`, built from the shared drawer headers.
- User: "bukankah disini harusnya ada button ya?" "View Route Details" now also shows for a route with two stops (app `hasStops` instead of `hasMore`, Figma S11 and the Route Details sheet). The card leaves out pax, kind of point, address and waiting time, so hiding the button hid data. No button without a route or stops, or when all stops are already on the page.
- User: the cards must show such cases. On the Figma page "Section variations" a card shows the normal case first, then every case that changes what is visible, with a label and one line that says when; a case shown elsewhere is referred to by its code.
- Restore points "Before route panel header (31 Dec 2026)" and "Before variation cards show every case (31 Dec 2026)".

### 31 Dec 2026: Color guideline shows the colors we use
- User: ATOM already has a color system, so the guidance must show which colors we use, based on the Ant Design system.
- Figma page "Color guideline": "Colors by role" is now "Colors we use", with ATOM token, Ant Design color, value, use and a real example per row; new group Icon, and rows for the open menu group and the user picture. Palettes mark the used steps with "Used". Colors were read from 12 Figma screens and from the app.

### 31 Dec 2026: Figma Fleet matches the app
- User: "harus sama persis dengan vibe coding ... figma harus ikut vibe coding". Figma page, drawer and listing of Fleet were compared with the app on the same vehicle and the same sample (`?data=...`), by text, position and color. App unchanged.
- Changed in the shared Figma parts, so Trips, Incidents and Customer Contract follow too: larger table icons, bolder ticks and crosses, larger dots in the split button (radius 4, Trips 6), table text gray-13, text 1 px up, people columns 16 apart, single space in alerts, side navigation and top bar colors, listing lines gray-4 and second line gray-9.
- Listing toolbar has a new variant `Size=Compact` (`65:800115`) for Incidents, Customer Contract and Fleet; Trips keeps `Default`.
- Fleet states corrected: Rejected and Sub-con vehicle had content the app does not show; drawer dates moved one day.
- Kept different on purpose: staff, vehicle and company names in Figma are fictional.

### 31 Dec 2026: Figma page "Color guideline"

User: "tambahkan 1 page lagi di documentation untuk color guideline". New page in Figma "Untitled" (`60:796383`): how to choose, colors by role, status and alerts, palettes, contrast, do and avoid. Swatches use the COMPASS color variables; gray-6 to gray-12 and colorErrorBg are plain values.
Roles follow the app (LOCKED table look, detailmix). Open: some Figma parts still differ from it, see FIGMA_SECTION_COMPONENTS.md.

### 31 Dec 2026: Incident drawer without the "Action(s) Taken: Pending" alert

User: "sejak kapan ada tanda action harusnya tidak ada lho, di vibe dan figma di clean ya tolong". The line was our own addition of 24 Dec 2026 (redesign of the Incident drawer), not from UAT or a ticket.
- App: alert gone in every look and design, and its choice under Customize, Alerts. The value stays in Penalties as Final Actions. The line "on the details page" now names Penalties for a pending outcome too.
- Figma "Untitled": removed from the Incident drawers, Full screens and Implementation; examples of the Alert Card use "Not filled in" and "No driver".

### 31 Dec 2026: Figma listings of Incidents, Customer Contract and Fleet

User: "Buat listing-nya". Figma "Untitled" only, no app code changed.
- Three sections on page Screen, each Normal and with the table scrolled to the end, taken from the app at 1440 (columns, widths, cards, buttons, status colours). Names of people are fictional.
- The listing stands behind the drawer on Full screens, has its own column there, and a Listing column in Implementation; new variation L10.
- One table for all modules: the shared listing parts got slots and a Custom view instead of a component per module. Trips keeps its look.
- Figma's listing header was still blue-1; it now follows the app's locked colours (header gray-2, text gray-13, second line gray-9).
- Known differences: search and date fields keep the widths of the Trips toolbar (222 and 260, app 192 and 250). The share bar uses the nearest of six steps.
- Open: filter popover, No data and row hover are drawn for Trips only.

### 31 Dec 2026: Figma pages for components, section variations and full screens

- User request, in Figma "Untitled": page Components (all main components with documentation, for designers), page Section variations (by variation, with codes, for developers and product managers; section Implementation per module), page Full screens (1440 wide).
- Full pages for Incidents and Customer Contract details are new; they did not exist as screens. Contract page header now has Edit as a menu, as in the app.
- "One section for full screen" was read as one page with one section that holds the full screens.
- Listings of Incidents, Customer Contract and Fleet: done, see the entry above.

### 31 Dec 2026: Same formats and wording in all modules

- User approved eight rows of `CONSISTENCY_SCAN.md` ("Samakan"), changed in the app and in Figma "Untitled" (components, screens, guideline sheets).
- "14 Dec 2026, 6:45 AM"; "Not filled in" for fields and "No …" for lists; "-" for empty fields on the Incidents page; grey dates in Additional Information; buttons and links 13; "Total: $ …", "4 files" 12 grey; discount and surcharge reasons regular; labels 12 in the small theme, also in Notes for the driver.
- Shared formats live in `detailmix/wording.ts`. UAT look: no difference in text, size or colour on the screens compared.
- Open: contract price, amount format, Incidents field names, Created By / Added By. Restore point "Before same formats (31 Dec 2026)".

### 31 Dec 2026: Figma section components made atomic

- User: one flexible set, not one component per module. File "Untitled", page "Section components": one Drawer Header, Page Header, Scrolled Header, Key Facts, Section Card, Table and Row, Alert Card, Menu and Dialog for all modules; the number of items comes from slots. Schedule, timeline and route parts stay apart because no other section has them. Modules only keep a section order.
- "Start" and "End" are gone from the route in Figma too, same as the app.
- Tested with long text, one and many items. Restore point "Before atomic structure (31 Dec 2026)". Ids and open points in `FIGMA_SECTION_COMPONENTS.md`.

### 31 Dec 2026: Service & Maintenance, drawer and mix and match

- New drawer and a mix and match for drawer and details page, on the shared theme. UAT stays as it was. Options, files and open points: `SERVICE_MAINTENANCE_KNOWLEDGE.md`.
- Scan of the four other modules' Defaults: 12 differences, nothing changed yet, `CONSISTENCY_SCAN.md`.

### 31 Dec 2026: Incidents, looks for the Manage Taxi Claims popup

- Seven new looks and six smaller choices, in a panel that appears with the popup. "As now" stays the default. Reasons in `INCIDENT_KNOWLEDGE.md`.

### 31 Dec 2026: Route stops without the words Start and End

- User: "buang start dan end". The timelines of the first and last stop show kind and address only; the dots, the order and the times say which is which. Looks that use the words as a label (boxes, fields, table, Label above) keep them. Figma follows, see `FIGMA_APP_SYNC.md`.

### 31 Dec 2026: Trips, schedules in date order

- Tabs Upcoming and Passed: the first recorded schedule stood on top of the sorted rest. `mainSchedule` (`trips/view.tsx`) now takes the current schedule, else the nearest upcoming one, else the latest passed one. Upcoming is nearest first, Passed latest first. The same rule picks the schedule in the drawer and short views of a trip without a current schedule. Figma "Untitled" and its Schedule guideline follow. User approved.

### 31 Dec 2026: Figma "Untitled", guidelines per section and one set of table cells

- 31 guideline sheets beside the section components: purpose, anatomy, padding and sizes, empty and other states, content rules. Drawer and details page tables now use the same cells and rows. Components were corrected to the app where the sheets showed a difference. No app code changed.
- Ids, sheets and what product still has to decide: `FIGMA_SECTION_COMPONENTS.md`.

### 31 Dec 2026: Figma "Untitled", section components on a page of their own

- Page "Section components" `32:39814`: parts shared by drawer and details page, drawer sections, details page sections with their tables, for Trips, Fleet, Customer Contract and Incident. Existing masters were updated to the app's Default, moved and grouped by function; duplicates per module were merged. New: Customer Contract and Incident details page sections, shared table parts, route panel. No app code changed.
- Grouping rule, ids and open points: `FIGMA_SECTION_COMPONENTS.md`.

### 31 Dec 2026: Trips, new Default for the Trip Details page (user: "simpan ini seagai default. trip detail")

- From the pasted configuration. Two things differ from the Default before: the route card has a line between the route and its start and end (`routeAs: 'rule'`), and a button opens the full route in a side panel (`full: 'side'`). Schedule Preview stays "Calendar".
- Default 2 and the Trips drawer are unchanged.

### 31 Dec 2026: Trips, looks for the Schedule Preview dialog (user: "buatkan beberapa variant untuk ini")

- Trip Details page, Customize, group "Schedule Preview": Calendar (as it was, still used by Default and Default 2), Calendar even rows, Calendar with driver list, Calendar days joined, List by date, Row per driver, One week, Three months. Extra choices: Shown per day, Color of the days (blue-1 or per driver), Choose the month with (pickers or arrows).
- Why: in the calendar a long name takes four lines and stretches the month, the fleet owner is cut off, a blackout has no reason and a day without a driver hardly shows. The new looks show the blackout reason, mark "No driver" and count the days.
- The design panel stands above this dialog, so looks can be compared while it is open.
- The dialog on the create and edit form keeps the calendar. Code: `trips/drawermix/preview.tsx`, `preview.css`.

### 31 Dec 2026: Default theme with a white header and blue-9 titles; Trips drawer without the "No Driver Assigned" alert

User sent the theme and the Trips drawer configuration ("simpan ini"). Compared with the Default, four things differ: Background Light (was Light fade down), Color gray-1 (was geekblue-1), Title color blue-9 (was geekblue-9), for all modules; and in the Trips drawer the alert No Driver Assigned is off. This answers the open question about that list in the Trips drawer Default. Default 2 is unchanged.

### 31 Dec 2026: Theme colours, chosen from the Ant Design palette

User, on the theme panel: "warna ini juga sama, ambil dari ant design system tolong". Color, Title color and Row color are now the same dropdown as the table text colours. "Label and value" (one list of 12 pairs) became two dropdowns, Label color and Value color; the colour one has is blocked for the other, so they never match.

- Fills (Color, Row color) offer the light steps only, 1 to 3 and gray-1 to gray-5: text and status chips stand on them, and the dark header is a look the user removed. The deeper shade, second colour, lines and marks follow from the chosen step (`shadesOf` in `src/antPalette.ts`).
- Row fill now also works with white and the soft colours. "Light" is the plain colour; with blue it no longer colours the labels ("Colored labels" does).
- Shuffle takes a few colours that go together, not the whole palette.
- Old names in links and saved designs (`geekblue`, `navy`, `softblue`, `grey-blue`) are read as before (`NAMED`, `pairOf` in `detailmix/parts.ts`). Checked: computed colours of 12 screens, with Default, Default 2 and older links, are identical before and after.

### 31 Dec 2026: Listing tables, new Default: gray header and darker text

User sent the configuration "untuk color table". The locked look of the listing tables of every module (`LOCKED` in `trips/tables/mix.ts`) now has header gray-2 (was blue-1), text and first line gray-13, second line gray-9. The rest, the highlight cards, pagination and breadcrumb were already this. Tables inside drawers and details pages of Default follow ("Same as main table"); Default 2 keeps Inset. `table=default` links show the new look.

### 31 Dec 2026: Table text colours, a dropdown with the whole Ant Design palette

User: "daripada begitu mending bisa ada dropdown color yang diambil dari ant saja". Text color and the first and second line's color on the Table tab are now dropdowns (`trips/ColorRow.tsx`) with Ant Design's text colours, gray-1 to gray-13 and the ten steps of twelve hues, read from Ant Design's tokens (`src/antPalette.ts`). The list shows the name of the colour under the pointer, says when its contrast on white is below 4.5:1, and stays open to compare. "Original" beside it takes the choice back. Links made with the first five names keep working. Defaults unchanged.

### 31 Dec 2026: Listing tables, colours of the cell text and of cells with two lines

User, on the Fleet listing: "color ini juga harus ada variant nya atau configuration nya. apalagi 2 line". The Table tab has five new rows after "Sort icon": Text color; for cells with two lines the first line's color and weight, and the second line's color and size. Colours are Ant steps (colorText, gray-9, gray-8, blue-8, geekblue-8; gray-7 for the second line only, 3.5:1 on white, below the 4.5:1 for small text). All start at "Original", so the locked Default and UAT look are unchanged. Tags, links and warnings keep their colour. Tables inside drawers and details pages follow with "Same as main table". Also fixed: on the Trips listing the panel did not mark the chosen options, because its hidden twin used the same radio names.

### 31 Dec 2026: UAT's own colours replaced by Ant Design ones

User decided "Ganti ke Ant Design" for the shell too. A deliberate difference from UAT, in every module: page background `#f5f7f9` to gray-3 `#f5f5f5`; navigation, breadcrumb and body text (`#051d39`, `rgba(37, 42, 49, .88)`) to `colorText`; muted text `#697d95` to gray-8 `#595959`; table header `#f2f2f2` to gray-3; small greys to the nearest gray step. `uatTheme.ts` keeps UAT's sizes. Not changed: flags, map colours, Live Tracking, Roster, the Leave and driver app screens, earlier explorations, and the Storybook copies of UAT.

### 31 Dec 2026: Colour names in the panels are Ant Design's own

User: "di ant design system sudah ada color naming nya kan pastikan gunakan itu saja". Options are now named by palette and step (`gray-8, blue-8`, `geekblue-1`, `gray-2`), `colorText` for the main text colour, and only the palette (`blue`, `geekblue`, `gray`, `orange`) where a choice uses several steps. Names of finished designs ("Grey top") stay, they are no colours to pick. Stored choices and links are unchanged. Values: every fixed colour in the drawers, details pages and table styles is an Ant palette step; replaced were the status pills of the table styles (green-1/green-8, blue-1, orange-1) and four mixed tints ("Fade down" now starts at step 2, title bars use step 1, "Two colors" uses the second palette's step 2, row borders step 3). Left as UAT at first, replaced the same day (entry above): page background `#f5f7f9`, navigation `#051d39` and `#697d95`.

### 31 Dec 2026: Theme Default, tables inside drawers and details pages look like the main table

User pasted a theme config as an update. Compared with Default, only "Table style" differs: "Same as main table" in place of "Soft card" (`DEFAULT_MIX.table: 'main'`). It applies to every module. Default 2 is unchanged.

### 31 Dec 2026: Fleet details page, new Default from the user's config

User pasted a Fleet details page config ("gunakan ini untuk fleet"). Default page only: Basic Information in the wide column with 3 fields per row, In-Vehicle Equipment as "Table, tick per status" with icons in the narrow column, status and approval only in Additional Information (no reason under the title), expiry dates in one section. Map "Basic Information first"; the earlier one stays as "As Trips and Customer Contract". "Status and approval" is now the page's own choice, so the drawer keeps its reason under the title. The drawer and Default 2 are unchanged (their copied configs are identical before and after). The copied bento map also names the Not Valid box when it is empty.

### 31 Dec 2026: Fleet, In-Vehicle Equipment follows what the form can save

User, with the CCTV question of the form: "kamu harus pertimbangkan input in juga". The ICCID number is asked only after "Yes" to CCTV and is optional, so a vehicle can have CCTV without it. The detail then left it out silently; it now reads "ICCID Number: Not filled in" (all designs), and it counts as an optional open item in the pending list. With "No" to CCTV no number is shown. In "Table, tick per status" the "Not in place" column has a cross instead of a red tick. New sample cases: `noSim`, `saidNo`.

### 31 Dec 2026: Fleet, the fire extinguisher stands in In-Vehicle Equipment again

User: with the dates in a section of their own, the fire extinguisher was only under Expiry Dates, "user akan bingung dong ini dimana karena itu bagian dari vehicle equipment". The MOVE-125 tickets also place its expiry date "under in-vehicle equipment". It is now a row there too, in every look; in a checklist it has a tick while valid, a cross with "Expired" after its date, "Not filled in" without one. Option "Fire Extinguisher in the equipment": With its expiry date (all designs), Valid or expired, Only in Expiry Dates. Expiry Dates keeps its row.

### 31 Dec 2026: Search in the design panel looks in the open tab only

User: "ketika search itu search per tab item bukan global". The tabs stay in view while searching; the words stay when another tab is opened. With no hit, a link searches in the other tab. Same for the table panel of the listings (`trips/mixui.tsx`).

### 31 Dec 2026: One place for the tables of every module in Theme

User: "saya butuh tempat configure global untuk table inside drawer dan detail". The options were there, in the middle of Theme > Sections. Now Theme has a group "Tables in drawers and details pages", second after Header: Table style (was "Tables inside"), Table radius, Columns, Fixed columns, Pages. The rows beside each table under Customize are the same choices. No default changed.

### 31 Dec 2026: Default of the contract details page updated (user's configuration)

Changed: Discount and Surcharge "Reason below" (was Reason first), Sub-total row Hidden (was lump sum only), Fields per row 2 in Basic Information and 3 in Customer Details. The bento map and the rest were the same. Default 2 and the drawer unchanged. Note: the product list and MOVE-2593 ask for the sub-total row; it can still be switched on.

### 31 Dec 2026: Fields per row in every module

User: "Pasang di semua". Customize has "Fields per row" (Automatic, 1 to 4), drawer and details page each on their own: Trips (Trip Details), Incidents (Basic Information, Penalties), Fleet (Basic Information, Certificates and expiry dates, In-Vehicle Equipment, Specifications, Financial Data) and the contract drawer (Basic Information, Customer Details). A row shows only while its section is made of fields. Automatic everywhere, so no default changed. Code: `detailmix/PerRow.tsx`, `PER_ROW` in `parts.ts`.

### 31 Dec 2026: Fields per row on the contract page

User, with the Default page and Customer Details in four columns: "harusnya ada opsi jumlah row nya sama seperti yang sudah kita buat sebelumnya". Read as the number next to each other, like "Schedules per row" of Trips. Customize has "Fields per row" (Automatic, 1 to 4) under Basic Information, Customer Details and Payment Details, each on its own, for the looks Fields and As Basic Information. A last field alone, and Contract Remarks, take the whole row. In a box too narrow for the number, as many as fit. Automatic stays in both defaults.

### 31 Dec 2026: "Not filled in" line on the contract page can be hidden, and is in the Default

User asked why it is below Additional Information. It named every empty field of the contract; Contract Group stood there twice, as "-" in Basic Information too. Customize > Additional Information > "Not filled in, line below": Hidden (Default) or Shown (Default 2). Shown, it no longer repeats what Basic Information shows. Source Quotation is always in it: the app has no data for that field.

### 31 Dec 2026: Discount and Surcharge section: the reasons only

User: "discount and surcharge km salah konsep, angka tetap yang dipisahkan cuman reason saja". The amounts stay in Price Summary; the section has Reason for Discount and Reason for Surcharge, in both defaults. "Amount in it" can still be switched on. No section when neither has a reason. The reason is a value here, so it is bold in every look.

### 31 Dec 2026: Total price beside the title Trips (contracts)

User: "harusnya di trip bagian section itu isinya adalah total price nya". "Text beside Trips" has Total price and Number and total price, drawer and page. The details page of the Default shows the total, like Other Charges; the drawer keeps None as in the user's configuration. Same amount as Trips in Price Summary; nothing when no trip has a price. Default 2 unchanged.

### 31 Dec 2026: Default theme updated again (user's configuration, sent from the contract drawer)

`DEFAULT_MIX`: Tables inside Soft card (was Same as main table), Table radius inside 12, "Also on the details page" Hidden. Every module, drawer and page. The contract drawer's own content was the same already. Default 2 unchanged. This replaces the user's earlier choice "Same as main table" for the inner tables of the Default.

### 31 Dec 2026: "Also on the details page" has nine looks and is easy to find

User: "saya sudah minta untuk ada variant nya kenapa tidak ada". It had Shown and Hidden only, inside Theme > Sections. Now a group of its own in Theme (drawers) and a row in Customize > Additional Information: Text (default), Hidden, Links to the page, Tags, List, List in two columns, In a card, Number with names on click, Button to the page. Links and button open the details page (`detailmix/Also.tsx`). The contract drawer also names Discount and Surcharge there. Both defaults unchanged.

### 31 Dec 2026: New Default for the details pages, and for Customer Contract (user's configuration)

User: "ini untuk km update detail page template style, dan km update untuk customer contract ya dengan configuration di atas".
- **Theme, every module** (`DEFAULT_MIX`): Header font size 24, Subtitle in header Hidden, Problems List on top (was Off), Columns in tables All columns, Fixed columns First and last, Side space while scrolling As the boxes. The rest was the same already. It is one theme, so the drawers of the Default change too.
- **Customer Contract page** (`starts.default` in `conmix/mix.ts`): Customer Details and Payment Details As Basic Information, Price Summary Total in a band, Discount and Surcharge Reason first, Text beside Charges Total. Bento map: Trips, Customer Details, Other Charges, Price Change History 8/12; Basic Information, Price Summary, Payment Details, Discount and Surcharge, Additional Information 4/12; Contract Remarks 12/12.
- Default 2 unchanged.
- Fixed: with fixed columns the frame of a table had gaps in its lower corners.

### 31 Dec 2026: Additional Information has two columns in a narrow card in every module

User, on the contract page: "saya kan sudah minta harus bisa 2 column kok tiba tiba hilang". The rule of 30 Dec asked for the width of a container that only the Fleet page has, so a contract fell back to one column at 350 px. The grid now answers to its own width (`.dm-rec dl` in `detailmix.css`), two columns from about 270 px, for every look that uses it. "Side by side" of Discount and Surcharge stays side by side in a narrow card too.

### 31 Dec 2026: Reason for Discount and Reason for Surcharge, checked against the tickets

User: read the contract tickets on other charges and the discount and surcharge reasons (MOVE-2581, MOVE-2590, MOVE-2593).
- Price Change History, Edit Made: a discount or surcharge now says its own reason next to the amount, "-" when none (MOVE-2590). It was the amount only, as on UAT. The table of the UAT style is unchanged.
- Edit Price: changing only the reason is a price change too and gets a row (MOVE-2590). It was saved without one.
- "Before" and the difference compare a discount with the discount before it, whatever its reason.
- Section Discount and Surcharge, look "As Basic Information": the ticket's labels, Discount Amount and Surcharge Amount.
- Not changed, asked: MOVE-2593 wants a sub-total under Trips and Other Charges for every contract; the product list says lump sum. The page part `subRow` has both.

### 31 Dec 2026: Header font size and Subtitle stand first in Theme > Header

The user could not find them: they were far down under "Title row" and called "Title size". Now "Header font size", "Subtitle in header" (both first in Theme > Header) and "Section title font size". Options, addresses and defaults unchanged.

### 31 Dec 2026: Customer contract details page, Discount and Surcharge in a section of their own

Product list: "Keep a separate discount and surcharge container on the customer contract details page to display the reasons for any discounts or surcharges."
- New section "Discount and Surcharge" (`conmix/adjust.tsx`), after Price Summary in every arrangement; its own box in the bento map. Shows only when the contract has a discount or a surcharge, and only the one it has. No reason: "-".
- Nine looks: Reason below (default), As Basic Information, Label rows, Side by side, Cards, With icon, Reason first, Table, Sentence. "Amount in it": Shown or Hidden, reason only. The section can be hidden under Sections.
- On in both defaults, because product asks for it. Price Summary stays without text under its lines (user, 29 Dec 2026).
- Sample "Discount and surcharge" has real reasons instead of a driver note.

### 30 Dec 2026: Bold values everywhere, title sizes, pages in tables, more Price Summary looks, sub-total rows

User requests; the sub-total rows come from the product list ("Add subtotal rows to the trips and other charges tables on the customer contract details page when applicable for lump sum contracts") and MOVE-2593.
- **Values:** the details section made its values bold, the plain grid and label rows (Customer Details, Payment Details, Additional Information) had no weight at all. One rule now, `detailmix/values.css`, for every module. Written text (remarks) and table cells stay regular; Typography "Light" and "Bold labels" still make all values regular.
- **Theme > Title row > Title size** and **Theme > Section title > Section title size** (`titleSize`, `secSize`, `titlesize.css`). "As now" in both defaults.
- **Theme > Sections > Pages in tables** (`tabPage`, `detailmix/rows.tsx`): Show more button (as it was), Load more, All rows, Inside the table, On the right, Centered, Previous and next, Page and size picker, With go to page. Also beside every table under Customize. Only tables, never the same rows drawn as cards or lines. MOVE-2593 says "No pagination, show full table data" for Trips and Other Charges: that is "All rows".
- **Price Summary:** nine more looks (Dotted receipt, Total in a band, Two columns, Total beside, Added and taken off, Running total, Divided bar, Sentence, Total with lines on click).
- **Sub-total row** (page part `subRow`, `conmix/subtotal.tsx`): Lump sum contracts (default), Every contract, Hidden. New sample "Lump sum".

### Subtitle and "Also on the details page" can be hidden; colours from the Ant Design palette (30 Dec 2026, user request)

- **Theme > Title row > Subtitle: Shown / Hidden**, drawer and details page, all modules. Hidden, the fact moves into a section: Contract Title in Basic Information, vehicle type or driver of Fleet back in the row or Basic Information, category and offence of Incidents in Category and Offence Details, and the title, company name, linked routes and validity in the quick-view drawers. The Fleet reason and the "Cancelled on" line stay. Trips has no subtitle.
- **Theme > Sections > Also on the details page: Shown / Hidden**, drawers only, no gap left when hidden. "See full details" stays.
- Both are new last parts of the address (`subAt`, `also`), Shown in Default and Default 2.
- **Colours.** Off-palette colours of the listing tables, design panel, X1 table and a few drawer parts replaced by the nearest Ant Design step. Listing header tint `#eef5ff`/`#33507f`/`#d9e7fd`/`#9db7de` is now blue-1, blue-9, blue-3, blue-4, the same as tables inside sections. Blue header `#1668dc` is blue-7 `#0958d9`, navy `#27324d` is blue-10 `#001d66`, `#003a8c` is blue-9 `#002c8c`; bluish greys are the neutral steps, blue-black shadows are black.
- Left on purpose: UAT shell and page background (`layout/shell.css`, `uat/uat.css`, `uatTheme.ts`, `#f5f7f9`), the listing's own status pills (`.sc-pill`), Live Tracking and Roster effects in `index.css`, and modules outside the mix design (Leave, Invoice, Driver Leave).

### 30 Dec 2026: Fleet details page, the rejection as one field
- Product request: "Combine the rejection details into a single field in the additional information container on the fleet details page, consolidating the rejected user, date, and reason for rejection". New page part `oneWhy`, "Rejection details", with seven looks: reason first, name first, two columns, one sentence, icon, soft box, border. The field takes the whole row, Last Updated and Created stand side by side below it. A suspension and a deactivation follow. Default unchanged (`onefield.tsx`).

### 30 Dec 2026: Fixed columns in every table: first, last, or both
- User: "setiap table baik di listing, detail page atau drawer tambahkan variant untuk fix first column, fix last column, fix first and last". Listings: "Freeze" is now "Fixed columns" in the table panel, with First column, Last column, First and last column beside the two that were there; it replaces what a module fixed itself (`pinEnds`, `usePinned` in `LookTable.tsx`). Drawers and details pages: theme part `tabFix`, "Fixed columns in tables", also beside the table choices in Customize; picking one also shows all columns, since only a table that scrolls needs it (`allcols.css`). Both Defaults unchanged. Tables in the quick-view drawers follow "Columns in tables" too.

### 30 Dec 2026: Fleet, eight more looks for the reason under the title
- User: "saya mau ada variant 2 column" and "butuh variant lebih lagi untuk rejected yang sekarang kurang bagus". New in "Reason under the title": Two columns (reason and who; beside the chips; in a white box), Reason first (larger), Reason only, Reason then who and when, As a comment, Small table. They leave out the status name, which the chip already says; with two reasons each says which it is. Drawer and page; both Defaults unchanged. `reason.tsx`.

### 30 Dec 2026: Additional Information keeps two columns in a narrow card (all modules)
- User, on the Fleet details page: "ini harusnya bisa 2 column". The looks "Name, then date" (Default) and "Date, then name" fell to one column in a 4-wide column; between 280 and 440 px they now keep two. A reason still takes the whole row. Other looks, Default 2 and wide cards unchanged. Rule in `detailmix.css`.

### Figma: Fleet drawer, Fleet details page, Trips sections as components (user, 30 Dec 2026)

User: "tolong tambahkan fleet drawer, fleet detail ke untitled … pastikan yang trip juga sudah ada bisnis component nya … element basic gunakan dari atom compass".

- File "Untitled": Fleet drawer (17 frames, dialogs included) and Fleet details page (10 frames), one component per section and one Body each, so a new structure is one edit.
- Trips drawer, details page and listing got the section and Body components they lacked; the look did not change.
- Basic elements are COMPASS, except those that did not load: text field, file and clock icons, breadcrumb (`FLEET_KNOWLEDGE.md`). No app code changed.

### Fleet: In-Vehicle Equipment in the narrow column (user, 30 Dec 2026)

- User: "pertimbangkan untuk vehicle equipment jika ditaruh di row kecil". The looks in cells (checklist in two columns, with boxes, ticks in columns, icons in columns) fell back to one column there; they now keep two. The ICCID number is too long for a cell: it stands with the On-board Unit Number, and with icons the CCTV takes a whole row.

### Fleet: icons for In-Vehicle Equipment (user, 30 Dec 2026)

- Option `equipIcon`: none, beside the name, in a soft tile. Works with the table, the tiles and every checklist and tick look. New look `icons`: icon, label and value in columns. The icon says what the item is, the tick its status. Defaults unchanged. Code: `fleetmix/item.tsx`.

### Fleet: plain ticks for In-Vehicle Equipment (user, 30 Dec 2026)

- User: "in vehicle tambahkan variant untuk check tick". New looks: table with tick and word, table with tick only, table with a tick per status, ticks in columns. What is not in place always keeps its word. "In place" and "Not in place" are our words. Defaults unchanged.

### Fleet: Financial Data in 3 columns (user, 30 Dec 2026)

- New look `three` of `finance`, drawer and page; 2 columns in a narrow place. Defaults unchanged.

### Fleet details page: the user's Default (user, 30 Dec 2026)

- From the pasted configuration, page only: fleet owners one per line, phone numbers below the name, a tag on every date (no time left), In-Vehicle Equipment and Images & Documents as tables. The rest was already Default. Updated the same day: no time ago at Registration Date, the reason under the title with an icon, no country flag (new option `flag`).
- Fleet owners, phone numbers, tag, equipment, time ago, the look of the reason and the flag are now the page's own choice (`HERE` in `fleetmix/mix.ts`), so the drawer's Default did not change. In other designs the page still follows the drawer. The Figma page frames still show the earlier Default.

### Fleet header: looks for the reason of a status (user, 30 Dec 2026)

User: "remark itu harus ada variasi karena sekarang too plain", with the header lines "Suspended: …" and "Rejected: …" in the screenshot.

- `whyLook`, drawer and page: plain text (as before), label beside, label above, side by side, with an icon, soft colour, in a border, with who and when. `whyLong`: three lines, two lines with show more, in full. Code: `fleetmix/reason.tsx`.
- Defaults unchanged. A grey box was tried and dropped: it blended with the header.

### Fleet details page: a "Pending" section (user, 30 Dec 2026)

User: "di detail page saya mau ada section additional … menambahkan informasi yang not done, atau yang pending". Read as the Fleet page; the user has not named it.

- New page option `pend` with nine looks: one line each, columns, by section, table, cards, names only, with progress, progress per section, done ones on click. Off by default, so no default changed.
- `pendWhat`: what is marked Pending, also what is missing for approval (start value, from `FLEET_JIRA_RULES.md` chapter 3), or every empty field.
- It only adds: the usual sections keep their fields. It hides when nothing is open and on a deactivated vehicle, and leaves out what "Not valid only" already lists. Code: `fleetmix/pending.tsx`.

### Every listing drawer in the new style, Fleet drawer actions, equipment checklist (user, 30 Dec 2026)

User: "saya mau ada variant berupa section style baru untuk checklist … update all drawer yang kita punya dengan style yang baru … jika di detail ada action itu juga harus ditambahkan".

- **All drawers opened from a listing use the theme.** The 17 that still had the original look are Customer, Quotation, Staff, Employees, Routes, Route Point, Sub-contractors, Sub-contractor Contracts, Drivers, Fleet and Payments, Driver App Accounts, Account Management, Leave Type, Leave Application, Leave Balance and HR Claims (own and HR). They share one frame, so the work is in `detailmix/Quick.tsx`, used by `DetailDrawer`, `DetailSection` and `DetailGrid` of `uat/`. A module only passes `facts` (header row), `said` (what the header tells) and `also` (what only the details page has).
- "… On" and "… By" become one entry; tables show the first rows with a button for the rest. Labels are UAT's. `style=uat` shows the original drawer. Forms and history drawers pass `plain` and keep their look.
- Without a header row (Default 2) the facts no section repeats stay in the drawer: contract price, route summary, linked routes, leave balance (`useHeadRow`).
- Staff: Suspend Staff and Reset Password moved from the body to the Actions menu. Quotation: Other Charges are named in the last line and stand on the details page.
- **Fleet drawer has the page's Edit and Actions**, with the same dialogs; the list follows a change. This replaces the 29 Dec decision "Samakan dengan UAT" for this drawer.
- **In-Vehicle Equipment has seven checklist looks** (two columns, one per line, boxes, open ones first, progress, table, one line), in the drawer and on the page, and "Bus Check" can join the list. Both defaults are unchanged.
- The route map fits its points again after the drawer has slid in.

### Customer Contract drawer in Figma (user, 30 Dec 2026)

- 20 states of the Default drawer in "Untitled", section `23:54844`, each compared in height with the app. Every section is a component, and one `Contract / Body` holds their order, because the user expects structure changes: a new order is one edit. No app code changed.

### Fleet drawer and details page, Default: the pattern of Trips and Customer Contract (user, 30 Dec 2026)

User: "km sudah tau pattern yang akan kita pakai jadi kamu bisa sesuaikan lagi yang fleet detail … termasuk juga fleet drawer". **The pattern:** a drawer is short (identity in a few fields, the main table, Additional Information, then "Also on the details page: …"); a page has a wide column with the tables people work with and a narrow one that starts with Basic Information and ends with Additional Information.

- **Page:** map `HOUSE` in `fleetmix/mix.ts`: 8 = Expiry Dates, In-Vehicle Equipment, Financial Data, Images & Documents; 4 = Basic Information, Specifications, Additional Information. `Not Valid`, when on, on top. This replaces the bento by rows made earlier the same day.
- **Drawer:** Basic Information short (`basic: 'brief'`: Fleet Owner, Chassis Number, Vehicle Type, Bus Check, Remarks; Driver and Passenger Capacity when the header does not say them), Expiry Dates, In-Vehicle Equipment, Additional Information. Diesel tag, carpark, registration, Specifications, Financial Data and files are named in the last line and stand on the page, which shows every field.
- **Expiry Dates:** every date in one table, soonest first, with time left, on both. They stood in four sections.
- New options: `basic` "Main fields, the rest on the page"; `order` "Basic Information, then dates"; page part `datesHere` "Expiry dates on this page" (now "As the drawer").
- Default 2 is unchanged. No Edit and Actions in the drawer, as decided 29 Dec. Open: the title "Expiry Dates" and the group names "Carpark and diesel tag" and "Registration" in the last line are not UAT's; product should approve.

- **Incident drawer in Figma (user, 30 Dec 2026: "nanti mungkin ada perubahan structure … jgn lupa buat component juga").** The agreed drawer (Default) in the file "Untitled" `p1VutRj3s8FIbt2oJ7r7C8`, section `23:54843`: twelve states. Every drawer section is its own component, stacked in one component `Incident / Body`, so moving, hiding or adding a section is one edit for all twelve. No app code changed. Node ids, parts and how to change the structure: Incident KB, "Incident drawer in Figma".
- **Trips details page: the full route next to "Start and end only" (user, 30 Dec 2026: "harusnya tetap ada variasi untuk show full route atau tidak … apakah mau dalam bentuk apa misalnya timeline atau tidak").** Two new page parts in Route Details. "Full route": Not shown (as before) · Opens in place · Button, in a dialog as UAT · Button, in a side panel · Always shown. "Full route as": Timeline · Timeline, folded · Table · Simple list · Per hour · In columns · Key stops · Most pax first · One stop at a time; the page, the dialog and the side panel draw the same form. Opened in place, the list takes the place of the two stops, so start and end are not told twice, and a timeline keeps the columns of start and end. In a narrow box the table becomes the timeline. Two stops or fewer: no control. No default changed. Code: `drawermix/fullroute.tsx`; `Ends` in `routes.tsx` draws the timeline.
- **Trips listing in Figma (user, 30 Dec 2026).** The Trips page (Default) in the file "Untitled" `p1VutRj3s8FIbt2oJ7r7C8`, section `18:14162`: sixteen states, plus the side navigation and top bar as local components shared with the details page. No app code changed. Pagination, fields, calendar, tags, tooltip, empty image, avatar and icons are COMPASS parts. Node ids and what stays local: Trips KB, "Trips listing in Figma".
- **Trips details page in Figma (user, 30 Dec 2026).** The details page (Default) built from COMPASS in the file "Untitled" `p1VutRj3s8FIbt2oJ7r7C8`, section `18:14163`: fourteen states and four header statuses, reusing the drawer parts. Tabs, table cells, the Schedule Preview dialog, its pickers and all icons were swapped for COMPASS ones the same day. No app code changed. Node ids, local parts and differences: Trips KB, "Trips details page in Figma".
- **Lined-up looks are Default now (user, 30 Dec 2026: "Jadikan Default").** Theme: the bar while scrolling starts on the text of the boxes (`keepPad: 'text'`), in every module, drawer and page. Trips details page: Route Details as one card with the times on the right (`routeAs: 'one'`, `tipsAs: 'right'`). Default 2 unchanged.
- **Customer Contract details page, Default arrangement (user, 30 Dec 2026: pasted config, "gunakan ini").** Payment Details, Trips, Other Charges and Price Change History on the left; Basic Information, Price Summary, Customer Details and Additional Information on the right. Only the bento map was new, the other choices were the Default already. Drawer and Default 2 unchanged.
- **Trips drawer in Figma (user, 30 Dec 2026).** The agreed drawer (Default) built from COMPASS in the file "Untitled" `p1VutRj3s8FIbt2oJ7r7C8`: ten states and four header statuses, with local parts for what COMPASS does not have. No app code changed. Node ids, keys and differences: Trips KB, "Trips drawer in Figma".
- **Bar while scrolling, Route Details, Additional Information (user, 30 Dec 2026).**
  - Theme, all modules, drawer and page: "Side space while scrolling" (`keepPad`): as the boxes (now), as the text in the boxes, as the header, a card as wide as the boxes, 24, 32, 40. The user saw the title start 16px left of the text it covers. Lined up by measuring, as boxes, no boxes and titles on the left each start elsewhere. Both defaults stay on "As the boxes" until the user picks.
  - Trips details page: "Route card with start and end" (`routeAs`, `trips/drawermix/routeone.tsx`), five ways in which icon and dots share a column and all text starts on one line; four more timelines for "Start and end as" (time right, above, below, Start and End as labels). Default not changed yet.
  - Trips details page Default: Last Updated and Created side by side (`recHere: 'pair'`), a choice for this page only; the theme has the new look "Updated beside created, name first" too.
- **Trips details page, new Default (user, 30 Dec 2026: pasted config, "gunakan ini sbg default trip detail pages").** Notes with the label on the left, linked route as a soft card, route stops as start and end only, blackout days in a tab of their own (cards, passed ones at the end). The rest sent was the Default already. Default 2 and the drawer are unchanged. A version v2 to v6 keeps its own looks.
- **Trips drawer, Default without the "No driver" alert in the schedule (user, 30 Dec 2026: pasted config, "jadikan ini default trip drawer").** Everything else sent was the Default already. The choice is shared, so the details page follows. Default 2 still shows the alert.
- **Fleet, "Not valid only" (user, 29 Dec 2026: "ada variant klo misalnya kita mau kelompokan yang not valid only").** Under Customize, Certificates and expiry dates: eight looks that put what is not valid in one section on top (one line each, fields, label rows, table, cards, by status, names only, or all dates with the valid ones on click). "What goes in it": expired; also due soon; also pending checks. "In their usual section": taken out, or shown there too. Drawer and page. Off in both defaults; a vehicle with nothing invalid shows no section.
- **Customer Contract, Default page is a bento (user, 29 Dec 2026: pasted theme, "gunakan ini sebagai default untuk customer contract").** Every theme value sent was the shared Default already; only Page layout differed (Bento grid instead of Info on right). It is set for this module alone (`laidOut` in `linkPage`). Default 2 and the other modules are unchanged.
- **Customer Contract, Trip Status and Actions in the Trips section (MOVE-2593; user, 29 Dec 2026: "harusnya trips table di customer contract ada action nya").** They were never carried over from UAT. On the details page every Trips look now has the Trip Status chip, View (eye, trip details in a new tab) and Edit (pencil, edit trip page in the same tab); in both defaults and in `style=uat`. The drawer has none, as in UAT. The UAT copy now has UAT's columns (Trip Description, Trip Price, Trip Status, Actions in; End Time and Linked Routes out; sorting on Start Date and Start Time). Trip Price is hidden for contracts per day or lump sum, as the ticket says. Fixed: dates such as "01 Jan 2027" read "Invalid Date".
- **Customer Contract, Price Summary without text below the lines (user, 29 Dec 2026: "dibawah discount dan lainya tidak butuh ada subtext nya").** The reasons of Discount and Surcharge are gone from all eight looks, as on UAT's page; a percentage stands in the label, "Discount (12.5%)", like "GST (9%)". The number of trips and charges below the lines in Cards and Table went too, with Table's Details column. The reasons are still under Edit.
- **Customer Contract, trips in tabs by Trip Type (user, 29 Dec 2026: "tambahkan variant klo pake tab tapi group by trip type ya").** Three looks under Customize, Trips, for drawer and page: "Tabs by trip type, table", "Tabs by trip type, All first" (a first tab with every trip and the Trip Type column) and "Tabs by trip type, cards". Each tab has its count; inside a type's tab the type is not repeated. A contract with one trip type shows no tabs. Both defaults unchanged.
- **Trips, "Repeat and active days" (user, 29 Dec 2026: "butuh lebih banyak variant untuk ini, agar lebih enak dibaca").** New option under Customize, Schedule and drivers, for drawer and page: the text "Every 4 weeks, Week 1 Mon to Sun, …" in the head of a schedule can also be Short text, Labels above, Same weeks together, Line per week, Weeks side by side, Tags, Day boxes, Week grid, Strip of the cycle or Number of days. Weeks with the same days are said once where that is shorter. Both defaults keep the text. Code: `trips/drawermix/cycle.tsx`. New sample "4 weeks with other days".
- **Trips details page, inside the "Blackout Days" tab (user, 29 Dec 2026: "klo memang dengan tab maka harus ada variant dalam penyajian datanya juga").** "Inside the Blackout Days tab" has 14 looks (Cards as before); looks that hide the dates behind a click are left out, the tab was the click. "Passed ones in that tab": At the end, Below a heading, Behind a click. New sample "4 passed blackout periods", also part of "Everything at once".
- 29 Dec 2026: Fleet drawer without Edit and Actions, as in UAT (user: "Samakan dengan UAT"); the details page keeps them. In the shared header, a drawer without buttons shows no empty bottom bar, and "See full details, in the actions menu" becomes a link below the title.
- 29 Dec 2026: Fleet mix, after review: a passed date below the header is labelled "Expired" instead of "Next to Expire"; times in Additional Information stay on one line; "Phone numbers: Hidden" also applies in the header boxes.
- 29 Dec 2026: Fleet has the full mix and match, drawer and details page (user: "fleet detail harusnya ada opsi variant juga mix and match harus lengkap juga dan pastikan konsistensi dengan yang lain. baik drawer dan detail page"). The theme and both defaults now reach Fleet, v1 to v6 and the bento map included; Customize has rows for Fleet's own data. The drawer has Edit and Actions, which UAT's does not; Approve or Send for Approval is also a button of its own while a vehicle waits for it (judgment call, from the UX audit). "UAT" in the panel shows the production look, with the earlier options K and A to J in the bar above it; a link with `design=` still opens one. Details: FLEET_KNOWLEDGE "Mix and match".
- 29 Dec 2026: Theme, "Row small text" (Beside the label, Beside the value, Below the value, Only when urgent, Hidden) for the small text in the row below the header, all modules. The default is one line beside the label, as "Contract Period · Ends in 4 months" (user: "bisa jadi 1 line"); a later stylesheet had put it on a line of its own.
- 29 Dec 2026: Customer Contract, "Same for all trips" (One line above, One line below, Label above value, Grey strip, With each trip, Hidden) for "All trips, Start Time 8:30 AM"; one choice for drawer and details page. "Hidden" takes the value off the screen, "With each trip" keeps it as a column.
- 29 Dec 2026: Trips, "Days without a driver" is now called "\"No driver\" alert in the schedule" and stands right below the schedule looks: the user had not found it. Drawer and details page share it.
- 29 Dec 2026: The row with "See full details" and close is the same in every drawer (`LinkBar`); Customer Contract and Incidents had a higher one with a grey cross.
- 29 Dec 2026: Theme, "Table radius, inside" (As the table style, Half of the section, 0, 4, 8, 12, 16) for the tables in drawers and details pages of all modules; the main table keeps its own (user: the same radius inside and outside "akan sedikit membingungkan"). It also stands below "Table style" under Customize. "Radius" is now called "Section radius". Defaults not changed.
- 29 Dec 2026: Trips details page, "Blackout dates" starts with "As the drawer" (user: "harusnya ada opsi untuk follow as drawer"). Any other look, with its columns and days, is now for the page alone; before, a pick on the page also changed the drawer.
- 29 Dec 2026: Trips details page, "Route stops" has "Start and end only", with a row "Start and end as" (Timeline down first, across, side by side, two columns, two boxes, one line, fields, table) (user: "variant dimana hanya start dan end saja"). The 32 sample stops read like real ones, from Raffles Pl Stn Exit B to The Seaview: 11 are points of the Route Point menu, the others are written the same way ("start end nya kurang realistis"). Nobody gets on at the last stop. Both defaults keep their layout.
- 29 Dec 2026: Trips, "Width of the days" in the driver rows: As the text needs, or 15 to 50% of the row; drawer and details page each keep their own (user: "harus ada prosentase nya"). As the text needs is the start: with "Days on the left" the days took 38% before, now only what the longest needs. The driver choices moved from their own group into "Schedule and drivers", where the user looked for them.
- 29 Dec 2026: Trips, "Blackout columns": ticks for Start and end apart, Week day, Length, When and Reason; the date always stands. For the blackout looks "Table" and "Date and reason in columns", drawer and page (user: "tambahkan variasi untuk memilih column nya juga"). Every sample blackout has a reason now; two trips copied from UAT have none there and stay so.
- 29 Dec 2026: Default updated from what the user sent. Theme: tables inside Same as main table (was Inset, set as a rule on 28 Dec), status chips Below the title, Additional Information Name, then date without time ago. Trips: notes with Label on left, other schedules On the page only, driver names Count only, days on the left, no driver picture, blackout dates Date and reason in columns, days until blackout Hidden, Additional Information in the drawer. Names, driver row, picture and blackout are shared, so the details page follows. Default 2 is not changed.
- 29 Dec 2026: "Full details and close" has three looks together with the action buttons: "One group with the action buttons", "Full details beside the actions" and "Same buttons as the actions". New row "Full details and close, show": Both, Only full details, Only close (user: "kalau dia gabung dengan action button, serta ... hanya salah satu saja"). Theme, all modules; both defaults stay as they were.
- 29 Dec 2026: Section titles can be set per section and per module: Customize, "Section titles" (button place, look and icon, status and text, title row). "As theme" is the start. Drawer and details page are set apart, and every design keeps its own (user: "section ini harus bisa di override per section di specific module").
- 29 Dec 2026: The Default theme is the one the user sent: header background Light fade down, outer padding 16, content color Neutral, "Header stays" Title and key facts. The other 40 parts were the same already. Default 2 is not changed.
- 29 Dec 2026: Trips drawer and details page have a row "Days without a driver" (Shown, Hidden) under Customize, Drivers (user: "apakah mau menampilkan no driver tidak"). Hidden takes "No driver: …" out of the schedule card and the driver lists; "Assign Driver", the header alert and a schedule without any driver stay.
- 29 Dec 2026: Theme, "Section title" has a row "Section button icon": As now, Text only, Icon and text. It works with every look and place of the button except "Icon only", in all modules (user: "bagaimana kalau button di section itu hanya ada text saja tanpa ada icon").
- 29 Dec 2026: Trips details page, Future Edits table: date, field and name stay on one line, "Edit Made" takes the width that is left (user: "harusnya cukup 1 baris"). A long name is cut, in full on hover.
- 29 Dec 2026: Trips "Blackout dates", drawer and page: eight more looks (Date and reason in columns, By reason, Two columns, Next one large, Notice bar, Months of the year, Small calendars, Count with the list in a dialog) and a row "Days until blackout" (Shown, Hidden). "One line" opens as a list with dates and reasons in columns and "Show less" at the end, also in both defaults (user: "blackout date butuh lebih banyak variasi di drawer dan di detail").
- 29 Dec 2026: Customer Contract, trips tables (details page and drawer): row "Active Days" with seven looks besides UAT's text: Line per week, Short text, Day boxes, Week grid, Weeks side by side, Strip of the cycle, Number with days on click (user: "active days masih sangat jelek"). Defaults unchanged.
- 29 Dec 2026: Trips, five points from the user. (1) "Blackout dates" has six more looks: Table, Dates side by side, Dots on a line, By month, Count that opens on click, Sentence. (2) "Additional Information", every module: Two columns as Basic Information, Updated beside created, Four in a row, none with the time ago; a new row "Time ago in Additional Information" hides it in the other looks. (3) "View Route Details" is the button of its section: beside the title like Schedule Preview, and it follows "Section title" in the theme (user: "harusnya mengikuti aturan global"). The Actions column of the linked route table is gone; this changes both defaults. (4) Linked route "Start and end" has eight layouts ("Start and end as") and "Other route data" shows, shortens or hides the rest. (5) Future edits: one per field, the edit made last replaces the earlier ones, also in "Next Future Edit" and the counts (user: "edit name sebelumnya kita bisa remove").
- 29 Dec 2026: fixed: on the Customer Contract details page every look of Additional Information was locked in the panel.
- 29 Dec 2026: The design and table style panels can be resized (sides, top edge, arrow keys; double click resets) and are at most 700 px wide.
- 28 Dec 2026: Trips "Driver picture" (10 looks, None included) and "Picture shown in" (schedule, driver rows, or both), drawer and page. Seven more places for "See full details". Labels in the design panel are bold and dark blue.
- 28 Dec 2026: "Columns in tables" for every table inside drawers and details pages (Trips, Incidents, Customer Contract): Combined to fit (default), or All columns, scroll sideways. Theme part `tcols`, also shown beside each table under Customize. Incidents: Taxi Claims as Table no longer becomes rows in a narrow box.
- 28 Dec 2026: Customer Contract details page: Customer Details, Payment Details and Additional Information can take the layout of Basic Information ("As Basic Information"). Defaults unchanged.
- 28 Dec 2026: Customer Contract details page: a table stays a table in a narrow box (own bento, Two halves), for Trips and Other Charges. It silently became rows before. What does not fit in a column stands below the name; "Table, all columns" scrolls sideways.
- 28 Dec 2026: Customer Contract details page: row "Edit in the sections" (None, One per edit page, Every section with an edit page). User: "jadikan varian saja". Default None; the header keeps its Edit menu.
- 28 Dec 2026: Customer Contract details page: every section has its own choice now (Basic Information, Contract Remarks, Customer Details, Payment Details, more for Other Charges, a table with all UAT columns for Trips). Price Change History is a table in every design (user: "harusnya menggunakan table"), with six other looks; Price Summary is tidied and has six more looks. "Before" and "Difference" come from the previous recorded change of the same item, as UAT records only the new amount.
- 28 Dec 2026: Design panel: options stand in groups that open and close, one per section of the screen, for Trips, Incidents, Customer Contract and the forms (user: "di grouping agar lebih nyaman membacanya"). A closed group says what is chosen. `groups` and `combos` in `detailmix/engine.ts`.
- 28 Dec 2026: Create and Edit Trip: eight ready-made combinations to pick in one click (user: "siapkan beberapa kombinasi yang sudah kamu atur") and 13 more options, among them a week to click, a calendar for the dates and a numbered path. Defaults unchanged.
- 28 Dec 2026: Theme, "Section title", for every module: where a section's button stands, how it looks, where status and text stand, and the title row itself (user: "button ada di side by side dengan title, atau di bawah, menggunakan primary atau tidak"). Defaults unchanged.
- 28 Dec 2026: Drawer header while scrolling, every module: the bar keeps the header's colour or gradient, and "See full details" and close stay in reach in every "Header stays" option, both defaults included (user: "gradient missing ... close dan see full detail page itu missing"). New theme row "Full details and close" with six ways (`detailmix/ways.tsx`); the first is as before.
- 28 Dec 2026: Trips Schedule, drawer and page: blackout days are shown in every look, both defaults included; they were filtered away by the period tab. New rows "Driver names" (user: "permintaan untuk varian terkait name"), "Driver row" (long weeks or days) and "Blackout dates".
- 28 Dec 2026: Trips route: the stops timeline shows the first two and last two stops, with "Show 28 more route points" in between (from 7 stops). Four more looks for Route stops, three for Linked route. A route code without an id is plain text now, so one control opens the stops.
- 28 Dec 2026: Create and Edit Trip: seven more options (values in closed sections, a save bar that names what is missing, required fields first, and others) and two new rows: "Place of Route Details" and "Open points before saving". Fields, validation and defaults unchanged. The two shared options are also in the Sub-contractor form.
- 28 Dec 2026: Trips details page: the side panel with the stops is a timeline (user: "drawer harusnya content dibuat timeline saja"), and Route Details has one control that shows the stops instead of "View Route Details" plus "View stops" (user: "harusnya cukup 1 saja"). Where the stops are on the page already there is no button.
- 28 Dec 2026: open, not started: five notes for the Trips drawer and details page (blackout dates in Schedule, driver row text positions, header while scrolling, full details and close variants, driver logo name). User: "ini catatan saja". List in `TRIPS_KNOWLEDGE.md`, Backlog.
- 28 Dec 2026: the three dots beside Edit are larger and heavier in every drawer and details page (`dm-dots`; user: "3 dot disitu minta diperkuat / dipertebal"). The button keeps its size.
- 28 Dec 2026: the details page's design panel went under the left menu when dragged there and could not be moved any more (user). It now stands over the menu and the navbar, and a moved panel has a button "Reset position"; the table style panel has it too.
- 28 Dec 2026: Incidents: Other Parties Involved is bold like the other values, also when the list is long, and takes the full width from three names on. New row "Other parties" for drawer and page: One text (default), One per line, Two columns, First two with show more, Tags, With initials, By type (user: "better bold secara contentnya, atau buatkan varian if content multiple data").
- 28 Dec 2026: Trips details page: "Notes layout" (By the space, Side by side, Stacked, Label on left), as the drawer has (user: "saya mau label nya bisa pake side by side ... seperti yang ada di opsi drawer"). A choice of the page's own; default By the space, so nothing changes by itself. The label column is narrower in a narrow box.
- 28 Dec 2026: the design panel on a details page can be dragged by its grip (user: "buat agar dragable untuk variant switcher di detail page"). It stays inside the window, keeps its place after a reload and for every module's details page; a double click on the grip puts it back. The table style panel uses the same code (`trips/tables/useFloat.tsx`). Panels beside drawers and dialogs stay fixed.
- 28 Dec 2026: "Tabs that scroll" is a theme choice for every details page (Trips, Incidents, Customer Contract): None, Underline, Pills, Folders, Full width; a tab per section, in view while scrolling. It was only in Incidents and Customer Contract, hidden behind "Click on a tab", which is gone (user: "kenapa fitur scroll tidak muncul"). Default None. The address now holds only the page choices picked by hand, so a module's own default map stays after a reload.
- 28 Dec 2026: Trips details page: the configuration the user sent is its Default. A bento of two columns: 67% Schedule, Future Edits; 33% Trip Details, Driver, Notes for the driver, Route Details, Additional Information. No alerts on the page. Alerts are now chosen for the drawer and the page apart, so the drawer keeps its own. Default 2 is unchanged.
- 28 Dec 2026: Incidents details page: six more ways to set out Incident Details (Soft side panel, Response first, Columns, List beside content, Summary first, One frame), and a row "Arrangement" above the bento map with six ready-made maps of the whole page. User request.
- 28 Dec 2026: Design panel: "Copy all" and the two "Copy … only" buttons are one button "Copy…" with a menu: Theme + module, Theme only, module only, each with a line on what is in it; the copied text starts with the same words. User feedback: not clear whether the theme or one module was copied.
- 28 Dec 2026: Incidents details page, four points from the user. (1) The configuration they sent is the Default of this page: a bento of two columns, 67% Incident Details, Related Schedule, own notes, Taxi Claims, Additional Information; 33% Basic Information, Penalties, Category and Offence Details. Default 2 and the other modules are unchanged. (2) New row "Click on a tab" with "Scrolls to the section": tabs stay in view, a click scrolls, scrolling moves the tab, as UAT does; also for Customer Contract. It works with every page layout, bento map included. (3) New row "Incident Details": six more ways to set out its blocks. (4) Additional Information: eight more looks in the theme part `rec`, for every module; the row also stands under Customize. Incidents' own row with four looks is gone, its Table and Latest first are in the shared list.
- 28 Dec 2026: Defaults set by the user: tables in drawers and details pages are Inset in every design (Default, Default 2 and all styles; "selalu gunakan inset sebagai default"); several schedules on the Trips page start as period tabs, underline (v2 to v6 keep their own way). Long driver names in Trips drawers and pages stay on one line with an ellipsis, the full name on hover (`detailmix/Cut.tsx`). With 3 or 4 schedules in a row the driver table leaves the initials out, so the name has room.
- 28 Dec 2026: Trips details page, Route Details: six more looks for the linked route besides the UAT table (Fields in a row, Label rows, Code as title, One line, Soft card, Areas as a path). A trip has one route, so the table is a header for a single row (user: "route detail ini ternyata cuman 1 data … 6 variasi"). Part `linked`, panel row "Linked route"; the row "Route" is now "Route stops". The table stays the default until the user picks.
- 28 Dec 2026: Trips details page: the tabs stand inside the Schedule section only. The part Tabs, which put tabs over the whole page, is gone for Trips (user: "tab itu kan di dalam container schedule bukan diluar"); its looks Folders and On the left are now period tabs under Several schedules. An old choice of Tabs moves there. Incidents and Customer Contract keep Tabs, as they have no such section.
- 28 Dec 2026: "Label and value" (and Content color "Values") now also colours written text: notes for the driver, incident remarks and reasons, contract remarks. Three new pairs with a dark grey value (#434343, Ant Design gray-9) beside a black, blue or geek blue label. User feedback; defaults unchanged.
- 28 Dec 2026: Design panel: the row of 17 ready-made themes is removed (user); Default, Default 2, UAT and Product stay, old links to a style still open. Both panels have a search over all their tabs: it shows the rows that match and marks the option found (user: "agar lebih cepat kalau mau cari").
- 28 Dec 2026: "Around the table" is global now (user: "berlaku global ya tidak hanya trips saja"): cards, card hover, toolbar, filter, page buttons, row actions, pagination, no results and delete question, with their default, for the listing of every module on the shared table. Row actions use what each module can do; without an edit they show "See details".
- 28 Dec 2026: New tab "Global" in the Table style panel, on every module's first page (user request): Navbar (6 looks), Navbar items (6), Navbar height (2) and the breadcrumb, moved here from the theme. One choice for every page and every design. The breadcrumb stands in the navbar in all modules by default; "UAT" gives the row back. The theme part `nav` in old links has no effect any more.
- 28 Dec 2026: Details page: the drag and drop map of the sections was only there with the layout Bento grid, and far down (user could not find it). "Drag and drop the sections" now stands under Page layout and on top of Customize, with every layout.
- 28 Dec 2026: Four changes from the user. (1) Key facts: only "Details section" is left, in every style and in Default 2; the row is gone from the panel, and so are the header layouts "Facts on the edge" and "Floating facts", which had nothing left to show. (2) Around the Trips table: Highlight cards "With share of all trips", Card hover "Shadow" and Pagination "Inside the table" are the default. (3) New theme part "Label and value": nine colour pairs, one choice for both so they never match. (4) Six more places for the breadcrumb, and the listings of themed modules no longer spend a row on it.
- 28 Dec 2026: Additional Information: theme part "Created and updated" with five shorter looks that put name and date together (user request), for Trips, Incidents and Customer Contract. "Four fields" stays the default.
- 28 Dec 2026: Row below the header: theme part "Row lines" with seven looks, because full lines read as a row that scrolls sideways (user feedback). Defaults unchanged. A note that wraps no longer stands indented.
- 28 Dec 2026: Drawer and page header options trimmed to what the user kept (five header models, four colors, two title colors), new Soft blue and Soft grey row, new outer padding 20, labels grey beside dark values (user feedback). Holds for Trips, Incidents and Customer Contract. Default 2 has a blue title now, as Black was removed.
- 28 Dec 2026: Listing table look locked for every module, options trimmed, five table layouts and the ready-made looks removed (user; TRIPS_KNOWLEDGE, "Listing table locked"). Header height of other modules now follows Row height.
- 28 Dec 2026: Trip form, new designs: Start Time and End Time follow each other by the duration of the linked route, with a warning state on the one that moved (MOVE-1055; user chose the ticket over UAT). UAT's look unchanged.
- 28 Dec 2026: Mix and match for create and edit forms (user request): shared `formmix/`, theme parts Input fields and Input size, Trip form, Sub-contractor form, Contract price dialogs (MOVE-2570 wording). UAT keeps its forms; its Trip page now shows the Trip form bar in the place of the closed Assign Driver bar.
- 28 Dec 2026: Trip drawer, eight points from the user: opens with everything at once, eight more notes looks, clearer "In words", Driver section now shows what is picked, ten options and "Show more" removed (TRIPS_KNOWLEDGE, last section).
- 28 Dec 2026: Names and phone numbers in sample data that followed production are now made up (15 data files), before the push. All screenshots in `docs/screens` stay local (in `.gitignore`): they show names and phone numbers from production and UAT. Trips notes from Jira (MOVE-1055, 1059, 1060) merged in from GitHub.
- 24 Dec 2026: Drawers and details pages: every design (Default, Default 2, each style) keeps its own changes; before, a change in one showed in all. Trips: number and choice of items below the header, none to four. User feedback.
- 24 Dec 2026: Trips listing: 30 more options and a new part, Delete question (3).
- 24 Dec 2026: Trips listing: options for highlight cards, card hover, toolbar, filter, page buttons, row actions, pagination and the empty table, in the Table style panel (tab "Around the table"). From the Component Compare page of Screen Compare. The original look is unchanged.
- 24 Dec 2026: Themed drawers and details pages: "Edited by" line removed (Trips), four light gradients, breadcrumb and way back moved into the top bar (theme part `nav`), sticky header options (theme part `keep`), side stays with every two-column page layout. User feedback.
- 24 Dec 2026: Every quick-view drawer is 600 px wide (`DRAWER_WIDTH` in `components/uat`). Were different: Trips 684, Quotation 700, Sub-contractor Payments 700, Account Management 603, Staff 500 (the last four as measured in UAT). Forms and Change History drawers keep their own width.
- 24 Dec 2026: Default for Incident has the configuration the user sent: Related Schedule as columns, Category and Offence Details as a table, two items below the header (style Sky cards only; Default 2 unchanged).
- 24 Dec 2026: Customize, all modules with alerts: row "Alerts" Shown or Hidden near the top, with the checkbox per kind right below it (they stood at the end of the panel).
- 24 Dec 2026: Default 2 for Incident has the configuration the user sent: Category and Offence Details as a table (style Tiles).
- 24 Dec 2026: Incident, Related Schedule as "Two columns" uses the same grid as the sections around it (`DetailGrid` with the details section, else `Fields`) instead of its own styling, drawer and details page. Fields read in rows: Start Time, Route, Customer, Fleet Owner, Vehicle, Driver.
- 24 Dec 2026: Incident, Category and Offence Details as a table: new option "Category columns" (Fit the text, Offence first, Equal, One column), drawer and details page together. It starts with Fit the text instead of two equal columns. The attachments table follows its text too.
- 24 Dec 2026: Default 2 for Trips updated to the second configuration the user sent: schedule card that opens, small driver cards, Additional Information on; Driver, Route Details, Coming up and all alerts off. Alerts can now start off per style (`start` in `defineAlerts`; address `mute=none` = all on by hand).
- 24 Dec 2026: Schedule cards that open, drawer and details page: one open at a time. With one schedule per row each card is as high as its content; next to each other they stay equally high.
- 24 Dec 2026: Customer Contract page, Price Change History as rows: each row says what changed first ("Surcharge: $ 0.00"), since the UAT wording no longer does.
- 24 Dec 2026: Figma page "Locked designs" (`327:3104`): texts follow the UAT form data in the drawers, the tables inside and "On the listing" (remarks, times, capacities, notes; no shared Active Days for contract 1). Layout unchanged.
- 24 Dec 2026: Figma page "Audit" (`324:204`): pictures with changed data taken again after the UAT data, before and after together. Recount: 40 findings, 20 solved, 11 partly, 9 open (Customer Contract 6 is now partly: days repeated per trip on the page; 7 is solved again since the price history says what changed). UX cases unchanged, 8 solved, 6 partly. Restore point: "Audit: before pictures with UAT data (24 Dec 2026)". No app code changed.
- 24 Dec 2026: Data of Incidents, Trips and Customer Contract follows the UAT forms: fixed option lists, linked fields, limits, valid seeds and samples. Field tables "UAT form" in the three knowledge files. Asked by the user: some values were made up where UAT has a dropdown.
- 24 Dec 2026: Design panel: button "Default 2" beside Default, with the Trips configuration the user saved (`style=default-2`).
- 24 Dec 2026: Figma, Screen Compare, page "Locked designs" (`327:3104`): the locked Trips drawer, Customer Contract drawer and tables as editable layers, from the current Default. Sections: Parts `328:4024` (29 components), Table `328:4025`, Trips drawer `328:4026`, Customer Contract drawer `328:4027`, On the listing `328:4028`. No app code changed.
- 24 Dec 2026: Theme "Sections": four looks without boxes and with clear room between sections: Wide space, Edge to edge line, Grey gap, Line beside title (all modules, drawer and page).
- 24 Dec 2026: Default theme: "Tables inside" is Soft card instead of Lines, from the configuration the user saved. Shows in every module that has a table inside.
- 24 Dec 2026: Figma, Screen Compare, page "Audit" (`324:204`) is now a design thinking process in six sections: Empathize `327:1821`, Define `327:1819` (the audit), Ideate `327:2116`, Prototype `327:2329`, Test `327:1820`, Result `327:2635`. Recounted against the current Default, including the new Customer Contract drawer: 40 findings, 21 solved, 10 partly, 9 open; 14 UX cases, 8 solved, 6 partly. Restore point in the version history: "Before design thinking process (24 Dec 2026)". No app code changed.
- 24 Dec 2026: UX audit in Figma, Screen Compare, page "Audit" (`324:204`): Trips, Incidents, Customer Contract, Assign Driver, original against the current Default, 40 findings (22 solved, 9 partly, 9 open), 14 UX cases, next steps, decisions for product. No app code changed.
- 24 Dec 2026: Incidents: Reason and Remarks (or only Remarks) in a section of their own, and 0 to 3 items below the header, each to choose, as in Customer Contract.
- 24 Dec 2026: Incidents: every section has its own row of looks in Customize Incidents, for the drawer and the details page (tables, grouped, totals first, latest first and more). List and rules: INCIDENT_KNOWLEDGE §12. The Default look is unchanged.
- 24 Dec 2026: Incident drawer: content as in UAT (Penalties, Additional Information, empty sections, unpaid claims).
- 24 Dec 2026: Customer Contract: new Default from the user (Basic Information, Trips as table without the text beside it, Additional Information; two items below the header; Other Charges off in the drawer). Sections that are off are named in "Also on the details page".
- 24 Dec 2026: Customer Contract: the small text beside the titles Trips and Other Charges is a choice (Customize, "Text beside Trips" and "Text beside Charges"), also None.
- 24 Dec 2026: Customer Contract: the period line marks this month and is titled Contract Period (user: the line was read as a price); five more looks.
- 24 Dec 2026: Trips: schedule card and the drivers inside are two separate choices; five more Route Details looks on the page; driver names no longer break per letter in narrow cards.
- 24 Dec 2026: Trips drawer: new Default from the user (details, notes, schedule; route and coming up off). A design can now start with sections off.
- 24 Dec 2026: Design panel: "Table style" under Customize as soon as a section is a table (Charges, Trips, Future edits, Taxi claims). Same ten looks and same choice as "Tables inside" in the theme.
- 24 Dec 2026: Details pages: tables work inside a bento (Trips "Future edits", Customer Contract "Charges" on the page). Sections are ticked apart for drawer and page (`pagesections=` in the address), and the bento map names hidden sections with a button to show them.
- 24 Dec 2026: Details pages with a bento (Trips, Incidents, Customer Contract): "Stays while scrolling", left side, right side or both (`detailmix/stick.ts`, third part of `arrange=`).
- 24 Dec 2026: Trips, drawer and details page: six Compact cards for the schedule that keep their height with 1 or 14 drivers (`drawermix/compact.tsx`, `k1` to `k6`); all drivers with vehicle, phone and days open in a list on click. Driver tiles no longer spread apart with a wide "Between items".
- 24 Dec 2026: Trips: schedule cards are equally high, with Assign Driver inside the card. Trip drawer: "Schedules per row" (1 to 3) and Other schedules "Same as the current one". Details pages and drawers of all modules: a section is as high as its content; the bento map keeps "Fill the row" as a choice (`_fill` in the address).
- 24 Dec 2026: Design panel: "Copy theme only" and "Copy <module> only" beside "Copy all"; a module's text has every setting of its tab down to the last one, changed or not.
- 24 Dec 2026: New default design from the user's copied configuration: geek blue fading header, joined buttons, own spacing; Trip drawer with Schedule card 5 and the notes in an outlined box.
- 24 Dec 2026: Sample data: switching off long notes (or "Without: Notes") leaves short notes, new case "Short notes" in Trips, Incidents and Customer Contract.
- 24 Dec 2026: Theme colors are Ant Design palettes (blue, geekblue, purple, magenta, cyan, green, lime, gold, orange, volcano, neutral grey), with neutral greys for sheet, lines and fills. The row below the header is white by default. Older color names in links are converted.
- 24 Dec 2026: Theme, row below the header: the shape no longer carries a color ("Grey/White/Color strip" are one "Strip"); Row color has White and is the only place that decides it. Old links keep their look.
- 24 Dec 2026: Theme, group "Title row": where the header buttons stand (5), how they look (6) and where the status chips stand (3), for every drawer and details page (`detailmix/acts.tsx`).
- 24 Dec 2026: Theme, Header: the row below the header can have a color of its own ("Row color", 11 colors) and "Row fill" (was "Row color") has five more: Strong, Fade down, Two colors, Every other box, Each box another. All modules.
- 24 Dec 2026: Customer Contract: the number of items below the header (0 to 4), which data they show, and extra chips beside the status; the rest shows in Basic Information (`contracts/conmix/headstore.ts`, `under=` and `chips=` in the address).
- 24 Dec 2026: Customer Contract drawer: trip looks By trip type, Cards and One line each removed. The details page keeps them and has its own trips choice.
- 24 Dec 2026: Details pages of Trips, Incidents and Customer Contract: a bento map, only while a bento is chosen. Boxes are dragged to their place, edges set the width, boxes fill the row or keep the height of their content (`detailmix/bentomap.tsx`, `bento=` in the address).
- 24 Dec 2026: Theme, group "Spacing": five new rows in px for every drawer and page: between sections, inside a section, below a title, between items, label to value (`SPACE` in `detailmix/parts.ts`, `detailmix/spacing.css`).
- 24 Dec 2026: Trip drawer: notes can stay in Trip Details in a box of their own, five looks (`NOTE_BOXES`).
- 24 Dec 2026: Drawers of Trips, Incidents and Customer Contract: the sections can be put in any order, by dragging or with arrows (`OrderDef` in `detailmix/sections.ts`, `order=` in the address).
- 24 Dec 2026: Trip drawer: "Notes layout" now works when the notes have their own section (it only worked for notes as plain fields), and new part "Notes width" 50% or 100% (`noteWidth`). Both rows stand below "Notes for the driver" and only show when they change something. `defineMix` has `onSet`, `idle` and `after`.
- 24 Dec 2026: Trip drawer: the option rows Route and Coming up are gone from the panel at the user's request. The sections stay, always as Stop list and Columns; the details page keeps its own Route option.
- 24 Dec 2026: Trip drawer: 14 Schedule options removed at the user's request: Driver rows, Day blocks, Avatar dots, Cycle grid, This week, Next runs, Today and next, Next run 1 to 4, Day ranges, Week bar, Driver table. The details page keeps them, and a Schedule picked there is now for the page only. Default shows Schedule card instead of Cycle grid. Stored choices and links that name a removed option get the suggested one and keep the rest (`removed` in `defineMix`).
- 24 Dec 2026: Theme, "Bottom sections" (`bottom`, last in `THEME_PARTS`): the short sections at the end of a drawer as the layout, 2 columns or 1 column, in Trips, Incidents and Customer Contract. User: "saya mau bisa membuat terpisah untuk bottom area berikan option apakah mau 2 column atau 1 column".
- 24 Dec 2026: Customer Contract page: the amounts keep one look, a row of columns with lines. A price in the header or below it stays there when a Bento is on; Bento 1, 5 and 6 use the same row in Price Summary; Bento 2, 3 and 4 keep a list, their column is too narrow. User: "untuk angka harusnya tetap menggunakan ss 1".
- 24 Dec 2026: Customer Contract, Trips: 5 table looks (`TABLES` in `contracts/conmix/tripviews.tsx`), among them "Numbers and table". "Table" can now be picked in the Side by side layout too, where it was turned off. The Default design still starts with rows (`fit` in `detailmix/engine.ts`). User: "bagian ini saya rasa tambahkan opsi untuk table ya".
- 24 Dec 2026: One table look for every module. The look mixed on the Trips listing (Sky, Soft card, Inset, or a mix) now styles the tables of all modules, with the "Table style" panel on every page that has a table and `table=` in every such address. Trips keeps its own Columns and Status options; status chips elsewhere are unchanged. User: "untuk table itu apply ke semua ya jadi tidak hanya table trip tapi semuanya". New `common/LookTable.tsx`.
- 24 Dec 2026: Customer Contract, "Price below header": 10 looks (`below`, last in `content=`) that put price and period in the row below the header, so the header keeps number, title, status and buttons as in other modules. User: "saya suka ini tapi kalau kita taruh di header nanti bisa jadi tidak konsisten, km harus siapkan beberapa variasi untuk yang di taruh di under header itu". New `contracts/conmix/belowprice.tsx`.


## 2026-12-28 — Fleet, Route Point Manager and Routes knowledge for agents without Jira

User asked for detailed knowledge (details pages included) with sample data and negative cases. Jira re-checked: no Fleet/RPM edits since the 26 Nov snapshot; Routes epic MOVE-132 (32 tickets) added to the snapshot.
- New `FLEET_JIRA_RULES.md` (net rules after the Add. Req / Feedback CR overrides: field tables per section and fleet owner, duplicate rules, expiry auto-suspend, approve/suspend/deactivate, listing, highlights, details actions, history; 28 negative cases).
- New `ROUTE_POINT_MANAGER_JIRA_RULES.md` (fields, description format, 5 m duplicate radius, edit lock by linked routes, delete, landing page; 13 negative cases) and `ROUTES_JIRA_RULES.md` (statuses, create/edit with future edits, approve/revert/delete, download PDF, Google Maps links, history bugs; 19 negative cases).
- New `FLEET_ROUTES_SAMPLE_DATA.md`, linked to `OPS_SALES_SAMPLE_DATA.md`, with 23 fixtures.
- Open items in each file §Open questions (document size limits, Vehicle Code removed vs hidden, route re-approval timing).

## 2026-12-27 — Trips, Incidents, Customer Contracts knowledge for agents without Jira

User asked for detailed, Jira-based knowledge with sample data and negative cases so other agents without Jira access can work on these modules.
- Jira snapshots added: MOVE-129 Trips (36), MOVE-137 Incidents (40), MOVE-2397 Customer Contracts (56); `tools/jira-snapshot.py` now accepts both result shapes.
- New `TRIPS_JIRA_RULES.md` (full Jira KB; `TRIPS_KNOWLEDGE.md` keeps the Figma/code notes pushed from local) (statuses, create/edit, ADR, blackout, assignments, sales trips, listing, history, PH logic, 34 negative cases).
- New `INCIDENTS_KNOWLEDGE.md` (lifecycle, create fields, taxi claims, highlights, 24 negative cases) and `CUSTOMER_CONTRACTS_KNOWLEDGE.md` (quotation→contract→trips, edits, groups, void, 31 negative cases; quotation rules from MOVE-2399/2404).
- New `OPS_SALES_SAMPLE_DATA.md`: one consistent fictional dataset across the three modules plus 33 negative-case fixtures.
- Open items recorded in each KB §Open questions (Trips ending 14 vs 30 days; incident page "Revert" wording; grouping permission name; MOVE-5106 linked route required; MOVE-3562 auto-end).

## 24 Dec 2026 — New default design, sections on and off, more schedules, Row color

- **Trips details page:** Route Details has UAT's columns (Route Code, Customer Code, Bus Label, Route Overview, Actions); the stops open in a dialog. Why: the user pointed out ours showed other fields than UAT.
- User pasted a configuration: "jadikan ini sebagai default". It is now what opens when nothing was chosen, in Trips, Incidents, Customer Contract and Assign Driver, and what the **Default** button returns to (the button also clears every customization). The UAT original has its own button, **UAT**. Address: `style=default` is the new default, `style=uat` the original. The new default replaces an older stored choice once (user: "tadi saya sudah kirim configuration nya kok tidak muncul"); the old one is kept in the browser under `before.`, and a link opened in a new tab keeps its own style.
- User: "berikan variasi untuk warna". New theme part **Row color** for the row below the header: As the look, White, Grey, Header color light or deeper, Second color, Fade, Colored values, Colored labels, First box colored. It follows Color and is greyed out when there is no row.
- User: "buatkan next run 1 - 4". Schedule has **Next run 1** (one panel), **2** (steps by driver), **3** (one sentence), **4** (a list like a departure board). "Today and next" stays.
- User: "bagaimana kalau saya tidak mau ada trip dan route, cuman butuh additional information". Customize has a checkbox per **section**, for drawer and page, in all three modules (address `sections=`). The last one cannot be switched off. Additional Information, Taxi Claims (Incidents) and Customer Details (Customer Contract) can be added to the drawer.
- User: variations for notes to the driver. **Notes for the driver**: With the trip details, Own section, With the driver, Quote, Short, Numbered steps, Icon rows, In a dialog. Written text in a details section is no longer bold, in every module.
- User: "saya pilih 12 schedule tapi yang muncul cuman 1 saja". The drawer lists the **Other schedules** below the current one (Short rows, Compact cards, Count, On the page only), three or four first, then "Show n more schedules".
- User, about the details page: "schedule harus lebih banyak variasi". **Schedule, page only**: By fleet owner, Summary and drivers, Driver profiles, Days then driver, Share of days, Three answers. Made for the width; one driver fills the row. Driver cards with one driver also fill the row now.
- User: "bagaimana kalau case multi schedule belum ada di variant". The part "Current, Upcoming, Passed" became **Several schedules**: the four ways it had, plus List beside, Table, Collapsible rows, Cards, Line of dates, Dropdown. One schedule is open and the Driver section follows it. Page versions v2 to v6 each start with another one. Old links work.
- User: "buatkan lebih banyak variasi schedule card dan driver card nya". Customize, Schedule, drawer and page (`drawermix/cards.tsx`): **Schedule card 2** (dates first), **3** (facts on the left), **4** (a card per week), **5** (one line that opens), **6** (days covered); **Driver cards 2** (days first), **3** (days per week), **4** (contact), **5** (vehicle first), **6** (days at the bottom), **7** (small). Open days never sit behind "Show more"; Schedule card 5 names them on its closed line. Opened once each at 1440 px, with 14 drivers in the drawer and 1 driver on the page.
- User: "aneh sekali kamu bikin schedule utama begitu tapi yang bawah kamu biarkan saja". On the details page every schedule now has the chosen Schedule look (`drawermix/schedules.tsx`), before only the current one had it. Looks that count from today (This week, Next runs, Next run 1 to 4) show the other schedules as Driver lines.
- User: "harusnya ada setting 1 row itu mau berapa schedule". New page part **Schedules per row**, 1 to 4; 3 and 4 give the Schedule section the full page width. Greyed out with a "Schedule, page only" look or when one schedule is open at a time.
- User: "khusus untuk trip detail ada beberapa versi layout, misal bento 1 - bento 4". New page part **Bento, this page only** (`drawermix/bento.tsx`): 1 schedule leads, 2 details column on the left, 3 schedule over the full width, 4 wide and narrow in turns. It replaces the theme's Page layout until a page layout or version is picked. Checked in 14 combinations at 1440 px.
- User, about Trips in Customer Contract: "harus lebih banyak variasi, 10 kalau bisa". Customize, **Trips**, drawer and page (`contracts/conmix/tripviews.tsx`): Cards, One line each, By start time, By active days, Timeline, Capacity first, Numbers first, Collapsible, Two columns, Box per type. When trips differ, Numbers first and Box per type leave out the days, end time and linked route, and One line each leaves out the days in the drawer and the end time and linked route on the page; Rows no longer leaves a dot at the end of a line.
- User, about the header with the price build-up on the Customer Contract page: "siapkan layout lain, macam bento". Customize, **Bento, this page only**: Bento 1 to 6 (`conmix/bento.tsx`, address: last of `parts=`). The month total leaves the header and gets its own box: small boxes (1, 6), a list (2, 3, 4), a sum after Trips and Other Charges (5). With many trips the price history stands beside them.
- A trip without a description is named by its linked route when every trip has its own; our copy of the UAT page has no description column.
- User, about the header with the large amount: read as a wish for more of it (not confirmed). **Headline: Price 2 to 7** (`conmix/pricehead.tsx`): one line, tinted box, progress line, three columns, very large amount, price and time left. They set out the period themselves, so Period, Progress line is greyed. On the page they show the full month total, as Price does.
- "Try with" has 2 schedules, 3 schedules (current, upcoming, passed), 1 driver and Two drivers on one day.
- Fixed on the way: on page v6 the title card was half empty when the facts are below the header; an empty block in the Customer Contract header; the price build-up ran over itself in a narrow column; "Show more" was too light (4.1:1).

## 23 Dec 2026 — Tabs on details pages, cases that combine, alerts that can be turned off, calmer sentence

- User: "tipografi sini juga tidak rapi" (header model Sentence). Too much of it was bold, at a size of its own, and dates broke in the middle. Now body size, one or two bold parts (what, the time, the price), dates and times stay whole, "Not applicable" is left out, and a trip that starts and ends at the same stop says so once. Trips, Incidents, Customer Contract.
- User: "di detail trip dulu ada tab sekarang tidak ada, harusnya itu masuk di customize". Under Customize, details page only: **Tabs** (No tabs, Underline, Pills, Folders, Full width, On the left) for all three modules, and for Trips **Current, Upcoming, Passed** (Below each other, or three tab looks). Tabs show their number; Schedule and Driver follow the period. Drawers stay without tabs (product team). Default of both: as it was, no tabs.
- User: "harusnya ini bisa di mix and match untuk case nya". "Try with" is now cases to combine, in the groups A lot of, Long, Without, Also; an opposite case switches off. "Almost empty" and "Everything at once" are one click. Address `data=drivers,noRoute`; old links (`data=all`, `many`, `empty`) work.
- User: "harusnya ada opsi disable alert". Theme, Problems: **Can be closed** (until the record is opened again, "Show n alerts" brings them back) and **Off**. Customize: a checkbox per kind of alert for Trips and Incidents (address `mute=`).
- Without the alert, an open day only shows in the schedule. The panel's audit marks that as slower.

## 23 Dec 2026 — Freeze on scroll, equal boxes below the header, content color and typography

- User: "saya mau freeze nya jika itu di scroll saja ke samping". On the Trips table, Status and Last Updated On now lie at their own place at the end and pin to the right only once the table is scrolled sideways, with the shadow. In every column layout that has them last. Start Time was already like that. At rest Status is therefore off screen when the table is wider than the page.
- User: "12 hr nya tidak dibawah dong, tinggi box nya nanti jadi beda". In the row below the header a note never has its own line: up to 12 characters it sits beside the value, a longer one beside the label. Only a long value itself (a company name) can take two lines; the boxes then still share one height.
- User: consider colour and typography variations too. Three new theme parts, for Trips, Incidents, Customer Contract and Assign Driver: **Content color** (Neutral, Schedule and icons, Soft fills, Title bars, Labels, Values, Whole background, Two colors, All together), **Typography** (Standard, Smaller, Larger, Light, Strong, Big titles, Big values, Bold labels, Capital labels) and **Font** (Helvetica, System, Humanist, Verdana, Trebuchet, Serif titles). The colour is the header's own, also when the header is white. Chips, links, warnings and buttons keep theirs. The first option of each is the look as it was; Default and Product are unchanged.
- A "Rounded" font was tried and left out: Chrome has none that comes with the computer.
- Fixed: weekday names above the schedule were too light to read well (3.4:1).

## 23 Dec 2026 — Row below the header, tables inside, and extreme sample data

- User: the product team's drawer has a section below the header; add it to the mix as theme, 8 to 10 variations. New theme part **Below header**: Grey strip, White strip, Color strip, Cards, Floating card, With icons, Centered, Value first, One line, First one bigger. Facts in the row are not repeated elsewhere; a header model that already tells everything is turned back to the plain title.
- User: variations for tables in the drawer, also theme, only where a table exists. New theme part **Tables inside**, ten looks, one of them "Same as main table", which follows the Trips listing.
- User: "data yang kamu beri masih terlalu sedikit, kita butuh data yang lebih extreme ... harus ada di variasi juga". The panel has **Try with**: Trips (14 drivers, 12 schedules, long names, 32 stops, almost empty, everything at once), Incidents and Customer Contract (many, long names, almost empty, everything at once). Address: `data=`. It replaces the open record on screen only; listing, counts, edit form and stored data stay. All sample people are fictional.
- Fixed with that data: many stops drawn on top of each other in "line"; dates of coming schedules squeezed under the avatars; the claims table wider than its section; duplicate keys for equal attachments; long remarks filling a whole column. Long lists start with 6 to 10 items and "Show n more" (days without a driver and the last stop always show), long text shows 2 to 4 lines and "Show more". Default and Product are unchanged.

## 23 Dec 2026 — Details section: eight looks, and fields can be hidden

- User: the two-column details concept is used in many places, so give it variants, and let us remove values that are not important through the switcher.
- New theme part **Detail look**, for Trips, Incidents and Customer Contract: Lines (as it was), No lines, Label on the left, Line in the middle, Soft cells, Table cells, Value first, Three columns. Picking one also turns on key facts "Details section". Wide pages use more columns, as before.
- **Customize** has a checkbox per field, what to do with empty fields (as "-", in one line below, hide) and where to hide (drawer and page, or drawer only). Per module, in the address as `hide=`. The last field cannot be unticked. Default and Product always show every field.
- Fixed: "Starts in 5 days" stood under End Date; it is now under Start Date.

## 23 Dec 2026 — More header models and key facts, title colour, Product next to Default

- User: "variasi header tambah lebih banyak lagi, tambahkan juga variasi title color". Eight new **header models** for all modules: Initials, Three boxes, Three columns, One box, Text lines, Two calendar tiles, Rows with icons, Line above (15 in all). Drawn once in `detailmix/blocks.tsx` (`Model`), filled by `modelOf` in each module.
- **Title color**: Black, As the header (dark version of the header colour), Blue, Navy, Teal, Green, Purple, Plum, Brown, Slate. **Color on**: Main title, or section titles too. Also in Assign Driver. Lowest contrast on any header colour 5.7:1. Status chips are unchanged; no red.
- User: "key fact juga tolong tambahkan". Seven new **key facts** looks: Two columns, Value first, Labels in line, Divided, Ruled rows, Rows in a box, First one bigger (15 in all).
- User: put the product team's design next to Default, "agar saya mudah compare". The Trips panel has a **Product** button beside Default, for drawer and page (`style=product`). It is the design from the product team's own references of 22 Dec, which went out with the earlier designs and is back from the backup, unchanged. Its labels are the product team's. Incidents, Customer Contract and Assign Driver have no product team design, so they show Default then.
- Judgment call: a ticket-shaped header was made and dropped again, because Ticket is on the removed list. The theme style Soft uses Initials.

## 23 Dec 2026 — More colours for the header

- User: "tambahkan lebih banyak untuk header untuk warna". New theme part **Color** with 11 light tones (Blue, Sky, Teal, Green, Lime, Sand, Peach, Lilac, Indigo, Stone, Grey), and three more backgrounds (Deeper, Fade right, Two colors) beside Light, Fade down and Inset card. 66 combinations, for all modules and Assign Driver.
- "Blue tint" and "Blue fade" are now Light and Fade down in Blue; "Grey" became a colour. Older links still open. Fade down is a little stronger than Blue fade was.
- Judgment calls: no red (reads as an error, and the user rejected the red box) and no dark header (removed from the tables). Text on every tone is at least 4.5:1; "8 days left" is darker on the deeper fills.
- Fixed: Inset card on page v3 no longer shows an empty strip of colour.

## 23 Dec 2026 — Theme for all modules, Customize per module

- User: a theme ("misalnya header modelnya") must apply to every module once applied; content is customized per module. The design panel now has two sides: **Theme, all modules** and **Customize <module>**.
- Theme: header model, background, key facts, problems, layout, sections, titles, radius, spacing, outer padding, and on pages the version, header layout and page layout. One store for Trips, Incidents, Customer Contract and Assign Driver. "Default" also goes for all of them.
- Customize: order, schedule, drivers, route, notes, trips, charges and so on, stored per module. Judgment call: until something is customized a module shows the content suggested for the style; after the first change a new theme leaves its content alone ("Use suggested" goes back).
- The headline was split: Title, Sentence, Slim, When and who, Two boxes, Start to end and Calendar tile are header models (theme); Next run, Customer first, Price, What happened and so on are a module's own headline, used with the model Title.
- Options that a module would turn back (a table in half a page) are greyed out instead of doing nothing.
- Changed looks: Trips Inset has the Calendar tile like the other modules (was Next run); the Assign Driver header takes the theme's background.
- Addresses: `style=` and `v=` carry the theme on every module's page, `content=` and `parts=` the module's own content. Older links still open.

## 23 Dec 2026 — Classic style, schedule without a calendar, route code only, missing data; earlier designs removed

- User: the product team is happy with the current Trip Details concept, so it is an option in every module: key facts "Details section" (label above value, two columns, a line per row, empty fields as "-") and a 17th style, **Classic**, in Trips, Incidents, Customer Contract and Assign Driver.
- User: the schedule leaned too much on calendar shapes. New schedule looks: Schedule card, Driver cards, Driver lines, In words (`trips/drawermix/roster.tsx`). Used by Classic, Tiles, Ticket, Airy and Lean.
- User: data may not be filled in yet, and often there is only a route code. New route option "Code only" (Classic, Numbers, Grey top, Lean): no Route Details section, the code opens the stops. In our copy of UAT 40 of 123 trips have no route and 96 no Contract ID.
- Missing data: no empty boxes. Trips and Customer Contract drawers name what is not filled in on one line; the trip page uses rows when the main column would be nearly empty; a trip without active days no longer reads "Runs No Active Day".
- Removed on request: the "Earlier designs" list in the Trips panel with its designs (Figma F2 to F6, Product, Ticket, Split, Drawer A to C, D, E, C, A, O and P drawers). 26 files deleted, shared parts and tables kept. Old links show the Default.
- Assign Driver: the style switcher now shows on the Create and Edit Trip page before the dialog is open; picking a style opens the dialog.

## 23 Dec 2026 — Trips table: Sky is the start, frozen Status and Last Updated On

- User feedback: the Sky mix is what mixing starts from (`START` in `trips/tables/mix.ts`), used when no style was picked before. "Default" still returns to the original (UAT) table.
- New part Freeze: "Status and Last Updated On" (two columns) or "Both in one column" (58 px narrower, both still sortable). New ready-made style "Sky, frozen". Shuffle keeps the freeze choice.
- Only for the Original and Clean columns; the row is hidden for the others, most of which already freeze their status column.
- Fixed: a sorted frozen column was see-through in Clean.

## 23 Dec 2026 — Mix and match based on the UX audit

- User feedback: "option mix and match itu harus didasarkan ux audit juga". The Default designs of Trips, Incidents, Customer Contract and Assign Driver were audited; every option was then measured against the same user questions.
- The Design panel lists the audit problems and how the mix on screen answers each; an orange mark means slower than with another option.
- Removed, failed the audit. Trips: headlines Big time and Day bar; schedules Timeline, Day list, Day letters, Coverage, Periods; problems By the schedule; 1 column. All modules: key facts Icon strip and Icon cards; header Corner glow. Incident: the Category part.
- Fixed. Trips: driver names always readable (Sky cards showed initials only), a public holiday says so in the week, "No Driver Assigned" said once. Incident: what happened stands under the title in every style (was 324 to 624 px down). Contract: charges on one line in Calm, Numbers, Grouped, Ticket; history table newest first. Assign Driver: a taken day shows the name, open days are always named, the dropdown notes busy drivers.

## 23 Dec 2026 — Same 16 styles in Trips, Incidents, Customer Contract and Assign Driver; UX audit, part 1

- User feedback: a style such as Calm must exist in every module and look the same. The names and finish now come from one list, `detailmix/styles.ts`; TypeScript fails when a module misses one. Old style links for the three drawers still open.
- Assign Driver: new mix and match (`trips/assign/`), 16 styles, the current dialog stays as Default. Rules live once in `useAssignDriver`. The open dialog and style are in the address (`drivers=1&assign=calm`). Esc closes an open picker first, not the dialog.
- Audit fixes: facts always in the header, short sections in two columns, one footer wording, text links reachable by keyboard, readable blue and amber text, no repeated two-stop route.

## 23 Dec 2026 — The new Trip headers also in Customer Contract and Incident
- User: "pastikan update drawer header di trip itu juga update ke customer contract dan 2 modul lain". Drawer and details page. Modules on the shared mix are Customer Contract and Incident; Service & Maintenance has no details drawer, so nothing was changed there (second module to be confirmed by the user).
- Customer Contract, 6 new Headline options: Slim, Who and when, Two boxes (Price and Contract Period; on the page Customer Code, because the total stands in Price Summary), Date progress, Calendar tile (the date that matters: start or end), Customer first.
- Incident, 6 new: Slim, When and who, Two boxes, Incident to report, Calendar tile, Liable Party first. An empty Liable Party reads "Not filled in yet".
- Not taken over: Day bar, Next run, From and to. Contracts and incidents have no hours or stops, so they would be invented.
- Shared looks moved to `detailmix/blocks.tsx` (Leaf, Mono, Slim, Duo, Pair, DateLine, `topFor`); Trips uses the same ones. Fixed for Trips too: the second of the Two boxes sat 10 px lower in styles with divider lines.
- Choosing a Category look in Incident only resets the headline when the headline hides the category.
- Checked with worst-case data (long and unbroken names, no price, no end date, Ending, Upcoming, Voided, no Liable Party) at 1440 and 1280.

## 23 Dec 2026 — Eight more Trip headers
- User feedback on the Trips drawer header: "saya tidak suka, coba berikan lebih banyak varian". New Headline options in the mix, for drawer and details page: Slim, When and who, Two boxes, Start to end, Day bar, Date progress, Calendar tile, Customer first. Reasons and trade-offs: TRIPS_KNOWLEDGE "Header variants".
- Long titles (user: "harus memikirkan worstcase juga"): chips follow the last word, the title runs around the drawer's buttons, a time never breaks, buttons are never pushed out. Fixed in all Trips designs, also the earlier ones; before, a long word without spaces pushed Edit out of the drawer. New design-revamp rule 13.
- "Booking Type: Not applicable" shows its label in the looks without labels. The 16 ready styles keep their headline; "Big time" is not removed yet.
- Checked: 8 headers in 4 styles, drawer and 5 page versions, 3 trips at 1440 or 1280 (768 screens): no overlap, no overflow, no console errors.

## 23 Dec 2026 — Trips use the UAT data and title
- User request: "datanya samakan saja dengan UAT, cek secara detail". The 14 Figma sample trips are replaced by the 122 trips read from UAT (`src/components/trips/uatTrips.ts`), with real dates instead of dates relative to today.
- Title in the drawer and on the page is UAT's: route code and start time, "WP1 (6:00 PM)"; without a route "(4:00 AM)". The small line above the title (route code and type) is gone: it was our own addition and confused the user. Customer Code now has its own label.
- Booking types are Term, Ad-hoc, Not applicable; trip types Internal Ops, Fixed, Shuttle, Disposal, One-day; statuses Active, Upcoming, Inactive ("Ending" is now a note and the Trips Ending card, not a status). An open end reads "Ongoing". Blackout Days show their reason.
- Drivers and phone numbers are made up; no real names are copied. Pax per stop is unknown on UAT's trip pages, so it is left out instead of shown as 0.
- Checked: the first six columns and the status of all 122 trips equal UAT; 16 drawer styles and 96 page versions at 1440 and 1280, the earlier designs, table looks, edit and create form.
- Added from the UAT screenshots of 7 Dec in Figma Screen Compare (user: "ambil saja dari sana"): schedule and change history of QATEST-R1 (10:00 AM), all stops of WP123 with pax and waiting time (Routes module corrected too: Office In, Jurong), type and label of A&A East, Trip Status filter options (Active, Ending, Inactive, Upcoming, Cancelled).
- The Unassigned card now counts as UAT does in those screenshots: Upcoming trips without a driver on duty, no Active trips. It shows 25; UAT 27, and up to 2 of the missing trips are Upcoming. The "No Driver Assigned" notes still cover Active trips.
- Not complete: 4 of UAT's 126 trips are missing (3 that UAT itself cannot open, 1 missed by its paging); schedules of 24 Upcoming and 59 Inactive trips could not be read (UAT returned 0 records in every module checked, also after a new sign-in), so they are empty here.

## 23 Dec 2026 — Outer padding option for drawer and details page
- User feedback on the Trips drawer: the outer container padding is too big. New Style part "Outer padding" (8, 12, 16, 24, 32) in Trips, Incident and Customer Contract, shared by drawer and page like the other style parts.
- Default is now 16 px in every style: the drawer had 32, the page already had 16. Header and content use the same value, so they stay in line. The UAT and earlier designs are unchanged.

## 23 Dec 2026 — Every screen has its own address
- User request: "URL tolong dipisahkan, saya susah kalau mau buka 2 browser dan lihat 2 sample". Until now every screen was `localhost:5173/` and all tabs shared one design choice.
- The address names the page, the open record and the design: `#/trips/t1?design=mix&style=calm&v=2`, `#/incident?open=INC-…&style=headline`, `#/customer-contract/1?style=ledger&v=3`, `#/fleet/v1?design=b`, `#/trips?table=soft-card`. A hand-made mix is in the address too, so a copied link shows the same screen.
- Each tab keeps its own style (session storage first, then the last one used anywhere). Refresh stays on the screen; Back and Forward work, and keep the current style.
- Code: `src/url.ts` (hooks, style registry), `src/routes.ts` (page to path). Storybook is not affected: without `startUrl` the hooks are plain state.
- Clicking the sidebar entry of the module you are in now returns to its listing.
- A contract, trip or other record that does not exist shows its listing or "not found" instead of a blank page.
- Checked headless: 26 modules open by address; records open, survive a refresh and go Back; wrong ids; two tabs with different styles; 9 create pages; Trips and Fleet save.
- Not in the address: filters, search, page number, dialogs, unsaved form values, Live Tracking's selected stop, detail drawers in Leave and Personal Dashboard. Records created in the app are still gone after a refresh.

## 23 Dec 2026 — Drawer and details page share one style, page versions v1 to v6
- User request: drawer and page were not in sync; the drawer is the reference ("drawer calm, nanti di detail ada calm v1, calm v2"). Done for Trips, Incident and Customer Contract.
- The style is stored once (the drawer's). The page stores only a version and its own parts. A style part changed on the page changes the drawer too. Replaces the separate page presets and "Same as drawer" (`linkPage` in `detailmix/engine.ts`, `PagePanel` in `detailmix/MixPanel.tsx`).
- Page header layouts (user: "perlu lebih banyak variasi lagi"): facts below, on the edge, beside, floating, two cards, one line; Trips also "With next run". New header band "Corner glow", facts "Icon strip" and "Icon cards".
- Trips drawer: 8 more Schedule looks (Next runs, Today and next, Day ranges, Week bar, Day letters, Driver table, Coverage, Periods). All 16 drawer styles keep 2 columns (user feedback).
- Removed on the user's request: details pages P6 to P10 (their drawers stay).
- Checked headless at 1440 and 1280 px in the three modules: all styles and versions plus shuffles, style equality of drawer and page, Default; no overflow, no console errors. Every style and width was run on at least one record, not every record.
- Not checked: widths under 1280 px, screen reader.

## 23 Dec 2026 — Incident and Customer Contract: drawer and page mix and match
- User request, same feedback as Trips. Opt-in: the UAT look stays the default; 8 drawer and 8 page styles each, own data rules, status chip unchanged. Code: `servicemaintenance/incmix/`, `contracts/conmix/`.
- Sample data: INC-2026-240092549 got fictional remarks, timeline, attachments and 2 paid taxi claims, visible in the UAT look too.
- Decided (user, 23 Dec): the details page in the new styles shows the calculated Price Summary like UAT, also when it is $ 0.00 because no trip or charge has a price. The drawer shows the contract's Price, as in UAT.
- Kit fixes: box padding no longer depends on older section rules (titles side by side line up); the panel's shadow no longer falls on the drawer.
- Not checked: Incident Download, contracts without any trip or charge, widths under 1280 px, screen reader.

## 23 Dec 2026 — Trips drawer and details page: 8 more styles, own page mix and match
- User feedback: status chips must keep the current component in every style; 8 more drawer styles; smarter decluttering; the details page was still poor and needs its own mix and match; the same for Incident and Customer Contract (done, next entry).
- Drawer: 16 ready-made mixes. Details page: 8 mixes with their own layouts; it follows the drawer until one is picked on the page.
- Why the page was rebuilt: it was the drawer stretched wide (half empty, start time shown 3 times, route name 4 times).
- Shared kit `src/components/detailmix/`. Its css imports the drawer mix css, so load order no longer depends on which screen opens first.
- Details page layout follows the trip: a short weekly schedule gets its own short row, a long cycle gets the look-ups stacked beside it.
- Not viewed yet: an Inactive trip and a trip without a route (neither is on the first page of the list).
- Checked for Trips at 1440 and 1280 px on 4 trips: every mix plus shuffles, no overflow, no console errors, chip identical. Details: TRIPS_KNOWLEDGE.

## 23 Dec 2026 — Route Point Manager matched to UAT
- User request: same as UAT. Correction: UAT shows a search-first table like ours, not a map and list as noted before (the first pass only saw the empty start screen).
- Column widths, start screen, Linked Routes dialog (four columns, no footer), drawer (large title, own button row, 717px map) and details page (fields left, map right, "Drawer view") now follow UAT.
- As in UAT, the drawer and details page no longer list linked routes or coordinates: routes are in the listing's dialog, coordinates on the edit page. The dialog's "View Route" link, which only showed a message, is gone. A point image still shows when there is one (UAT not checked with an image).

## 23 Dec 2026 — App matched to the live UAT site (all but Trips)
- User request: compare interactions and look with the live site and make it pixel perfect; Trips left out while its design is still being explored. Reference: `knowledge/modules/UAT_SPEC.md` (new, measured on the live site at 1440×1024). Checker: `node tools/uat-measure.mjs "Fleet,Customer" [screenshot-dir]`.
- **Shell** (`src/components/layout/`): sidebar has UAT's order, groups and sizes; "Search menu" now filters; open groups, collapse and scroll survive a page change; collapsed mode has tooltips and flyouts. Top bar: Search… opens a command palette (also `/` and `⌘K`), language list, account menu. Breadcrumb first item is a link; the title scrolls with the page. The version text is gone (not in UAT).
- Screens UAT does not have (Personal Dashboard, Roster Calendar, Sub-contractor Fleet, Invoice, Invoice 2.0) moved to a last group "Prototype" so the rest compares one to one.
- **Theme**: `src/uatTheme.ts` holds UAT's tokens. AppLayout applies it everywhere except Trips, which keeps `src/theme.ts`.
- **Kit** (`src/components/uat/`): StatCards, ListToolbar, FilterButton, ListTable, DetailDrawer and friends, one place for UAT sizes. Fleet is the reference conversion; every other module uses the same kit.
- **Modules**: listings got their missing right-hand columns, working filters, sorting and paging, and UAT's drawer or page per row. New: Staff drawer, Employee details page, Merge Contract, Log Payment, Sub-contractor details. Create and edit pages use 16px sides, titles at y 121 and white cards.
- Assumptions, no reference found: contract price and status values, merge rules, Edit Billing Company and Attach Invoice dialogs, detail layouts of Sub-contractor Contracts and Payments, fields in the Staff and Employee drawers. Sample names and dates are invented.
- Known gaps: Live Tracking pills keep "ETA Unavailable" where UAT has Driver Offline, Unassigned and SOS (user decision, 23 Dec 2026: leave as is); AntD logs a dev-only "Static function" warning on toasts.
- Fixed on the way: notification rows could be selected wrongly after sorting; detail pages opened scrolled down; three passenger and recipient samples used real-looking names and Gmail addresses, now example.com.
- Not tested: Routes approve, reject and delete; Incident reopen and cancel; S&M review; saving a Fleet edit; Quotation confirm, duplicate and delete; finishing a contract group; sending email or SMS; uploads.
- Judgment call: table headers stay on one line (user rule) even where UAT wraps them.

## 22 Dec 2026 — Trip drawer: mix and match
- User request: the drawer can be assembled like the table. New design "My mix" (`src/components/trips/drawermix/`): 15 parts in three groups (Top, Content, Style), 8 ready-made mixes, Shuffle, Copy, Default. The details page reads the same mix, so both always match.
- The long design list beside the drawer became a searchable "Earlier designs" field in the same panel; the page uses the same panel. The chosen design and mix now survive a refresh.
- Data: every fact once; the drawer leaves Contract ID, Trip Type, phones, passed periods and all stops to the page.

## 22 Dec 2026 — Table looks narrowed to three
- User kept Soft card, Inset and Sky; the other ready-made looks are gone. Default still returns to the original table. Shuffle only mixes within the kept family.
- design-revamp skill rule 8: list of everything removed so far, not to be rebuilt.

## 22 Dec 2026 — Trips table style: mix and match
- User request: the table selector became a panel where columns, header, header text, sort icon, radius, frame, rows, row height, hover and status are chosen separately, with 11 ready-made styles, Shuffle, Copy and Default. Several looks are new, based on `knowledge/design-system/TABLE_STYLE_RESEARCH.md`.
- S2, S3, S4 and S6 are now presets (Spreadsheet, Sky, Navy, Soft card). X1, O2, O8, P1, P5 and P10 are column options and take any look.
- Secondary text in the Clean cells went from #8c8c8c to #595959 for contrast. The page's design switcher no longer cuts off its longest row.

## 22 Dec 2026 — Trips design tips made simple
- User: "tooltip kurang berguna … terlalu text heavy saya mau lebih sederhana dan mudah dipahami". The tip shown when a drawer or page design is picked is now a small white card: design name, one sentence, one plus, one minus. Every design has one (Product, Figma, F1–F6, Ticket, When who where and Split had none). It closes only with its Close button. The `Why` type is `{ idea, good, bad }` in `designs/RationaleTip.tsx`; the longer reasoning stays in TRIPS_KNOWLEDGE.

## 22 Dec 2026 — Trips tables: one-line headers, P7–P9 removed
- User: "user tidak mau adanya 2 line di table header". Merged columns now name their data side by side ("Driver · Vehicle") on one line; `tables/heads.tsx` holds the shared header and widens a column when its label needs room.
- User asked to drop tables P7, P8 and P9, then P3 and P4, then every O table except O2 and O8, then S1, S5, P2 and P6. The drawers and detail pages of P1–P5 were removed as well; those of P6–P10 and O1–O10 stay in the design switcher. A stored choice of a removed table falls back to Current.

## 22 Dec 2026 — Trips switchers
- User request: the table switcher now floats at the bottom of the listing, can be dragged by its handle (position kept in localStorage `trips.table.switch.pos`), has a Default button that returns to Current in one click, and shows no rationale tip (`tables/TableSwitch.tsx`).
- The design list beside the trip drawer was cut off at the top; it now scrolls within the screen and opens at the chosen design. Its rationale tip stays.

## 22 Dec 2026 — Trips design sets P1–P5 (table + drawer + page)
- User asked for 10 more variations after O1–O10. P1 Ledger + next run, P2 Mono pro, P3 Inbox (4-column table, no sideways scroll), P4 Card grid, P5 Brief + coming up in `src/components/trips/sets3/`, group "Sets P1–P10" in both switchers (keys sp1–sp5 because p1 is Product). Judgment calls: O roast fixes applied (status colour kept, flex-gap meta rows, sentence on the page only); derived "next run" added to the P1 table and drawers. Roast in TRIPS_KNOWLEDGE "Sets P1–P5". Not committed (background task).

## 22 Dec 2026 — Trips design sets O1–O5 (table + drawer + page)
- User asked for 10 more options with data thinking (drawer = quick scanning, table may merge but not drop data). O1 Calm ledger, O2 Ops console, O3 Editorial, O4 Schedule first, O5 Split in `src/components/trips/sets1/`; registered in the design and table switchers under "Sets O1–O10". Judgment calls: Trip Type and Contract ID move to the page; time and date pairs merged into ranges; audit fields become one line in the drawer. Brief, roast and heights in TRIPS_KNOWLEDGE "Design sets O1–O10".

## 22 Dec 2026 — Trips design sets O6–O10 (table + drawer + page)
- User asked for 10 more options covering table, drawer and page, with data thinking ("drawer = quick scanning; table data may be merged, not removed"). O6–O10 were built in parallel with O1–O5 (another agent): `src/components/trips/sets2/`, group "Sets O1–O10" in both switchers. Brief, field decisions and roast are in TRIPS_KNOWLEDGE. Not committed (background task).

## 22 Dec 2026 — Trips tables X2–X5 removed
- User asked to remove X2 Split + preview, X3 Board, X4 Week coverage, X5 Command center. X1, S1–S6 and Current remain.

## 22 Dec 2026 — Trips tables de-stiffened (all S1–S6, X1–X5)
User: "table yang kamu buat itu masih kaku, coba perbaiki semua versinya". Design judgment (head-of-design pass), Current untouched. New `tables/cells.tsx` + `cells.css`: S1–S6 now render `softTripColumns` (same 12 labels; point = type tag + stop name + muted address, one line each, tooltip full text; names 14 px with phones 12 px muted; status soft dot pill; booking type pill; dates with muted "N days ago"; 16 px side padding, ~62 px rows, quiet 44 px 12 px grey header, header dividers removed except faint S2 column lines, 120 ms colour-only hover). Each S keeps its frame/header identity; S4 navy softened to #27324d, S6 20 px padding. X1 uses the same cells; X1–X5 share a softer layer at the end of `explore.css` (white header, #f5f5f5 lines, 12 px radius + soft shadow, weight 500, quick actions replace the date on hover in X1/X5, lighter X4 day cells and X3 lane cards). Tips updated for S2, S4, S6, X1. See TRIPS_KNOWLEDGE "Tables de-stiffened".

## 22 Dec 2026 — Trips drawer: compact E1–E4, new C1–C7, UX roast

User feedback: the drawer only needs compact info because the details page exists. E1–E4 drawers: no duplicated facts (chips vs grid), empty fields hidden, long text clamped, Additional Information as one line, upcoming periods behind the Schedule link. Added C1–C7 compact variants (`drawerux4/`) with rationale tips, aligned pages reused. Roast and heights in TRIPS_KNOWLEDGE.

## 22 Dec 2026 — Trips table: T1–T5 removed, Original styles S1–S6, X1 on original data
User: "Table X1 ok tp data harus disesuaikan dengan yang original" and "T1 - T5 buang saja … ganti radius … table header color variasi minor". Deleted `tables/T1–T5.tsx`, their CSS, registry entries, `arrange` in TripsPage and unused helpers in `tables/shared.tsx`. New group "Original styles" S1–S6: the unchanged Current table wrapped in a style class (radius 0/4/8/12/16/borderless, header white/grey/blue-tint/navy/line/soft grey, hover tints, zebra in S2). X1 rewritten to the Current table's 12 columns, labels and values (pinned Start Time left, Status + Last Updated On right; week dots, pax, flags, booking pill removed). See TRIPS_KNOWLEDGE "Original styles S1–S6".

## 22 Dec 2026 — Trips listing table explorations X1–X5
User disliked T1–T5 table styles ("jangan terpaku dengan component yang ada"). New `src/components/trips/tables/explore/` (X1 Rich rows, X2 Split + preview, X3 Board, X4 Week coverage, X5 Command center) as an "Explorations" group in the table switcher, CSS-grid rows reusing the drawer v3 kit (avatars, week strip, route line, chips). Rationale tip on switch, no timer (user). `TripTableProps.onEdit` for the hover Edit action. Design judgment: Vehicle / Fleet Owner / Next Future Edit move off the row to hover, preview or drawer; "No Driver Assigned" not repeated when the Driver cell says "No driver". See TRIPS_KNOWLEDGE "Listing table explorations X1–X5".

## 22 Dec 2026 — Routes and Account Management modules (Screen Compare round 4 / UAT)
New `src/components/routes/` (Operations > Routes, after Trips; listing, drawer per status, Change History, details page with Current/Future/All Future Edits, create/edit with future edits, approve/reject/delete/download/linked-trips dialogs; Figma Screen Compare page 23:2) and `src/components/accountmanagement/` (top-level after Staff; Accounts + Activity tabs, details/create/edit drawers, suspend/unsuspend; MOVE-4449). Listing sizes measured equal to UAT at 1440x1024. Notes `ROUTES_CODE.md`, `ACCOUNT_MANAGEMENT_CODE.md`. Open items: copy master texts, Route Status filter, Draft required fields.

## 22 Dec 2026 — Page frame, rows and stat cards match UAT
User: "samakan persis". Listing wrappers 32/24/18px → 16px horizontal so tables/toolbars/cards sit at x 266 w 1158 (Staff, Customer, Employees, Fleet, Trips listing, Leave, Claims, Invoice, Customer Notification, Customer Contract, GPS, Inspection, Sub-contractors/Drivers/Fleet/Contracts/Payments, Announcements, Passenger/Driver app accounts, Role, Ops Calendar, Daily Schedule, Route Point Manager). Rows 71px (was 70–78) via per-module CSS + new `.uat-rows` in index.css; 3+ line content still grows. Inspection/Sub-contractors stat cards 131×136. `-apple-system` → Helvetica Neue in roster figmaTokens + live tracking marker SVGs. LiveTrackingTesting2Page: key-spread warning and deprecated `dropdownStyle` fixed (0 console errors on all 29 modules).

## 22 Dec 2026 — App shell matches UAT (top bar + page frame)
User asked to match UAT exactly. New `AppTopBar.tsx` (53px: toggle, Search…, English, help, bell, blue separator, avatar). Title now x 266 y 111 30px; sidebar "ATOMS" + Search menu. Full-height page offsets +53px (quotation, service-maintenance, fleet, live tracking). Open: per-page horizontal padding (content x 283 vs UAT 266); Search menu/Search… are visual only. Details: UAT_SITE_MAP.md.

## 22 Dec 2026 — Screen Compare round 3: nine more modules
- User: "lanjutkan lagi module yang belum ada di vibe coding", in the background, local only (no commit). Built from Figma Screen Compare pages 144:51, 144:77, 144:118, 144:145, 144:179 and Detail Screens 164:2; screenshots in `docs/screens/`.
- Modules (`src/components/<folder>/`, keys in `modules.tsx`): GPS Trip Reports `gpsreports/`, Inspection `inspection/`, Sub-contractors `subconcompanies/`, Sub-contractor Contracts `subconcontracts/` (Operations); Subcontractor Payments `subconpayments/` (new Accounts section); Passenger/Driver Announcements `announcements/`, Passenger User Account `passengerapp/`, Driver App Accounts `driverappaccounts/` (new App Management section). Notes: GPS_TRIP_REPORTS_CODE, INSPECTION_CODE, SUBCONTRACTOR_COMPANIES_CODE, SUBCON_CONTRACTS_CODE, SUBCON_PAYMENTS_CODE, ANNOUNCEMENTS_CODE, PASSENGER_APP_SETTINGS_CODE, DRIVER_APP_ACCOUNTS_CODE.
- AppLayout: Sales > Customer Contract entry for the existing Contracts listing; sider scrolls (menu is taller than the viewport). Contracts `CreateGroupModal`: `destroyOnClose` → `forceRender` (deprecated prop + "useForm not connected" warnings).
- Production quirks kept as captured (empty tables with non-zero cards, Driver App Accounts database error on open, Inspection order not by date); each listed in its note.
- Open: Tablet page (responsive audit of Fleet/Trips/Routes) not built, question to the user; per-module open questions in the notes.

## 22 Dec 2026 — Trips: drawer + page v3 E1–E4 (expressive) + rationale tip
User rejected earlier options as bland. Four concepts (story + week strip, route line, timeline, dashboard tiles) with summary chips in the header; a small rationale tip appears when any option is picked (rule 6). Existing options untouched. See TRIPS_KNOWLEDGE "Drawer + page v3 E1–E4".

## 22 Dec 2026 — Trips: drawer + page options D1–D4
- New `src/components/trips/drawerux2/` (template kit, four layouts, CSS) and a "Drawer + page v2" group in `designs/index.tsx`: D1 Key facts first, D2 Schedule first, D3 Section cards, D4 One screen. Each option has a drawer and an aligned detail page (same sections, order, labels, 2-column grid; the page adds all periods, Blackout Days, Route Details stops, Future Edits, View Change History).
- Why: product-team feedback on round A–C (drawer = quick view of selected details, 2 columns over label-left, too much white space, no tabs, template reusable for other modules) and the user's design-revamp rules 2–4. Brief per option in `TRIPS_JIRA_RULES.md`.
- Open: user to pick an option or mix of template rules.

## 22 Dec 2026 — Trips listing: table variations T1–T5
- User: "kerjakan juga untuk table component redesign … 4 - 5 variasi ambil trip sebagai contoh jadi nanti ada switcher nya"; app first, Storybook later. New `src/components/trips/tables/` (T1 Figma refined, T2 Compact, T3 Attention first, T4 Two-line, T5 Pinned + columns) sharing one data layer, row click → existing drawer; switcher on the Trips listing, choice stored in localStorage; old table kept as "Current". `TripsPage.tsx` edited only to plug it in.
- Judgment calls: problem flags (To Review, Schedule Clashed, No Driver Assigned) derived from the data and shown in the row (the current table hides them); stop descriptions shortened to the stop name with the full text on hover. Briefs and open questions: `TRIPS_JIRA_RULES.md` "Listing table variations T1–T5".

## 22 Dec 2026 — Staging work synced
- Synced from the staging copy: Trip drawer options A–C (`src/components/trips/drawerux/`), 5 modules from Screen Compare round 2 (Operations Calendar, Daily Schedule, Staff, Employees, Role). Staging copy retired at the user's request ("kita sudah tidak butuh staging, jadi push semua ke main").
- design-revamp skill: rules 2–4 added (design thinking + UCD with clear reasons; drawer and detail page redesigned together; product-team drawer feedback).

## 22 Dec 2026 — Screen Compare round 2: five more modules (staging)
- User: continue building the other modules from Figma "Screen Compare", in the background. Built in `WP_ATOMS-staging` only (user is presenting from WP_ATOMS); **sync to WP_ATOMS after the presentation**. Source page `162:2` (Operations Calendar, Daily Schedule, Staff, HR and Role); 25 reference screenshots exported to `docs/screens/` (OPC-01..06, DSC-01..06, STF-01..05, EMP-01..04, ROL-01..05).
- Modules (`src/components/<folder>/`, keys in `modules.tsx`): Operations Calendar `opscalendar/` and Daily Schedule `dailyschedule/` under Operations; Staff `staff/`, Employees `employees/`, Role `role/` as top-level menu items (production: Staff, Human Resources > Employees, Role). Notes: `OPERATIONS_CALENDAR_CODE.md`, `DAILY_SCHEDULE_CODE.md`, `STAFF_CODE.md`, `EMPLOYEES_CODE.md`, `ROLE_CODE.md`.
- Skipped: Leave, Roster, Claims (page `162:100`), Fleet, Trips already exist in the app. Judgment call: DSC-04 shows a production bug (plates turn "No Vehicle" after Cancel); not reproduced.
- Remaining Screen Compare pages for later rounds: GPS Trip Reports `144:51`, Operations Listings `144:77` (Live Tracking, Inspection, Customer Notification), Sales Listings `144:118` (Customer Contract), Sub-contractors and Accounts `144:145`, App Management `144:179`, Tablet `137:2`, Detail Screens `164:2`.

## 22 Dec 2026 — Trips: Drawer UX options A–C (staging)
- User: rebuild the trip drawer from the data and the Figma UX audit, three extra options, in the background. Built in `WP_ATOMS-staging` (user is presenting from WP_ATOMS): `trips/drawerux/` (A "Figma reordered", B "Grouped", C "Problems first"), registered as group "Drawer UX" (keys `da`, `db`, `dc`, page = F1). Each option answers the audit findings in `TRIPS_JIRA_RULES.md` (Drawer UX audit). Labels kept from Figma 14343:177242. Mock data: two trips added (Pioneer Link 3 with a clash and a day without a driver; Kallang Adhoc 1 with empty optional fields). Optional `onNavigate/onChanged/onDeleted` on the drawer props so the new drawers build their own Actions (Set as Reviewed). Not yet synced to WP_ATOMS.

## 22 Dec 2026 — Trips Figma: rollout to COMPASS done
- User approved the pilot ("setuju tapi kerjakan di background"). 131 screens and parts built on page `16369:547557`, checked pair by pair (text, states, pixels, key audit, icons). Routines exported to `tools/figma/routines/tripsMigration.js`; state in `TRIPS_FIGMA_MIGRATION.md` §0. Open decisions are on the Review notes page.

## 22 Dec 2026 — Trips: six versions removed
- User removed Checklist, Calendar, Summary, Overview, Timeline and F3 Two columns from the page and drawer switchers; their code is deleted (`designs/bodies.tsx`, `figmaclean/F3.*`). Ten versions remain.

## 22 Dec 2026 — Storybook: one entry per component
- User: merge stories whose component does the same job. 55 per-screenshot stories became 20 "Components/…" entries with module variants and "All variants"; renders unchanged. See `COMPONENT_COMPARE_STORYBOOK.md`.

## 22 Dec 2026 — Trips: Figma labels restored, six Figma-faithful versions, product version
- User: labels must stay Figma's; asked for six versions that keep Figma but are cleaner, page and drawer both. Product team's page and drawer design added as "Product". Product team's Fleet details wireframe added as option "K Product" (`fleet/redesign/product.tsx`). `trips/figmaclean/` (P1, F1–F6); eight earlier designs relabelled. See `TRIPS_JIRA_RULES.md` §3.A.

## 22 Dec 2026 — Five modules from Screen Compare in the app
- User: build the other module pages from Figma "Screen Compare" in parallel, five modules first. Customer, Quotation, Route Point Manager, Sub-contractor Drivers, Sub-contractor Fleet, Service & Maintenance and Incidents built, routed through `src/components/modules.tsx`, menu entries under Operations and Sales Module. Reference screenshots in `docs/screens/`. Notes: `CUSTOMER_CODE.md`, `QUOTATION_CODE.md`, `ROUTE_POINT_MANAGER_CODE.md`, `SUBCONTRACTORS_CODE.md`, `SERVICE_MAINTENANCE_INCIDENT_CODE.md`.
- User correction: screens belong in the app, only components in Storybook. The screen stories were removed; Storybook holds the Component Compare set only.
- Breadcrumb in `AppLayout` lost its spaces ("Trips/ Trip Details"); now uses non-breaking spaces.

## 22 Dec 2026 — Storybook with the Component Compare screenshots
- User: "untuk yang component buatkan storybook saja … kerjakan secara paralel". Storybook 8 added (`.storybook/`, `npm run storybook`); AntD theme moved to `src/theme.ts` for app and Storybook; 54 reference images in `docs/component-compare/`; stories in `src/stories/` (five groups). See `COMPONENT_COMPARE_STORYBOOK.md`.

## 22 Dec 2026 — Trips: all earlier options removed, eight new designs
- User: "tidak ada yang cocok dengan saya buat 8 versi lagi", free to change structure and layout. New `trips/designs/` (Ticket, Checklist, Calendar, Summary, Overview, When who where, Split, Timeline); page and drawer share one body. `bento/`, the first `designs/`, `clean/` and `drawers/` deleted.

## 22 Dec 2026 — Trips: five clean designs for the details page and the drawer
- User: earlier options "masih kurang bagus dan tidak rapi"; asked for five more, including minimal and clean. `trips/clean/`: Minimal, Clean, Tabs, Cards, Planner; one body per design shared by page and drawer. Older options moved to an "Earlier designs" select. Waiting for the user's pick.

## 22 Dec 2026 — Trips Figma migration: pilot built
- 8 screens, one per type, rebuilt on COMPASS and ATOM (`Library=COMPASS`) beside their legacy copies; 6 `TR/…` components. Differences and 7 questions wait for the user in `TRIPS_FIGMA_MIGRATION.md` §5. Routines saved in `tools/figma/routines/tripsMigration.js`. Not published.

## 21 Dec 2026 — Trips Figma migration started
- User: "MCP sudah aktif di trips, tolong kerjakan di background". Inventory of 151 screens, key audit, pilot page with 8 legacy copies, review notes page. The new versions wait for the library imports, which hang until the plugin is reopened. Legacy section unchanged. See `TRIPS_FIGMA_MIGRATION.md`.

## 21 Dec 2026 — Trip drawer: eight versions paired with the details designs
- User: "buatkan 8 versi drawer ya, drawer harus align secara design dengan yang ada di detail". `trips/drawers/` has one drawer for Grid, One screen, Side panel, Journey, Drivers, Agenda, Bento 1 and Bento 2. Drawer and page share one choice, so "See full details" opens the matching page and coming back keeps it. The Figma drawer stays as "Now". Waiting for the user's pick.

## 21 Dec 2026 — Trip details page: six more designs
- User on the bento boards: "masih belum bagus, coba buat 6 variasi lagi". Added `trips/designs/`: Grid, One screen, Side panel, Journey, Drivers, Agenda, each with its own layout and style. Page opens on Agenda; "Now" and the bento boards stay in the switcher. Shared logic moved from the bento tiles to `trips/view.tsx`. Waiting for the user's pick.

## 21 Dec 2026 — Trip details page: bento boards replace the six looks
- User: "tidak ada yang bagus saya mau sedikit menerapkan bento model … remove semua opsi dan buat ulang". `trips/looks/` deleted; `trips/bento/` has ten tiles in three arrangements. Fleet options unchanged. Waiting for the user's pick.

## 21 Dec 2026 — Trips completed, six trip looks, five Fleet structures
- User: "kerjakan semuanya langsung dan lengkap", "sesuaikan dengan figma ya", "untuk trip buatkan 6 variasi UI yang ada". Trips now has create, edit with future edits, active days, drivers, blackout days, linked route, batch blackout and change history, compared with the Figma frames. Differences and assumptions: `TRIPS_JIRA_RULES.md` §2.
- Trip details page has six looks next to the Figma version; Fleet details page has five content structures (F to J) next to the looks. Both use `common/DesignSwitcher.tsx`. Waiting for the user's pick.
- Correction: "Copy" on the Trips Figma page is the wording table for repeating patterns, not a duplicate-trip feature.

## 21 Dec 2026 — Trips module in the coded app
- User: "coba buat halaman trip … di vibe coding" with the Trips Figma page. Built the listing, drawer, details page, schedule preview, route points, CSV download and delete from "Iteration 4.0". No Jira source; assumptions are listed in `TRIPS_JIRA_RULES.md`. Create, Edit and Change History are not built.

## 21 Dec 2026 — Fleet details page: options kept switchable
- The options were briefly reduced to C Summary, then restored because the user still wants to compare them. The page opens on C. Uploaded files without a preview show a file icon.

## 21 Dec 2026 — Fleet details page: options, round 3 (prototype)
- User: "saya mau flow tetap sama. cuman fokus pada detail page saja". Round 2 had moved actions out of the Actions menu and changed the tabs. All five looks now keep production's flow; a browser check compares menu, tabs and index with the production page.

## 21 Dec 2026 — Fleet details page: options, round 2 (prototype)
- User was not satisfied with round 1 and asked for cleaner designs with complete data. All five options redrawn in one visual language (`redesign/redesign.css`); Vehicle story replaced by One sheet; mock vehicles completed in `sampleData.ts`. The page now opens on option A; "Now" shows the production layout.

## 21 Dec 2026 — Fleet details page: 5 redesign options (prototype)
- User asked for a UX analysis and five options. All five run on the real mock data behind a switcher on the details page; the production layout stays the default ("Now"). Analysis and recommendation: `FLEET_KNOWLEDGE.md`, "Details page redesign".

## 21 Dec 2026 — Edit Vehicle in the coded app (MOVE-601, 603, 792, 828)
- User: "Ya, buat Edit". The create form became `VehicleFormPage.tsx` and serves both. Reached from the details page Actions menu: Edit, and Send for Approval for a Pending Information or Rejected vehicle (opens the form and checks the approve-flow fields).
- Rules: no edit when Deactivated or Pending Approval; Approved saves without a new approval and locks Chassis Number and Log Card; saved documents can be replaced, not removed; an inactive driver blocks saving; a corrected expiry date lifts only a system suspension.
- The inactive-driver message and the body of "Save changes for vehicle without approval" are placeholders (`{{refer to copy}}` in Figma).
- Several Other Documents can now be added. Amounts show two decimals.

## 21 Dec 2026 — Create Vehicle in the coded app (MOVE-600, 2554, 665–669, 780–783, 799, 828, 978, 2547)
- User sent two production screenshots and pointed at the Fleet Figma page for the rest. Built `CreateVehiclePage.tsx`: own vehicle (6 sections) and sub-con vehicle (3), chosen from the Create Vehicle menu; Create, Send for Approval, Cancel; duplicate checks; expired dates suspend the vehicle; in-flow sub-con driver; uploads.
- Screenshots win over Figma: three columns, 20MB images, fields not locked behind Chassis Number. Specifications, Financial Data, Documents and modal copy come from Figma section `Updated`.
- Log Card and Inspection Certificate block Send for Approval only, as Figma shows; the MOVE-600 table also asks for them on Create (own vehicles). Open question for product.
- "Is required" messages are placeholders: Figma says `{{refer to copy}}`. Tooltip text "Required to send vehicle for approval" is inferred from the tickets.
- Details now show Certificates & Permits, Specifications and Financial Data for own vehicles, and uploaded files under Images & Documents.

## 21 Dec 2026 — ATOM unified page: audit, naming, merge proposals (Figma)
- User asked to recheck the RPM / SC / SCD patterns for old parts and empty frames, clean the names before publishing, and show which patterns could be merged. Old parts replaced, names cleaned, section `520:127023` added. Details in `ATOM_BUSINESS_COMPONENT_AUDIT.md`. Not published, nothing merged.

## 21 Dec 2026 — Fleet module in the coded app (MOVE-125)
- User: "untuk vibe coding kerjakan untuk halaman fleet, kita akan playaround di sana". Built from 6 production screenshots: Operations > Fleet listing with 7 highlight quick filters, search, filters, sort; details drawer; details page with Vehicle Information / Images & Documents (`src/components/fleet/`).
- The Actions menu content was not in the screenshots, so it follows MOVE-602/603/604/606/670: approve, reject, suspend, unsuspend, deactivate, with conditions, reasons and the active-trips block. Licence plate replaces vehicle code in the copy (MOVE-797).
- Screenshots win over MOVE-797 where they differ: column order, no Updated By column, Fleet Owners not sortable. Phone numbers and staff names are made up.
- Not built: Create / Edit vehicle, change history, actions in the drawer (the screenshot shows none; MOVE-606 asks for them), driver link, own-vehicle sections (MOVE-667/668/669), document upload.

## 21 Dec 2026 — Coded app feature inventory (docs only)
- User asked what the coded app contains. Written to `CODE_APP_FEATURE_INVENTORY.md`; no code changed, app not run.

## 21 Dec 2026 — Sub-contractors: SC pattern components (Figma)
- User: "Ya, buat komponennya". Built `SC/Highlights Card`, `SC/Highlights Card Grid`, `SC/Table Module`, `SC/Sub-contractor Form`, `SC/Confirm Modal` and swapped 125 blocks in `Updated`; all 66 screens stay pixel-identical. 4 duplicate instances caused by overlapping timed-out runs were found by the full-screen comparison and removed. SUBCONTRACTORS_KNOWLEDGE.md §12.

## 21 Dec 2026 — Sub-contractors: `Updated` section built (Figma)
- User found `Updated` and `🧩 SC Pattern Components` empty. Cause: placeholders from 17 Dec never filled after the migration switched to detach + direct swaps (SUBCONTRACTORS_KNOWLEDGE.md §10). User chose a copy of the original design with the new screens: 8 User Flow sections copied, 66 screens replaced in place, annotations kept, grid layout, 0 collisions (§11). Pattern section still open.

## 21 Dec 2026 — ATOM BC: 1:1 COMPASS swaps (Figma, not published)
- User approved swapping the direct 1:1 leftovers in COMPASS variants: Anchor (Frontend Only App), CarOutlined (Content Detail Pages), Button Close + ExpandAltOutlined (Drawers Template), Slot / Icon ×4 with COMPASS inner icons (GPS Tracking/Map). Screenshot-checked; 22/32 sets now clean, 10 need decisions. Library not published (needs the user's yes). Details: ATOM_BUSINESS_COMPONENT_AUDIT.md, 21 Dec.

## 21 Dec 2026 — Production dup sections updated (Incident, S&M) + ATOM COMPASS re-audit (Figma)
- User: update the production duplicate sections with the new screens, clean of the old DS. `🟢 Incident 2.0` `29909:634093`: 28 screen nodes replaced by the NEW screens in place (same position and name); only known leftovers remain (rich-text toolbar, ExpandAlt/More icons, ATOM-native filter dropdown). `🟢 Service and Maintenance 2.1` `27786:406344`: 36 nodes replaced, key audit 0. Annotations untouched. KB §9 in both module files.
- User: re-audit ATOM BC COMPASS variants. 21 of 32 sets clean; 11 still hold old parts, all already listed as open items on 30 Nov (ATOM_BUSINESS_COMPONENT_AUDIT.md, 21 Dec section). Read-only.

## 21 Dec 2026 — Side-by-side layout tidy, Incident + S&M (Figma)
- User asked for a layout that is neither a long vertical strip nor too wide, with no overlapping frames. Both side-by-side pages re-laid into a near-square grid (pairs by render bounds, sections shelf-packed), pattern components re-gridded per set, parked imports into columns. Collision check 0 on both. Restore points "Before side-by-side layout tidy (21 Dec 2026)". Details: INCIDENT_KNOWLEDGE.md §8, SERVICE_MAINTENANCE_KNOWLEDGE.md §8.


## 21 Dec 2026 — Incident rollout 27/27 (Figma)
- User approved the pilot ("oke lanjutkan"); rollout of 19 screens, one per call. Audit found tooltips switched off, icon-only table cells lost, Pre Post Tab chevron, old row-action menu items and placeholder-coloured filled inputs → fixed on all screens (KB §6). Final: parity 27/27, icon counts equal, ATOM BC all COMPASS, legacy untouched; icons ExpandAlt / More pending imports.

## 21 Dec 2026 — Incident pilot (Figma)
- 86 library sets imported after the plugin reopen; 8 local module components rebuilt as `INC/…` twins; new `INC/Header Actions` (COMPASS buttons beside the COMPASS header, which has no action area).
- Pilot 1.1, 2.1, 3.1, 3.11, 4.1, 5.1, 6.1, 9.1: parity 8/8 clean, icon counts equal, screenshots identical apart from the accepted 12 px table text. New routines for lost local overrides, rich-text icon overrides, filter popover content, link-styled cells, cell wrap, tag status, tab height (KB §5).
- Open: pilot approval, rich-text toolbar decision, 4 icons not importable yet.

## 20 Dec 2026 — Incident migration started (Figma)
- File `klLZVU6RWB07TZP3uq0n9K`: inventory (27 screens, 10 flows, 8 local module components, rich-text toolbar without COMPASS equivalent), side-by-side page `29895:164912` with 27 OLD clones, S&M routines copied as `inc…` (via plugin clientStorage). Scope = section "Incident" only, same rule as S&M / SCC.
- Open: imports time out (plugin reopen needed); rich-text toolbar decision (proposal: keep old as-is). KB `INCIDENT_KNOWLEDGE.md`.

## 20 Dec 2026 — Sub-Con Contract & Payment rollout 98/98; Service & Maintenance complete (Figma)
- Sub-Con Contract & Payment (`hxfFmuRHnmfb2yqh4qr8tQ`): rollout finished (98/98, page `22528:438374`) with the new one-screen-per-call runner `sccStepRun` (calls that built two screens hung on the second). Fixed the 10.2/10.3 sub-header and the 15.1 contract filter popover. Icons postponed at the user's request (20 Dec); leftovers listed in the KB §6.
- Service & Maintenance (`OViP8w70ncXYp8IYpQ1vOf`): rollout found complete (35/35). The audit found 5 legacy local masters still on 10 screens; they were swapped to the existing `SM/…` twins, then sizes and states were fixed (Battery Check height + Remark width, Equipment Options = Select, checkbox row width, Tyre form labels → COMPASS). Strict key audit: 0 old parts outside library-native ones; parity 27/35, the rest accepted DS differences.
- Verification pass (user request): fixed Filter Bar visibility (SCC, 42 screens incl. missing Download button), table cell wrap (SCC ×6), filled-input text colour + allow-clear × (S&M 7 screens + 2 masters, SCC 10.4/10.5), header collapse icon (S&M 5.1/5.2/5.4), reverted S&M Equipment Selected variant to DatePicker. New audit checks recorded in LESSONS_LEARNED.
- Key-audit rule tightened (LESSONS_LEARNED): an old part counts as library-owned only if the owner's main component contains that key.

## 18 Dec 2026 — Sub-Con Contract & Payment: side-by-side page and pilot (Figma)
Page `🧭 Sub-Con Contract & Payment — COMPASS side by side` with 98 OLD clones in 32 flow sections; 79 COMPASS / ATOM BC parts parked; routines ported from Route Template plus new fixes (tag cells, ATOM BC header sync, form label marks, menu widths, date selector); local `SCC/Section Header` and `SCC/Table cell · Text + Icon`. Pilot of 10 screens: parity 10/10, only the Download icon left (import blocked). Legacy untouched. Waiting for user approval and answers (KB §4).

## 18 Dec 2026 — Service & Maintenance migration: inventory
- New `SERVICE_MAINTENANCE_KNOWLEDGE.md`: legacy inventory of file `OViP8w70ncXYp8IYpQ1vOf` (flows, screen ids, component keys), plan and open questions; HANDOFF §0.1 row 15. No Figma edits yet.
- User OK on plan (scope section 2.0). Side-by-side page `27753:122596` with 35 OLD clones; 32 COMPASS / ATOM BC sets imported after two plugin reopens.
- Pilot v1 (8 screens, 13 SM/… local patterns from COMPASS): parity 7/8; post-fix routines stored in the file (KB §4).
- 19 Dec: pilot v2/v3 — Header Item + DatePicker Menu imported, key audit 0 old (library-owned excepted), Anchor replaced by COMPASS Tabs (user decision), screenshot fixes.
- Open items: ATOM header height (3.9 clip, 5.1 Edit wrap), library-owned old parts, pilot approval.
## 18 Dec 2026 — Sub-Con Contract & Payment: legacy inventory (knowledge)
New `SUBCON_CONTRACT_PAYMENT_KNOWLEDGE.md`: pages, flows of Production section Iteration 1.0 (Subcon Payment, Subcon Contract), 92 screen nodes, components by set key. Read-only; nothing edited in Figma. Open: scope (older work outside Iteration 1.0), COMPASS import probe timed out, unmapped keys. Requested by the lead session (migration to COMPASS + ATOM BC).

## 18 Dec 2026 — ATOM BC: always use the COMPASS variant (knowledge)

- User rule: every ATOM Business Component instance uses `Library=COMPASS` (default is `Old`). Added to HANDOFF §0.1 G, `MIGRATION_PLAYBOOK.md` (day-one checklist, key audit), `COMPONENT_MAP.md` (rule 5, ATOM BC rows), `migration-catalog.json` (`atomBusinessRule`, `use` per set) and LESSONS.
- Read-only inventory of file `ZpEYnJ4POb86CDMAM3BWCG` (node `484:40914` = a `BusCom-HeaderWrapper` COMPASS variant): 32 sets, all with full COMPASS coverage; COMPASS variants that still nest old parts listed in `ATOM_BC_SAFE_MIGRATION.md`.

## 18 Dec 2026 — Sub-contractors: finishing pass, migration complete (Figma)

- Tables on all 56 listing screens: legacy blank rows kept blank, nested old Tag / Status (labels written back, colour mapped), Avatar, Breadcrumb Link, icons, Pagination Number, Table Header Buttons, Pre Post Tab and Form Label swapped to COMPASS (`tools/figma/routines/scNestedFix.js`); row Actions menus rebuilt from COMPASS Select Menu; `10 / page` disabled where legacy is.
- Open filter popover on 1.3–1.9 rebuilt from ATOM BC Filter 2.0's own dropdown, with the filter count; filter chips on 1.5–1.11 are COMPASS Tag / Basic closeable; allow-clear × on 8 form screens.
- Hidden Edit Image modal removed from 9 NEW form frames (hidden in legacy; SCD precedent). Upload picture card ×8 kept as legacy (user decision, 18 Dec).
- Part 2 (same day): the COMPASS imports succeeded on retry (the library was enabled; the first fetch was slow). Autocomplete fields (51) are now COMPASS AutoComplete / With Button with legacy values, the Street Address loader is COMPASS Spin, and the nested UploadOutlined is COMPASS. Result: parity 66/66; key audit 0 old except the 8 accepted Upload picture cards (`SUBCONTRACTORS_KNOWLEDGE.md` §9).

## 19 Dec 2026 — Route Template: rollout to all 115 screens

- User: "Setuju, rollout". 115/115 NEW screens on COMPASS + ATOM BC in the side-by-side page; key audit 0 old-library instances (top level and nested) outside the COMPASS Side Navbar master; parity 113/115. Fixes during rollout: hand-built anchors with COMPASS badges (RPM way), open menus kept by detaching, Tag / Status labels, new local `RT/Table cell · Text + Tag` (COMPASS has no text + tag cell), table cells with buttons detached, AutoComplete clear icons and With Button. Open items in the KB.

## 18 Dec 2026 — Route Template: legacy inventory

- Pilot (user: "Lanjut pilot", "perbaiki semuanya"): 8 NEW screens (listing, create, edit, delete modal + toast, drawer, download modal, detail page) on COMPASS + ATOM BC, parity 8/8 clean after fixes (wrong BusCom button-group swaps removed, Date Selector one-line, hidden extras, wrapped cells, input size / disabled fills, detached widths). Open: Text+Icon table cells, RT-Section Header, 2 unassigned screens, library-internal old parts. Routines live in the file's root plugin data (KB §6).
- New `ROUTE_TEMPLATE_KNOWLEDGE.md`: pages, 9 flows, ~160 screens and old components by key of file `gm0jNGKxZAMLLDCrUoOfty`; HANDOFF §0.1 B row 13. User OK'd the plan: new page `🧭 Route Template — COMPASS side by side` (`14912:125195`) with 115 OLD clones in 10 flow sections (incl. `0 · Unassigned` for 2 screens outside every flow title, pending the user). Legacy untouched.

## 17 Dec 2026 — Sub-contractors: rollout pass 1 (66 screens)

- **Why:** user approved the pilot ("ya betul lanjutkan").
- All 66 NEW screens built on the side-by-side page with `deepMigrate.js` and post-fixes; key audit 18 old left, parity 48/66 clean, open items in `SUBCONTRACTORS_KNOWLEDGE.md` §5. Experimental `tools/figma/routines/deepMigrate2.js` kept with a do-not-use note.

## 17 Dec 2026 — Quotation: Trips link existing / create new route screens

- **Why:** Denise (product) asked for Figma screens from her reference image while she writes the tickets ("create a new section in quotations module, production page").
- New section `30027:263612` on page Production of `gwDXVtNqkexmNKobJ2boHU`: 8 screens (Route Details removed from the trip drawer; row menu with Link Existing Route / Create New Route / Edit New Route; Select Route modal; new Create New Route modal; linked states; Replace Linked Route and Duplicate Trip confirmations) with notes and flow arrows. Production section untouched. New KB `QUOTATION_KNOWLEDGE.md`.

## 16–17 Dec 2026 — Legacy-parity rule, SCD parity fixes, Sub-contractors side-by-side + pilot

- **Rule (user, 16 Dec):** legacy pages are never edited; the new pages must keep every flow identical and change only the design system. Ticket-backed differences stay but are marked 🎫 + memo (user, 16 Dec). Recorded in `MIGRATION_PLAYBOOK.md` and `HANDOFF.md` §0.1 G.
- **Sub-con Driver (Updated page):** parity fixes part 1 — tables re-filled from legacy column by column, field states, open menus/pickers, carets, disabled states, modal × and counters, clipping, full detail page (SUBCON KB §8.17–8.18). 17 Dec re-check: legacy clean, 0 old-library keys, parity unchanged. Part 2 open (tag icons, field icons, 🎫 marks).
- **Route Point Manager:** legacy-alignment check only (36 ticket-added screens to mark 🎫, 28 note boxes on the worksheet, 5 ATOM BC items waiting for the user).
- **Sub-contractors (new module, file `akcbDM4gFJpqv2um88fv2k`):** one-page side-by-side in the RPM format (user, 17 Dec) with 66 OLD clones; 6 pilot NEW screens on COMPASS + ATOM BC, key audit 0 old, parity clean (`SUBCONTRACTORS_KNOWLEDGE.md`).
- **Tools:** `tools/figma/routines/parityAudit.js` (text on screen, control states, render height), `scdTableParity.js`, `fieldVariantParity.js`, `deepMigrate.js` (key-based deep swap).
- Fleet 2 Dec notes (Component Issue page, CI-13 progress) committed with this batch.

## 14 Dec 2026 — Sub-con Driver: listing table pilot + COMPASS Side Navbar

- **16 Dec 2026 — Mobile: new detail layout** applied in two new sections (Leave Details copy `9748:20029`, Claims copy `9748:20876` with 7 rebuilt Claim Details frames). Originals untouched.
- **15 Dec 2026 — RPM: Side Navbar, Input, Tag / Basic, Button Close → COMPASS** (67 navbars; local RPM components fixed at the main). Remaining old parts sit inside detached ATOM BC drawer header / filter popover — waiting for the user's decision.
- **15 Dec 2026 — RPM: old Button → COMPASS Button on section Updated.** 107 instances (20 in local RPM components, 87 on screens); re-audit 0 old Button.
- **15 Dec 2026 — PD Claims Approvals split: two data options** (Option A: Home A1 count 14; Option B: approver relationship, 4 pending) side by side in section `41691:82629`, pending the user's choice.
- **15 Dec 2026 — Sub-con Driver migration closed.** User confirmed the 4 "(on update | Ignore it)" pages stay out of scope; re-audit shows 0 old-library components on the Updated page.
- **15 Dec 2026 — PD Claims Approvals tab split into Pending Approval + History (MOVE-3943).** New section `41691:82629` in the Personal Dashboard file, frame `41691:82630`, same pattern as the HR Claims split.
- **15 Dec 2026 — HR Claims listing split into Pending Approval + History (MOVE-3798).** New section `43310:26658` in the Claim (HR Module) file, frame `43310:26659`, following the PM answer "pending approval at the top, the rest below under history". Open: highlight / search scope across the two tables.
- **15 Dec 2026 — Mobile Claims: multiple-attachments example (MOVE-4432).** New frame `9710:19887` (2.1b) next to the Attachments note, answering the "pls create an example" comment; file names separated by ',' per the ticket.
- **15 Dec 2026 — Sub-con Driver worksheet tidy-up (user request).** Listing table rows set to COMPASS Middle size (80 → 56 px); the 4 modals with no ticket basis moved to section `Z · Out of ticket scope`; 77 flow arrows added between steps; 49 old "Check ATOM" labels moved to Review notes.
- **14 Dec 2026 — Sub-con Driver migration finished (MOVE-127).** Updated page now has zero old-library components (key audit): 63 COMPASS listing tables, ATOM BC filter popovers + COMPASS tags row, COMPASS Side Navbar on 123 frames, ATOM BC headers on create/edit/detail pages, COMPASS Anchor detail body, 13 open pickers on COMPASS Select/DatePicker, drawer close/expand swapped, 397 hidden old layers removed. Done under the playbook §0 done-rule after the user's correction about skipped screens.
- `SCD/Listing Table` (COMPASS Table) piloted on one listing: columns per MOVE-643; the empty column and Updated By are dropped.
- Correction: the old Side Navbar was replaced by COMPASS `Side Navbar`, which had been wrongly recorded as having no equivalent.
- Pilot audit: no old-library components left.

## 14 Dec 2026 — Sub-con Driver: modal copy follows the tickets

- User: follow the tickets. 10 modal headers and bodies now use the MOVE-641 / 645 / 646 / 647 / 757 copy.
- Reason modals have the primary disabled until a reason is typed. The approve link was hidden.
- 4 items without a ticket basis are listed on the Review notes page.

## 14 Dec 2026 — Sub-con Driver: confirmation modals and toasts migrated

- 14 modals → `SCD/Confirm Modal with Overlay` set (Confirm / Confirm + Link / Reason / Unsaved, on COMPASS Modal / Information).
- 8 toasts → `SCD/Toast` (COMPASS Message).
- Copy unchanged; verified, 0 legacy left.
- Open C2 questions follow the default proposals (user, 14 Dec). Details in SUBCON_DRIVER_KNOWLEDGE.md §8.9.

## 10 Dec 2026 — Driver Apply Leave: time off with separate Start/End Time (MOVE-4073)

- Dev question answered with a proposal section (`9622:5754`, 🟢) on the Driver production page. It has 2 frames, filled and empty, that use two time fields instead of one range field. Original frames are untouched.

## 10 Dec 2026 — Driver Manage Leave: time off display (MOVE-2481)

- Two 🟢 frames in Mobile Apps Design:
  - the Leave Application list with a Time Off card (time sub-text, chip "-");
  - the Leave Balance with the Time Off sheet (Balance "-").
- Why: dev question on how to show time off. Rules from the MOVE-2481 card tables.
- Open questions (chip unit, hours) are on the file's Review notes page. Details in DRIVER_LEAVE_KNOWLEDGE.md.

## 10 Dec 2026 — Mobile Icon Set: Leave Application icons

- Dev feedback: 11 Leave Application icons were missing from the Icon Set.
- Added them in a new section `9589:5046` on page 🪞 Icon Set (Mobile Apps Design), in the existing style: white 20×20, outlined.
- Sourced from the components used in the Driver Leave screens. Details in DRIVER_LEAVE_KNOWLEDGE.md.

## 2 Dec 2026 — PD: double check screens page vs Production (read-only)

- User request: make sure the pattern-component replace changed nothing unnoticed.
- Automated diff of 51 frames (texts, colours, geometry, frame size, flow nodes): 38 identical. The differences are the intended Home A swap, plus 4 small layout shifts (Amount column, one row height, the Leave footer width, 1 px icons). Data and colours match.
- Details in PERSONAL_DASHBOARD_KNOWLEDGE.md "Double check". Nothing was edited in Figma, apart from 2 temporary slices that were removed.

## 2 Dec 2026 — Rule: findings and questions off the design pages

- User rule (the product team objected to AI notes in design files): findings and questions go only on a `📝 Review notes — findings & questions (not design)` page, one per Figma file. Written into CLAUDE.md, the code-to-figma skill §4c and LESSONS_LEARNED.
- Payroll file: page `43228:259938` created and the Bulk Download questions recreated there (`43228:259939`). The original note was gone from the draft page.
- Open item: older finding boxes on design pages in other files still need moving (ask the user).

## 2 Dec 2026 — Payroll: bulk download draft (MOVE-4483 §5)

- New page `🧪 Bulk Download (MOVE-4483) — draft for review` in the Payroll file, with 3 frames:
  - default listing with a Download CTA;
  - selection mode, nothing selected (Download disabled; filter, search and date hidden; month toggle disabled);
  - 3 selected (Download enabled).
- Built only from the file's own screens and COMPASS components. Production untouched.
- Why: user request (new page so they can review first; follow the current style).
- Open items: post-download behaviour and the select-all scope (PM).

## 2 Dec 2026 — Fleet: side-by-side audit, frame markers, Component Issue page

- Side-by-side page: 71 old frames prefixed ⚫, 62 new keep 🟢; 19 old Create-step frames have no reference (FLEET KB §8.1).
- New page `Component Issue` `12076:697205`: 14 differences between the Fleet 🟢 screens and the PD screens standard (High 4, Medium 8, Low 2), each with Fleet vs PD spec, affected frames and a fix (KB §8.2). No Fleet screen changed.
- Why: user asked to audit the Fleet COMPASS page and to list mismatches against the PD module, which already follows the new standard.

## 2 Dec 2026 — Driver Leave: Apply Leave balance states (MOVE-4074)

- Three new frames in the Leave section: application spanning 2 validity periods (2 balance boxes), negative balance (-2 days with sub-text note), and both. Why: Figma comment "Daniel missing state" on the two MOVE-4074 notes. Details in `DRIVER_LEAVE_KNOWLEDGE.md` §9. Existing frames untouched.
- Open items: negative-balance emphasis and note copy (PM); Jira unreachable, built from the notes in the file.

## 1 Dec 2026 — Mobile Apps: pattern components page (pilot)

- New page `🧩 Mobile Pattern Components` in the Mobile Apps Design file with 6 components built from production clones: Nav/Bottom Tab Bar, Nav/Top Bar, Notifications/Row, Auth/Login Card, Account/Info List, Header/Greeting. `Role` variant (Passenger / Driver) where the apps differ. Production pages untouched. Why: user request (study the Driver and Passenger pages, turn repeated patterns into components, use Role variants). Details and questions in `MOBILE_PATTERN_COMPONENTS.md`.
- Same day, batch 2: Trip/Tabs, Trip/Empty State, Trip/Alert Banner, Trip/Next Trip Banner, Trip/Active Card (Role), Trip/Driver Trip Sheet, Feedback/Form (Role).
- Batch 3: Driver/Map Control, Driver/Navigation Header, Trip/Route Timeline (Role), Trip/Upcoming List, Claims/Month Group, Claims/Detail Body.
- Batch 4 (from the scan): 19 more components in sections 9-11 (auth footer / terms / register form, account headers and menu, route point row, feedback tile and rating, leave and claims detail parts). Total 38. Details and the two naming mistakes caught by screenshots in KB §3.1.
- Second scan of both pages (`tools/figma/routines/mobScanLib.js`): 20 further repeated patterns listed in KB §8 with counts and examples. User rule (1 Dec): applying components to screens must change nothing (KB §7).
- Open items: apply to production (after approval), nest components, Bus Booking patterns; the questions in the KB §6.

## 1 Dec 2026 — PD Home: approved Home A applied to the screens page

- Product approved Home A + 3 notes (sticky highlights only with data, My Next Leave max 2 per page, no sort on Recent Activity); B kept as "Tab State" reference.
- Pattern first: new PD/Home Highlights and PD/Recent Activity Table; PD/My Next Leave Card gets Style=A (Upcoming / Two leaves · Pager / Empty); PD/Home Leave Balances Card rebuilt from A1.
- Screens page: old Home frames replaced by A1–A4 built from the components (PD KB "Home: product approved A").
- Entry frame "Inside PD" (`41521:227439`) rebuilt on Home A1 with the profile dropdown kept (user: "Ya, update juga"); the Workspace entry frame shows the workspace and is unchanged.
- Open items: no reference screen for >2 leaves (pager is a proposal); empty copy; meaning of "sticky".

## 1 Dec 2026 — Personal Dashboard: pattern components page + screens on the components

- `🧩 PD Pattern Components` (`41521:212528`): the existing PD business components checked against the current Production frames and moved there (ids unchanged); new PD/Filter Popover; Claim Details (Own) Pending / Cancelled rebuilt from Production; table footer spacing aligned.
- `🏭 PD — Screens (pattern components)` (`41521:212889`): section 41091:22331 cloned and swapped (54 frames, 107 instances), verified by text and position diff. Production untouched.
- Why: the user asked to do for PD what was done for Payroll, so the section can later be replaced.
- Open items: 5 findings on the orange note; replace Production after review; old draft page and its 24 Nov rebuilt section left in place (ask the user).

## 1 Dec 2026 — Payroll: Pending Confirmation tag to blue

- All 49 Pending Confirmation tags (Production, pattern components, screens page) switched from Warning (orange) to Processing (blue), label kept.
- Why: product feedback (Figma comment from Westpoint Digital to Daniel).

## 1 Dec 2026 — Payroll: screens on the pattern components

- New page `🏭 Payroll — Screens (pattern components)` (`43212:47162`): the 10 Production frames cloned with their docs and swapped to the Payroll pattern components; data carried as overrides; Line Item Row nested in Edit Card; Breakdown Table Filled got spare hidden rows. Production untouched.
- Why: the user asked for a new page with the screens built on the pattern components.
- Open items: 7 Production findings on the orange note (none fixed by the swap); replace Production after review.

## 1 Dec 2026 — Payroll: pattern components page

- New page `🧩 Payroll Pattern Components` (`43212:24665`) with 13 components / sets in 5 sections (building blocks, tables, containers, forms, modals & feedback), nested where they repeat; hand-built colours bound to COMPASS. Details in PAYROLL_KNOWLEDGE.md "Pattern components (1 Dec 2026)".
- Why: the user asked to collect the Payroll patterns on a new page, like RPM and Fleet.
- Judgment calls: added Breakdown Toggle Collapsed and Allowances · Empty (ticket needs them, no screen shows them); Production untouched.
- Open items: 6 Production findings (summary totals on 3.1, dropdown vs text Item, Mode of Payment, optional label, blue filter popover, header cell width); swap Production after review.

## 1 Dec 2026 — Knowledge: product documentation framework

- New `PRODUCT_DOCUMENTATION_FRAMEWORK.md`: canvas structure, note catalogue and wording, state evidence, comment review loop, templates and hand-off checklist, learned read-only from the Employees (HR) Figma file.
- Why: the user asked for it so future documentation matches how the product team works.

## 1 Dec 2026 — Sub-contractor Driver: details drawer (MOVE-127, MOVE-644)

- 37 drawers use `SCD/Details Drawer`, rebuilt to match the old content; status tags and open menus kept. Notes and questions on the page.
- Found: 16 ATOM Business Component sets lack property connections on their COMPASS variants (audit doc); not fixed yet.

## 1 Dec 2026 — Sub-contractor Driver: form fields on all form screens (MOVE-127)

- 61 form screens now use 11 `SCD/Field` component sets (44 variants) built on COMPASS form items; 597 instances, verified. 13 open-picker states keep the previous field.
- Small copy corrections (licence spelling, "Demerit Points", "e.g."); listed on the notes frame on the page and in the module KB §8.6.
- Why: user asked to continue the migration to the new design system; next are drawer, modals, toasts and table.

## 1 Dec 2026 — Fleet: ATOM Business Component switched to COMPASS

- All new Fleet frames (207) and the 15 drawer variants now use `Library=COMPASS` for the page header, filter bar and drawer header. Overrides lost in the switch were restored and compared before / after (FLEET KB §7.7).
- Visible change kept on purpose: status tags are 22 px instead of 20, so the Edit page header is 2 px taller.
- Why: the user asked for the updated design system from ATOM Business Component and COMPASS, with the UI unchanged from the old screens.

## 1 Dec 2026 — Migration playbook, component catalog and saved routines

- New `MIGRATION_PLAYBOOK.md`, `migration-catalog.json` (COMPASS, ATOM Business Component, old-to-new map), `tools/find-component.py`, `tools/figma/routines/`.
- Sub-contractor Driver: wave 1 rerun and verified on 125 screens (the 30 Nov batch had not persisted); spacing and popover fixes.

## 30 Nov 2026 — Sub-contractor Driver: rollout wave 1 (MOVE-127)

- New page with all 125 screens; new header, highlight cards and filter row applied. Form fields, drawer, modals, toasts and table still old.

## 30 Nov 2026 — Sub-contractor Driver: migration pilot built (MOVE-127)

- Listing, create form and detail drawer with approval modal rebuilt with ATOM Business Component and COMPASS; new components SCD/Field (10), SCD/Listing Header, SCD/Details Drawer, SCD/Confirm Modal with Overlay. Notes on the page. Waiting for review before applying to all screens.

## 30 Nov 2026 — Personal Dashboard Home: variation B states (MOVE-3949, MOVE-3956)

- New section `41495:142571`: approver of both, leave approver only, not an approver, only older pending items, empty states.
- Why: the user picked variation B. It goes beyond the ticket, so Production frames wait for product approval.
- Open items: product approval of B; questions on note `41496:147047`.

## 30 Nov 2026 — Personal Dashboard Home: 3 variations (MOVE-3949, MOVE-3956)

- New exploration section `41495:128636` (PD file, Production page): A strictly per ticket (approver + non-approver), B pending approval stays until the status changes (recommended), C "My pending requests" tab (default + open). All: Update column, no sorting, product's status colours, My Next Leave per biz req 3, no separate pending block. Details in `PERSONAL_DASHBOARD_KNOWLEDGE.md`.
- Why: the user asked for 2–3 UI variations after product declined a separate Pending Approval block; B and C go beyond the ticket and are marked as proposals.
- Judgment calls: newest update first; "Starts in … days" removed (not in the ticket); pending payment claims not kept beyond 7 days.
- Open items: the user's pick; PM: pending beyond 7 days, pending payment, rejected / cancelled next leave, order / row limit, pay slip 7 vs 8 days, empty-state copy, zero-count highlight.

## 30 Nov 2026 — Sub-contractor Driver: migration pilot prepared (MOVE-127)

- User method (group, duplicate + update, re-arrange, find patterns, business components). Done: grouping, pattern inventory, pilot area with duplicates. Component swap waits for library parts (imports hang from this file).

## 30 Nov 2026 — Fleet: open findings fixed

- Drawer close button (hand-built), Actions menu without repeated Download / Change History, GPS / Insurance data aligned, Documents Filled variant on edit pages, saved / suspended drawer data, auto-suspend date order, Change History sequence (FLEET KB §6.6).
- Why: user approved fixing the findings that don't need a PM decision.
- Open item: #6 rejection reason on Edit when Rejected, #7 in-UI open question — PM.

## 30 Nov 2026 — Fleet: visual + ticket check of sections 4–6

- Screenshotted all 32 frames. Fixed: Edit enabled on Pending Approval / Deactivated drawers (10 frames → disabled, per 4.1 rule), tooltip covering Reject, Change History date "2024".
- Why: the user asked to check sections 4–6 visually and against the tickets. Jira Westpoint was not reachable, so the KB ticket rules were used.
- Open items: 10 findings in FLEET KB §6.5 (no drawer close button, empty uploads on edit, data mismatches, missing suspend info, rejection reason, in-UI open question, date order, history sequence, repeated menu items).

## 30 Nov 2026 — Fleet: pattern-component swap finished

- Swapped the last 8 section-5 frames (Approve, Approved, Approve disabled, Reject menu, Reject reason empty / filled, Rejected, auto-suspended) to `Fleet/…` instances; the two suspected half-swaps were already complete. All 62 NEW frames now use the components (FLEET KB §6.4).
- Why: the user asked to continue the Fleet swap paused on 26 Nov.
- Open item: visual screenshot pass of sections 4–6; PM questions C4.

## 30 Nov 2026 — Route Point Manager: every ticket flow in the worksheet (MOVE-131)

- 36 frames added to worksheet `Updated` (listing date range / sort / linked-routes modal / permission, details per landmark type and full page, create and edit states, delete success, change history search and filters) and the layout re-flowed with notes. Details and matrix: `ROUTE_POINT_MANAGER_KNOWLEDGE.md` §3.
- Pattern components updated to later tickets that earlier rounds missed: MOVE-1828 (columns, "Basic Information", Additional Information order, search prompt), MOVE-2315 ("See full details", full page), MOVE-1333 (field labels), MOVE-2295 ("Return to Listing"), MOVE-739 (search and date range). Fixed the overlapping Create / Save button.
- Judgment calls: Linked Routes modal, edit confirm / success and delete toast copy follow the old design because the tickets leave them open; each has an orange note.
- Open items: KB §3.4 (landing copy, delete rule, error copy, confirm flow, duplicate toast); MOVE-936 and MOVE-2612 not designed.

## 30 Nov 2026 — Sub-contractor Driver: consolidated flow page (MOVE-127)

- New Figma page with 125 screens from the four release pages, grouped by flow with Jira recaps (MOVE-641/642/643/644/645/646/647/756/757/796). Source pages untouched.
- COMPASS/ATOM rebuild not started: library publish and user confirmations pending.

## 30 Nov 2026 — ATOM Business Component: COMPASS variants complete (round 5)

- All 32 component sets have `Library=Old|COMPASS`; info boxes and page layout updated; confirmation list added (Figma frame `497:110771`, audit Round 5).
- Pending: user confirmations; 5 imports (Anchor, CarOutlined, Button Close, ExpandAlt, Slot/Icon).

## 30 Nov 2026 — ATOM Business Component: round 4 (GPS Tracking)

- `Library=Old` / `Library=COMPASS` variants for GPS Tracking: 78 old Text detached, Detail Drawer Status → COMPASS. Old untouched. Why: user request (1 more component).
- Open item: Icon / RightOutlined ×10 waits for a working library import (key and node id in the audit).

## 30 Nov 2026 — ATOM Business Component: round 3 (Detail Header Content, Table Filter with Buttons 2.0)

- `Library=Old` / `Library=COMPASS` variants for both; their local parts switched to `Library=COMPASS`, overrides (incl. text colours) re-applied; HeaderWrapper Create variant now uses Detail Header Content COMPASS. Old variants untouched. Why: user request (2 more components).
- Open items: Filter Bar 3.0 and the ⚠️ zones; pending parts of round 2.

## 30 Nov 2026 — ATOM Business Component: round 2 (Group Content Cell, HeaderWrapper, Table Filter Dropdown 2.0, Sales/Row Content)

- `Library=Old` / `Library=COMPASS` variants added to HeaderWrapper, Table Filter Dropdown 2.0 and Sales/Row Content; Group Content Cell now nests Content Cell COMPASS. Old variants untouched. Why: user request (4 components), method in `ATOM_BC_SAFE_MIGRATION.md`.
- Fixed a defect in the earlier `BusCom-Header Text` COMPASS variants (missing visibility bindings).
- Open items: icons, Breadcrumb Link / Separator, Form Labels, remote Group Content Cell / Schedule Item 2.0 and BusCom-Detail Header Content; ⚠️ zones. See audit 'Round 2'.

## 30 Nov 2026 — ATOM Business Component: safe migration method (doc only)

- New `ATOM_BC_SAFE_MIGRATION.md`: rules to move business components to COMPASS without breaking screens (keep `Library=Old`, add `Library=COMPASS`, bottom-up order, detect by key, restore point per batch).
- Why: user request; naming decision `Library=Old/COMPASS` (consistent with the 13 Atomic components already done).
- Same day, Figma: Content Cell `240:14314` got `Library=Old` / `Library=COMPASS` variants (Old untouched; hidden old Text detached in COMPASS). Restore point "Before ATOM BC composite migration to COMPASS (30 Nov 2026)".
- Open items: Group Content Cell link, then every composite in the 🟡 / ⚠️ zones.

## 26 Nov 2026 — Fleet: pattern components section (swap in progress)

- New section `🧩 Fleet Pattern Components` with 14 components / sets (tables, containers, drawer, form sections, vehicle form, permit block, modal, building blocks), COMPASS variables bound in the hand-built parts. Details in `FLEET_KNOWLEDGE.md` §6.3.
- Why: user approval ("Lanjut pattern"), same approach as Route Point Manager, so Fleet changes are made once in a component.
- Swap of NEW frames to instances: 61 of 71 done (sections 1–4 and 6 complete; section 5 has 10 frames left, listed in KB §6.3). Stopped when the bridge got stuck on a long script. Templates at x −3000 stay plain.
- Imports still failing: COMPASS Empty / Image (hung); Form Item, Tag / Basic, Pagination not retried (a hung import blocks later imports).

## 26 Nov 2026 — Fleet: COMPASS side-by-side, phase 3 (Update, Fleet Status, Change History)

- Sections 4 Update (11 NEW frames, 14 OLD clones), 5 Fleet Status (19 NEW, 25 OLD) and 6 Change History (1 NEW) on page `🧭 Fleet — COMPASS side by side`. Details in `FLEET_KNOWLEDGE.md` §6.2.
- Why: user go-ahead for phase 3. NEW follows MOVE-601 / 2554 (edit uses the one-page form), MOVE-602 / 603 / 604 / 670 (status actions from the drawer Actions menu with reason modals and permission states), MOVE-790 / 792 (auto status from expiry fields) and MOVE-649 / 1700 (change history).
- Judgment calls: re-approval after editing an Approved vehicle is drawn as an open question in the confirm modal; Deactivate gets a reason field like Suspend; tooltip, reason modal, modal and toast hand-built (library imports hung).
- Open items: re-approval rule, Deactivate / Unsuspend reason rules, auto-suspend triggers, Change History placement.

## 26 Nov 2026 — Fleet: COMPASS side-by-side, phase 2 (Create)

- Section 3 · Create on page `🧭 Fleet — COMPASS side by side`: 9 rows, 19 NEW frames, 19 OLD clones. Details in `FLEET_KNOWLEDGE.md` §6.1.
- Why: user go-ahead for phase 2. NEW follows MOVE-2554 (one-page form with quick-access buttons), MOVE-780–783 (new fields), MOVE-828 (multiple Fleet Owners) and MOVE-978 (in-flow sub-con driver).
- Judgment calls: PM questions still open, so defaults are flagged in an orange note (title = Licence Plate, Vehicle Type kept, 6 highlight cards). The COMPASS form-item import hung, so the AntD form-item set already in the file was used (not COMPASS-keyed); modal and toast hand-built.
- Open items: required-field list, in-flow driver fields, modal / toast copy, sticky quick-access row.

## 26 Nov 2026 — Fleet: COMPASS side-by-side page, phase 1 (Listing, Details)

- New page `🧭 Fleet — COMPASS side by side` in the Fleet file with section 1 Listing (8 NEW frames, 10 OLD clones) and section 2 Details (3 NEW drawer states, 3 OLD clones). Details in `FLEET_KNOWLEDGE.md` §6.
- Why: user request to rebuild Fleet like Route Point Manager; NEW follows the latest tickets (MOVE-605/606/607/789/797), with "Old design vs ticket" notes per row. Jira was unreachable, so the KB ticket summary was the source.
- Judgment calls: table scrolls horizontally with the Licence Plate column frozen (MOVE-797 columns don't fit 1156); 6 highlight cards built from the BusCom-HeaderWrapper card frames; pagination, empty state and drawer cells hand-built because COMPASS / ATOM imports hung.
- Open items: filter tags row, date picker open state, drawer Actions per status, own vs sub-con sections; PM questions on the drawer title and Vehicle Type (KB §6).

## 26 Nov 2026 — Route Point Manager: worksheet frames use the pattern components

- All 31 frames in `Updated` `14724:113616` now use instances of the RPM pattern components (toolbar, tables, search card, drawer, form, modal), with each frame's data kept as overrides. Details in `ROUTE_POINT_MANAGER_KNOWLEDGE.md` §2.6.
- Why: user request after the components section was built, so future changes are made once in the component.
- Side effects: the component fixes now show in the worksheet: drawer header width, Delete above the title, modal title clear of the ×.
- Open item: `241397` and the pages behind the drawers still use the AM `Leave/Filter` bar; Change History still has the hidden "Select account" leftover.

## 26 Nov 2026 — Route Point Manager: pattern components section

- New section `🧩 RPM Pattern Components` (`14729:263082`) below the worksheet: 11 components / sets (tables, search card, toolbar, details drawer, point form, modal, plus nested building blocks). Details in `ROUTE_POINT_MANAGER_KNOWLEDGE.md` §2.5.
- Why: the user asked to turn repeated COMPASS patterns into components with variants, because RPM requirements change often and edits should be made once.
- Judgment calls: only the states the worksheet shows became variants; data differences stay overrides. Inside the components only, hidden AM leftovers were removed and three layout bugs fixed (drawer header width 405 → 620, Actions menu hidden under the title, modal title under the ×).
- Open item: swap the worksheet frames to instances after the user's review; worksheet findings listed in the KB (old AM filter bar on 2 frames, Change History leftover + pager mismatch, black modal links).

## 26 Nov 2026 — Offline Jira snapshot for sessions without Jira

- User request: they also work in Claude sessions with no Atlassian connector, so every module's tickets must be readable from the repo.
- Added `knowledge/jira/`: 13 epic files, 394 issues with full markdown descriptions, plus the index `JIRA_SNAPSHOT_README.md`.
- Added `tools/jira-snapshot.py`. It regenerates the files from saved `searchJiraIssuesUsingJql` pages and also converts ADF descriptions.
- Not captured: comments, attachments, sub-tasks of child tickets, changelog history.

## 26 Nov 2026 — Payroll edit: Item fields dropdown → text input

- Allowances and Other Deductions Item fields on edit frames 3.1 (×2) and 3.2 are now text inputs, with state and values kept.
- Why: Daniel's comment, confirmed by the user. MOVE-4482 still says dropdown; the deviation is logged in the KB for the PM.
- Open item: Mode of Payment → text input (MOVE-4482, 24 Nov edit), awaiting the go-ahead.

## 25 Nov 2026 — Live Tracking 2.0: Component page tidied into sections + audit

- Grouped the 7 component sets and 2 loose images into 5 sections, and added audit boxes next to each component plus a Production findings section. No component edited (user request: tidy only, findings next to the components).
- Open item: the fixes (renaming `Property 1`, removing Card Trip Version=Default, the off-module Sales components on Production, detached copies) need the user's approval.

## 25 Nov 2026 — ATOM BC: Library=COMPASS variants for the ⚠️ Atomic section

- Added a `Library` variant property to the 13 atomic sets. Old variants are kept as `Library=Old`; new `Library=COMPASS` variants have their sub-components swapped to COMPASS (user request: same components, so they should map 1:1).
- Judgment calls:
  - Old Text and Sub-header components are detached to plain text.
  - Old Tag / Status values are mapped onto COMPASS's 5 statuses, with the text kept.
- Open item: Group Content Cell waits on Content Cell (🟡 zone).

## 24 Nov 2026 — ATOM BC: info box beside each non-COMPASS component

- Added 28 colour-coded info boxes next to the components that still use old libraries. Each box lists the offending sub-components, so the user does not have to check each component by hand (user request).
- Re-flowed and re-stacked the zone sections to make room. No component was edited.

## 24 Nov 2026 — Route Point Manager: listing flow rebuilt NEW-above-OLD (MOVE-737, MOVE-967)

- Rebuilt section 1 of the COMPASS side-by-side page as 6 flow rows (keyword, multi landmark, linked routes, combined, no result, listing filter), 18 COMPASS frames, each with its old frame directly below.
- Why: the user wants the old and new UI compared with the same layout, only the components changed.
- The ticket re-read found MOVE-967 (landing page must show 0 results until the user searches). The earlier table-first default was therefore wrong and has been removed.
- Open items: Details, Create, Edit, Delete and History are still in the earlier side-by-side layout. Pending the user's review of section 1.

## 24 Nov 2026 — ATOM BC: info frame listing non-COMPASS components

- Added frame `445:73994` in the ATOM Business Component file. It lists every component that is not fully COMPASS and the sub-components it uses from other libraries (user request: additional info for their audit). No components were changed.

## [Unreleased]

### Changed — Fleet: single `Updated` worksheet with every flow (Figma, 30 Nov 2026, MOVE-125, MOVE-605–607, 600–604, 665–670, 780–799, 828, 978, 1700, 1828, 2547, 2554)

- New section `Updated` (137 screens) laid out like the Route Point Manager worksheet, with a note under every screen and open questions in orange.
- Components follow the old screens (one column, radios, old upload rows) and the live tickets; ticket audit added the missing flows and fixed eight rule errors (locked fields on edit, edit header, no actions when deactivated, permit tag, year default, driver link).
- Why: the user asked for one section with all flows, no UI change from the old screens, and nothing missed from the tickets.
- Open: ATOM BC `Library=COMPASS` switch; questions in `FLEET_KNOWLEDGE.md` §7.5.

### Added — Bus Booking: proposal page for trip card fixes + add-ons per trip vs per booking (Figma, 16 Nov 2026, MOVE-4581)

- **23 Nov 2026 — Payroll: user's breakdown accordion (Hide … breakdown (n) + sub-total) applied** to Allowances and Other Deductions on all detail frames in `43004:150983` (MOVE-4481).
- **23 Nov 2026 — Payroll:** rows 3–4 of `43004:150983` now use the S1 detail layout. 4.1–4.3 are re-cloned from S3–S5, the old 3.1–3.3 are removed, and the new edit frames moved into place (user: 'masih menggunakan yang lama').
- **23 Nov 2026 — Payroll review pass:** listing highlight cards in 1.2–1.4 changed from leftover Roster copy to Payroll copy. 1.3 month set to Nov. 3.2 date placeholder removed.
- **23 Nov 2026 — Payroll:** money format unified ($x,xxx.00). Edit 3.2 (errors + Others manual input) and 3.3 (saved, totals updated) rebuilt in the new layout (MOVE-4482). PM question raised on the 'remains as confirmed' typo.
- **23 Nov 2026 — Payroll ticket-gap fixes:** 1.4 No results frame (MOVE-4479). COMPASS empty icon on the 1.3, 1.4 and Other Deductions empty states. New S7 shows the allowances empty state (MOVE-4481). Overtime-pay format is on hold at the user's request.
- **23 Nov 2026 — Payroll: Gross Salary / Deductions headers use title left + amount right** (user's A3.1 example; Daniel's comment). Applied to A3.1 Deductions, S1–S6 and E1, and dropped the 'Sub-total:' prefix. Section `43004:150983` tidied (layout only): A3.1 moved into row 3, rows re-spaced.
- **23 Nov 2026 — Payroll details: S1 summary layout chosen; related states S2–S6 built** (Actions open, Confirm modal, Confirmed + Confirmed On/By + toast, Already confirmed tooltip, Work Pass Holder without CPF) in section `43080:32650`. All data is Payroll data.
- **23 Nov 2026 — Payroll edit: Gross Salary / Deductions totals right-aligned** (Daniel's comment, ref Invoice Detail). New section `43080:38802`, frame E1.
- **23 Nov 2026 — Payroll details summary layout (Daniel's comment on 2.1):** new section `43080:32650`, S1 frame. Basic Information and the Invoice-style Summary sit on top, sections below are full width, and section and table headers show Sub-total on the right. Reference: Invoice Detail.
- **20 Nov 2026 — PD Pay Slips listing (MOVE-3953)** built in the PD file: Default, Filter open (Month/Year) and Empty frames, named with the 🟢 prefix at the user's request. Year filter question stays open for the PM.
- **19 Nov 2026 — Payroll 1.3 empty state:** added COMPASS `Empty / Image` icon above the copy (user feedback).
- **19 Nov 2026 — Payroll 1.1–1.3 listing table:** header on one line (Employment Eligibility widened to 205), grey sorted fill removed from Status header (user feedback).
- **19 Nov 2026 — Payroll 1.2 filter: removed focus state** from the 4 filter inputs (user feedback).
- **19 Nov 2026 — Payroll Figma: collapse variant row (MOVE-4481).** Added AC.1/AC.2 and BC.1/BC.2 in section `43004:150983`: allowance and other-deduction tables inside the shared Collapse, closed by default then opened, with flow labels and arrows. Requested by the user to compare against the inline tables; the choice stays open for PM.
- **Payroll (Figma), 19 Nov 2026:** rebuilt the full flow twice (Option A: Split summary; Option B: Highlights tiles), 12 frames each (listing, details, edit, confirm). Both are built only from other modules' shared components: Content Detail Pages, Collapse, Modal / Confirmation, Employee edit form + Monthly Fixed Allowance rows, Highlights Card.
- **Payroll (Figma), 19 Nov 2026:** consistency check against the reference modules the user added (Account Management, Employee, Customer Contracts). Row 5 adds 2 exploration options for Pay Slip Details built only from shared components (Content Detail Pages Split / Default 2.0, Collapse, Highlights Card). Gaps in rows 2–4 are logged in the KB.
- **Payroll (Figma), 19 Nov 2026:** row 4 Confirm Pay Slip (MOVE-4486) added: modal, confirmed result (Confirmed On/By + toast), and the disabled action with tooltip. MOVE-3953 (PD Pay Slips listing) recorded in the KB, not built yet.
- **Payroll (Figma), 19 Nov 2026:** new section `43004:150983` in the Payroll file with 9 frames: listing (default / filter / empty), pay slip details (pending / actions + breakdowns / confirmed), edit (default / errors / saved), per MOVE-4479/4481/4482. Open question: status after Save (MOVE-4482 says 'confirmed').
- **Bus Booking mobile (Figma), 19 Nov 2026:** textarea character counters (x / 240) moved to the right side, below the input, in all 48 places in the flow (reviewer feedback).
- **Live Tracking (Figma), 19 Nov 2026:** the passenger web Route List (Live, Offline and Photo frames) now uses the driver card, with pax counts and Move-off. Live and Offline frames are 1150 tall to fit it.
- **Live Tracking (Figma), 19 Nov 2026:** applied end-user feedback in Section 1: labels renamed to Instruction for Driver / Company, Trip Details reordered, company name under the driver removed on web, and pax counts shown on every stop.
- **Bus Booking mobile (Figma), 18 Nov 2026:** prices recalculated to the user's rule (S$100 per trip; one-way S$185.30 and round trip S$425.10 incl. 9% GST) in every Trip Summary, Contact and Enquiry-sent frame.
- **Bus Booking mobile (Figma), 18 Nov 2026:** row 2 now follows the 3.1 form (user feedback). 2.1 Empty was rebuilt with the 3.1 structure, and the Remarks placeholder colour was fixed in 2.1–2.5 and 2.7.
- **Live Tracking (Figma), 18 Nov 2026:** the passenger mobile Route List card (Live, Photo and Offline frames) was replaced with a clone of the driver card `39847:29751`, as the user asked. Restore point: `Before passenger route list card match (18 Nov 2026)`.
- **Live Tracking (Figma), 18 Nov 2026:** added the driver's blue location arrow (`bi:cursor-fill`) to the passenger mobile Live (`39443:75976`) and Photo (`39547:15501`) maps. User request: the passenger map should match the driver map.
- **Live Tracking web tracking, 18 Nov 2026:** in `39443:75325` › Section 1, the approved revision style (240 map, 2 accordions) is applied to all driver and passenger frames.
  - Yellow bus marker removed.
  - Added Not active yet frames (2.5/3.5/4.5/5.5); Link expired is renamed Ended, per the user's status requirements.
- **Live Tracking driver revision, 18 Nov 2026 (2nd correction):** all revised mobile frames use the map of `39830:26699`. Route List is now an accordion card like V7b (2 accordions), still holding the V6a list, on all 6 frames.
- **Live Tracking driver revision fix, 18 Nov 2026:** the 3 mobile frames in `39830:26698` now use V7b's 240 px map, copied from the latest originals, with Trip Details expanded and the Route List from V6a. Fixes the user's correction.
- **Live Tracking driver revision, 18 Nov 2026:** new section `39830:26698` with the 6 driver frames (mobile and web; Live, Location off, Photo). Trip Details is the V7b accordion card, expanded by default, and the Route List keeps V6a. This follows the product decision; the existing sections are untouched.
- **Bus Booking summary, 18 Nov 2026:** applied the user-chosen card `9092:45704`.
  - 4.1 and 4.2: all trips in one card, combined add-ons, recalculated Sub-total.
  - 4.5 Enquiry sent: separate trip cards with the add-ons total only.
  - Remarks shown in both.
- **Live Tracking V7, 17 Nov 2026:** the Route List accordion now has the same card container as Trip Details in all V7 states (user feedback on the inconsistency).
- **Live Tracking layout exploration, round 3 (17 Nov 2026):** added V7, a long scroll with accordions, in 3 states. Trip Details collapses to a summary line. The Route List is designed for 20 stops: completed stops folded, next stop open, "Show 16 more stops". When the list is collapsed, its header keeps the next stop. This was the user's idea, raised because Trip Information is hard to find in the bottom-sheet options.
- **Live Tracking layout exploration, round 2 (17 Nov 2026):**
  - Added the missing states: Information tab, sheet peek and expanded, and the Route List tab in the sheet.
  - Added 2 senior-PD options: V5 floating next-stop card, and V6 collapsing sticky map.
  - Map content is scaled and offset so the bus stays visible above the sheets.
- **Live Tracking driver web tracking layout exploration, 17 Nov 2026:** new page `39822:21991` with Current and 4 variants (short map, short map + tabs, full map + bottom sheet, bottom sheet + tabs). It responds to feedback that the map is too tall. Production is untouched.
- **Live Tracking driver Route List, 17 Nov 2026:** the user's reference frame `39443:75528` (copy icon, single-open accordion, Move-off At, new colours) was applied to all other driver frames with a Sheet: mobile Location off and Photo, and web Live, Location off and Photo. Passenger is deferred; the code is not yet updated.
- **Bus Booking trip card price breakdown, 17 Nov 2026:** added section `9065:37919` with Current and 3 versions (typographic hierarchy, tinted block + band, composition bar + chips), as the user asked. Waiting for the user to choose.
- **Bus Booking ticket re-check (MOVE-4581), 17 Nov 2026:** there were no ticket edits.
  - Added the missing states: passengers above 49 (2.8), Part 3 missing-fields error and toaster (4.7), the success toaster on Enquiry sent, and the Cancel route.
  - The deviations from the ticket are listed in BUS_BOOKING_KNOWLEDGE.
- **Bus Booking form spacing, 17 Nov 2026:** form frames in `9058:29985` were regrouped into nested auto-layout. Spacing is now 8 / 12 / 16 / 24 + divider, and the duplicate "ADD-ONS" label was removed. The rule is recorded in FIGMA_MOBILE_DESIGN_SYSTEM (user feedback: the spacing felt uniform).
- **Bus Booking full flow section restyle, 17 Nov 2026:** section `9058:29985` now uses the Production docs style of `8763:16472`: dark #444 background, Docs/Big Title per row, Docs/Flow Label per frame, orange arrows and orange route labels. Requested by the user.
- **Bus Booking, 17 Nov 2026 (user decisions):**
  - One Remarks per booking: the form moves it to GENERAL and the return Remarks is removed. This differs from the ticket.
  - Trip Summary and Enquiry sent use the V3 card style, with shared Bus size/Pax chips and one Remarks block.
  - Price breakdown per trip sub-total added in both.
  - Open for the PM: the Remarks/Pax deviation from MOVE-4581.
- **Bus Booking route line fix, 17 Nov 2026:** in the trip cards of 4.1, 4.2, 4.5 and the proposal frames `9043:18881` and `9043:17554`, the route line now runs from the pick-up pin to the drop-off dot. It used to run past the red dot (user-reported bug).
- **Bus Booking full flow, V1 segmented tabs (MOVE-4569/4581), 17 Nov 2026:** section `9058:29985`, as the user asked (V1 chosen).
  - Rows: entry, one-way form states, return form states with tabs, Trip Summary in the Enquiry-sent card style, Contact, Result, and offline.
  - Added captions and arrows for dev.
  - Off-ticket: add-ons total per trip.
- **Bus Booking return-trip tab versions, 17 Nov 2026:**
  - Added a per-trip "Add-ons total" row under the add-on chips in all versions, and an add-ons line in the V3 summary cards.
  - The Return tab frames now show a filled add-on example (S$50).
  - Requested by the user even though it is not in the ticket; recorded as off-ticket for the PM.
- **Bus Booking V2 tabs badge fix, 17 Nov 2026:** the status badge is now a 16px circle with a vector check. The text glyph '✓' had stretched it out of shape (user-reported bug).
- **Bus Booking return trip tabs (MOVE-4581), 17 Nov 2026:** added section `9057:27406` with 3 versions (segmented, underline + status, summary cards), each with Outbound and Return tab states, plus a toggle-off frame. General fields (Date, Passengers) sit at the top. Asked for by the user to avoid the long scroll when the return is on. The frames carry a 🔵 prefix.
- **Bus Booking form layout ideas (MOVE-4581), 16 Nov 2026:** added section `9048:24432` with Current, Idea 1 (grouped cards) and Idea 2 (sectioned + route timeline) for the user to choose from. Audited the ticket states; missing ones: the required-fields toaster, the return time error, the offline states, full-screen auto-complete and the Cancel arrow. The user decided 3.5 keeps Submit.
- **Bus Booking proposal form UI tidy (MOVE-4581), 16 Nov 2026:** tidied the form screens in section `9046:21489`, as the user asked.
  - Merged pick-up and drop-off into one route card.
  - Added the Trip 2 (Return) title and a divider.
  - Matched the return Add-Ons block to the Trip 1 pattern.
  - Corrected the label case and set the success copy to the ticket wording.
  - Open: should 3.5 show Retry instead of Submit?
- **Bus Booking proposal (MOVE-4581), 16 Nov 2026:** updated the pasted "Bus Booking Form" section `9046:21489` to the ticket, as the user asked.
  - Form: one Remarks per trip, plus return-trip Remarks.
  - Trip Summary cards: Trip Price, Add-ons total and Sub-total.
  - Price card: Total, GST and Grand Total.
  - Production was not changed.
- **Bus Booking proposal (MOVE-4581), 16 Nov 2026:**
  - Added section 4 `9046:21027`: the Option A form with one Remarks per trip.
  - Removed the non-ticket breakdown lines from section 3.
  - Asked for by the user ("buat proposal… supaya bisa memenuhi tiket").
- **Bus Booking proposal (MOVE-4581), 16 Nov 2026:** added section 3 `9043:18705` to the proposal page. Its trip cards use one Remarks row, a Trip Price row and an Add-ons total row, Trip 2 shows both points, and a Price card shows Total, GST and Grand Total. Requested by the user to match the ticket edit of 16 Nov. Production was not changed.
- **Bus Booking (MOVE-4581), 16 Nov 2026:** re-checked what Return Trip changes after the ticket edit of 16 Nov 15:48. There is no Return Date, the return is the same day, the return form has Pick-up Time, Remarks and Add-Ons, and each trip card has Trip Price, an add-ons total and a Sub-total. Recorded in BUS_BOOKING_KNOWLEDGE round 10. Figma was not changed yet; waiting for the user's decision.
- **Why:** PM comments on bus size, long text, route alignment and add-on price per trip, plus the open question of whether add-ons belong to each trip or to the whole booking.
- **What:** a new proposal page holds a fixed success card, plus Option A (per trip) and Option B (per booking) for the form and the success screen.
- Existing screens are unchanged.

### Added — Route Point Manager: all flows rebuilt side by side in COMPASS (Figma, 16 Nov 2026, MOVE-735/736/738/739/745)

- **Flows:**
  - Details drawer: with and without linked routes.
  - Create page: Others / Bus stop / Building, confirm save, created + toast, duplicate point.
  - Edit: locked fields per linked routes and landmark type, plus the negative case.
  - Delete: not in use / in use.
  - Change History (no old design existed).
- **Open:** Change History search and date range, the listing Linked Routes sub-table, and confirming the create success destination.

### Added — Route Point Manager: COMPASS side-by-side page, Listing flow (Figma, 16 Nov 2026, MOVE-737)

- **New page** in the Route Point Manager file. Old frames sit on the left, the COMPASS rebuild on the right.
- **Listing flow:** Default, Filter open and No search result.
- **How it was built:** library import times out in this file, so the new frames are clones of the AM Production 3.1 frames the user pasted in, re-texted for Route Point Manager.
- **Waiting for the user's review** before the next flow.

### Added — Route Point Manager knowledge base (16 Nov 2026, MOVE-131)

- New `ROUTE_POINT_MANAGER_KNOWLEDGE.md`, a summary of tickets MOVE-735 / 736 / 737 / 738 / 739 / 745 and the old Figma file's pages.
- Prepared for the COMPASS side-by-side redesign the user asked for.

### Added — Account Management business components draft (Figma, 16 Nov 2026)

- **New page** `🧩 Draft Business Component`, built from Production 3.1 (which is unchanged), with the same rules as PD:
  - `AM/Table`: 4 variants.
  - `AM/Container`: tab rows.
  - `AM/Drawer`: 17 variants.
  - `AM/Confirm Modal`: 4 variants.
- Colours and radius 8 are bound to COMPASS.
- **Open, waiting on the user:**
  - Whether the `Leave/Filter` library bar should become a container too.
  - Whether the "Actions closed" drawer states are needed.

### Added — PD business components: tables, containers and drawers (Figma, 15 Nov 2026)

- **Why:** the user taught that a module's business components must cover tables with their states, containers with their states, the table set, and the full drawer set. The 22 Oct draft only had loose cards. States were added only where Production frames or tickets use them.
- **Added to the draft page `41116:149163`:**
  - `PD/Table`: 9 variants.
  - `PD/Container`: Table Card ±filter, Year Bar, Tab Row + CTA, plus the Home cards.
  - `PD/Drawer`: 25 variants across Apply Leave, Submit Claim, Leave and Claim Details (own and approver) and Leave Balance Details.
- **Page layout:** grouped into sections (Tables, Containers, Drawers, Fields, Modals & Feedback).
- **Design system:** colours bound to COMPASS; radius 8 / 4 bound.
- Production is unchanged.

### Fixed — Bus Booking trip-card exploration: inside-card layout (Figma, 12 Nov 2026)

- The first tidy pass had only re-spaced the rows; the user asked whether the layout was really tidied.
- **V2:** the address no longer leaves a "3" alone on a line. The right column is a fixed 130 and the left column fills.
- **V3:** the route line now runs continuously from the pick-up dot to the drop-off stop.

### Added — Bus Booking: ticket-fix review page (Figma, 12 Nov 2026, MOVE-4581)

- At the user's request, the fixes from the 12 Nov ticket check are on a new page (`8977:22537`) for review. Production is unchanged.
- The fixes are on 8 frame copies, each with an update note:
  - the 3.1 price format per the ticket;
  - the missing-fields and success toasters;
  - the success header and copy;
  - the 3.5 helper copy;
  - the "Return Trip" / "Pick-up Time" labels;
  - Sub-total on 3.4b.
- Correction: the "add-ons chips vs text" finding was wrong. All frames already use chips.

### Changed — Bus Booking: stepper V3 applied to Production; trip-card exploration tidied (Figma, 12 Nov 2026, MOVE-4581)

- **Stepper.** The PM picked stepper V3 ("lets go with this version"). The compact "Step x of 3" band replaces the step dots on all 12 Production Passenger form frames. On 3.2 / 3.3 / 3.5, the duplicate "Contact Information" heading is hidden.
- **Trip-card exploration.** The rows are re-spaced evenly. "Trip price" is now "Sub-total" (rates + add-ons), per the 11 Nov ticket edit.
- **Ticket check,** reported to the user and not changed (details in `BUS_BOOKING_KNOWLEDGE.md` round 8):
  - The 3.1 price card is still in the old format.
  - The success and missing-fields toasters are not shown.
  - Several copy and label mismatches.

### Changed — PD business components bound to COMPASS (Figma, 12 Nov 2026)

- The user asked to tidy the PD business-components draft page with the existing design system, with no text on the canvas, and to document the DS usage. Production 3.1 is untouched.
- **Colours:** all raw fills and strokes on the 8 components (outside library instances) are now bound to COMPASS colour variables.
- **Radius:** 8 / 6 / 4 are bound to the radius tokens.
- **Canvas:** the 10 helper text labels were removed and the layout was re-stacked. The tooltip was renamed `PD/Tooltip`, and the descriptions were rewritten as product notes.
- **Library import hangs in this file,** so variables were reached by id (`VariableID:<key>/<suffix>`). The new `COMPASS_TOKENS_KNOWLEDGE.md` records the hex → token mapping, the ids and the procedure.
- **Open:**
  - COMPASS text styles use SF Pro Text, but Production uses Inter, so the styles were not applied.
  - Radius 24 (cards) and 12 (preview boxes) have no token.
  - Both are waiting for the user's decision.

### Fixed — AM: Activity tab layout matches the Accounts tab (Figma, 12 Nov 2026, MOVE-4458)

- PM asked to standardise; the user chose the Accounts layout. On the 4 Activity frames the filter now sits on the page background, not in a white section, with the same top padding as Accounts. The table and footer are white cards, and the popovers were re-anchored.

### Fixed — Bus Booking 2.5: Return Date field shown (Figma, 12 Nov 2026, MOVE-4581)

- The ticket requires Return Date when Return Trip is on, but the field was hidden on 2.5. It is shown again beside the return Pick-up Time, and the buttons no longer sit under the home indicator. The return "+ Add-Ons" stays, per the ticket row "Add-Ons — only display if Return Trip is toggled".

### Added — Bus Booking: Trip Summary per ticket format + stepper exploration sections (Figma, 12 Nov 2026, MOVE-4581)

- **PM: "update the format based on the ticket".** A new section shows the Part 2 table, with return-trip and one-way versions. Each trip card has a Sub-total (rate + add-ons) with its breakdown. The Price card has only Total / GST / Grand Total. Production 3.1 is unchanged until approved.
- **PM: stepper looks cluttered / step 2 not centred.** Centring was already fixed on 10 Nov (equal columns). A new exploration section has V1 (full-width grey band) and V2 (tinted card + spacing). V3 is a compact "Step 1 of 3" + segmented bar, added 12 Nov. All three have pros/cons notes.

### Added — Bus Booking: expand example next to 3.4 + trip-card layout exploration (Figma, 11 Nov 2026, MOVE-4581)

- PM: "display and example for expand". The existing 3.4b expanded frame now sits right next to 3.4, with an arrow labelled "Tap a trip card to expand". 3.5 moved one column right, and its arrow was extended.
- PM: "current layout is messy and v hard to read". There is a new separate exploration section (as the user asked) with 3 variants, each collapsed + expanded: V1 icon list (recommended), V2 2×2 grid, V3 route style. Production is unchanged until one is picked.
- Figma comments couldn't be fetched (REST 401), so this round worked from the user's screenshots.

### Changed — Bus Booking round 5: counter outside + grey, Pick-up Time alignment, "Submit", label consistency (Figma, 11 Nov 2026, MOVE-4581)

- **PM: character counter.** It now uses the Driver pattern: below the box, #A7AAAC, Roboto 14, "51 / 240". Applied to 18 counters.
- **PM: alignment.** "Pick-up Time" had a leading space; the stray space was removed from 21 labels.
- **PM: button.** "Submit Enquiry" → "Submit" on 3.2 / 3.3 / 3.5.
- **Add-ons.** Already a separate field using Integral `Chips/Normal`; the casing is now unified to "Add-Ons".
- **Consistency.** Remarks labels are unified, and "Return trip" is used everywhere. The 2.8 buttons no longer sit under the home indicator.
- **Reported, not changed:** Inter / 42dot Sans text in Passenger Bus Booking and Driver Leave (Integral = Roboto); hand-built toggle / quantity stepper (the Integral import times out); 2.1 hidden "Trip 1"; "Estimated price" wording. Listed in Open items.

### Changed — PD: link numbers removed; all page headers 124 px like Home (Figma, 11 Nov 2026)

- User: the numbers were confusing. All 15 link badges and the 4 remaining pill strips are deleted, and the legend note is updated.
- User: Home's header is the correct size sample. The 5 headers still at 152 px now match it (title-row padding 20/8 → 0). Every page header in the section is 124 px.
- Details: `PERSONAL_DASHBOARD_KNOWLEDGE.md` §13.8. The `code-to-figma` skill is updated: ask before using numbered links.

### Changed — PD: standard page header (breadcrumb + title, 124 px) on the 46 V1 frames (Figma, 11 Nov 2026)

- User pointed at `41244:55205`: use that header's padding and sizes, with each page's own texts. The 152 px Detail header was replaced by the standard 124 px one, with the breadcrumb "Home / Personal Dashboard / Leave | Claims". The old header is hidden.
- Filter popovers and numbered badges were moved up 28 px to follow the content. In Leave frames whose parent has absolute layout, the header was positioned by hand.
- Details: `PERSONAL_DASHBOARD_KNOWLEDGE.md` §13.7.

### Added — PD: Submit Claim empty state; AM tabs without the white container (Figma, 11 Nov 2026, MOVE-3776 / MOVE-4452)

- **PD.** PM: "can show an empty state screen without the error states?". There is a new first frame in the Submit Claim row, the drawer just opened, with no errors and no toast. The rest of the row shifted right, and a short arrow goes to the error state. A green note was added and a restore point saved.
- **Found while working:** 12 of the 16 PD link-pill strips had been deleted from the canvas. They were not recreated; the user was asked first.
- **AM.** User: the tab style was still wrong; the white container should go, as in PD. On all 31 frames the tab `Container` has no fill, stroke, top padding or radius, and Create Account sits level with the tabs (x = wrapper − 24 − width, y = −1). The top Header Bar is still to do: it is a local PD component, so the user is to paste it into the AM file.

### Changed — Account Management: V1 tabs on Production 3.1 (Figma, 11 Nov 2026, MOVE-4452 / MOVE-4458)

- PM: "can apply same to account management module". All 31 Production 3.1 frames now have hugging Accounts / Activity tabs, with Create Account at the right of the tab row. The filter-bar button is hidden, and Activity has no CTA.
- The Create Account connector now starts at the new button position. A green note was added and the frames are prefixed 🟢. A restore point was saved first.
- Details: `ACCOUNT_MANAGEMENT_KNOWLEDGE.md` §16.1.1.

### Changed — PD: V1 tabs on every Leave/Claims frame, long flow arrows replaced by numbered links (Figma, 11 Nov 2026, MOVE-3943 / MOVE-3948)

- **PM: "v1 is preferred. clearer hierarchy of info".** On 46 Production frames, the tabs hug left and Apply Leave / Submit Claim sits at the right of the tab row; the page-header CTA is hidden. Non-approver frames have no tabs, so they keep the header CTA.
- **Bug fixed:** a duplicated page header on Submit Claim missing-fields `300597`.
- **PM: "red arrows … cluttered … overlap and cut across each other".** The 15 long gutter arrows and their dots are removed. In their place are numbered links: a badge on the trigger, a red "goes to" pill above the source frame, and a white "comes from" pill above the target. Short in-row arrows stay.
- A legend note and a V1 note are on the canvas. Frames are prefixed 🟢. A restore point was saved first.
- The AM part ("apply same to account management") is still to do; it needs a pairing to the AM file.
- Details: `PERSONAL_DASHBOARD_KNOWLEDGE.md` §13.5; the arrow rule is in the `code-to-figma` skill.

### Changed — No "Claude" in Figma restore points (docs, 10 Nov 2026)

- User: "saya tidak mau ada kata claude … di semua restore point di version history". New rule in `CLAUDE.md`, `HANDOFF.md`, `FIGMA_DESIGN_SYSTEM.md` §4.10 and the `code-to-figma` skill. Titles are `Before <change> (<date>)`, with no AI or tool name in the title or the description.
- All 33 older titles in the docs were rewritten from "(Claude, d Mon yyyy)" to "(d Mon yyyy)".
- Figma's plugin and REST APIs cannot rename saved versions, so the user renames the existing entries by hand (File → Show version history → Edit version info). Listed in Open items until that is done.

### Changed — Bus Booking round 4 (Next button, no price on step 1, even stepper) + PD mobile Style 2 Leave/Claims content (Figma, 10 Nov 2026)

- **Bus Booking:**
  - PM: "standardise buttons … 'next' not 'confirm'". The step-1 primary button is now Next on 2.3, 2.4, 2.5, 2.6 and 2.9.
  - PM: "remove estimated price from step 1". The Price preview card is hidden on 2.x, so price shows only on 3.1.
  - User: the stepper lines were uneven. All 12 steppers now use equal columns, so both connectors are 81 px.
- **PD mobile ideation:**
  - Xing Yun: "use the design on the left but align on what we have on the right in terms of content". Leave and Claims rows now carry the reference's content: type, then date range + day chip or amount + claim ID chip, then "Submitted on …".
  - Statuses use the reference colours.
  - A Cancelled claim was added ("missing cancel status"), and the tab counts were updated.
  - The CTAs read Apply New Leave / Submit New Claim.
- Frames, labels and notes are marked 🟢. A restore point was saved first.
- Details: `BUS_BOOKING_KNOWLEDGE.md` "PM comment round 4", `PERSONAL_DASHBOARD_KNOWLEDGE.md` §11.5.

### Changed — Bus Booking round 3: own Add-ons field, normal time picker, price on Trip Summary, collapsed success cards (Figma, 10 Nov 2026, MOVE-4581 / MOVE-4569)

- **From PM comments (Westpoint Digital):**
  - Add-ons is now one trip-level field; it was removed from the pick-up / drop-off points (2.1–2.3, 2.5, 2.6, 2.8, 2.9).
  - 2.9 uses a wheel time picker with any minute; the 15-minute slots are gone.
  - 3.1 shows the price card.
  - 3.4 trip cards are collapsed by default (Date, Time, Pick-up Point, Bus Size). New 3.4b shows the expanded state.
- **From the 10 Nov ticket edits:**
  - Contact Number is removed from Contact Information (3.2 / 3.3 / 3.5), per MOVE-4581.
  - The Copy Template button is removed from 1.2, per MOVE-4569; Email Sales Team now prefills the template.
  - MOVE-4582's "PRICE" rename hits only the email frames, which the user had already removed.
- Every changed frame and flow label is prefixed 🟢 for the product team. A restore point was saved first.
- **Conflict:** MOVE-4581 still says each point has its own add-ons; Figma follows the PM comment. Listed in Open items.
- Details: `BUS_BOOKING_KNOWLEDGE.md` "PM comment round 3".

### Fixed — HR Claims: Submit Claim empty state, Remarks without plate/trip, Others max 80 (Figma + code, 10 Nov 2026, MOVE-3799 / MOVE-3801)

- **Figma (Claim (HR Module) file):**
  - Westpoint Digital's comment is solved: new "🟢 2.0 Empty — drawer just opened" frame `43236:18679`, with a green note.
  - A re-check of all MOVE-4021 tickets found two real edits:
    - MOVE-3801 (27 Oct) dropped the rule that appended "Vehicle Licence Plate / Trip" to Remarks; Remarks is fixed in 9 drawer and modal frames;
    - MOVE-3799 (30 Oct) caps "Others" at 80 characters; counter added on 2.3.
  - Also fixed: 2.1 Trip counter (0/120 → 14/120).
  - Restore point saved first.
- **Code:**
  - `remarksLines()` now returns only the user's remarks.
  - The Specify Claim Type input has `maxLength={80} showCount`.
  - `tsc` is clean; checked in the browser (drawer Remarks "Detour for road closure"; counter "13 / 80").
- **Open, not built:** the submit-success frame, a disabled-action + tooltip example, and the highlight-active frame. The user removed some of these by hand, so ask first. Details in `CLAIMS_KNOWLEDGE.md` §6.

### Fixed — Personal Dashboard audit fixes #4, #5, #7, #9, #10 (Figma, 10 Nov 2026, MOVE-3946 / 3950 / 3943 / 3776 / 3958 / 3948)

The user picked the findings that could mislead devs about logic or flow. Each updated frame now has a 🟢 name prefix and a green update note (the user's new marker for product).
- **#4** Medical Leave balance preview set to 9 / 2 / 7: Available is the remaining balance, not the entitlement.
- **#5** "Approved, leave started" drawer now uses the approved Medical Leave from the table (6–7 Oct), plus Approved On / By.
- **#7** Claims note: no Remarks on Approvals (6 Nov edit). Submit Claim note: claims approver (30 Oct edit).
- **#9** Re-created the deleted "Claim Details (own) – Pending Payment, Cancel disabled + tooltip" frame: CL20260013, Carpark.
- **#10** Leave Balances validity sub-row example: Custom Leave Type with two periods, in the 4 Leave page frames (tables detached from the shared component so the Leave module isn't affected). This also fixes the invalid "31 Sep" date (#1) across 12 frames.

Restore point: "Before PD audit fixes 4/5/7/9/10 (10 Nov 2026)". Still open: #2, #3, #6, #8, #11, #12, #13 (`HANDOFF.md` §7.1).

### Added — `HANDOFF.md` + Personal Dashboard full ticket audit (10 Nov 2026, MOVE-3412)

- **`HANDOFF.md`** (new, repo root): a detailed handover so another AI agent can continue with no context loss (the user asked for it "sangat detail"). It covers:
  - people;
  - repo and git rules;
  - tools and their failure modes (Figma bridge pairing, official Figma MCP, Jira cloudId, the copy master list);
  - design systems; Figma file registry; module status board;
  - open items; consolidated standing rules; playbooks; glossary;
  - an end-of-session checklist.
  `CLAUDE.md` and `knowledge/README.md` now point to it first.
- **PD audit** (read-only): every MOVE-3412 ticket was re-read with changelog diffs, and all 51 frames were checked.
  - Findings: 4 canvas bugs, 2 data inconsistencies, 2 docs issues, 3 missing states, 2 style inconsistencies. The most important: the own-claim "Pending Payment, Cancel disabled + tooltip" frame `41092:312075` was deleted from the canvas.
  - Full list in `PERSONAL_DASHBOARD_KNOWLEDGE.md` §13.3. Nothing fixed yet; waiting for the user.
- **Correction:** `PERSONAL_DASHBOARD_KNOWLEDGE.md` §5 said Approvals keeps Remarks. MOVE-3943's 6 Nov edit removed it, so the note is marked superseded.
- **Found:** the nightly Leave routine has no Jira connector attached, so it likely stops at preflight every night. Recorded in `HANDOFF.md` §3.3; not changed.

### Added — Fleet knowledge base (read-only study of the legacy WLA Fleet Figma file, 10 Nov 2026, MOVE-125)

The user asked for the old Fleet file to be studied before rebuilding it with COMPASS. No Figma edits were made.

Findings:
- Only the MOVE-600 page holds real Fleet UI. The other ticket pages are copies of the Sub-contractor listing flow.
- The old design predates MOVE-797 (listing columns and filters) and MOVE-2554 (the one-page form with quick-access buttons).

The ticket map, rules and rebuild plan are in `FLEET_KNOWLEDGE.md`. Open: the user's go-ahead on the plan, and whether this file has the COMPASS / ATOM libraries enabled.

### Changed — Personal Dashboard (web): Claims CTA in the page header, Remarks column removed, upload standard, tab exploration (Figma, 10 Nov 2026, MOVE-3943 / 3776 / 3946)

Daniel's second round, plus the user's answers to the upload question ("upload sama kan", "ya boleh").

- **Submit Claim** moved out of the tabs into the page header on all 20 Claims frames. It uses the Leave page header component and placement.
- **Approvals table:** Remarks column removed in 9 frames; columns refit. Remarks remains in Claim Details.
- **Submit Claim upload:** now the house pattern (Upload + max 2MB + accepted types), with an uploaded-file card.
- **New Apply Leave frame:** Medical Leave with a supporting document uploaded.
- **New exploration section:** tabs not stretched, Roles UAT pattern. V1 puts the CTA on the tab row, V2 in the header, V3 puts tabs and filters on one row; V1 is also shown on Leave. Open: the user's pick.

Change notes sit on every touched frame. Details: `PERSONAL_DASHBOARD_KNOWLEDGE.md` §13.2.

### Added — Personal Dashboard (web): My Claims filter open (Figma, 10 Nov 2026, MOVE-3943)

Daniel: the own-claims filter was missing. It differs from Approvals, having no Employee filter. Added frame `41195:180732` with Claim Type / Status / Submitted On, plus a change note. His History filter comment had already been covered earlier the same day. Details: `PERSONAL_DASHBOARD_KNOWLEDGE.md` §13.1.

### Changed — Personal Dashboard (web): comment round, balance drawer, History filter, upload standard (Figma, 10 Nov 2026, MOVE-4351 / 3948 / 3946)

- **Leave Balance Details drawer** replaced with the Leave module's drawer (MOVE-4351 says "exact same as" MOVE-4137).
  - Both Option 1 (Used by month) and Option 2 (Used by application) are shown.
  - Edit is removed (PD only allows View Change History).
  - Numbers are synced to the PD balances table.
- **New "History filter open" frame**, with the Status filter (MOVE-3948 4.3).
- **Apply Leave Supporting Document** standardised in 3 frames: Upload + max 5MB + accepted types (MOVE-3777).

Change notes sit on every touched frame. Open question: should PD Submit Claim's drag-and-drop upload also move to the house pattern? Details: `PERSONAL_DASHBOARD_KNOWLEDGE.md` §13.

### Fixed — Account Management Production 3.1: full ticket audit (Figma, 9 Nov 2026, MOVE-4449 children)

The user asked for every ticket to be re-checked against the design. Everything matched except two things:
- A **Deactivated** details drawer was missing. It was added as 3.6: Edit disabled with a tooltip; Reset Password / Suspend / Unsuspend disabled (MOVE-4455 action table, MOVE-4456).
- Rudi's Last Login was inconsistent behind the Edit drawers.

Not drawn, by scope: MOVE-4463 email, the KIV change-history drawer and the KIV reset-password flow. Details: `ACCOUNT_MANAGEMENT_KNOWLEDGE.md` §16.2.

### Added — Account Management: tab layout exploration section (Figma, 9 Nov 2026)

Daniel suggested non-stretched tabs (Roles module on UAT as reference), with Create Account outside the tabs. Built in a separate section on Production 3.1 as three variations:
- V1 (recommended): tabs left, CTA on the tab row, hidden on Activity;
- V2: CTA in the page header (page-level, open question for Activity);
- V3: minimal, tabs left and CTA kept in the toolbar.

His other two comments (stay on the drawer after Suspend / Unsuspend) had already been applied in the same session. Details: `ACCOUNT_MANAGEMENT_KNOWLEDGE.md` §16.1.

### Changed — Account Management Production 3.1: comment triage + 6 Nov ticket edits (Figma, 9 Nov 2026, MOVE-4450 / 4452 / 4453 / 4457 / 4458)

Daniel's comments were left on an older page. Each was checked against the current tickets:
- 3 were already done and were ignored: Last Login as a date range, the Account Status filter, Account Type in the details drawer.
- 2 were valid: Work Email and Access Roles are now hidden in the empty Create drawer (MOVE-4450, rule since 15 Oct).
- 1 came from a new ticket edit: the Full Name filter.

All epic tickets were then diffed from 29 Oct, which found further 6 Nov edits:
- After Suspend / Unsuspend the user stays on the details drawer (5.4, 6.2 rebuilt).
- The Activity tab was reworked: toolbar "Select account" picker, popover with Module / Event Type / Date, column "Date & Time", new empty-state copy.

Every changed frame has a yellow change note under it, as the user asked. Restore point: "Before AM comment + 6 Nov ticket round (9 Nov 2026)". Details: `ACCOUNT_MANAGEMENT_KNOWLEDGE.md` §16.

### Changed — Knowledge base reorganised into `knowledge/`; consolidated component map; safety checker (8 Nov 2026)

The user asked for the existing knowledge to be tidied so it can be moved around safely, and for components to be mapped well ahead of tidying old designs.
- **Moved with `git mv`** (history kept):
  - `knowledge/process/`: LESSONS_LEARNED;
  - `knowledge/design-system/`: FIGMA_DESIGN_SYSTEM, FIGMA_MOBILE_DESIGN_SYSTEM, FIGMA_COMPONENT_INDEX;
  - `knowledge/modules/`: the six `*_KNOWLEDGE.md` files and CLAUDE_SESSION_CONTEXT.
- **Kept at the root:** `CLAUDE.md`, `CHANGELOG.md`, `DEVELOPER_GUIDE.md` and `tools/`. The nightly Leave routine's prompt reads `CLAUDE.md`, `CHANGELOG.md` and `tools/jira-desc-diff.py` by these paths.
- **Links stay by bare file name** (all names are unique), so further moves need no edits. `CLAUDE.md` and both skills now point to `knowledge/README.md`.
- **New `knowledge/README.md`:** folder index, read order for Figma work, how to move or export the folder, and the upkeep rule.
- **New `knowledge/design-system/COMPONENT_MAP.md`** with a JSON twin, `component-map.json`. It consolidates the component facts that were spread across five docs:
  - 27 web rows (COMPASS / ATOM business components) and 18 mobile rows (Integral), each with element → component → file and node / key → how to set it → source section;
  - a legacy → replacement table and a step-by-step tidy-up procedure, ready for the old-design clean-up.
- **New `tools/check-knowledge.py`.** It checks for missing doc references, duplicate file names, secrets (tokens, keys, private keys, passwords), and that the JSON map matches the Markdown. It passes: 121 files, 45 component rows.

### Docs — Account Management: the "access roles hidden by default" comment traced to MOVE-4450 (6 Nov 2026)

The user asked whether Daniel's comment ("default screen: access roles field hidden, show only if account type = employee") is a new requirement. Jira check: it isn't. MOVE-4450 has said it since 15 Oct, with no edits since, and the same rule applies to Work Email. Our 2.1 empty Create frame showed both fields. Recorded in `ACCOUNT_MANAGEMENT_KNOWLEDGE.md` §15 and `LESSONS_LEARNED.md`; the Figma fix is pending.

### Changed — PD mobile Claims Style 2: row icons removed; lessons file added (5 Nov 2026)

- Daniel: "no need icon since it will be the same anyways". The identical receipt icon was removed from every claim row (`8725:9123`). The "counter in the tab" comment had already been done on 3 Nov.
- The user asked that every process become a saved lesson. New `LESSONS_LEARNED.md` (reviewer preferences, working rules, bridge gotchas, dated log); `CLAUDE.md` now says to read it first and append to it after every task.

### Changed — Bus Booking CR round: sticky stepper, time picker, "Trip Summary" / "Contact Information", passenger subtext (Figma, 4 Nov 2026, MOVE-4581)

From Daniel's #CR comments on the Passenger work sheet `8763:16472`:
- New states: 2.8, the stepper sticky while scrolling; 2.9, a time picker with 15-minute slots and surcharge tags.
- Steps renamed everywhere: "Review" → "Trip Summary" and "About You" → "Contact Information". Labels now sit under the step dots so the longer names fit.
- Passengers show the count with "20-seater bus" as subtext.

The comment wrote "Contact Informations"; the singular was used as correct English. Price blocks and the email row that the user had removed by hand were not restored. Details: `BUS_BOOKING_KNOWLEDGE.md`.

### Changed — PD mobile Style 2: leave statuses, balances carousel, claims year filter + tab counters; Account quick-action labels (Figma, 3 Nov 2026)

Comments on the Style 2 Leave / Claims screens, applied in place:
- Leave: Rejected and Cancelled chips added (with counts), "+ Apply" removed, balances made a horizontal carousel for more than 3 leave types.
- Claims: summary tiles removed in favour of tab counters; a year chip added beside a "Claim Applications" heading, like Leave.

The user also asked for an opinion on the Account page: the quick-action labels wrapped to two lines because each column was only as wide as its icon. The work sheet `8763:20219` has V1 (equal columns, one-line labels, recommended) and V2 (2×2 tiles), with the "Contract Us" / "Trips History" typos fixed. Details: `PERSONAL_DASHBOARD_KNOWLEDGE.md` §11.3.

### Added — Passenger app: Bus Booking enquiry, form and emails (Figma, 3 Nov 2026, MOVE-4569 / MOVE-4581 / MOVE-4582)

The user asked for the three Bus Booking tickets to be built in the Passenger work sheet (`8763:16472`), following the Passenger module's patterns (`1643:2000`).
- Row 1: Home card → Enquiry page → mail app draft / "Copied" toast.
- Row 2: Trip Details empty, filled, Add-Ons sheet, date picker, 2 way on, errors, address auto-complete.
- Row 3: Review with an estimated price breakdown, About You (prefilled; invalid email disables Submit Enquiry), Success and Submit failed + Retry.
- Row 4: the sales email and the customer acknowledgement email.
- Design calls and ticket inconsistencies (sales address .com vs .com.sg, "Fill in" vs "Submit Booking Form", bus size missing from the email layout) are recorded in `BUS_BOOKING_KNOWLEDGE.md`; build lessons in `FIGMA_MOBILE_DESIGN_SYSTEM.md` §5.2.

### Changed — PD mobile: entry from Account (4 versions); PD screens without tab bar (Figma, 30 Oct 2026)

The user: entry is Account → Personal Dashboard, so the navbar must not show inside PD.
- The tab bar was removed from all 18 PD ideation frames, and the Home frames got a back top bar.
- 4 Account entry-point versions were added: Quick Actions row, Highlight card, "My HR" section, Profile card.
- Details: `PERSONAL_DASHBOARD_KNOWLEDGE.md` §11.2.

### Changed — Personal Dashboard Home: greeting title, no status tags on activity cards, "View more" button (29 Oct 2026, MOVE-3949)

Review comments from Daniel (#Copy, #UI/UX ×2).
- **Title:** "Home" → "Hello, Citra Dewi".
- **Recent Activity cards:** no status tag (component default changed too).
- **Leave Balances:** "View more" is now a Default/Small button.
- **Figma:** all 4 frames that show Home, plus the draft business components.
- **Code:** `EmployeePortalPage.tsx` greeting and button. `tsc` is clean and it was checked in Playwright.

### Added — PD mobile ideation styles 5–6: Stretch break (Figma, 29 Oct 2026)

At the user's request: two more styles for the stretch-break exercise cards idea.
- **Style 5 · Wellness Page:** Home entry card → Stretch Break page → exercise bottom sheet.
- **Style 6 · Inline + Pop-up:** collapsible Home section → reminder pop-up after a trip → guided session.
- **Illustrations:** a hand-built `Stretch Illustration` component set (4 poses, Integral colours).
- **Product rule we proposed:** stretching only while parked or with no active trip. It is not in any ticket yet.
- **Docs:** the user removed the `Docs/Notes` cards from the section, so the explanations live in `PERSONAL_DASHBOARD_KNOWLEDGE.md` §11.1.

### Added — Personal Dashboard mobile ideation: 4 styles × 3 screens (Figma, 29 Oct 2026, MOVE-3412)

At the user's request, built in the Mobile Apps Design file, `Section 1` `8725:7951`, using the Integral mobile DS only (the user's reminder: mobile and web are different design systems).
- **Styles:** Brand Hero, Widget Grid, Activity Feed and Minimal List.
- **Screens:** each style has Home, Leave and Claims.
- **Docs:** title, labels, a concept + dev-effort note per style, and an orange read-me with open questions:
  - where PD lives in the app;
  - Pay Slip has no spec;
  - approver items on mobile.
- **Techniques:** library variable import, chip HUG, and shell cloning, in `FIGMA_MOBILE_DESIGN_SYSTEM.md` §5.2.
- **Also recorded:** the partial state of the 28 Oct Live Tracking Figma update (template only; propagation pending), in `LIVE_TRACKING_KNOWLEDGE.md` round 6.

### Changed — Web tracking Route List: pax count, a photo per stop, wait time example (28 Oct 2026, MOVE-3676)

Review comments (#data, Daniel) on the web tracking frames, referring to the driver app's Trip Details (`39605:66633`):
- **"missing pax count and also point image for each point":** every stop now shows a pax chip (user icon + count) under its time and a stop photo. The user chose a photo on **every** stop over the app's one-photo layout.
- **"pls show example if there is a wait time":** the stop being headed to shows "Wait time 10 min" in every live state, not only in the stop-photo demo.
- **Code:**
  - `WtPoint.pax` is new (demo 10 / 6 / 8 / 4).
  - `WebTrackingPage.tsx` renders the chip, the photo and the wait time.
  - "Navigate here" stays in the Stop photo demo state.
  - `tsc` is clean; checked in Playwright at driver 390 and passenger 1440 (4 photos, 4 pax chips, the wait time, no errors).
- **Figma:** frames to follow once the Desktop Bridge is paired.

### Changed — Account Management Figma (Production 2.0): Daniel's 28 Oct comments (MOVE-4452, MOVE-4458, MOVE-4455)

Checked first against the tickets: MOVE-4452 and MOVE-4458 were edited on 28 Oct in line with the comments. Only `🏭 Production 2.0` was changed, every related screen on it (user rule).
- **MOVE-4452 #CR:**
  - an `Account Status` column (Active / Suspended / Deactivated tags) in all 25 frames that show the Accounts table;
  - an `Account Status` multi-select in the filter popover (row 2: Account Status | Last Login).
- **MOVE-4458 #CR:** the search bar and Create Account button were removed from the Activity tab (frames 1.4–1.7).
- **MOVE-4455 #UI/UX:** the drawer shows Mobile Number | Work Email on one row and Access Roles on its own row (9 frames).
- Details and seed statuses are in `ACCOUNT_MANAGEMENT_KNOWLEDGE.md` §14; the tag technique is in `FIGMA_DESIGN_SYSTEM.md` §4.17. No code changes.

### Changed — Account Management Figma: Production 2.0 with MOVE-4455 Account Type and the MOVE-4458 Activity tab (26 Oct 2026)

The PM (Daniel) wrote the Activity tab ticket (MOVE-4458) and added "Account Type" to the details drawer (MOVE-4455). Everything else was signed off.
- **New page `🏭 Production 2.0`:** the user asked for the old page to be duplicated so it isn't lost. All edits went into the copy. No code changes this round (user).
- **MOVE-4455:** Account Type is the first field of Basic Information, in every frame that shows the details drawer (9).
- **MOVE-4458:** four frames replace the "spec pending" placeholder:
  - default with no employee selected (empty table);
  - filter open with Full Name auto-complete;
  - employee selected;
  - Module multi-select applied.
- **Open questions:** 6, all from listing-ticket wording copied into MOVE-4458; listed in `ACCOUNT_MANAGEMENT_KNOWLEDGE.md` §13.
- **Bridge lessons:** stepwise page duplication, a library-instance probe that hangs the bridge, and the Select menu / multi-select tag recipe (`FIGMA_DESIGN_SYSTEM.md` §4.16).

### Changed — Web tracking pages: PM-approved Route List propagated; COMPASS colour tokens (26 Oct 2026, MOVE-3676)

The PM approved driver mobile 2.1 (`39443:75528`), whose Route List uses our design-system colour variables.
- **Figma:** the approved card was cloned to every live frame and the 4 stop-photo frames. The photo variant uses DS colours and a COMPASS button.
- **Code:** the Route List now uses AntD/COMPASS tokens (`theme.useToken()`) instead of the app hex values.
- **Standing rule:** colours come from our design-system tokens (`LIVE_TRACKING_KNOWLEDGE.md` round 5).

### Changed — Web tracking pages: Route List like the driver app + "stop photo" state (26 Oct 2026, MOVE-3676)

At the user's request, following the driver app frames `39511:68160` (Route List) and `39536:14618` (stop with photo).
- **Route List:** stop-count chip, bordered card, passed stops green, "Heading to" stop highlighted in navy.
- **New state:** the heading-to stop shows wait time, a stop photo and "Navigate here".
- **Figma:** all 8 live frames updated, plus 4 new state frames (2.4, 3.4, 4.4, 5.4), mobile and web.
- **Code:** `WebTrackingPage.tsx` rebuilt to match, with a new "Stop photo" demo state and the photo asset. `tsc` is clean, and it was checked in Playwright at 390 and 1440.

### Changed — Web tracking pages: Trip Remarks + "Route List" (25 Oct 2026, MOVE-3676, review #data / #Copy)

The reviewer compared the pages with the driver mobile app's Trip Details screen (Figma `39536:14618`).
- **Added** a Trip Remarks field under Bus Label (`WtTrip.remarks`).
- **Renamed** the section "Route Points" to "Route List". The comment's intent is to be confirmed, because its pin sits near "Customer".
- Applied to all 8 live Figma frames and to `WebTrackingPage.tsx`. `tsc` is clean, and it was checked in Playwright.

### Fixed — Web tracking pages: missing bus label + copy button (25 Oct 2026, MOVE-3676, review #data)

- **The miss:** on 22 Oct the reviewer asked "is this the bus label?" about "JK Attendant 6 (7:50 AM)", and I answered that it was the route name. In Live Tracking the bus label *is* the trip card's `label` ("JK Attendant 6"). The reviewer then flagged "missing bus label + copy button".
- **Code:**
  - Trip Details (renamed from Schedule Details, matching the user's Figma edit) now starts with **Bus Label** + **Copy**.
  - `WtTrip.busLabel` added.
  - `tsc` is clean, and the copy was checked in Playwright.
- **Figma:** Bus Label + Copy added as the first row of Trip Details on all 8 live driver and passenger frames (mobile + web), and the section titles unified to "TRIP DETAILS".
- **Docs:** the `LIVE_TRACKING_KNOWLEDGE.md` glossary now defines "bus label", and the wrong answer is corrected.

### Changed — Figma (Live Tracking 2.0, Archive › Web Tracking Links): driver page review fixes (22 Oct 2026, MOVE-3676)

Applied product's #Req comments on the driver frames (all "no need"). Details in `LIVE_TRACKING_KNOWLEDGE.md` §3.
- **Hidden on every driver frame (mobile + web):**
  - Route List;
  - Register button;
  - Next · ETA;
  - Registered at / Not registered.
- **Deleted:** the Register confirm and Point registered frames, mobile and web. The rows were renumbered (2.1–2.3, 4.1–4.3).
- **"Is this the bus label?":** answered that it is the route name, not the plate. No change.
- **Follow-up, same day:**
  - The user asked for the passenger page to match, and for the code to be updated.
  - Passenger frames (mobile + web): Route List and status lines hidden; the ETA card stays.
  - `WebTrackingPage.tsx`: Route List, Register and status lines removed, and progress is now derived from the bus position (`passed`) instead of registration.
  - `tsc` is clean, and the pages were checked in Playwright at 390 and 1440.

### Docs — `LIVE_TRACKING_KNOWLEDGE.md` (22 Oct 2026)

The user pointed at the Live Tracking 2.0 Archive page (`39443:75324`) ahead of sending review comments.
- New knowledge file covering the Web Tracking Links section layout, frame ids, the demo data, and the reviewers' comment-tag legend (#CR / #Req / #Logic / #Data / #UI/UX / #Copy / #Std), which is in frame `39469:10540`.
- Comments can't be read via the API (401), so screenshots are needed.

### Added — Figma (Personal Dashboard): draft business components page (22 Oct 2026)

The user asked for repeated, similar elements in Section 7 to be turned into business components with variants on a separate page, **without replacing anything yet**, so they can review first.

- **New page `🧩 PD Business Components (draft)` with 8 components:**
  - Recent Activity Card (3 variants);
  - My Next Leave Card (2);
  - Home Leave Balances Card;
  - Leave Balance Preview (4);
  - Confirm Modal (9: Approve / Reject / Cancel × Leave / Claim × reason state);
  - Empty State (4);
  - Tooltip (text prop);
  - Leave Date Range + Half Day (3).
- **Fixed:** the reason-filled textareas in the two Section 7 frames used `State=Default`, so the text looked like a placeholder. Now `State=Filled`.
- **"Save it in memory":**
  - `PERSONAL_DASHBOARD_KNOWLEDGE.md` §9 lists the components;
  - §10 is a PD playbook (file, data set, frame recipes, docs grammar, state checklist);
  - `FIGMA_DESIGN_SYSTEM.md` §4.15 covers the extraction technique;
  - `FIGMA_COMPONENT_INDEX.md` has a new row.
- **Open:** swap Section 7 to these components after the user approves.

### Fixed — Figma (Personal Dashboard Section 7): pre-handoff review (22 Oct 2026)

The user asked for one final check against the tickets before handing the file to product. Details and node ids are in `PERSONAL_DASHBOARD_KNOWLEDGE.md` §8.

**States**
- Confirm is now disabled while a required reason is empty, on Reject Leave, Reject Claim and Cancel Claim.
- New "reason filled" frames for Reject Leave and Reject Claim.
- New Apply Leave "missing Leave Type" error state, following MOVE-3777 biz req 4 as pointed to by MOVE-3946.
- The Cancelled leave drawer now shows "Reason for Cancellation".
- Time Off apply drawer: AM/PM hidden (MOVE-3777) and the time range filled in.

**Data consistency**
- Annual leave: Pending 3 / Balance 13, because the 3–5 Nov application is pending.
- Leave Approvals badge is 7.
- The Home "Claim rejected" card contradicted My Claims and was replaced.

**Docs**
- `Docs/Flow Label` on all 48 frames.
- Grey group connectors and 3 stale arrows removed; red trigger arrows are being added.

**Tickets edited 20 Oct (MOVE-3945/3950/3952/3958):** copy-key names only, no rule change.

- **20 red trigger arrows**, each starting at the trigger element (a CTA, table row, card, tab, dropdown item or View more) and routed through gutters to the target. This answers the user's "arrow merah masih missing".
- **Orange open-question notes** on Home and Apply Leave.
- **Blue notes** for Apply Leave and both approver drawers rewritten to the current rules.
- **Docs:** `FIGMA_DESIGN_SYSTEM.md` §4.14 (bulk-edit and connector techniques for the bridge) and a `CLAUDE.md` bridge rule.
- **Driver Leave:** `DRIVER_LEAVE_KNOWLEDGE.md` now cites MOVE-3777 "hide AM/PM if time off" as backing for the time-off answer.

**Open:** MOVE-3949 attachments return 403 to this session, so screenshots were requested from the user.

### Docs — Driver Leave: answers to two Figma comments on Apply Leave (21 Oct 2026, MOVE-4074)

- "Selected by default?" on the Annual AM/PM frame: no. The frame is a filled example, and the ticket sets no default. Proposed default Start AM / End PM, matching the web leave module; pending PM.
- "No need for here?" on the Time Off frame: correct. The time range already defines the hours. Proposed hiding AM/PM for time off rather than disabling it. The ticket's End Date "Select AM/PM" line is ambiguous, so this is flagged for PM.
- Recorded in `DRIVER_LEAVE_KNOWLEDGE.md` §6 and §8. Figma is not changed yet.
- 22 Oct: wrote out the full AM/PM default proposal in §6: same-day combinations, the off-in-lieu Start lock (a question for PM), and reset on a Leave Type change.

### Added — Figma (Account Management Section 7): missing states and documentation (20 Oct 2026)

Continues the 20 Oct coverage audit; the user said "tolong perbaiki yang masih salah".

**New frames**
- Edit:
  - missing required fields;
  - duplicate username;
  - Sub-contractor Driver (MOVE-4456).
- Details:
  - auto-suspended via the Employees module (MOVE-4453 biz req 2);
  - employee auto-created by System (MOVE-4451).
- Activity tab, with a spec-pending placeholder (MOVE-4458).

**Docs pass** (per `FIGMA_DESIGN_SYSTEM.md` §4.13)
- Titles without numbers.
- Flow Labels on the new frames.
- Blue rule notes beside every row.
- Orange notes for open questions: real role names, MOVE-4463 email scope, Activity spec, post-action landing.
- Red connectors from the triggering element.

The Flow Label property gotcha is recorded in §4.13. Details in `ACCOUNT_MANAGEMENT_KNOWLEDGE.md` §12.

### Fixed — Figma (Account Management Section 7): tabs, sidebar, frame clipping, listing data (20 Oct 2026)

From the 20 Oct coverage audit, with the user's tab component (`41017:45839`):
- **Accounts / Activity tabs** on all 20 frames (MOVE-4452 "select tab 'accounts'").
- **Sidebar:** "Account Management" active, replacing Staff, as the epic says.
- **Clipping:** `clipsContent` on, which removes the shadow overspill that looked like 1476×1096 frames.
- **Listing data:** the listing behind the drawers and modals now includes Rudi Hartono (25 records) at the right stage of the flow.

Details in `ACCOUNT_MANAGEMENT_KNOWLEDGE.md` §12.

### Docs — Account Management Section 7 coverage audit (20 Oct 2026)

The user asked whether every MOVE-4449 ticket, including the data, is covered in Section 7 (`41001:22331`). Recorded in `ACCOUNT_MANAGEMENT_KNOWLEDGE.md` §11. It was a read-only audit; nothing was changed in Figma.

- **Covered:** 20 frames across Listing, Create, Details, Edit, Suspend and Unsuspend.
- **Gaps:**
  - module tabs (Accounts / Activity) and the Activity tab;
  - the sidebar still says Staff;
  - Edit error / sub-con states;
  - the listing behind the drawers lacks the new record (24 vs 25);
  - auto-suspend and auto-created employee examples;
  - the verify email (scope question);
  - 1476×1096 frame size glitch;
  - no Notes, numbered titles;
  - invented role names.

### Docs — Flow Label on every frame; screen categories and their frame recipes (20 Oct 2026)

- The user's correction: "flow label kedepan harus dipake". `FIGMA_DESIGN_SYSTEM.md` §4.13 point 6 now says a Flow Label goes on **every** frame, not only on variants.
- The user also asked us to look at layout, components and screen categories. §4.13 gains a table with the frame composition and components per category:
  - **listing:** Side Navbar + RT-Page Interaction Section;
  - **detail page:** HR General Screen; result pages may be taller than 1024;
  - **drawer:** context page + overlay + drawer, then standalone 684×1024 drawers for the other states;
  - **modal:** page + overlays + `Modals`, then the result page, then the updated drawer.
- The `code-to-figma` skill is updated to match.

### Docs — Production section documentation grammar studied (Account Management file, 20 Oct 2026)

The user asked for a study of the patterns on the Account Management `🏭 Production` page ("pelajari pattern yang ada… saya mau mencoba improve kemampuan kamu"). Recorded in `FIGMA_DESIGN_SYSTEM.md` §4.13 and the `code-to-figma` skill:
- a navigation-map layout;
- surface-name Big Titles, without numbers or keys;
- red connectors that start at the triggering button or row;
- one blue note per field or rule, placed beside it;
- orange notes for open questions;
- dark Flow Labels only for variants.

It also records a self-check: our Account Management and Personal Dashboard Section 7 builds don't yet follow this. No Figma change was made in this step.

### Added — Figma (Personal Dashboard file, Section 7): Home, entry flow, empty states, and full documentation (19 Oct 2026)

The user said Section 7 "has no information or documentation" and showed the Production section's style.

**New frames**
- Home (MOVE-3949), three states: default, View all expanded, and empty.
  - Recent Activity: max 6 + View all (product note).
  - Annual + Medical balances + View more.
  - My Next Leave (product note).
- Entry flow (biz req 1 & 4): workspace → Profile Dropdown "Personal Dashboard"; inside PD → "Work space".

**Layout and documentation**
- The section is re-laid out into 12 groups.
- Each group has a pink `Docs/Big Title`, blue `Docs/Notes` with the ticket rules, red arrows between states, an elbow arrow for the Reject branch, and dashed connectors between groups.
- Frames were reordered so the arrows follow real flows.
- Restore point: "Before PD Section 7 relayout + docs layer (19 Oct 2026)".
- Details: `PERSONAL_DASHBOARD_KNOWLEDGE.md` §7, plus a new `FIGMA_COMPONENT_INDEX.md` row.

**Open — confirm with product**
- Approver-side activity card wording.
- Whether pending leave counts as next leave.
- Home empty-state copy.
- Pay Slip tickets are still empty.

### Docs — the house documentation style for HR sections; PD Figma progress (19 Oct 2026)

- The user showed the Production section's Leave flows ("harusnya ada keterangan seperti ini dong"):
  - a pink `Docs/Big Title` per screen group;
  - blue `Docs/Notes` with a ⚡ heading and rule bullets beside the frame they explain;
  - connector lines for navigation.
- Recorded in `FIGMA_DESIGN_SYSTEM.md` §4.12 and the `code-to-figma` skill: a section without these isn't done.
- PD Section 7 progress, also in `PERSONAL_DASHBOARD_KNOWLEDGE.md` §6 (commit `22fd1dd` had no changelog line; recorded here):
  - Approvals empty states (MOVE-3948);
  - Home default frame with Recent Activity (max 6 + View all), Annual + Medical balances + View more, and My Next Leave (MOVE-3949 + product note).
- **Open — confirm with product:**
  - wording of approver-side Recent Activity cards (not in the ticket's table);
  - whether pending leave counts as "My Next Leave".

### Changed — Figma (Personal Dashboard file, Section 7): header bar + profile dropdown on every PD screen; year toggle above the tabs (19 Oct 2026)

- The user asked how a user gets into the dashboard, which MOVE-3949 biz req 1/4 describes: user profile dropdown → Personal Dashboard; inside it → Work space.
  - New local components: `Header Bar` (from the user's screenshot of the main app header) and `Profile Dropdown` (Workspace / Personal Dashboard variants).
  - All 39 PD frames now use the header bar. The sidebar is reduced to logo + menu.
- Product note (16 Oct): the year toggle moved above the My Leave / Approvals tabs on every Leave frame.
- Details and ids: `PERSONAL_DASHBOARD_KNOWLEDGE.md` §6.

### Docs — working rules: keep the Figma Desktop Bridge stable; PD product notes and decisions (19 Oct 2026)

- `CLAUDE.md`: a new standing rule from the user ("pastikan biar stabil dan selalu simpan dalam memori").
  - The bridge kept dropping after heavy `figma_execute` calls.
  - Rule: small calls, no `findAll` over big sections, no library imports in the PD file, inspect after a timeout, and re-pair straight away.
- `PERSONAL_DASHBOARD_KNOWLEDGE.md` §4–5 (committed earlier in `67bed6b` without its own changelog line; recorded here):
  - product's 16 Oct notes;
  - the user's decisions on the header bar, Recent Activity (max 6 + View all), My Next Leave, and PD ≠ HR (Remarks stays on Approvals per MOVE-3943).

### Changed — Personal Dashboard: My Claims table drops Remarks (MOVE-3943, 16 Oct 2026 edit) + Figma Section 7 audit started (19 Oct 2026)

- **Code.** MOVE-3943's 16 Oct edit removed Remarks from the own-claims table only.
  - `EmployeePortalClaimsTab.tsx` now shows Remarks only on the Approvals table (`withEmployee`).
  - Search still covers remarks.
  - Own-table scroll width is now 900.
  - `tsc` clean. Checked in Chromium: My Claims has no Remarks column; Approvals keeps it.
- **Figma (Personal Dashboard file, Section 7).** The user said the section didn't match the tickets and had no notes.
  - Restore point: "Before PD Section 7 audit fixes + docs (19 Oct 2026)".
  - Fixed: leave approve/reject modal copy, plus a closed Actions menu behind those modals.
  - Added leave approved / rejected / disabled + tooltip frames.
  - Added 5-per-page pagination on the leave tables (MOVE-3948).
  - Made the balance numbers consistent.
  - Hid a leftover "1 month ago" text.
  - Details: `PERSONAL_DASHBOARD_KNOWLEDGE.md` (new).
- **Open:**
  - Approvals empty states, the Home row (MOVE-3949) and the docs layer. The bridge hung mid-build.
  - Pay Slip tickets MOVE-3953/3954 have no description yet.

### Changed — Figma (Mobile Apps Design): Driver Leave fixes built in `Fixing` (`8590:7558`) (19 Oct 2026)

The user forwarded two Figma comments: Apply Leave is missing AM/PM, and Leave Details needs a time-off example. They also asked for a re-check against Jira; MOVE-2481/4073/4074/4075 were all edited on 19 Oct. The `Fixing` section now holds 10 frames, built from Integral (`RadioButton Atom`, `ToastContainer`, `Empty State`, `Input Border Style` Error/Disable). Frame list in `DRIVER_LEAVE_KNOWLEDGE.md` §7.
- **Comment fixes:** AM/PM on Start and End Date; a time-off detail with "10:00 AM - 12:00 PM" and Days "-".
- **Missing states from the tickets:**
  - Time-off End Date locked; balance box hidden.
  - Empty Apply Leave form.
  - Field errors + Danger toaster.
  - Success toaster.
  - "No leave applications." empty state.
  - Approved leave whose dates passed: Cancel hidden.
  - Cancelled result with reason "-".
  - Offline banner.
- **Judgment call:** the offline banner was first placed as a floating pill and covered the year dropdown. It is now a fixed full-width bar under the status bar with no close icon, since the ticket hides it on reconnect, not by tap.
- **Open:**
  - Docs layer (titles/captions/arrows), interrupted by a bridge disconnect.
  - Back-online / no-connection pop-ups.
  - Balance overlay.
  - Mobile Claims 19 Oct edits.

  See §8.

### Docs — `DRIVER_LEAVE_KNOWLEDGE.md` (Driver app Manage Leave, MOVE-4113 leave stories edited 19 Oct 2026)

The user asked for a re-check of the Driver-app Leave section (`8515:13884`) against Jira before updating it in the `Fixing` section (`8590:7558`). The new file holds the 19 Oct specs for MOVE-2481 / 4073 / 4074 / 4075 and an audit of the current frames (§5).
- The Figma comments could not be read (REST 401), so the user is being asked for their text.

### Added — Figma (Live Tracking 2.0 file): web (desktop) versions of the driver / passenger tracking pages (19 Oct 2026)

The user asked to re-check the web tracking link case and to add a web display alongside mobile, reusing patterns from other pages. Work is in Archive › "Web Tracking Links" (`39443:75325`), where the section now lives. Restore point: "Before web (desktop) tracking pages (19 Oct 2026)".
- **Ticket re-check:** MOVE-3676 and its sub-tasks MOVE-4347 / MOVE-4334 were last edited 13 Oct 10:28, before the original build; MOVE-1685 was last edited 8 Oct 2025. No changes to apply.
- **Added:**
  - Row 4, Driver web: live, register confirm, point registered, location off, expired.
  - Row 5, Passenger web: live + ETA, driver offline, expired.
- **Layout:** each 1440 frame is derived from its mobile twin (same data and states). It follows Production's Live Tracking layout: a map card on the left with the Map component's own controls and Traffic toggle, and the trip details on the right as a panel.
- **Docs:** each row has a title, captions 4.1–5.3, and arrows. Recipe in `FIGMA_DESIGN_SYSTEM.md` §4.9; node ids in `FIGMA_COMPONENT_INDEX.md`.

### Added — Figma (Account Management file): MOVE-4449 module built in Section 7 (15 Oct 2026)

The user asked for the Account Management working area (`41001:22331`) to be prepared from MOVE-4449. It is built from the file's own Production Leave template, per the code-to-figma skill. There is no code for this module yet, so the tickets are the only source. Restore point saved first.

It now holds 20 frames in 6 rows: Listing (MOVE-4452), Create (4450), Details (4455), Edit (4456), Suspend (4453) and Unsuspend (4457).
- **States covered:**
  - filter popover open;
  - empty search, using `Empty / Image`;
  - Employee vs Sub-contractor Driver field sets;
  - required-field and duplicate-username errors, each with an error toast;
  - Active vs Suspended details, with the Actions menu open, disabled items and a tooltip;
  - reason-required Suspend modal (empty, error and filled);
  - the result screen of every action.
- **Judgment calls:**
  - Post-action landing follows the ticket's "remain on accounts listing page", which differs from Leave / Claims. It's flagged as an open question on the canvas.
  - The listing has no Status column, as specified (also flagged).
  - Module tabs are not drawn, because Activity (MOVE-4458) has no spec.
- **Docs:** `FIGMA_DESIGN_SYSTEM.md` §4.11 (component-set import workaround, popover overlay, form / details / toast recipes), a new `FIGMA_COMPONENT_INDEX.md` row with every node id, and `ACCOUNT_MANAGEMENT_KNOWLEDGE.md` §9.

### Docs — `ACCOUNT_MANAGEMENT_KNOWLEDGE.md` (epic MOVE-4449, 15 Oct 2026)

The user asked to learn the new ATOMS Account Management module (it replaces the Staff module) before preparing its Figma working area. The new file summarises:
- the 13 child tickets, grouped as build vs system rule vs KIV;
- statuses;
- listing, create, details, edit and suspend/unsuspend specs;
- data sync with Employees / Sub-con drivers;
- 5 open PM questions.

### Changed — Figma (Mobile Apps Design): Driver-app Claims aligned to HR Claims (user decisions, 15 Oct 2026)

The user asked for a double-check of Section 2 against HR Claims; the audit is in `CLAIMS_KNOWLEDGE.md` §6. Four questions were asked, and the user decided:
- fields follow HR MOVE-3799 (not the MOVE-4021 epic table);
- status colours are the same as HR (Pending Approval orange, Pending Payment blue);
- amounts use `$2.10`;
- the year dropdown stays.

Applied to the list, both submit frames (a Toll (ERP) filled variant is new) and all five detail pages. Claim numbers were changed so they no longer collide with HR seed data. Restore point saved first.

### Docs — `CLAIMS_KNOWLEDGE.md` + "knowledge in files" rule (user, 15 Oct 2026)

The user asked to save what the Claim (HR Module) Figma file teaches, for the upcoming mobile Claims discussion, and to keep such knowledge in files rather than memory from now on.

- New `CLAIMS_KNOWLEDGE.md` covers:
  - the three Claims surfaces (HR web, Personal Dashboard, Driver app) with tickets, code and Figma ids;
  - the status lifecycle with web tag / mobile chip mapping;
  - fields and copy;
  - the file's flow map with node ids;
  - the user's conventions in the file (`{{refer to copy}}` / `{{copy to master}}` placeholders, the `#CR/#Req/#Logic/#Data/#UI/UX/#Copy/#Std` review tags, highlight and empty-state components);
  - what this means for mobile, with open PM questions.
- `CLAUDE.md` now carries the standing rule and the `<TOPIC>_KNOWLEDGE.md` convention.

### Docs — Figma bridge: one file per pairing (user question, 15 Oct 2026)

`CLAUDE.md` now notes that Cloud Mode pairs with one plugin instance, so one file at a time. Switching files means re-pairing.

### Docs — Empty state standard: `Empty / Image` component (user rule, 15 Oct 2026)

The user named `Empty / Image` (`43115:433570` → main `43115:433553`) as the empty state to always use. It is recorded in:
- `FIGMA_DESIGN_SYSTEM.md` §4.10;
- `FIGMA_COMPONENT_INDEX.md` (new row);
- the `code-to-figma` coverage checklist.

The Claim (HR Module) file's only empty state (empty search, `43023:241260`) already uses it. Its misleading "hand-built, no Empty component found" name was corrected.

### Changed — HR Claims highlight cards resized to the file's Highlights Card (user, 15 Oct 2026)

The user pointed at `Highlights Card` (`43114:431210`, 277×78) as the right size.

- **Figma (Claim (HR Module), Production):** every `Claims Highlights` frame, 27 in total, now uses clones of it instead of the hand-built 352×103 cards. The Pending Approval highlight-active frame keeps its blue stroke/label.
  - Restore point: "Before highlight resize to Highlights Card 277x78 (15 Oct 2026)".
- **Code:** `HrClaimsPage.tsx`'s highlight cards are now 277×78 (number 30px semibold, label 12px semibold). Checked in Chromium.

### Changed — Personal Dashboard: applied the 12–13 Oct 2026 ticket rewrite (MOVE-3412 epic)

At the user's request ("cek dari 3 hari lalu, update vibe coding personal dashboard"), every Personal Dashboard ticket edited since 11 Oct was diffed with `tools/jira-desc-diff.py`. Rank / sprint-only and summary-only edits were skipped. Real description edits, and what changed in code:

- **MOVE-3948 Leave Details Page** (restructured).
  - Approvers now get "My Leave" / "Approvals" tabs; non-approvers get no tabs.
  - Approvals holds "Pending Approval" + "History" tables (5 / page, own filters, the ticket's empty-state copy).
  - This replaces the old single "Pending My Approval" card.
- **MOVE-4351 Leave Balance Details Drawer** (new, 12–13 Oct). A balance row opens the Leave module's `LeaveBalanceDrawer`, read-only: new `showMarks` / optional `onEdit` props, so there's no Edit and no What's-new pins. Plus View Change History.
- **MOVE-3965 / MOVE-3952 / MOVE-3950** (leave details drawer).
  - Approve / Reject moved under an Actions dropdown, disabled with a tooltip unless pending.
  - Own-leave Cancel is now also blocked once the leave dates have started (disabled + tooltip).
  - Acted-by fields record the signed-in employee, not the HR demo user.
- **MOVE-3943 / 3776 / 3964 / 3958 / 3945 Claims.** Claims moved to the HR Claims model: Claim No., Pending Payment, Carpark / Taxi / Toll (ERP) / Others. They also gained the same "My Claims" / "Approvals" tab rule.
  - The tickets now say "same as claims module" and that own claims include HR-created ones, so the page reads `HR_CLAIMS`. It reuses `SubmitHrClaimDrawer` (new `selfEmployee`: no Employee field) and `HrClaimDetailsDrawer` (new `variant` `own` / `approver` and `actorName`).
  - `EmployeePortalClaimsDrawers.tsx` was deleted.
  - Citra Dewi got three late-2025 seed claims (CL20250038–40). This is a judgment call: it keeps the HR listing's first page and 2026 numbering exactly as the Claim (HR Module) Figma file shows. The HR listing total goes from 14 to 17.
- **MOVE-3949 Homepage** (now specified).
  - Home is the default tab: Apply Leave / Submit Claim CTAs, Recent Activity (7-day rules from biz req 2.2; pay slip cards KIV), and annual + medical balances with View more → Leave balances.
  - The tickets' side nav is kept as the existing top tab bar.
- **MOVE-3946** (wording + "same behaviour as MOVE-3777 biz req 4") needed no code change, beyond success toasts now showing for apply / approve / reject / cancel.
- MOVE-3412 (epic) only lost old leave-type notes; MOVE-3947 is KIV.
- Prototype-only **"viewing as"** switch: Citra Dewi (approver) / Joko Prasetyo (not an approver), to show both layouts.

Verified: `npx tsc --noEmit` clean. In Chromium at 1440 wide, checked:
- Home, and the activity card → drawer.
- View more → balances, and the balance drawer.
- Leave Approvals, and the Actions dropdown.
- My Claims / Approvals, and Submit Claim without the Employee field.
- Own claim drawer with Cancel disabled.
- The non-approver's no-tab Leave and Claims.

Open items:
- MOVE-3943 2.1 says "show own claims on **leave** details page, 'my claims' tab". Read as a typo for claims details page.
- The Personal Dashboard Figma frames (Personal Dashboard - HR Module file, Section 7) still show the old claims model; they are marked stale in `FIGMA_COMPONENT_INDEX.md`.
- The HR Claims Figma file shows "of 14" in pagination while the code now has 17 claims (page 1 unchanged).

### Changed — HR Claims listing: Remarks column removed (MOVE-3798 edit, 14 Oct 2026) + Cancelled row on page 1 (Figma review)

- **Code.** MOVE-3798's 14 Oct edit dropped the Remarks column from the listing table, so `HrClaimsPage.tsx` drops it too.
  - Search still covers remarks, because biz req 3 is unchanged.
  - The table's scroll width went from 1360 to 1100.
  - Checked live in the browser: 8 columns, and CL20260003 Cancelled shows on page 1.
- **Figma (Claim (HR Module) file, Production page).** Two review comments by Daniel are applied:
  - "#CR — remove the 'remarks' column": the column was removed from all 26 frames that carry the listing table (the listing itself and the listing behind every drawer and modal). Column widths were reset to fill the table's 1155px; before, they overflowed by 56px and clipped "Last Updated On".
  - "#Data — Missing Cancelled - grey": page 1 wrongly showed CL20260002 (Paid, 31 Mar) as its 10th row. Sorting by Last Updated On, it should be CL20260003 (Toll (ERP), Joko Prasetyo, $1.80, grey Cancelled tag, 20 May 2026). That row is fixed in every frame; in the filtered/empty frames it stays hidden.
  - A named restore point was saved first: "Before CR: remove Remarks column + add Cancelled row (15 Oct 2026)", version `2410038709683049161`.

Open item:
- The comments on the Claim Details frames (3.1–3.3) couldn't be read. The bridge's comment API returned 401, so the user was asked for their text.

### Changed — Driver app Claims: Manage Claims modelled on Manage Leave (user, 14 Oct 2026)

This supersedes the "submission only" rule below. Jira's mobile epic **MOVE-4113** (Driver - Accounts Tab) gained four claims stories on 13 Oct 2026: MOVE-4431 Manage Claims, MOVE-4432 View Claims Application, MOVE-4433 Submit Claims and MOVE-4434 Cancel Claims. They mirror Leave one-to-one (MOVE-2481 / 4073 / 4074 / 4075). MOVE-2280 (Accounts Tab) already names the entry row "Manage Claims". When asked, the user chose to follow that structure, so the screens were built in the Mobile Apps Design file, `Section 2` (`8524:13453`):
- Account: Quick Actions → **Manage Claims** (was "Submit Claim").
- Manage Claims list, laid out like Manage Leave: a year dropdown, claim cards and a full-width "Submit New Claim" button. The cards show type, amount, claim no. chip, "Submitted on …" and a status chip. There are five cards, one per status.
- Submit Claim form, unchanged: the MOVE-4021 epic field table. That ticket was re-checked and has had no edits since 30 Sep.
- Detail Application for each status: Pending Approval (Cancel Claim button), Pending Payment, Paid, Rejected and Cancelled. The layout is Leave's detail page with claim fields added: Date, Full Name, Bus Number and Route rows, plus Remarks and Attachment(s).
- Cancel Claim bottom sheet, cloned from Cancel Leave, with a required "Reason for Cancellation" and Confirm disabled until it is filled.

All four new stories are still empty, so two things were borrowed from the web HR Claims tickets and noted on the canvas:
- The status set and the audit rows: MOVE-3798 / 3801 / 3957.
- The cancel rule (Pending Approval only, reason required): MOVE-3731.

`Section 1` (`8521:9653`, the submission-only version) was left untouched.

### Changed — Driver app Claims: submission only, fields from the MOVE-4021 epic table (user correction)

The user clarified that on mobile, claims are **submission only**. The list, details and cancel screens from the first pass were removed from Figma (`Section 1`, `8521:9653`), and the Account quick action is now "Submit Claim".

Re-checking MOVE-4021 showed the epic description carries its own field table, which differs from the web Submit Claim ticket (MOVE-3799). The form now follows it:
- Date: read-only, today.
- Claims Amount (S$).
- Claim Type: ERP / Carpark / Others.
- Full Name: searchable.
- Bus Number: searchable.
- Route: optional, max 120 characters.
- Remarks: required, max 1000 characters.
- Attachment(s).

The CTAs (Cancel / Send for Approval) come from MOVE-3799 because the epic table names none. Open items:
- Should Full Name default to the logged-in driver? The epic says "all active employees".
- The CTA copy is unconfirmed.

### Added — Figma (Mobile Apps Design): Claims master screens for the Driver app

At the user's request, Claims was laid out in the Driver app as master screens (no states yet) in `Section 1` (`8521:9653`) of the Mobile Apps Design file:
- Account with a new **Manage Claims** quick action.
- Manage Claims list, with four claims across the statuses.
- Claim Details (Pending Approval) with Cancel Claim.
- Submit Claim: Claim Type, Receipt Date / Time, Amount, Vehicle Licence Plate + Trip (Toll (ERP)), Remarks, Attachments, Send for Approval.

Content mirrors the web HR Claims tickets (MOVE-3798/3799/3801/3731), adapted to self-service: no Employee field, no approve / reject / mark-paid. The screens reuse the app's Leave flow and Integral components (Input/Input Border Style, Upload File, Chips/Normal, Button), and have a Big Title, notes, flow labels and arrows. Techniques and gotchas are in `FIGMA_MOBILE_DESIGN_SYSTEM.md` §5.1.

### Added — `FIGMA_MOBILE_DESIGN_SYSTEM.md`: mapping for the mobile apps' Integral design system

At the user's request (study only, nothing to build yet), the Mobile Apps Design file and its design system "🔥🛞 Integral" were studied and mapped into a new doc, so mobile work isn't confused with the web (COMPASS/AntD) system. The doc covers:
- **The files**: the Driver section's flows and node ids, and where the Passenger frames live.
- **Screen anatomy**: status bar, top bar, bottom tab bar, hero cards, map, forms, lists.
- **Tokens with real values**:
  - Colour: Dark Blue `#17334f` primary, Neutral ramp, Danger `#e43231`.
  - Typography: Roboto text styles `displaySmall` … `labelSmall`.
  - Spacing, radius and shadow variables.
- **Components**: Integral components with props and variants (Button, Input/Input Border Style, Upload File, Chips/Normal, Icon Wrapper, Modal, Toast …), the local components, and a web → mobile equivalence table.

`CLAUDE.md`, the `code-to-figma` skill and `FIGMA_DESIGN_SYSTEM.md` §1 now point to it.

### Added — Figma: Web Tracking Links + driver / passenger pages in Live Tracking 2.0 file (Section 1)

At the user's request ("kerjakan di Figma"), the web tracking work was laid out in Section 1 (`39439:58584`) of the Live Tracking 2.0 – Ops Module file, as 15 frames in five titled rows:
1. Ops: ⋯ menu → modal → copied toast.
2. Driver mobile: live, register confirm, registered, location off, expired.
3. Passenger mobile: live + ETA, driver offline, expired.
4. Driver desktop: live, location off.
5. Passenger desktop: live, driver offline.

Every frame has a `Docs/Flow Label` caption, sequential steps have arrows, and the section has a title + how-to-read note. Frames reuse the file's `Map`, Switch, button, modal and toaster components; the rest is hand-built and named as such. The data matches the code demo (trip 146, Wei Liang, JK Attendant 6).

### Added — Live Tracking 2.0: Web Tracking Links (MOVE-3676) + driver / passenger web tracking pages

At the user's request, built from a forwarded product-team chat (13 Oct 2026), MOVE-3676, and the FMS ticket it references (MOVE-1685).

- **Modal**: trip card "⋯" → **Web Tracking Links** (both menu variants in `LiveTrackingTesting2Page.tsx`). Shows "For Drivers" / "For Passengers", each a link + primary Copy (toast), and a Close button. Layout follows Figma `39397:56171`.
- **Links** are deterministic per trip, so generating twice gives the same URLs (MOVE-1685 biz req 1.3). They open `#/web-tracking/<driver|passenger>/<token>`. `App.tsx` routes that hash to a standalone page with no sidebar.
- **Driver page**:
  - Map + traffic toggle, the driver's (simulated) location, Schedule Details, Route List, and Route Points with **Register** on the next point. Registering asks for confirmation, then shows a toast.
  - Asks for browser location: denied → "Not sharing location" banner, bus hidden, Register disabled.
  - Requests a screen wake lock (MOVE-1685 biz req 3.2.1).
- **Passenger page**: the same, plus an **ETA** card (next point, minutes + clock time), **passenger location** (blue dot + "my location" button), and a call-driver button. Registration is read-only ("Registered at …"). Driver offline → bus hidden and ETA unavailable (MOVE-1685 AC).
- **Both pages**:
  - Expired → "Trip has ended, tracking unavailable" (MOVE-1685 biz req 4).
  - Phone-first: map + bottom sheet under 768px, map + side panel on desktop.
  - Google Maps when a key is set, otherwise Leaflet/OSM.
  - A prototype-only **Demo** switch reaches every state without a backend.
- Checked live in Playwright at 1440 and 390 widths in every state.

**Assumptions / open items**:
- "Routelist" is read as the schedule's routes (two in the demo, selectable, with In Progress / Upcoming).
- Passenger "Registration" is read as seeing which points the driver has registered.
- The toast copy is a placeholder until the copy master list key ("successfully copy tracking link to clipboard") is available.
- The ticket says "[ticket TBC]" for page content, so the product-team chat was used.

### Fixed — Revert: HR Claims Remarks is full width again, as one " | "-joined line (user correction)

The previous entry was a misreading and is reverted here. MOVE-3801's "2 column layout for remarks field" means Remarks **spans both columns** of the drawer's 2-column grid. The user explained this, and the Figma comment "#Req Daniel — 2 column" was annotating that requirement, not asking for a change.

The user's own Figma fix also shows the value on **one line, parts joined by " | "** (remarks | Vehicle Licence Plate | Trip). Applied to all 16 drawer frames and to the code (`full: true`, `lines.join(' | ')`), and checked live. The lesson ("#Req" comments annotate requirements; read the ticket line before acting; ask when the wording is ambiguous) is recorded in `FIGMA_DESIGN_SYSTEM.md` §4.8 and in the `code-to-figma` skill.

### Changed — HR Claims details drawer: Remarks back in the 2-column grid (Figma review)

A Figma review comment ("#Req Daniel: 2 column") on the Remarks row asked for it to sit in the 2-column grid instead of spanning full width. The fix covers every frame that shows the details drawer (16 frames: details by status, Approve/Reject, Cancel, Mark as Paid) and the code (`full: true` removed from the Remarks cell). It was checked by screenshot and live in the browser. The Reason for Rejection / Cancellation rows are still full width; that's logged as an open question.

### Added — Figma state: Receipt Time when Receipt Date = today (MOVE-3799)

At the user's request, a state was added for MOVE-3799's rule "Receipt Time optional; if receipt date = today → only past time". Frame `43069:35877`, caption "2.4" in the Submit Claim row, shows:
- Receipt Date "12 Oct 2026" (today).
- The time picker open at 2:15 PM.
- With now = 2:20 PM: hours 03 onwards and minutes 25 onwards greyed out.

The validation-error frame moved one slot right so it stays last. The code already enforced this rule (`disabledReceiptTime` in `claims/claimsLogic.ts`); it was checked live in the browser and needed no change.

### Changed — HR Claims filter popover: no placeholders (user rule)

At the user's request, the filter popover's inputs no longer show placeholders. This covers the Employee, Department, Claim Type and Status selects, and the Submitted On range ("Start date → End date"). The label above each input already names it. The change is in the code (`HrClaimsPage.tsx`) and in Figma (`43006:22479`). The user asked for this to be remembered as a standing rule for filter popovers, so it's recorded in `FIGMA_DESIGN_SYSTEM.md` §4.8 and in the `code-to-figma` skill. Other modules' filter popovers aren't changed yet.

### Fixed — HR Claims Submit Claim: required-field audit against MOVE-3799; upload aligned to the Figma component

At the user's request ("cek tiket 2 hari lalu, double check required field"), the tickets were re-diffed since 7 Oct:
- MOVE-3801 (8 Oct): show Others as "others (manual text)".
- MOVE-3798 (8 Oct): full-text search must also match that manual text.

The code already does both via `hrClaimTypeLabel`, so no code change was needed for them.

The Figma audit against MOVE-3799's field table found:
- **Attachments (required) had no label or asterisk.** Added a `Form Label Vertical` (`Mark=Required`) to every Submit frame.
- **The upload helper said 5MB**; the ticket says 2MB. Fixed.
- **The Remarks counter said /120**; the ticket says 240. Fixed.
- **The error frame showed an uploaded file and no upload error.** The file is now hidden and "Upload at least one attachment." is shown.
- **The Others frame had no Remarks field**, and its manual-input box was empty. Remarks was added and the box filled.
- **Approve modal body** changed to `{{copy to master}}`, matching the user's Reject/Cancel modals.

Code: the Submit drawer's `Upload.Dragger` became `Upload` + "Upload" button. The size/type helper moved into `Form.Item extra`, matching the user's new Figma upload pattern. The user's patterns are recorded in `FIGMA_DESIGN_SYSTEM.md` §4.8 and in the `code-to-figma` skill's checklist.

### Added — Claim (HR Module) Figma file: missing states, flow rows, titles and notes; `code-to-figma` skill

At the user's request ("cek kembali tiket claim … tambahkan state/flow yang kurang, susun rapi, beri title dan informasi"), the HR Claims section
(`Gp7MfEP0XEv8YqZ9q474sj`, `29013:27819`) was audited against MOVE-4021's tickets and their latest edits, then completed:

- **New states**: empty search result; submitted-back-on-listing; the Others variant; approved and rejected results (stays on drawer);
  reject/cancel reason filled; cancelled (drawer closes to listing); Mark as Paid missing fields, filled and paid (with the
  MOVE-3801 Mark as Paid On/By rows).
- **Layout**: six flow rows (Listing · Submit · Details by status · Approve/Reject · Cancel · Mark as Paid). Each row has a
  `Docs/Big Title` + `Docs/Notes` header with the ticket keys and rules, every frame a step caption, and arrows between steps.
  There is also a section title block with the status legend. Notes copy was re-checked against the code.
- **Why a skill**: the user asked for this standard to be remembered for every future "code / screen / HTML to Figma" request.
  It lives in `.claude/skills/code-to-figma/SKILL.md`; the layout techniques are in `FIGMA_DESIGN_SYSTEM.md` §4.7.

### Changed — HR Claims: "Mark as Paid On/By" (MOVE-3801, 7 Oct 2026 edit)

MOVE-3801's 7 Oct edit adds two rows to the details drawer's Additional
Information. They show only when status = Paid: **Mark as Paid On** (date and
time) and **Mark as Paid By** (user). `HrClaim` gains
`markedPaidOn`/`markedPaidBy`, set by the Mark as Paid modal. The seeded paid
claims carry them too (Nadia Rahmawati, Finance).

The same day's edits to MOVE-3798 and MOVE-3957 needed no code change:
- MOVE-3957 only named the modal header "Mark Claim as Paid", already used.
- MOVE-3798 adds a note that claims by inactive employees stay visible in the
  listing; they just can't be picked in the Employee filter. That is already
  how the listing behaves.

**Open item**: MOVE-3798's new wording says the Employee filter lists
"employee status = active / inactive". That reads like a slip for "active /
suspended" (MOVE-3799's definition of active), given the very next sentence
says inactive employees *can't* be filtered. The code keeps
Active + Suspended.

### Added — HR Claims screens in Figma (Section 7); status tags aligned to the design system

At the user's request, the new "Claims" menu (epic MOVE-4021) was pushed into
Figma file `1FCRdGhHru6czP5P6h06kH`, Section 7 (`41067:85352`), "complete".
That is 14 full-page frames under their own heading, below the Personal
Dashboard Claims frames:
- 3 listing states: default, filter open, Pending Approval highlight active.
- 2 Submit Claim states: Toll (ERP) filled, and submitted empty with errors.
- 5 claim-details statuses: Pending Approval and Pending Payment (both with
  the Actions menu open), Paid, Rejected, Cancelled.
- 4 modals: Approve, Reject, Cancel, Mark as Paid.

They're built by cloning the Production page's own HR Leave screens (full
page + sidebar, drawer and modal overlays), not drawn from scratch. Node IDs
are in `FIGMA_COMPONENT_INDEX.md`; techniques and gotchas are in
`FIGMA_DESIGN_SYSTEM.md` §4.6.

**Code change from what Figma showed**: `HR_CLAIM_STATUS_COLOR` moved from
free colours (gold/cyan/blue/red) to AntD's preset statuses
(warning/processing/success/error/default). The design system's
`Tag / Status` component only has those five, so code and Figma tags now
match. Verified in the browser.

**Correction recorded**: §4.5 said no RangePicker component exists. It does,
as the `Range=True` variant of `_DatePicker / DatePicker Input / Outlined`.

**Open item**: the Leave Production modal designs show a primary-blue Confirm
on reject/cancel, but both the Leave and HR Claims code use a red `danger`
Confirm. This needs a design decision, logged in `FIGMA_DESIGN_SYSTEM.md` §7.

### Added — HR Claims module (epic MOVE-4021): new "Claims" sidebar menu

At the user's request, a new top-level **Claims** menu that builds all seven
stories under MOVE-4021. New files are in `src/components/hrclaims/`; the
route and menu are in `App.tsx` and `layout/AppLayout.tsx`.

- **MOVE-3797 Claims Highlight**: Pending Approval and Pending Payment count
  cards. Clicking one clears every search/filter and filters the listing to
  that status.
- **MOVE-3798 Claims Listing**: Claim No. / Submission Date / Claim Type /
  Employee / Department / Remarks / Amount / Status / Last Updated On. The
  default sort is last updated, newest first; manual sort is on the 7 columns
  the ticket names. "Search Claims" matches Claim No., Claim Type and Remarks.
  The Filter popover has Employee, Department, Submitted On, Claim Type and
  Status. Last Updated On sits in the toolbar, as on the Leave listing.
- **MOVE-3799 Submit Claim drawer**: the ticket's field table, with these rules:
  - Vehicle Licence Plate shows for Carpark and Toll (ERP); Trip shows for
    Toll (ERP) only.
  - Receipt Date must be today or earlier, and Receipt Time can't be in the
    future when the date is today.
  - Attachments allow several files: PNG/JPG/JPEG/PDF, 2MB each.
    Unsupported types are rejected with a message.
  - A missing required field shows an error toast and puts the field in its
    error state.
  - Each claim gets a running `CLYYYYXXXX` number that restarts every year.
  - An employee with no approver goes straight to Pending Payment.
- **MOVE-3801 Claim Details drawer**: header is the claim number + status tag.
  It uses the Basic / Payment (Paid only) / Additional Information two-column
  pattern, with Remarks spanning both columns ("2 column layout for
  remarks"). Actions live in a dropdown, with no primary CTA.
- **MOVE-3920 Approve/Reject, MOVE-3731 Cancel, MOVE-3957 Mark as Paid**:
  - Each action has a disabled-with-tooltip state when the status doesn't
    allow it.
  - Approve → Pending Payment. Reject and Cancel both need a reason (max 120).
  - Cancel closes the drawer.
  - Mark as Paid needs a Payment Date (today or earlier) and a Payment
    Reference No. (max 50). It then shows the Payment Information section.

**Judgment call — separate data model from Personal Dashboard's Claims.**
`claims/claimsData.ts` (MOVE-3776 etc.) has an "Approved" status, Bus
Number/Route and ERP/Carpark/Taxi Claims/Others. This epic has Pending
Payment, Vehicle Licence Plate/Trip, Carpark/Taxi/Toll (ERP)/Others, claim
numbers and payment details. MOVE-3799 itself defers linking the two
("implement after personal dashboard"), so they stay separate rather than
guessing a reconciliation. Employees, departments and the approver rule
(`claimApproverOf`) are still shared, so there is one employee list.

**Fixed while verifying**: column sorting only reordered the current page.
The listing slices its own rows, so AntD's comparator saw 10 rows, not the
whole list. Sorting is now controlled and applied before paging. The same
latent bug is in `leave/LeavePage.tsx` and is not fixed here; it is recorded
in `CLAUDE_SESSION_CONTEXT.md` §4.6.

**Open items for the PM**
- Every toast, modal and tooltip text points at the Lark "copy master list",
  which this session can't open. The text used here is a placeholder.
- MOVE-4021's own description has an older field table: auto-filled Date,
  Full Name, Bus Number, Route, Remarks required at 1000 chars, and
  ERP/Carpark/Others. It contradicts MOVE-3799 (edited 6 Oct), so MOVE-3799
  was followed.
- Trip is a free-text input in MOVE-3799 (max 120), but MOVE-3801 displays it
  as "route code (start time)", e.g. "WP 1 (3:00 PM)", which implies
  structured data. It was built as free text, with that example as the
  placeholder.
- Amount is required with a default of 0. $0.00 is treated as missing
  (it must be > 0).
- MOVE-3957 biz req 2 says "when user clicks on 'cancel' → open mark as paid
  modal", and biz req 3 says "confirm" while the CTA is "Save". Both read as
  copy-paste slips. MOVE-3731/3920 also link to MOVE-3964 (the Personal
  Dashboard drawer) rather than MOVE-3801.
- There is no permission model in this prototype, so every action is
  available to the current user.
- Vehicle Licence Plate options reuse the mock fleet list
  (`CLAIM_BUS_FLEET`). No tenant vehicle registry exists here.

### Fixed — Claim Details drawer rebuilt to the same Basic/Additional Information pattern as Leave

While recreating every Personal Dashboard screen in Figma (starting with
Claims) against the real components, found that `ClaimDetailsDrawer` still
used the AntD `Descriptions bordered column={1}` pattern — the exact gap
`MOVE-3965` already fixed for the Leave module's equivalent drawer, just
not yet applied here.

`EmployeePortalClaimsDrawers.tsx`: duplicated the `DetailRow`/`DetailCell`
+ `LBL`/`VAL`/`SECTION_TITLE` helpers from `EmployeePortalLeaveDrawers.tsx`
(not shared — this module's own isolation rule). Basic Information pairs
Employee/Department, Receipt Date/Receipt Time, Amount/Remarks, then
Attachments alone; Additional Information always shows Applied On/By, then
exactly one of Approved On/By, Rejected On/By (+ Reason for Rejection), or
Cancelled On/By (+ Reason for Cancellation) depending on `claim.status` —
no separate Employee row here, since Claims already shows it in Basic
Information. `CreateClaimDrawer` was already correctly gridded (same audit
as Leave's apply drawer) and needed no change.

Figma: rebuilt the Claims listing, claim details drawer, and submit-claim
drawer in a new target section, all cloned from the already-built Leave
equivalents and re-themed with Claims' own fields/data — see
`FIGMA_COMPONENT_INDEX.md` for the full breakdown per screen.

### Fixed — Applied `MOVE-3779`/`MOVE-3893` edits (Sunday morning backlog check)

User asked for a check of every Personal Dashboard-related ticket from
Sunday morning onward, since the nightly `MOVE-3410` watch hadn't moved its
watermark past 29 Sep. Three tickets had edited descriptions in that window:

- **`MOVE-3779`** ([Leave Profile] Cancel Leave, edited 04 Oct 01:14) — the
  Actions-menu label is "Cancel", not "Cancel Leave".
- **`MOVE-3893`** ([Leave Profile] Approve/Reject Leave Application, edited
  04 Oct 01:03/01:08) — "Approve"/"Reject", not "Approve Leave"/"Reject
  Leave"; a wording-only clarification to "in additional information
  *section*" needs no code change.
- **`MOVE-3889`** (Leave Application Details Drawer, edited 04 Oct 00:49/00:50)
  — one edit was pure table reflow (no real change); the other formalizes
  "Reason for Rejection"/"Reason for Cancellation" falling back to `-` when
  blank, which the drawer (rebuilt earlier this session) already does.

Renamed the menu/button labels in both places that mirror this HR-side
spec: `leave/LeaveApplicationDrawers.tsx`'s Actions dropdown (`Approve Leave`
→ `Approve`, `Reject Leave` → `Reject`, `Cancel Leave` → `Cancel` — all
three move together even though only `MOVE-3779`'s diff literally mentions
"Cancel", since `MOVE-3893`'s own edit made the identical change to the
other two items in the same menu) and `employeeportal/EmployeePortalLeaveDrawers.tsx`'s
standalone Cancel button (`Cancel Leave` → `Cancel`). Registered in
`WhatsNew.tsx` (`action-labels-trimmed`) and pinned to the Actions dropdown,
and the registry's watermark/window moved to 4 Oct 2026.

The Figma "Leave Application Details" drawer's button was re-synced to
"Cancel" too, once the Desktop Bridge plugin was re-paired (it had
disconnected partway through this fix).

### Fixed — Leave Application Details drawer (MOVE-3965) rebuilt to match its Figma component instead of a generic bordered table

User flagged, with a screenshot of the running app, that this drawer's layout
was wrong — it used AntD `Descriptions column={1} bordered`, a single-column
label/value table, when the actual Figma reference ("Leave Type Detail
Drawer") is a "Basic Information" / "Additional Information" pattern: a bold
section header followed by 2-column rows (label above bold value, two per
row), with a divider between rows and further rows that show or hide
depending on how much data there is.

`EmployeePortalLeaveDrawers.tsx`'s `LeaveApplicationDetailsDrawer`:

- Added `DetailRow`/`DetailCell` plus `LBL`/`VAL`/`SECTION_TITLE` style
  constants, matching the label/bold-value/divider pattern `ContractDetailPage.tsx`
  and other existing pages already use for the same Figma component — this
  reuses an established app convention, it isn't a new one.
- **Basic Information**: Dates + Days Used (row 1), Remarks + Supporting
  Document (row 2) — same fields as before, now paired instead of stacked.
- **Additional Information**: Created On + Created By always; then exactly one
  of Approved On/By, Rejected On/By (+ a Reason for Rejection row), or
  Cancelled On/By (+ a Reason for Cancellation row), depending on
  `app.status`; Employee always last. This is the hide/show behavior the
  Figma component's own hidden `Group Content Cell` rows are built for.

Verified in the browser (Pending Approval shows 2 rows; Approved reveals the
extra Approved On/By row) and in Figma, where the drawer was rebuilt from the
real `Drawers Template` + `Group Content Cell` components — see
`FIGMA_COMPONENT_INDEX.md` and `FIGMA_DESIGN_SYSTEM.md` §4.3.

### Fixed — Personal Dashboard's Apply Leave drawer rebuilt to match the HR Apply Leave drawer it's specified to copy

Follow-up correction to the entry directly below. The user sent two
screenshots of the still-unchanged "Apply for Leave" drawer in Personal
Dashboard and asked why it hadn't moved — the previous pass had only
evened out a `<Space>`-wrapped field pair, leaving the drawer's actual field
*shape* untouched: a single `DatePicker.RangePicker` under "Leave Application
Period", with a disconnected AM/PM-only row below it, rather than the HR
module's two-column Start Date / End Date (each paired with its own AM/PM
half). `MOVE-3946` §2 says outright "all fields and logic same as apply
leave drawer in leave module (`MOVE-3777`)" — this isn't a style preference,
it's what the ticket requires, and `leave/LeaveApplicationDrawers.tsx`'s
`ApplyLeaveDrawer` is the already-fixed reference for that exact shape.

Rebuilt `employeeportal/EmployeePortalLeaveDrawers.tsx`'s
`CreateLeaveApplicationDrawer`:

- Replaced the single `dateRange` RangePicker field with separate `startDate`
  / `endDate` fields, each paired with its own AM/PM `Select` (not
  `Radio.Group`), in a `1fr 1fr` grid with 16px gap — matching
  `ApplyLeaveDrawer` field-for-field.
- Every field but Leave Type now starts disabled and enables once a type is
  picked; changing the start date clears a stale end date — same two fixes
  already applied to the HR drawer for `MOVE-3777`'s 23 Sep revision.
- The balance preview now shows **Available / To Deduct / Balance** per
  year the application spans, replacing the single bare "Deduction" line —
  matching `MOVE-3777`'s current field table exactly, not an earlier
  snapshot of it.
- Kept this file's own stated isolation rule (no shared component with the
  HR drawer) — the fields are freshly written here, not imported, since that
  rule is about not sharing *code*, not an excuse to drift from the ticket's
  required *shape*.

Recorded the correction in `FIGMA_DESIGN_SYSTEM.md` §3.4.

Verified live in Chromium: Start Date / End Date now render side by side
exactly like the HR drawer, the Available/To Deduct/Balance block renders
correctly for a cross-field test (Annual Leave, 10–15 Oct 2026), end date
clears on start date change, and a leave type requiring a document (Study
Leave) still correctly blocks submit with both the inline error and the
toast. `npx tsc --noEmit` clean.

### Fixed — Create Leave Type's drawer-pattern fixes extended to Personal Dashboard's two Create drawers

User confirmed the "Create Leave Type" Figma pattern recorded in
`FIGMA_DESIGN_SYSTEM.md` §3.4 and asked to apply it in Personal Dashboard.
Audited the module's two "Create X" form drawers — `CreateClaimDrawer`
(`employeeportal/EmployeePortalClaimsDrawers.tsx`) and
`CreateLeaveApplicationDrawer` (`employeeportal/EmployeePortalLeaveDrawers.tsx`)
— against the same checklist already used for Leave Type:

- **Receipt Date / Receipt Time** (Claims, shown only for Taxi Claims) were
  sitting in a `<Space size={16}>`, which leaves each `DatePicker`/`TimePicker`
  at its own intrinsic width rather than splitting the row evenly. Converted
  to the same `grid-template-columns: 1fr 1fr`, 16px-gap row used for
  Effective Date / End Date.
- **Missing error toast on an invalid submit** — both drawers had inline
  field feedback already (AntD's own required-field highlighting, plus
  Claims' own `fileError` text and Leave's own "requires a supporting
  document" text) but no toast. Added `message.error` on a failed
  `form.validateFields()` and on a missing required attachment, in both
  drawers, matching the pattern already used elsewhere in the app. Also
  removed a dead `form.setFields([{ name: 'leaveTypeId', errors: [] }])`
  call in the Leave drawer that set an empty error array on an unrelated
  field and had no visible effect.
- Checked AM/PM (2 options → `Radio.Group` is correct) and the Leave
  Type / Claims Type selects (already `Select`) — no change needed, since
  the pattern's "Select once >2 options" rule doesn't apply to either.

Recorded in `FIGMA_DESIGN_SYSTEM.md` §3.4 as the pattern's first reuse
outside Leave Type.

Verified live in Chromium: Receipt Date/Time now split evenly for Taxi
Claims, and both drawers show an error toast on an invalid submit.
`npx tsc --noEmit` clean.

### Fixed — Applied a backlog of `MOVE-3410` ticket edits missed by the nightly Jira watch

User asked to check for Personal Dashboard changes "in the last 4 days." Epic
`MOVE-3412`'s own 21 child tickets genuinely have no edits (`updated` still
reads 14 Sep 2026 on every one) — but a text search for "Personal Dashboard"
turned up three `MOVE-3410` (Leave epic) tickets, edited as recently as
1 Oct 2026, that implement screens surfaced in Personal Dashboard's Leave tab:
`MOVE-3494` (Employee Leave Profile Details), `MOVE-3777` (Apply Leave), and
`MOVE-3559` (Edit Leave Type). `CLAUDE.md`'s nightly routine only watches
`MOVE-3410`, but its watermark (`WhatsNew.tsx`'s latest `on:` date) was stuck
at 18 Sep 2026 — an 11+ day gap during which all three tickets kept changing.

Most of the large structural changes (Edit Leave Entitlement/Change History
moving off the page-level actions dropdown into the new `MOVE-4137` balance
details drawer, Apply Leave becoming a secondary CTA) turned out to already
be built — reading the diff-since-14-Sep in isolation would have over-stated
the gap, since the pages were evidently last rebuilt against a later ticket
snapshot than the watermark suggests. Re-reading each ticket's *current* text
against the *current* code surfaced a smaller, concrete set of real gaps:

- **`MOVE-3777` (22 Sep edit):** "Deduction" renamed to "To Deduct" in the
  Apply Leave drawer's balance block.
- **`MOVE-3777` (23 Sep edit):** every field but Leave Type now starts
  disabled and enables once a type is picked (previously only the date
  pickers were gated — the AM/PM selects, Remarks and Supporting Document
  were always enabled). Changing the start date now also clears a
  previously-picked end date, rather than leaving a stale one that may no
  longer be valid against the new start.
- **`MOVE-3494` (29 Sep edit):** the Leave Applications table's "Days Used"
  column renamed to "Used"; a Time Off row now shows its hours used
  (derived from `startTime`/`endTime`) instead of a bare dash.
- **`MOVE-3559` (21 Sep edit):** Edit Leave Type was missing the error toast
  on an invalid save that Create Leave Type already had — added, reusing the
  same `message.error` pattern.
- **`MOVE-3559` (29 Sep edit):** the Edit drawer's "what changes when you
  save" list now notes that entitlement/date changes override any
  entitlement previously edited for a single employee (`MOVE-3775`).
- Checked "Childcare Leave" vs. "Unpaid Infant Care Leave" (21 Sep edit
  looked like a rename at first glance) — they are two distinct, already
  separately-modelled system leave types in `leaveData.ts`, not a rename.
  No change needed.

**Not done in this pass, flagged as open work:** `MOVE-4204` ("Apply Leave
— For Specific Leave Types") is a large, scenario-heavy ticket spelling out
leave-type-specific behaviour for all 10 leave types (validity-period
splitting, carry-forward math, non-continuous birthday-leave windows, etc.).
`ApplyLeaveDrawer`'s generic year-block logic already covers some of this
generically, but a full line-by-line audit against `MOVE-4204` was out of
scope for this pass given its size — needs its own dedicated session.

Registered every fix above in `WhatsNew.tsx`'s `LEAVE_CHANGES` registry with
a `<Mark>` on the control it affected, per the module's own convention.

Verified live in Chromium: field gating disables/enables correctly around
picking a leave type, changing the start date clears a stale end date,
"To Deduct" renders in the balance block, the applications table's "Used"
column renders, and the Edit Leave Type error toast fires on an invalid
save. `npx tsc --noEmit` clean (after `npm install` — this container started
with no `node_modules` at all).

### Fixed — Create/Edit Leave Type drawers brought in line with Figma + missed `MOVE-3221` edits

The user introduced a new Figma pattern (Personal Dashboard - HR Module file,
`39283:133569` / `39282:89715`, both resolving to the "Create Leave Type"
component's two interaction states) and asked for a careful six-point audit —
layout arrangement, position, components, padding/spacing, pixel-perfect
sizing, color/design-system tokens — against `LeaveTypeDrawers.tsx`, under the
explicit rule that layout must not change on a future content change, only
content may. They also asked for a full re-sweep of ticket coverage, which
surfaced three `MOVE-3221` edits since the drawer was first built (14, 21 and
29 Sep 2026) that had been missed.

- **Leave Type + Entitlement now share a row** (`CreateLeaveTypeDrawer`),
  matching the Figma component's two-column pairing — they were two stacked
  full-width fields before.
- **Entitlement + unit is a plain 8px-gap flex row**, not `Space.Compact` —
  Figma shows two independently-rounded controls, not a merged-border pair.
  Fixed in both Create and Edit, since both hand-rolled the same field.
- **Effective Date / End Date grid gap corrected `12px → 16px`** in both
  drawers, read directly off the Figma frame's measured gap.
- **Employee Eligibility changed from a `Radio.Group` to a `Select`**
  (`CreateLeaveTypeDrawer`) — this was wrong even before the Figma reference:
  `MOVE-3221`'s own field table was edited 14 Sep 2026, changing this field's
  type from Radio to Dropdown, which the ticket-coverage re-sweep had missed
  until this pass. The Figma component confirms it as a single-select
  combobox.
- **Primary button relabelled `"Save" → "Create"`** — `MOVE-3221` was edited
  21 Sep 2026 to rename "Save create" to "Create" throughout biz req 4
  ("When user clicks 'create'"), matching what the Figma component and the
  user's screenshot both already showed.
- **Validation relaxed to allow the end date to equal the effective date** —
  `MOVE-3221` was edited 29 Sep 2026, "end date must be after" →
  "must be the same as or after". Fixed in both drawers (`badRange` and each
  `DatePicker`'s `disabledDate`).
- **Added the missing error toast on an invalid create/duplicate-name
  submit** (`message.error`, matching the pattern already used by
  `CreateGroupModal.tsx` etc.) — `MOVE-3221`'s acceptance criteria call for
  one on both outcomes; only the inline field states existed before.
- Checked `isActiveForLeave` (`leaveLogic.ts`) against the 29 Sep edit's
  clarification that "all active employees" means "status = active or
  suspended" — already correct (`MOVE-1975`/`MOVE-3890`), no change needed.
- **Judgment call, scoped deliberately:** the Figma frame's own width (684)
  and padding (32px) were *not* copied onto the Drawer itself. Every other
  drawer in the app (17+ call sites, Contracts/Notification/Invoice/Leave/
  EmployeePortal) uses the established 480/520 convention; the Figma canvas
  size here reads as this one mockup's frame, not an instruction to widen
  every drawer. Internal field layout was corrected; outer chrome was not.

Verified live in Chromium: Leave Type/Entitlement render side by side,
Employee Eligibility is a working combobox whose value flows through to the
table, a same-day effective/end date now saves successfully, and the
duplicate-name path shows the new error toast. `npx tsc --noEmit` clean.

### Added — `common/DataTable.tsx`, the shared standard-table component; applied to Leave

At the user's request, annotated directly on a screenshot of the Leave
listing: (1) use the same table component everywhere, since more "standard
tables" are coming; (2) a table's toolbar (date range filter, search, filter
icon, primary action) should always sit glued to the table, not floating in
its own row above it; (3) a sort icon only where the column is genuinely
sortable; (4) the pagination footer's own styling.

- **New `common/DataTable.tsx`** wraps the bordered/8px-radius card and, when
  passed a `toolbar`, glues it to the top of that same card with a one-line
  divider — matching how `InvoicePage.tsx` etc. already did this
  independently, but now as one shared component instead of each page
  re-implementing the wrapper by hand.
- **`LeavePage.tsx` migrated to it.** Its toolbar ("Last Updated On" +
  search + filter + "Manage Leave Types") previously sat in its own
  un-bordered row above a separately-bordered table — exactly what the
  annotation's circle-and-arrow was pointing at. Now one card.
- **Sort icons** — checked against the code rather than assumed: Leave's
  Employee/Hiring Company/Department/Last Updated On columns already define
  `sorter` and AL/ML Balance deliberately don't (a biz-req decision, not an
  oversight) — AntD's `Table` already only renders the icon where `sorter`
  exists, and `DataTable` doesn't touch that, so this was already correct;
  recorded as a requirement on the new component so it stays that way.
- **`PaginationBar.tsx`**'s card radius corrected `10px → 8px` — the one real
  drift found in the pagination footer, missed in the previous table-styling
  pass since this file lives outside any of the tables themselves.

Checked `MOVE-3412`'s 21 child tickets for changes since last read (item 5)
— none since 14 Sep 2026, nothing to apply.

Recorded in `FIGMA_DESIGN_SYSTEM.md` §3.3: `DataTable` is the component to
use for every new standard table going forward; not yet retrofitted onto
Invoice/Customer Contracts/etc., which already independently match most of
the spec but still hand-roll their own wrapper.

Verified live in Chromium: toolbar and table now render as one card;
searching "Ahmad" still filters to one row (filter wiring unchanged).
`npx tsc --noEmit` clean.

### Changed — Every main data table restyled app-wide to the Leave module's own Figma spec

At the user's request: read the Leave HR Module Figma file's own listing
table in detail (size, padding, spacing, margin), then applied it
everywhere — "content jelas mengikuti apa yang ada di module itu" (each
table's own columns/data stay exactly as they are; only the sizing changed).

- **Removed `size="middle"` from every main listing table** (Leave,
  Manage Leave Types, Leave Profile's balances/applications, Invoice,
  Invoice 2.0, Invoice Detail's adjustments/payments, Customer
  Notification(s), Customer Contracts) so they fall back to AntD Table's
  actual default padding (16px block/inline) — which **already matches**
  the Figma spec exactly; the deviation was ever opting into "middle"
  (12px/8px) in the first place, not a missing token.
- `main.tsx`'s `ConfigProvider` `Table.headerColor` corrected from `#595959`
  to the exact token, `rgba(0,0,0,0.88)`.
- `index.css` gained two global rules — header font-weight 600, and a
  vertical divider line at each column boundary — replacing three
  independent page-scoped copies of the same hack (`leave-table`,
  `notif-table`, `invoice2-table` classes, each with its own duplicated
  `<style>` block) that had drifted into existence before this was traced
  to one Figma spec.
- Table container radius corrected `10px → 8px` app-wide (`CustomerContractsPage.tsx`'s
  border color `#e8e8e8 → #f0f0f0` too, another small pre-existing drift).
- Incidental fix while in `main.tsx` for the same reason: `Menu.itemHeight`
  was `36`, 4px off the Side Navbar component's actual `40px` spec from a
  previous pass — corrected.

**Deliberately not touched** (see `FIGMA_DESIGN_SYSTEM.md` §3.3 for the
full reasoning): tables using `size="small"` (nested/drawer trip lists,
month-usage tables — a different, intentionally compact shape, not what
this spec covers); `personaldashboard/PersonalDashboardLeaveTab.tsx` (excluded
per a standing instruction to leave that file alone); per-cell inline font
sizes (many cells hardcode 13px where the spec wants 12px — inline styles
can't be overridden by a CSS rule, so fixing this for real means editing
every column's `render` function, not done in this pass).

Recorded in `FIGMA_DESIGN_SYSTEM.md` §3.3, including a note that the Leave
HR Module Figma file is a different file from the ATOM Business Component
library §3.1/§3.2 came from.

Verified live in Chromium across two different modules (Leave, Invoice) to
confirm the fix is genuinely global, not page-local. `npx tsc --noEmit`
clean.

### Added — `FilterBar 3.0` (table toolbar) recorded in `FIGMA_DESIGN_SYSTEM.md`, no build yet

At the user's request ("saya mau kamu save ini karena bisa jadi saya akan
minta kamu... di leave module") — training/recording only, no page changed.
Read the "FilterBar 3.0" ATOM Business Component (node 21:9490): the row
that sits under a page's title whenever its table has its own filters/
actions, **not every page** — the user was explicit that it depends on the
module. It's a composable bag of optional slots (a Date Selector, a search
`Input`, an icon-only filter `Button`, download buttons plain/labelled, a
secondary button that can double as a dropdown trigger, a primary "Create
new ▾" button), every control 32px tall, 8px gaps — documented slot-by-slot
in `FIGMA_DESIGN_SYSTEM.md` §3.2, each already mapped to the AntD primitive
it's built from.

Flagged, not fixed: `LeavePage.tsx`'s existing toolbar (Last Updated On +
Search Employees) is independently the same shape as this component's
`noEmpty` + `search` slots, arrived at before this component was read from
Figma — worth reconciling control-for-control next time that page is
touched, not assumed to already match.

### Added — `FIGMA_COMPONENT_INDEX.md`, the code → Figma direction

At the user's request: a dedicated index, separate from
`FIGMA_DESIGN_SYSTEM.md` (which is Figma → code — building a screen from an
existing design). This one is the other direction — before pushing this
app's UI *into* Figma ("vibe code to Figma"), read this index first so an
existing library component gets reused instead of a fresh lookalike shape
getting drawn. The user adds a row when they've identified which Figma
component a piece of app UI should be built from; Claude fills in the "Key
details" column the first time that row is actually used, by reading the
node from Figma rather than guessing.

Seeded with the two ATOM Business Components already identified this
session — `Side Navbar` (node 425:16539) and `Tab/Tab Group` (node
424:16506) — with their token-level detail already written in, so the next
code → Figma task on either has something to start from immediately.

`CLAUDE.md` and `FIGMA_DESIGN_SYSTEM.md` both now point to it, and
`FIGMA_DESIGN_SYSTEM.md`'s component-mapping table gained a `Side Navbar`
row (kept brief, pointing at the index for the full breakdown).

### Fixed — Sidebar sub-item spacing, corrected against the real Figma component

Follow-up after the previous restyle: asked to check again why the sidebar
still didn't match, this time reading the actual "Side Navbar" component
node (425:16539) instead of working from a screenshot alone turned up the
real spec — and it was different from what got built:

- **Every sub-item is its own fully-rounded row** (`itemBorderRadius` 8px on
  all four corners), on a faint tint (`submenuitembg`,
  `rgba(0,0,0,0.02)`), indented to `pl-48` — double a top-level item's own
  24px indent — with the **same 4px gap between rows as everywhere else in
  the menu**. The previous pass had joined an expanded section's sub-items
  into one seamless block (radius only at the group's outer top/bottom
  edges, no gap between rows) — a reasonable-looking guess from the
  screenshot, but not what the component actually specifies.
- Bumped the whole menu's item radius from 6px to the component's actual
  8px, and the gap between every row (top-level included) from ~2px to the
  component's actual 4px (`margin: '2px 8px'` per item, so adjacent items'
  margins add up to 4px).
- The avatar's notification dot shrank from 8px to the component's actual
  6px and moved to match its exact top/right offset.

Verified live in Chromium: sub-items now render as individually rounded,
gapped, indented rows rather than one joined block. `npx tsc --noEmit`
clean.

### Changed — Every page header now follows one enforced shape (breadcrumb + bold title)

At the user's request ("setiap page selalu punya struktur seperti ini... tolong
di update dan camkan ini" — every page always has this structure, update it
and remember it): `layout/AppLayout.tsx` gained a `pageTitle` prop that
renders a large bold title directly beneath the breadcrumb, inside the same
sticky header block, instead of each page rendering its own `<Title>` deeper
in its content. Reference: a Roster listing page whose breadcrumb reads
"Roster" but whose title reads "Operations Roster" — confirming the rule is
**"{sidebar section} {page name}"** for anything grouped under a collapsible
section (Operations, Sales Module), and just the page's own name for flat
top-level items.

**Migrated to `pageTitle` (own duplicate `<Title>` removed):** Live Tracking,
Live Tracking Legacy, Live Tracking Testing, Tracking 2.0, Testing, Customer
Contracts (`pageTitle="Customer Contracts"`), Leave (`"Leave"`), Manage Leave
Types (`"Manage Leave Types"`, its "Create Leave Type" button now stands
alone, right-aligned, in place of sitting beside the old inline title),
Notifications (`"Notifications"`, its unread `Badge` now sits beside a small
"Unread" label rather than beside the old inline title), Roster Calendar
(`"Operations Roster Calendar"`), Roster Calendar 3.0 (`"Roster Calendar
3.0"`, left unprefixed since it's already off the sidebar per the Roster
module's own standing rule), **Roster 4.0 — `"Operations Roster"`, the exact
case the reference screenshot showed**, Sales Module's Live Tracking 2.0,
Invoice, Invoice 2.0, Personal Dashboard.

**Deliberately left unmigrated, `pageTitle` unset, own header kept:**
- Detail pages with a bespoke dynamic header (record name/number beside a
  status tag or actions) — `ContractDetailPage`, `InvoiceDetailPage`,
  `InvoiceDetailTesting2Page`, `CustomerNotificationDetailPage`,
  `LeaveProfilePage`. A different shape entirely from a page-listing header;
  flattening the tag/action row into a plain title would lose information,
  not just restyle it.
- `CustomerNotificationPage` — which title to show depends on its own
  internal `surface` toggle (the hidden driver-leave / personal-dashboard
  prototypes riding along behind it), which the route in `App.tsx` has no
  visibility into.

**Recorded as a standing rule** in `FIGMA_DESIGN_SYSTEM.md` §3.1, alongside
the sidebar/tab conventions already there, so it's applied by default to
every new page rather than rediscovered.

Verified live in Chromium: Roster 4.0 matches the reference exactly
(breadcrumb "Roster", title "Operations Roster"); Leave, Personal Dashboard,
Invoice, and Manage Leave Types (button relocation) all render correctly;
Customer Notification correctly keeps its thin breadcrumb-only header with
its own inline title untouched. `npx tsc --noEmit` clean.

### Changed — Sidebar restyled to match a supplied reference screenshot exactly

At the user's request, with an explicit "must not differ" — only the menu's
own content (our actual pages) was kept as-is; every structural/style detail
of the reference was replicated in `layout/AppLayout.tsx`:

- **Brand mark** — a hollow blue ring (`border: 4px solid`, transparent
  center), replacing the filled circle with a "C" initial.
- **Collapse toggle moved into the header row** as a small icon button
  (a purpose-built SVG — two panels inside a rounded frame — since it isn't
  one of AntD's stock icons), replacing `Sider`'s own default bottom-fixed
  trigger bar (now disabled via `trigger={null}`). Stays visible in the
  collapsed state too, or there would be no way back to expanded.
- **Avatar gets a small red dot** (top-right corner) and its background
  changed from blue to neutral gray, matching the reference exactly.
- **Section chevrons flipped**: down while collapsed (the direction it will
  open), up while expanded — the reference's convention is the opposite of
  what this menu had (previously a sideways/down arrow pair; a small thing,
  but "must not differ" means it too).
- **Expanded sections now render their sub-items as one continuous
  light-gray block** (rounded only at the group's outer top/bottom corners),
  not as individually-styled rows with gaps between them — `groupedSubItem()`
  computes each row's corner radius from its position (first/middle/last).

**No menu content changed** — Leave, Personal Dashboard, Operations (Roster
Calendar, Roster 4.0), Sales Module (Live Tracking 2.0, Invoice, Invoice 2.0,
Customer Notification) are all the same destinations as before, just
restyled to the reference's chrome. The reference's own example menu items
(Notifications, Roles & Permissions, Tenant, Staff, Fleet Owners/Fleets/
Drivers) were not copied in — this app has no such pages, and the ask was to
match style, not invent navigation.

Verified live in Chromium: expanded and collapsed states, and the Operations
chevron flipping between up/down on toggle. `npx tsc --noEmit` clean.

### Added — `common/PageTabs.tsx`, the ATOM Business Component tab bar; applied to Personal Dashboard

At the user's request: Personal Dashboard's top tab bar (Home/Leave/Claims/
Pay Slip) now uses a new shared component built from the Figma "ATOM -
Business Component" library's `Tab/Tab Group` ([node 424:16506](https://www.figma.com/design/ZpEYnJ4POb86CDMAM3BWCG/%F0%9F%92%8E-ATOM---Business-Component?node-id=424-16506)),
replacing the plain AntD `Tabs` it shipped with.

**The component's own Code Connect note maps it to `Anchor`, not `Tabs`.**
Figma's node description ships the exact intended code
(`<Anchor direction="horizontal" items={...} />`), and that is also *why* the
design looks the way it does: every tab item carries its own underline
segment — a full-width faint baseline plus a colored 2px segment that slides
under the active item — rather than `Tabs`' single shared baseline and ink
bar. Per the design-to-code rule ("apply Code Connect precisely at its
mapped node, reuse the connected component unless it truly can't express the
design"), `PageTabs` wraps `Anchor` rather than reskinning `Tabs` to look
similar.

`Anchor` is built for in-page scroll-spy navigation, so `PageTabs` adapts it
into ordinary content-switching tabs: clicks are intercepted
(`preventDefault`, so the browser never jumps to a `#hash`) and turned into a
controlled `activeKey` the caller owns — same shape as `Tabs`'
`items`/`activeKey`/`onChange`. The one real visual deviation from stock
`Anchor` is that Figma's items stretch to fill the bar in equal-width
segments (`Anchor` normally sizes to content and left-aligns), so that's the
only CSS override added — the baseline and active-segment behaviour are
already exactly right out of the box and are left untouched.

**`EmployeePortalPage.tsx` now holds `activeKey` itself** rather than letting
`Tabs` manage it internally, and renders every panel always-mounted
(`display:none` when inactive) rather than conditionally — preserving `Tabs`'
own default behaviour of not resetting a tab's local state (open filters, an
open drawer) when switching away and back. Verified live: switching to
Claims, typing into its search box, switching to Leave and back left the
search text intact.

**Standing rule, recorded in `FIGMA_DESIGN_SYSTEM.md`**: use `PageTabs` for
any page-level top tab bar going forward, not `Tabs` directly — this was
asked for explicitly, not just for this one page. Not retrofitted onto
Claims' own nested "My Claims"/"Pending My Approval" sub-tabs in this pass
(a different shape — an in-panel toggle, not a page-level section switch) or
onto any other page's tab bar; flagged in the doc's mapping table as a call
worth making if this component is meant to cover that shape too.

`npx tsc --noEmit` clean.

### Added — Personal Dashboard: the Claims tab, correcting an earlier misread (MOVE-3776, MOVE-3943, MOVE-3945, MOVE-3958, MOVE-3964)

**This corrects a mistake, not a Jira change.** The Claims tab shipped as an
honest-looking "not specified yet" placeholder, reasoning that its tickets
"describe the Claims module itself (a separate domain, not part of this
epic's own build)". Asked to re-check why Claims was still empty when the
requirement already existed, re-reading all five tickets in full shows that
reasoning was wrong: every one of them carries a complete field table,
statuses and acceptance criteria — the same shape as the Leave tickets this
epic's Leave tab was already built from. Only MOVE-3944 (`[x]`, a cancelled
duplicate) and MOVE-3960/MOVE-3963 (`[KIV]`, notifications) are genuinely
empty; that part of the earlier read was right. Built now, from the tickets:

- **MOVE-3776 (Create Claims Submission)** — Claims Type select (ERP /
  Carpark / Taxi Claims / Others, with a required free-text field for
  Others); Receipt Date/Time shown only for Taxi Claims (date can't be
  future; time can't be future when the date is today); Bus Number shown for
  ERP/Carpark, Route shown for ERP only (not Carpark — the field table is
  explicit about the difference); Amount as a 2-decimal number input;
  Remarks (240 chars); a required attachment capped at 2MB. Bus Number/Route
  aren't stored as their own columns — per biz req 3 they're auto-appended
  into the Remarks string that the listing and details drawer actually show
  (`composeClaimRemarks` in `claims/claimsLogic.ts`). Same "no approver on
  file → created already approved" exception as Leave's MOVE-3956, because
  MOVE-3776 biz req 4 states the identical rule for claims.
- **MOVE-3943 (Submitted Claims Listing)** — "My Claims" and "Pending My
  Approval" sub-tabs, each with its own search bar, filters (Claim Type,
  Status, Applied On range, plus Employee/Department on the approval tab)
  and sort (Status alphabetical, Applied On and Last Updated On
  chronological, Last Updated On newest-first by default) — independently,
  per biz req 2/3.
- **MOVE-3964 (Claims Submission Details Drawer)** — the same isolated-drawer
  pattern as Leave's details drawer, with the attachment shown behind the
  same "prototype — nothing to download" honesty note already used there.
- **MOVE-3945 / MOVE-3958 (Approve/Reject, Cancel)** — same "manage own
  dashboard" scoping bug-fixed on Leave already: an approver reviewing
  someone else's claim from "Pending My Approval" gets Approve/Reject only,
  never Cancel. **Cancel's reason is required** (MOVE-3958's own acceptance
  criteria say so explicitly) while **Reject's is left optional**, since
  neither MOVE-3945 nor MOVE-3964 states it's required — this is a real
  difference from Leave, where a later ticket revision made rejection's
  reason required; nothing here claims Claims should match that unless a
  ticket says so.

**Judgment calls, made explicit:**
- No separate Employees-module approver field exists in this prototype, so
  the claim approver reuses `leaveApprover` (`claimApproverOf` in
  `claims/claimsLogic.ts`) rather than inventing a second, disconnected
  approver graph — the same five employees who already have pending leave
  approvals from Citra Dewi also seed her "Pending My Approval" claims.
- The Bus Number dropdown reuses the vehicle numbers already seeded in the
  Notification module (`SBS1234A` etc.) instead of inventing new plate
  numbers; the Route dropdown is a fresh, small mock list — no route data
  exists anywhere else in this codebase.
- MOVE-3964's action table says Cancel is enabled "only if pending approval",
  but MOVE-3958's own acceptance criteria say "Pending Approval **and**
  Approved". Followed MOVE-3958 as the more specific, authoritative source —
  same resolution pattern used for Leave's MOVE-3965-vs-MOVE-3889 conflict.
- "Paid" is a real status in the field table but no ticket in this batch ever
  transitions a claim into it (no payroll-integration ticket exists yet), so
  it only appears as seed data — nothing in the UI can produce it. Flagged as
  an open item below.
- MOVE-3964's Receipt Date/Time row literally says "if no remarks → display
  '-'", which reads like a copy-paste leftover from a different field's
  remark. Implemented as "if not applicable (category ≠ Taxi Claims) →
  '-'", the reading that actually makes sense, and flagged for the PM rather
  than followed literally.

**New files**: `claims/claimsData.ts`, `claims/claimsLogic.ts` (the Claims
domain's data + business rules, parallel to `leave/`), plus
`employeeportal/EmployeePortalClaimsDrawers.tsx` and
`EmployeePortalClaimsTab.tsx` — same isolation rule as the Leave tab: fresh
AntD UI, no shared component with `personaldashboard/` or the HR module.
`employeeportal/employeePortalIdentity.ts` is new too — pulled the "which
employee am I" constant (Citra Dewi, `lv-3`) out of `EmployeePortalLeaveTab.tsx`
into its own file so the Leave and Claims tabs can't drift onto different
"self" employees.

**Verified live in Chromium**: My Claims shows all 5 statuses including Paid;
Pending My Approval lists all 5 employees' claims with a working Review
action; reviewing someone else's claim shows Approve/Reject but never
Cancel; rejecting with no reason still enables Confirm (optional, as coded);
cancelling my own claim keeps Confirm disabled until a reason is entered,
then enabled; the Submit Claim drawer's fields correctly change for ERP
(Bus Number + Route), Carpark (Bus Number only), Taxi Claims (Receipt
Date/Time), and Others (free-text type). `npx tsc --noEmit` clean.

**Open items for the PM**
- Should "Paid" be reachable from the UI (e.g. a payroll-linked action), or
  is it intentionally outside this ticket batch's scope?
- Should Reject require a reason like Leave's does, or is Claims' silence on
  this intentional? (Currently: optional.)
- MOVE-3964's Receipt Date/Time remark ("if no remarks → display '-'") likely
  needs correcting in Jira — it was read as a copy-paste artifact here.

### Added — `FIGMA_DESIGN_SYSTEM.md`, a reference doc for the Figma design system

At the user's request: a living template doc (tokens, Figma→AntD component
mapping, naming conventions, states, known deviations) for the user to fill
in with the actual Figma design system, so future work — building a screen
from Figma, or pushing a pattern from code back into Figma — has a single
place to check instead of re-deriving it each time. Wired into `CLAUDE.md`
alongside `DEVELOPER_GUIDE.md` and `CLAUDE_SESSION_CONTEXT.md` as a standing
reference to read before UI work. Currently mostly empty placeholders — the
one confirmed value is the 24px page gutter already in use across every page
component (e.g. `LeavePage.tsx`'s `padding: 24` wrapper).

### Fixed — Personal Dashboard: missing page padding (review feedback)

`EmployeePortalPage.tsx` rendered its `Tabs` straight into `AppLayout`'s
`Content`, which itself carries no padding — every other page supplies its
own via a wrapping `<div style={{ padding: 24 }}>` (see `LeavePage.tsx`), and
this one didn't. The tab bar and every card under it sat flush against the
right edge of the viewport instead of matching the left-side gutter. Added
the same wrapping div so Personal Dashboard now has the page's standard
24px gutter on both sides.

### Changed — Personal Dashboard: tidied the Claims / Pay Slip placeholder (review feedback)

The "not specified yet" placeholder on the Claims and Pay Slip tabs
(`NotSpecifiedTab` in `EmployeePortalPage.tsx`) had its explanatory paragraph
running the full width of the page — one long, hard-to-read line — with the
cited ticket keys jammed into that same sentence. Capped the text block at
440px and centered it under the `Empty` icon, and moved the ticket keys out
of the sentence into small `Tag`s underneath, so the placeholder reads like a
considered empty state instead of a dumped string. No scope or behavior
change — still the same two tabs, same reasoning, same tickets cited.

### Added — Personal Dashboard: a real top-level menu, isolated from the earlier build (MOVE-3412)

Judgment call from explicit feedback: *"pisahkan dengan personal dashboard
yang sudah kamu buat... jangan gabung komponent apapun ya... buatkan ini di
menu baru bernama personal dashboard."* The Customer-Notification-hidden
build below (`personaldashboard/PersonalDashboardLeaveTab.tsx`) is going to be
reworked separately, so this is a **second, independent implementation of the
same epic** — new folder `src/components/employeeportal/`, a real top-level
sidebar entry ("Personal Dashboard", its own `AppPage` route), and zero shared
UI components with either `personaldashboard/PersonalDashboardLeaveTab.tsx` or
`leave/LeaveApplicationDrawers.tsx`. The two builds now sit side by side; the
older one is left completely untouched.

**What is, and isn't, "a component" for this isolation rule.** Every piece of
UI — `EmployeePortalPage.tsx` (Home/Leave/Claims/Pay Slip tabs),
`EmployeePortalLeaveTab.tsx` (the three tables), `EmployeePortalLeaveDrawers.tsx`
(Apply Leave, the details drawer, the confirm modals) — is written fresh, on
purpose using different AntD idioms than the earlier build (`Form.useWatch`
instead of manual state, `Descriptions` instead of a hand-rolled read-row,
`Segmented` for the year toggle) so nothing is a copy-paste with the serial
numbers filed off. What *is* still shared is `leave/leaveData.ts` and
`leave/leaveLogic.ts` — the mock database and the carry-forward/pro-ration/
deduction rules, no UI in either file. Recomputing those a second time was
judged the wrong kind of independence: it would risk this page's balances
disagreeing with the HR module's over the exact same employee, for no benefit
to the user's actual ask.

**Same scope as before, rebuilt clean**: MOVE-3946 (Apply), MOVE-3950
(Cancel), MOVE-3952 (Approve/Reject + "Pending My Approval"), MOVE-3956
(auto-approve when no leave approver), MOVE-3965 (details drawer), MOVE-3947
(applications table + its Leave Type/Status filters), MOVE-3948 (balances
table with the Remaining column and the this-year/next-year `Segmented`
toggle). Claims and Pay Slip stay honest "not specified" placeholders
(MOVE-3776/3943/3945/3958/3964 are a separate domain; MOVE-3953/3954/3949 have
empty descriptions) — same reasoning as the earlier build, restated here
because this is a from-scratch page, not an edit to it. "Me" is again Citra
Dewi (lv-3), for the same reason: real seed data on both sides of the tab
(own applications *and* 5 applications pending her approval) without
engineering new mock data.

**Two bugs caught in live verification, fixed before shipping:**
- The details drawer showed "Cancel Leave" even when opened from "Pending My
  Approval" — i.e. an approver could cancel *someone else's* application,
  which contradicts MOVE-3947 biz req 4's explicit "manage own dashboard
  means only your own leave" rule. Cancel now only shows when the drawer was
  opened from the viewer's own Applications table, never from the approval
  queue.
- Approving/rejecting/cancelling mutated `LEAVE_APPLICATIONS` in place, but
  the three tables were memoized on inputs that never changed (`self`,
  `year`, `filters`), so nothing re-rendered until an unrelated prop changed.
  Added the `revision` bump counter as an explicit `useMemo` dependency on all
  three so a mutation is visible immediately — caught by watching "Pending My
  Approval" not lose a row after rejecting it.

**Verified live in Chromium**: Personal Dashboard is a real sidebar entry
(not behind Customer Notification); Home/Leave/Claims/Pay Slip tabs all
render; Apply for Leave's leave-type select and date range work; the
Annual Leave balance row shows "19 days (incl. 7 carried forward)", matching
Citra's 2025 usage; opening Krisna Wibisono's application from "Pending My
Approval" shows only Reject/Approve (no Cancel); rejecting with an empty
reason keeps Confirm disabled, filling it enables Confirm, and after
confirming his row drops out of the queue (5 → 4) without a page reload.
`npx tsc --noEmit` clean.

### Added — Personal Dashboard: the Leave tab (MOVE-3412), correcting the previous link

The earlier "build it in Customer Notification" request had cited MOVE-4075
(driver mobile app, epic MOVE-4113). The correct link was **MOVE-3412 "WLA: HR
- Personal Dashboard"** — a different, web epic: the self-service portal where
an employee views and manages their *own* leave, as opposed to MOVE-3494 where
HR views an employee's. Both builds are kept; the Customer Notification page
now carries a third pill, **Personal Dashboard (web)**, alongside Customer
Notifications and Driver Leave (mobile).

**Read all 22 of MOVE-3412's children before deciding scope.** They split
three ways:

- **Leave self-service** (7 real tickets) — built.
- **Claims self-service** (MOVE-3776, 3943, 3945, 3958, 3964 + 2 cancelled/KIV)
  — an entire separate domain (claim types, receipts, fleet-linked ERP/Carpark
  claims, its own approval flow) with no existing data model or business rules
  to build on. Not built.
- **Payslip and Dashboard Home** (MOVE-3949, 3953, 3954) — all three have an
  **empty description**. Nothing to build from.
- **Notification tickets** (MOVE-3959, 3960, 3961, 3962, 3963) are all
  `[KIV]`, and MOVE-3944/3951 (`[x]`) are cancelled duplicates of their
  listing tickets. None of these are built, by the tickets' own status.

**MOVE-3946 / MOVE-3950 / MOVE-3965 each say, explicitly, "same fields and
logic as the leave module."** So this is not a reimplementation: the Leave
tab's Apply for Leave button, its details drawer, and its cancel/approve/
reject actions are the *same* `ApplyLeaveDrawer` and `LeaveApplicationDrawer`
already built for MOVE-3777 / MOVE-3889 / MOVE-3779 / MOVE-3893, imported and
reused as-is. What is actually new is the self-service framing (which
employee is "me"), the Leave tab's own two tables (MOVE-3947, MOVE-3948 —
different columns and filters from the HR page), and the "Pending My
Approval" section (MOVE-3952) — the same drawer, opened against someone
else's application.

**"Me" is Citra Dewi (lv-3).** She already carries her own applications and
balances in the seed data, and — cross-checked against the dataset — she is
also the `leaveApprover` on five other employees with a currently pending
application. That is what makes "Pending My Approval" show real rows instead
of an empty state on the first render.

**Two gaps this closes on the shared HR drawer**, both flagged as open items
earlier in this session and both required by MOVE-3965 as well:

- **"Applied On/By" is relabelled "Created On/By."** MOVE-3889 and MOVE-3965
  both name it that; the underlying field is unchanged, since "created by" is
  there to cover HR applying on an employee's behalf, which is exactly what
  `appliedBy` already records.
- **The reject and cancel confirmations now collect a reason.** Per the 20 Sep
  revisions of MOVE-3893 and MOVE-3779: rejection's reason is **required**
  (the Confirm button stays disabled until it's filled), cancellation's is
  **optional**. Both cap at 120 characters with a counter. The drawer's
  Additional Information block shows "Reason for Rejection" / "Reason for
  Cancellation" only for that status, `-` when cancellation's is blank. This
  fixes the drawer for the HR module (MOVE-3889) at the same time as it
  satisfies MOVE-3965 — one component, one fix.

**Verified live in Chromium:** the Leave tab renders Citra's 5 own
applications, 10 balance rows (Remaining column, not Balance), and 5 rows
pending her approval; rejecting Joko Prasetyo's application from "Pending My
Approval" is blocked with the Confirm button disabled until a reason is typed,
then removes his row from the queue and shows the reason on the drawer,
correctly attributed to `CURRENT_USER`; on the HR side, the same drawer's
Cancel still confirms with an empty, optional reason. `npx tsc --noEmit`
clean.

**Open items for the PM**

- No sort order is specified anywhere for "Pending My Approval." Built
  oldest-applied-first, on the reasoning that an approval queue reads better
  that way; MOVE-3947's applications table keeps the newest-first default the
  ticket does specify.
- MOVE-3965's own spec is three bullet points ("view supporting document",
  "created by", "rejected + reason for rejection") rather than a field table —
  read as *additions* to MOVE-3889's existing table rather than its full
  replacement, which is what let the same drawer serve both tickets.
- Claims, Payslip and Dashboard Home remain unbuilt, per above. If any of
  these is wanted next, Claims needs a data model started roughly the way
  `leaveData.ts` was: types, entitlements, and a seed seeded through its own
  `deduction`-equivalent, since its business rules (auto-appended Bus
  Number/Route into Remarks, receipt-time-vs-now validation) are new and
  non-trivial.

### Added — Driver mobile app: Manage Leave (MOVE-2481, MOVE-4073, MOVE-4074, MOVE-4075)

The first screens from epic **MOVE-4113 (WL Mobile Apps: Driver – Accounts Tab)**.
Four screens in a 390×844 phone frame: Manage Leave, Apply Leave, View Leave
Application, and the Cancel Leave confirmation.

**It is parked behind a switch on the Customer Notification page.** The name
does not match, and that is deliberate — the driver app has no menu of its own
yet and is not meant to be found by accident, so the page still opens exactly
as it did and the prototype rides along behind a pill toggle.

**No leave rule is re-derived.** The driver tickets defer to the HR ones —
MOVE-2481 §2 cites MOVE-3494 biz req 2 for the balance table, and the expand
section cites MOVE-4137 biz req 1.2 — so the screens call `leaveLogic`
directly. That is what makes the numbers agree with the HR module by
construction rather than by luck: Joko Prasetyo's NS leave reads 11 days
because he is on 5.5+ working days a week and MOVE-3777 §3.2 charges a
consecutive Sat+Sun pair as one day.

**Built to the tickets:**

- **Manage Leave** — Apply for Leave CTA, one card per application (leave type,
  dates, time sub-text *only* for time off, Days Used with `-` for time off,
  applied-on, status), the exact empty-state copy "No leave applications yet.",
  balance cards sorted system-then-custom, and a year toggle limited to **this
  year and next year** with this year as the default, which is what §2 asks for
  rather than the HR page's open-ended year list.
- **Expand section only for the two annual leave types** — Carried Forward,
  Entitlement This Year, Total Entitlement This Year. Verified live: 2 + 7 = 9.
- **View Leave Application** — every status-dependent block appears only for its
  own status, including the two reason fields.
- **Cancel Leave** — enabled only for Pending Approval / Approved, greyed with
  an explanation otherwise; the modal quotes the ticket's copy verbatim; and
  **the balance releases because the status changed**, not because anything
  wrote a balance. `usageFor` only counts Approved and Pending Approval, so
  flipping the status is the whole mechanism. Verified live: cancelling Joko's
  pending 5-day application moved Pending Approval 5 → 0 and Balance 4 → 9.
- **Offline banner** — fixed, not a toast; disappears on reconnect; "You are
  back online" on return; navigation while offline is blocked with "Unable to
  access due to no internet connection". A control beside the phone toggles it.

**Data model.** `LeaveApplication` gained `rejectionReason` and
`cancellationReason`. MOVE-4073 §2 requires both, and the 20 Sep revisions of
MOVE-3893 and MOVE-3779 added the same two fields to the HR side. Two
applications were seeded for Joko Prasetyo — one Rejected, one Cancelled —
because MOVE-4075 §1's disabled states cannot be seen at all unless the signed-in
driver has an application in each status.

**Open items for the PM**

These three driver tickets carry a lot of text pasted from other tickets, which
is worth fixing before anyone builds against them:

- **MOVE-4074 §4** is a copy table about "unable to Update Password", and the
  Acceptance Criteria of both MOVE-4073 and MOVE-4074 describe changing a
  password and logging out. There is therefore **no specified toaster or error
  copy for Apply Leave**, and no stated result for a successful submit. Built to
  follow MOVE-3777 §4 instead: pending approval, or approved when the employee
  has no leave approver.
- **MOVE-4073 §2** says "Show field only if **claim** status = cancelled /
  rejected" for the two reason fields — *claim*, not *leave*, pasted from the
  Claims module.
- **MOVE-4073 §4** gives the Cancel action's access permissions as "Master &
  Junior System Admin / any tenant staff with permission to cancel any leave",
  which is the HR ticket's answer. MOVE-4075 §1 says the opposite: this is the
  driver's own app, own-tenant drivers only, and subcon drivers have no access
  to leave at all.
- **MOVE-4075's Acceptance Criteria** describe the View Leave Application page
  rather than cancelling, and refer to a "biz req #4" that the ticket does not
  have.
- **MOVE-2481 §2** places "1 card = 1 leave type" between the application-card
  table and the balance section, so it is ambiguous which it governs. Read as
  the balance cards, since applications are already one card each.
- Sort order for the application cards is unspecified; used applied-on newest
  first, matching MOVE-3494 §3.
- The two new reason fields are **not yet shown in the HR-side leave application
  drawer**, which the 20 Sep MOVE-3893/3779 edits also require. MOVE-3889's own
  field table still does not list them.

### Added — `tools/jira-desc-diff.py`, and a nightly Jira watch built on it

The Leave tickets have been edited on four separate days in the last week, and
each check so far has meant re-deriving the same thing by hand. A scheduled
Routine now does it: every night at 23:00 SGT a fresh session diffs the Leave
epic's tickets against what the repo has already applied, and applies whatever
it finds. It is read-only against Jira — it never edits, comments on, or
transitions a ticket.

The script is the part worth keeping in the repo. Most Leave ticket edits are
Jira reflowing its own markup — a wiki table becoming an embedded ADF one,
column widths moving — and a raw description diff drowns a one-word rule change
in hundreds of lines of that. `jira-desc-diff.py` normalises both sides to
table *cells* first, so a formatting-only edit prints "(formatting only)" and a
real edit prints exactly the sentence that moved. It had been living in a
session scratchpad, which is precisely where a Routine cannot reach it.

**The watermark is `WhatsNew.tsx`, not the Routine.** The latest `on:` date in
`LEAVE_CHANGES` is the last ticket edit that has been applied, and that is what
a run diffs from — so a missed night self-corrects on the next run instead of
leaving a hole. The change registry built for the reader turns out to be the
right state for the scheduler too.

### Changed — Leave: the 18 Sep ticket revisions, one day after the last batch

Six Leave tickets were touched again on 18 Sep 2026. Four were wording only
(MOVE-3500, MOVE-3777, MOVE-3778, and MOVE-3494's action table gaining an
explicit "click a balance row → MOVE-4137" line, which was already built). Two
changed behaviour.

**MOVE-3775 — Edit Leave Entitlement leaves the balances table entirely.** The
ticket's entry point was rewritten from "in actions column of leave balances
table" to "on the employee's leave balance details drawer → access 'edit'
action (primary CTA)". So:

- **The Actions column is removed from Leave Balances.** Yesterday's entry
  recorded keeping the pencil icon *and* adding the row click as a judgment
  call, on the grounds that MOVE-3775 still asked for the column. It no longer
  does, so the column goes. That is the ticket overruling the call, which is
  the outcome the call was made to allow.
- **Saving an edit returns to the drawer**, per biz req 2's "remain on
  employee's leave balance details drawer". The modal now opens above the
  drawer (`zIndex` 1100) instead of replacing it, and the drawer is keyed by
  leave type id rather than holding a captured `BalanceRow` — so it re-reads
  its figures after the save rather than showing what it captured on open.
  Verified live: editing Andi Nugroho's annual leave from 12 to 20 days moves
  the open drawer to 20 days and its total to 27 without closing.

**MOVE-4137 — the usage list is now an explicit either/or.** Biz req 1.3 gained
an **Option 1** (by month, what was built yesterday) and an **Option 2** (by
application), with the note *"Show EITHER option 1 OR option 2 → depending on
dev effort"*. Both are built and labelled as such in the drawer, so the choice
can be made by looking at them rather than by imagining them.

- **Option 2 now matches its spec.** An application's dates are shown unclipped,
  and a cross-year application lists its days **per year** — Andi Nugroho's
  24 Dec 2026 – 5 Jan 2027 reads "5 days (2026) / 2 days (2027)", identically
  whether 2026 or 2027 is being viewed. It previously showed only the viewing
  year's share.
- **Remarks and Supporting Document are gone from the drawer.** The 18 Sep edit
  trimmed the summary table to Entitlement / Used / Pending Approval / Balance —
  "same as what is shown on employee leave profile details page" — and dropped
  those three rows. This closes yesterday's open item about where they belonged:
  the answer is that they do not. Both still read on the leave application
  details drawer (MOVE-3889), which is where an application's own fields live.
  The status tag is kept on each Option 2 row as a judgment call — a list of
  applications with no status would show days for a rejected row that never
  left the balance.
- **"Entitlement This Year" must reflect a per-employee edit**, not the leave
  type default. It already did, since the MOVE-3775 override flows through
  `balanceRowFor` before the breakdown is taken; the live check above confirms
  it.

The in-app change layer picks up three more entries and now covers 10 – 18 Sep.

### Added — Leave: a "what changed" layer over the module, and the 14–17 Sep ticket revisions

Six Leave tickets were edited on 17 Sep 2026 and a seventh was created that
morning. Rather than ship the changes and leave the reader to re-explore eleven
screens looking for them, every applied change is registered once in a new
`WhatsNew.tsx` and then **pinned to the control it actually affected**.

- A violet banner on all three Leave pages states the count and the window, and
  opens a drawer listing every change grouped by screen, with the old behaviour
  where it differed and a link to the ticket.
- Inline `NEW` / `UPDATED` badges sit on the affected column headers, section
  titles and CTAs. Hovering one gives the rule, what it replaced, and the
  ticket reference.
- A switch on the banner hides every badge, so the shipping view is one click
  away. The choice persists in `localStorage`.

This is prototype scaffolding, deliberately: registering a change and marking it
are the same act, so an entry with no badge anywhere is a change nobody can
find, and a badge with no entry does not compile.

### Added — Leave Balance Details drawer (MOVE-4137)

A brand-new ticket, created 17 Sep 2026 10:00. Clicking a row in the leave
balances table opens a drawer with the balance for the viewing year, the
month-by-month usage behind it, the applications that produced it, and the
audit trail.

- **Days used by month** walks each approved application day by day through the
  deduction rule rather than attributing the whole application to its start
  month, which is what the ticket's own 30 Mar – 3 Apr example requires (2 days
  in March, 3 in April). Half-day markers therefore land in the month that
  holds them. Verified live: Bella's maternity leave reads Sep 18 / Oct 22 /
  Nov 21 / Dec 18, summing to the 79 days her balance row shows.
- **The entitlement breakdown section renders only for annual leave and annual
  leave (drivers)**, per biz req 1.2. Ahmad Fauzi reads 7 carried forward + 12
  this year = 19 total.
- **Added On / Added By** needed data that did not exist, so
  `EmployeeEntitlement` gained an `addedOn`/`addedBy` pair and
  `EntitlementOverride` an `updatedOn`/`updatedBy` pair. An auto-added
  entitlement was never added by anyone, so it reads `System` with the validity
  effective date, which is the ticket's "display 'system'" case.

**A judgment call.** The ticket's first table mixes four balance labels
(Entitlement, Used, Pending Approval, Balance) with three that belong to a
single leave application (Days Used, Remarks, Supporting Document). One drawer
cannot show three per-application fields as drawer-level rows when there are
five applications, so the first four are the balance summary and the last three
read on each row of the applications list. Flagged in Open items rather than
guessed silently.

### Changed — Leave rules rewritten against the 17 Sep MOVE-3900 revision

- **Carry-forward is no longer a flat 7 days.** MOVE-3900 §1.2 now sets the cap
  at the leave type's *own default entitlement* — 12 for Annual Leave — and
  §2.2 doubles it for Annual Leave (Drivers), so 14. The ticket is explicit that
  editing the default entitlement has to move the cap with it, so this is stored
  as a `carryForwardMultiplier` on the type and read through `maxCarryForward`
  rather than baked into a constant. `MAX_CARRY_FORWARD` is gone. Visible in the
  data: Farhan Hakim now carries 12 days into 2026 where he was capped at 7.
- **Pro-ration counts completed months.** The ticket replaced "by months, round
  up" with "no. of completed months of service", and moved its rounding rule
  down to the resulting day count (`< 0.5` down, `≥ 0.5` up — which is what
  `Math.round` already did). A 20 Jul start is now 5 completed months → 5 days,
  where it was 6. Verified live: Laras Puspita (2 Feb 2026 start) reads 10 days,
  previously 11.
- **The ticket's self-contradictory third example is gone**, deleted by the PM
  in the same edit. The note flagging it is removed with it, and the
  corresponding Open item is closed.
- **Birthday leave** was rewritten into three explicit branches for the first
  year of service. The existing implementation already satisfies all three —
  only the comment changed, to cite the new wording.
- **Annual leave is non-drivers only** and Annual Leave (Drivers) now carries a
  full spec table of its own instead of "same as annual leave, except". Both
  already matched the dataset; no behaviour change.

### Changed — Leave profile, against the 17 Sep MOVE-3494 revision

- **The page-level Actions dropdown is removed.** MOVE-3494 biz req 4 struck out
  both of its entries; Edit Leave Entitlement and Leave Entitlement Change
  History now open from the balance details drawer. This closes the open
  question from 11 Sep about a page-level "Edit Leave Entitlement" having no row
  context — the ticket resolved it by deleting the action.
- **Validity Period always shows a date range.** The clause that had system
  types showing the manage-page wording is gone, which also closes the second
  open question: the ticket's childcare example wins. Manually added
  entitlements use the dates entered when they were added.
- **Balances default sort corrected** to system leave types in the manage-page
  order, then custom types by effective date newest first. The previous reading
  sorted auto-added before manually added, each alphabetically — a different
  split, since maternity leave is a system type that only ever arrives manually.
- **Leave applications table is paginated at 10**, per biz req 3.
- **Apply Leave is a secondary CTA** and encashment stays a dropdown. Both were
  queued as 10 Sep deltas, and both were reversed by later ticket edits before
  being applied — noted here because "we checked and the answer moved back" is
  worth as much as a change.

**Open items for the PM**

- MOVE-4137 biz req 1.1 lists Days Used, Remarks and Supporting Document as
  drawer-level rows alongside the balance summary, but all three are properties
  of one leave application. Built as per-application rows; confirm.
  *(Resolved 18 Sep 2026: the PM removed all three from the drawer. See the
  Unreleased entry above.)*
- MOVE-3777 biz req 3.1 says a leave type whose validity period has fully passed
  displays "Available: 0 days". The drawer currently shows the real balance with
  "Validity period has passed" beside it, which is more informative but off
  spec. Left alone as it predates this batch.
- Carry-forward on top of a pro-rated final year is still unspecified (see the
  older entry below).

### Changed — a much larger Leave dataset, and seed data that computes its own day counts

**The structural part first, because it is the reason the rest can be trusted.**
`deductionFor` moved into a new `leaveDeduction.ts` that sits below both
`leaveData` and `leaveLogic` and takes `workingDaysPerWeek` rather than an
employee. That breaks the import cycle, which lets **every seed application
compute its own `days` through the same function the apply drawer uses**. The
counts were hand-typed before and were free to drift from the rule — the kind
of mock data that quietly makes a prototype lie about its own arithmetic. A
wrong number is now not expressible.

**Dataset, roughly tripled:**

| | Was | Now |
| --- | --- | --- |
| Employees (listed / total) | 19 / 22 | **33 / 37** |
| Leave applications | 10 | **70** |
| Custom leave types | 0 | **3** |
| Manually added entitlements | 2 | **10** |
| Entitlement change history | 2 | **14** |
| Entitlement overrides | 0 | **2** |

**Carry-forward now varies, which was the point.** Every profile previously
showed the full 7 days carried in, because no employee had any 2025 usage — the
rule looked like a constant. With a year of prior applications seeded, page one
of the listing alone now runs Joko 4, Bella 9, Dedi 12, Farhan 14, Gita 17,
Citra 19.

**Coverage the old set had none of:**

- **Three custom leave types**, chosen to exercise MOVE-3559's four-way edit
  rule: Volunteer Leave is still in the future, Study Leave is running, and
  Marriage Leave ended in 2025 so its entitlement is locked.
- **A cross-year application** (Andi Nugroho, 24 Dec 2026 – 5 Jan 2027) —
  MOVE-3494's own worked example, now visible in the seed rather than only
  reachable by typing it in.
- **Two entitlement overrides with matching history rows**, one applied forward
  and one for a single year, so both settings of MOVE-3775's checkbox are
  represented and the history agrees with the balances table.
- Four **Edit** rows in the change history across three users, so MOVE-3888's
  Edit Type / User / Field Edited filters finally have something to filter.
- Retired added to the excluded statuses, alongside Terminated, Resigned and
  Future Employee.
- Every leave type is now exercised by at least one application, including NS,
  Compassionate, Unpaid, Shared Parental, Adoption, Unpaid Infant Care and both
  Time Off entries with real times.

**One clarity fix the new data forced.** The applications table's Days Used
column shows the application's own deduction, so a cross-year row reads "7 days"
in both years — which contradicts the balances table beside it, counting 5 in
2026 and 2 in 2027. When the two differ the row now names the year's share
underneath ("5 days in 2026"). The headline figure still follows MOVE-3494 biz
req 3 literally.

### Fixed — Leave module CTA audit against the tickets

Every button in the module walked back to the line of the ticket that specifies
it. Three were wrong; the rest were confirmed rather than assumed.

**1. The profile page had the wrong primary CTA.** MOVE-3500 biz req 1 is
explicit — "On the employee's leave profile details page → **primary CTA** 'add
leave entitlement'". Apply Leave was carrying the primary styling. Swapped.
Noted in the code that Apply Leave is the busier action of the two, so this is
the ticket's call rather than an ergonomic one; **PM may want to revisit it.**

**2. The leave balances table had no Actions column.** MOVE-3775 biz req 1
reaches Edit Leave Entitlement "in actions column of leave balances table (see
3494, biz req 2, row 7)". It was an unlabelled column of bare icons, which does
not read as one. Now titled **Actions**, with a per-row tooltip naming the leave
type it edits.

**3. Disabled actions gave no reason.** MOVE-3779 biz req 1 and MOVE-3893 biz
req 1 both say the action is disabled **with a tooltip** when the status
forbids it. The items were greyed and silent. Each now explains itself — "Only
a pending application can be approved — this one is approved." AntD does not
fire hover events on a disabled menu item, so the tooltip wraps the label
rather than the item.

**Confirmed correct, driven in the browser rather than read off the source** —
18 checks, all passing:

| Ticket | Check |
| --- | --- |
| MOVE-1975 §4 | Manage Leave Types is the primary CTA; a row opens the profile |
| MOVE-1977 §3 | Create Leave Type is primary; Return to listing present; a row in **either** table opens the details drawer |
| MOVE-4019 §2 | Edit is the drawer's primary CTA, on system types too |
| MOVE-3559 §2 | header "Edit [leave type name]", Save primary / Cancel secondary |
| MOVE-3221 §2/§4 | header "Create Leave Type", Save primary, and Cancel creates nothing |
| MOVE-3500 §2 | header "Add Leave Entitlement", Save primary / Cancel secondary |
| MOVE-3775 §2 | header "Edit [leave type]", Save primary / Cancel secondary |
| MOVE-3777 §2 | header "Apply for Leave", Send for Approval primary |
| MOVE-3888 §1 | change history sits under the actions dropdown |
| MOVE-3889 §2 | **no primary CTA** on the details drawer — actions live in a dropdown |
| MOVE-3893 | a **rejected** application offers nothing: approve, reject *and* cancel are all disabled |

### Fixed — three bugs in the Leave module, found on a re-check of the listing

Raised by the reviewer looking at the listing and saying the numbers looked
off. They were. All three had survived the first round of verification because
that round only exercised full-year employees and single-year applications.

**1. Annual leave pro-ration was a month too generous.** `monthsOfServiceIn`
carried a stray `+1`, so every partial year came out one month high. It was
invisible on full-time staff because `Math.min(12, …)` clipped the overflow —
which is exactly why it got through. Checked against MOVE-3900 §1's own
examples:

| Case | Ticket | Was | Now |
| --- | --- | --- | --- |
| Contract starts 1 Jul 2026 | 6 days | 7 | **6** |
| Contract starts 20 Jul 2026 | 6 days | 7 | **6** |
| Full calendar year | 12 days | 12 | **12** |

On screen: Hendra Saputra and Indah Lestari (both starting 1 Jun 2026) went
from 8 days to **7**, and Toni Wibowo from 13 to 12.

**Ticket error worth flagging:** MOVE-3900 §1's *third* example says a contract
ending 20 May 2026 is "5 months & 20 days → round up to 6". From 1 Jan that is
4 months and 20 days, not 5 — so the stated conclusion does not follow from its
own premise. The two internally consistent examples win; this returns 5 and the
discrepancy is noted in the code. **PM should confirm which they meant.**
*(Resolved 17 Sep 2026: the PM deleted that example in the same edit that
switched pro-ration to completed months. See the Unreleased entry above.)*

**2. A leave application spanning two years split its days by calendar length.**
`daysInYear` pro-rated `app.days` by the share of dates in each year, which
disagrees with the deduction rules whenever the split lands near a weekend or a
public holiday — and MOVE-3494's own worked example is precisely such a case.
Each year's slice is now re-run through `deductionFor`, with the half-day
markers assigned to whichever slice actually holds that end.

**3. The apply drawer would not accept a cross-year application at all.**
MOVE-3777 biz req 2 disables dates outside the validity period, while biz req 3
walks through applying 24 Dec 2026 – 5 Jan 2027 against annual leave that ends
31 Dec 2026. Read literally the two contradict; the resolution is that a
recurring type has a *separate* window each year and the application spans two
of them. `isSelectableDate()` now checks the viewing year's window **and** the
next one when the type auto-recurs.

That unblocked the other half of biz req 3, which was missing: **the drawer now
shows one balance block per year** when the period crosses a boundary. Verified
against the ticket's example on Ahmad Fauzi — 2026 available 15.5, deduction 5,
balance 10.5; 2027 available 19, deduction 2, balance 17 — and after submitting,
2026's pending rose by 5 and 2027's by 2, exactly as MOVE-3494 describes.

**Not a bug, worth knowing:** carry-forward into 2027 then reads 3.5 rather than
7, because it is computed from 2026's entitlement *excluding* what 2026 itself
carried in. That is deliberate — letting it compound would inflate the
entitlement a little more every year.

### Added — the rest of the Leave module (epic MOVE-3410)

All 15 live child tickets of the epic. **MOVE-3778 ([x] Edit Leave) is
cancelled** and was not built — the `[x]` prefix is the same convention that
marked MOVE-3658 dead earlier in this project.

| Ticket | Built |
| --- | --- |
| MOVE-3900 | 15 pre-created system leave types, with their validity models |
| MOVE-3890 | auto-created profile — which types an employee sees, and when |
| MOVE-1977 | Manage Leave Types page (custom + system tables) |
| MOVE-4019 | leave type details drawer |
| MOVE-3221 | create leave type drawer |
| MOVE-3559 | edit leave type drawer |
| MOVE-3494 | employee leave profile, by year |
| MOVE-3500 | add leave entitlement modal |
| MOVE-3775 | edit leave entitlement modal |
| MOVE-3888 | entitlement change history drawer |
| MOVE-3777 | apply leave drawer |
| MOVE-3889 | leave application details drawer |
| MOVE-3779 | cancel leave |
| MOVE-3893 | approve / reject leave |

**`leaveLogic.ts` is the single source for every rule**, the same way
`rosterStatusLogic` is for the roster. The balances table, the apply drawer's
live preview, both entitlement modals and the listing's AL/ML columns all
compute from it — they can only agree because they share it.

**Worked examples from the tickets, verified live rather than asserted:**

- **Driver vs non-driver annual leave** — Eka Wijaya (Driver) gets *Annual Leave
  (Drivers)* at 7 days; Ahmad Fauzi gets *Annual Leave* at 12. The listing's
  "AL Balance" column picks whichever type the employee is actually on.
- **MOVE-3900 §5 birthday leave**, the epic's fiddliest rule: Indah Lestari
  (born June, started 1 Jun 2026) has **no** birthday leave in 2026 — she
  completes three months on 1 Sep, after her birth month — and gets it in 2027.
  That is the ticket's first worked example, alive in the data.
- **MOVE-3494 childcare recurrence** — Citra Dewi's childcare leave shows for
  2026 (1 Apr – 31 Dec), 2027 and 2028 as full calendar years, and 2029 is not
  even offered in the year toggle.
- **MOVE-3777 §3.2 deduction** — Dedi Kurniawan works 5.5 days a week, so his
  31 Jul – 8 Aug application costs **6 days**: five weekdays plus one for the
  consecutive Sat–Sun at the start, and nothing for the lone Saturday at the
  end. The ticket's own example, matched exactly.
- **Weeks → days** — Nadia Rahmawati's adoption leave reads "12 weeks / 60 days"
  at her 5 working days per week.
- **The full application lifecycle**: applying moved 3 days into pending and
  balance 15.5 → 12.5; approving moved them pending → used with balance
  unchanged; cancelling released them and returned every number to its start.

**Judgment calls worth knowing:**

- **Balance is derived everywhere, never stored.** Cancelling a leave needs no
  balance adjustment because nothing was ever written down — `balancesFor()`
  recomputes from application status. Same for carry-forward and pro-ration.
- **Carry-forward does not compound.** MOVE-3900 says up to 7 days roll into the
  next year; computing the previous year's balance *without* its own
  carry-forward stops that recursing into an ever-growing entitlement. Every
  employee currently shows 7 carried days because the mock data has no 2025
  applications — that is the rule working, not a seeded number.
- **A negative balance on apply is allowed, not blocked.** MOVE-3777 §3 says the
  excess becomes unpaid leave, so the drawer says exactly that instead of
  refusing the submit. The entitlement editor is the opposite: MOVE-3775 §3
  requires a hard block, and it blocks with the arithmetic shown live.
- **MOVE-3559's four-way edit rule** (system vs custom, effective passed, end
  passed) is computed once in `editableFields()` rather than repeated as
  `disabled` expressions across six controls.
- **Uploads record a file name only.** There is no backend, so the details
  drawer says so on hover rather than offering a download that cannot work.
- **`PaginationBar` was extracted** to `leave/PaginationBar.tsx` and is shared
  by the leave pages. Invoice 2.0 still has its own copy — collapsing that too
  was outside this ticket's scope.

**Open items for the PM**

- MOVE-3900 does not say whether carry-forward should apply on top of a
  *pro-rated* final year. It currently does — Toni Wibowo's 2026 reads 6
  pro-rated + 7 carried = 13. Flagged rather than guessed.
- Encashment is captured and displayed but has no effect, as MOVE-3559 §3 says
  for MVP 1.
- The copy master list linked throughout the epic is a Lark doc that is not
  reachable from here, so toaster and tooltip wording is written to match the
  described intent rather than quoted.

### Added — Leave module: listing page (MOVE-1975)

A new top-level **Leave** menu entry and its listing, one row per employee.
Built on the listing chrome the app already uses (Invoice 2.0 / the Inspection
reference): right-aligned toolbar, Filter popover behind the funnel, detached
pagination card. No new patterns — the point is that Leave looks like every
other listing.

**Against the ticket, verified live:**

- **Columns** — Employee, Hiring Company, Department, AL Balance, ML Balance,
  Last Updated On (biz req 1).
- **Active contracts only.** The dataset holds 22 employees; 19 reach the table.
  A Terminated, a Resigned and a Future Employee are in there deliberately so
  the rule is visible in the count rather than taken on trust.
- **Hiring Company shows the most recent contract, the rest as `+n`** — Bella
  Santoso renders `Westpoint Coach +2`, with the hidden ones on hover so
  nothing is actually lost.
- **Default sort is Last Updated On, newest first** (biz req 2), confirmed by
  reading the rendered column: 26 → 14 Aug descending.
- **Sorting matches the acceptance criteria exactly**: Employee, Hiring Company,
  Department and Last Updated On carry sorters; **AL and ML Balance do not.**
  Measured from the rendered headers, since that distinction is easy to get
  wrong and invisible in a screenshot.
- **Search** is a full-text match on Employee alone, placeholder "Search
  Employees" — "bella" narrows 19 → 1.
- **Filters** — Hiring Company (multi-select), Department (multi-select with
  auto-complete, "Not applicable" included as a real option), Last Updated On
  range, plus Clear all filters. Department = Human Resources gives 2.

**Judgment calls worth knowing:**

- **Balance is derived, not stored.** MOVE-3494 biz req 2 row 6 defines it as
  `entitlement − used − pending approval`, with a null entitlement rendering as
  `-` regardless of what has been taken. Modelling it that way means the listing
  cannot drift from the profile page when that ticket gets built; Eka Wijaya has
  no ML entitlement so the dash is exercised.
- **The "x days ago" sub-text is computed** from the timestamp rather than
  stored as a second string the way other listings do it — those two can drift,
  and here they cannot.
- **The Last Updated On range picker sits in the toolbar**, not the popover, as
  the reference layout places it. It also appears in the popover so both routes
  work off the same state.
- **Leave is top-level, not under Operations.** The listing is HR's and spans
  every department, so nesting it under Operations would have implied a scope
  it does not have.
- **Two linked destinations are stubs.** "Manage Leave Types" (MOVE-1977) and
  the row click through to the Employee Leave Profile (MOVE-3494) are separate
  tickets; both are wired and say plainly that they are not built rather than
  opening an empty page.

### Changed — Live Tracking 2.0 opens on the reviewed Display settings

The panel's settings were signed off in the 28 Aug review, so they are the
page's starting values now rather than eleven controls to set by hand each time
the demo is opened. Every one stays switchable; only the default moved.

Eleven changed, and all 25 rows were read back from the live panel to confirm
they match the reviewed screenshot:

| Setting | Was | Now |
| --- | --- | --- |
| List : map size | 60 : 40 | **65 : 35** |
| Slack format | Minutes (130min) | **Hours + min (2hr 10min)** |
| Show delay text | on | **off** |
| Driver status text | on | **off** |
| L2 spacing | 12px | **24px** |
| Flashing | Ring | **Glow** |
| L2 font | 11px | **12px** |
| Box padding | 10px | **14px** |
| Show route | on | **off** |
| Show traffic | on | **off** |
| Use dummy data | off | **on** |

The other fourteen already matched: Silver map, Rev 03 card, 9. Panel highlight,
Bus markers, Default map card, map on the Left, Drawer detail panel, action On
card, Claim workflow, Text claim button, All cards (v1), Category colour,
Compact width, Row slack position, Dropdown sort, L2 match L1 width off, L1
font 24px.

**Worth knowing: `Use dummy data` now defaults on**, which swaps the dataset the
page builds its stops from — the demo opens on `DUMMY_STOPS` rather than
`DEMO_TRIPS`. That is what the reviewed panel showed, so it is what shipped, but
it is the one default here that changes the data rather than the presentation.

### Added — three more shift-picker styles (Variant 4 now has five)

Asked for on the 28 Aug review. Rather than five shades of the same idea, the
five differ along three separate axes: what the selection is coloured with,
how heavy the frame around it is, and whether it is a set of buttons at all.

- **Shift colours** *(new)* — the selected shift wears the swatch the calendar
  already gives it: AM lilac, PM blue-grey, NA grey. The drawer and the month
  grid then agree on what AM looks like, and blue is left to Standby alone,
  which is the coverage decision the eye should find first. Verified live: the
  selected AM renders `#a5a0f5`, the same value as `DAY_GROUP_STYLE.AM`.
- **Pill group** *(new)* — one rounded frame around all three options with
  hairlines between them, instead of three separate boxes. The lightest of the
  button styles; the group owns the radius and clips the fill.
- **Dropdown** *(new)* — a compact Select. Measured at **92px against 140px**
  for the button row, and the only option that would still fit if the shift
  list ever grew past three. It costs a second click per change, which is the
  wrong trade when setting eleven rows in a row — it earns its place on width,
  not on speed, and the switcher hint says so.
- **Strong** and **Subtle** are unchanged. Strong stays the default.

**Tidied while here:** `ShiftContrast` was declared twice — once in
`ShiftSelector.tsx` and once in `RosterVariantSwitcher.tsx`. The two copies had
already drifted. There is now one definition, held with the rest of the variant
types, and `ShiftSelector` imports it.

### Added — Variants 10 and 11: the view drawer stops pretending to be a form

Two options asked for on the 28 Aug review of the View Roster drawer. Both
default to the new reading; the previous behaviour stays selectable so the two
can be compared.

**Variant 10 · Viewing a day — `Plain values` (default) / `Disabled controls`.**
The read-only drawer was drawing the *edit* controls with everything greyed out:
eleven rows of dead AM/NA buttons and empty checkboxes, which made View look
like a broken Edit and gave the eye nothing to skip. Viewing now renders values:
the shift as a coloured tag in the calendar's own swatches, and each modifier as
its name when on or an em-dash when off. Measured live — the view drawer went
from **33 checkboxes to 0**, while Edit is untouched at 33.

- Sub-text is kept, not dropped: "Standby from Rule", a standby reason, and the
  extension's `4h · reason` still read under their column.
- The two modes are now told apart at a glance, which the flow needs more than
  it used to: since MOVE-3967 a cell click lands on View, so that is the screen
  ops sees first and most often.

**Variant 11 · Day summary — `Count chips` (default) / `Off`.**
The drawer opened on nothing but "11 Employees", so the shape of a day had to be
counted off the rows. A chip row now restates the same numbers the calendar bar
already carries, in the place the detail is actually read.

- **Standby always shows, red at zero**, reusing `EMPTY_STANDBY_STYLE` — a day
  with no cover is the one number worth seeing even when it is nothing, exactly
  as the calendar draws its empty-standby bar.
- Extended and Absent appear only once there is one. A row of zeroes is the
  noise this summary exists to remove.
- Absent, suspended and On Leave staff are excluded from the standby and extend
  counts, matching the rule the calendar bars already use, so the drawer and the
  grid cannot disagree.
- Shown in both modes — the counts are as useful while editing as while reading.

### Changed — day cells react to hover, switcher rebuilt on the Live Tracking 2.0 panel, Roster 3.0 off the menu

Three items from the 27 Aug review.

**Day cells now answer a hover.** The cell became the click target when the
Edit Roster button went away, and nothing said so. Hovering an in-month cell
tints it (`#f0f7ff`, or a deeper `#bae0ff` on today, which is already blue) and
draws a 1px inset border. Out-of-month cells do not react — they open nothing.
The cell lifts to `z-index: 1` on hover so its highlight is not clipped by the
neighbour overlapping it by 1px.

**The hover wording is a new Variant 9 · Cell hover text**, with three settings
rather than two. The review asked for "Click to edit", but a cell click opens
the day **read-only** first (MOVE-3967) and Edit sits inside the drawer,
disabled on a past month — so "Click to edit" over-promises there. Rather than
silently overrule the request or ship copy that lies on past months, both are on
the switcher: **Off**, **Click to view** (default, matches the built flow), and
**Click to edit** (as asked). Pick one and it becomes the only one. The label
sits on the date row rather than below it, so showing it costs no height and the
bars underneath never shift.

**The switcher now wears Live Tracking 2.0's chrome**, as requested — the same
amber "Display settings" panel: 260px wide, amber header and drag handle, one
compact label-plus-control row per option, hairline dividers between groups, and
a circular amber reopener. Eight Segmented stacks became eight small Selects,
which is most of why the panel got shorter.

- **Judgment call worth knowing:** that layout has no room for the line of prose
  under each option, and the explanations were what made the panel demoable to
  PM. They moved onto the label as a tooltip rather than being deleted.
- The panel's dropdowns render at `z-index: 2100`; the panel itself sits at 900,
  below AntD's drawer layer, and its menus would otherwise open behind the
  calendar.

**Roster 3.0 is out of the sidebar** so it cannot be mistaken for the live
design. Per CLAUDE.md, Roster 4.0 is the variant that matches the PRD; 3.0 stays
in the code and on its route as a prior exploration, just not somewhere a
reviewer can wander into by accident.

### Fixed — Extend is now locked on public holidays (MOVE-3769 §3)

Found while re-checking the ticket over whether the edit drawer allows more than
one checkbox per row. It does — but the public-holiday table in MOVE-3769 §3
lists **Extend: Disable**, and only Shift was being disabled. There is no shift
to extend when every employee defaults to N.A., so Extend is now guarded by
`dayHoliday` alongside Shift. Standby and Absent stay enabled on a PH, which is
what the same table asks for.

The banner copy followed: it used to promise only that "standby can still be
assigned", which understated what is locked and what is not.

**On the multi-check question itself — the ticket is explicit, and the build
already matches it:**

- MOVE-3769 §2.1 says standby "is independent of (does not affect) AM/PM shift
  assignment", extension "is independent of (does not affect) AM/PM/standby
  assignment". So Standby + Extend together on one row is correct, not a bug.
- **Absent is the exception.** It is worded as independent too — ticking it does
  not clear the values already set — but the same row adds "Disable all fields
  in employee's row". Verified live: after ticking Absent, Shift, Standby and
  Extend all go read-only with their values and sub-text intact, and Absent
  itself stays clickable so the row can be released again. The spec says
  "all fields", which taken literally would trap the user; treating Absent as
  the one field that stays live is the reading that makes the "If uncheck →
  enable all fields" sentence work.
- Suspended rows disable everything including Absent, per §2.1 row 2.

### Added — Variant 8 · Design system, an on/off switch for the Figma tokens

Requested so the two can be compared before committing to one: the switcher's
new **Variant 8** runs the whole Roster 4.0 page on the team's Figma design
tokens, or leaves it on AntD's defaults. Three settings — **Off**, **Figma
tokens**, **Figma compact**. Off is the default, so nothing moves unless someone
asks for it.

- **`figmaTokens.ts` is generated, not hand-written.** Every value is resolved
  from the Tokens Studio export (`variables_1.json`), aliases included
  (`{Colors.Base.Blue.6}` and friends). Re-export from Figma and regenerate
  rather than editing it. Two objects: `FIGMA_TOKENS_DEFAULT`
  (colors-light + dimensions-default + typography-default) and
  `FIGMA_TOKENS_COMPACT` (the same colours on the compact scale).
- **The honest finding: the export is a stock Ant Design 5 palette.**
  `colorPrimary #1677ff`, `colorSuccess #52c41a`, `colorError #ff4d4f`,
  `colorBorder #d9d9d9`, `borderRadius 6`, `fontSize 14` — all identical to what
  the prototype already renders. So **Figma tokens** differs from **Off**
  essentially only in the typeface. **Figma compact** is the real comparison:
  measured live, buttons go 32px → 28px and body type 14px → 12px.
- **`fontFamily` got a fallback stack.** The export names `SF Pro Text` alone,
  which exists only on macOS; on anything else the browser would have dropped to
  its default serif and made the comparison meaningless. The system-UI stack is
  appended behind it — judgment call, noted in the file.
- **`ConfigProvider` wraps the whole page, not just the calendar**, so drawers,
  modals and popovers inherit the theme: AntD threads it through React context,
  not the DOM. Verified live — the day drawer renders at 12px/28px controls in
  compact mode.
- **The switcher panel itself sits outside the themed tree.** It is a demo
  control, not product surface, and at the compact scale it would have shrunk
  along with everything else and become awkward to drive.
- **Scope limit worth knowing before judging the comparison:** this changes AntD
  chrome only — buttons, inputs, selects, checkboxes, drawers, modals, tabs,
  tags, typography. The calendar's own bar colours (Standby blue, AM, PM, On
  Leave amber, the empty-standby red) are separately approved design swatches
  outside this token set and do not move.
- Three exported names (`colorFillAlterSolid`, `fontWeightNormal`,
  `transparent`) have no counterpart in AntD 5's `AliasToken` and are dropped —
  they would not have been read anyway.

### Changed — edit mode replaced by a view-then-edit drawer (MOVE-3967)

The 26 Aug flow change is in Jira: **MOVE-3658 (Edit Roster Mode) is cancelled**
— its summary now reads `[x] Edit Roster Mode (Calendar View)` — and a new
**MOVE-3967 "View Roster - Individual Date (Drawer)"** replaces it. MOVE-3608's
CTA table was rewritten to match.

- **The "Edit Roster" button is gone.** Manage Shift Patterns is the calendar's
  only CTA now.
- **Clicking a day cell opens that day's drawer, read-only** — on any month,
  including past ones. Header reads `View Roster - Thursday, 20 Aug 2026`, with
  the day name spelled out as the ticket asks.
- **The drawer's Edit CTA switches the same drawer into editing** rather than
  opening a second one, which is how MOVE-3967 §3 words it. Header becomes
  `Edit Roster - …` and Cancel/Save replace the Edit button.
- **Edit is disabled on a past month**, with the existing payroll tooltip.
  Viewing stays available there.
- **A bar click and a cell click are separate actions** (MOVE-3608 §3): the bar
  opens the Shift Details Card, the cell opens the day drawer. The bar now stops
  the click propagating, or one press would have done both.

**Consequences of losing the session**

- **A day's Save commits immediately.** There is no calendar-level session left
  to stage into, so the page-level Save/Cancel are gone with it. MOVE-3769 §4
  still describes staging "until user selects 'save all edits' … in edit roster
  mode" — that text predates the flow change and now points at a cancelled
  ticket. Flagged rather than followed.
- **Cancel returns the drawer to viewing** instead of closing it, so you stay on
  the day you were looking at. MOVE-3769 §4.2 says the drawer closes, but that
  line also assumes the cancelled mode.
- **Month navigation is never locked**, and the calendar no longer greys out —
  both existed only to signal edit mode. `EDIT_MODE_GROUP_STYLE` and the
  `greyed` prop were swept.

### Added — suspension is now date-aware (MOVE-3608 + MOVE-3769, both updated 25 Aug)

Xing Yun's report was right and both tickets now say so in writing. MOVE-3769:
*"If employee status = suspended on selected date → display 'suspended' tag
beside employee's name **+ disable all fields in employee's row**"*. MOVE-3608:
*"**Even if assigned, don't include** employee in Standby/AM/PM/N.A. count for
that date if … Employee status = suspended for that date"*.

**The model had to change first.** MOVE-3608's own example runs "suspended from
10–20 Aug … on 21 Aug the count includes them again", so suspension is a period,
not a flag — and `RosterEmployee.status` was a single static label that could not
express it. Applying the rule to the static label would have excluded a
suspended employee from every day of every month.

- **`RosterEmployee.suspensions`** — a list of `{ startDate, endDate? }` periods,
  with `isSuspendedOn(employee, date)` in the shared logic as the single answer
  the drawer, the counts and the details card all consult. `status` stays the
  plain HR label the older matrix variants group by. In production this would
  sync from the HR Employee module (MOVE-1607).
- **Fixtures** carry the ticket's own example: Farhan Hakim suspended 10–20 Aug,
  Gita Permata 24–26 Aug, so the behaviour changes mid-month and can be checked.

**Behaviour**

- **Drawer** — a suspended row keeps its place in the list, gains a `Suspended`
  tag beside the name, and every field is locked: shift buttons, Standby, Extend
  and Absence.
- **Counts** — suspended staff drop out of Standby / AM / PM / Not Assigned,
  exactly as absent staff already did. Verified against the ticket's example:
  20 Aug reads `AM (3)`, 21 Aug reads `AM (4)` — same week, same pattern, the
  only difference being that Farhan's suspension ended.
- **Details card** — they stay listed with the tag, because MOVE-3659 wants the
  list to include everyone assigned *"regardless of suspension, absence, or
  leave"*. Verified: 11 Aug's PM card lists Farhan Hakim tagged `Suspended`
  while the bar count excludes him; on 21 Aug the tag is gone.
- **Highlights** — a suspended employee no longer counts as standby or shift
  cover for the 60-day badges.

### Changed — Edit Roster drawer actions moved to the header

Cancel and Save were in a footer at the bottom of the drawer; they now sit at
the top right of the header, matching the Create Event pattern. This also puts
them beside the close button and keeps them in view while a long employee list
scrolls. The Manage Shift Patterns drawer already carried its action there, so
the two now agree.

Save still stays disabled until something is actually staged.

Scoped to drawers, as asked — the Shift Patterns / Extend / Standby dialogs are
AntD Modals and keep their footers.

### Changed — 22 Aug review

**Pattern editor: names live in the control (item 1)**

The paragraph of names under each cell is gone. Staff now appear as removable
tags inside the dropdown itself, following the Fleet Owner control the review
pointed at:

- **Three tags visible, then `+n`.** One tag fills a cell line, so three is the
  three-line cap the review asked for. A `7 selected` subtext keeps the total
  readable at a glance.
- **The option list is grouped by state** — `Selected (n)`, `Available`,
  `Unavailable (AM)` — so the eye lands on what is already picked before
  scanning what is free. Empty groups are omitted.
- Cells widened 124px → 148px and the modal 1180 → 1320 to fit all seven day
  columns without clipping Sunday.

**Shift pattern card (items 3, 4)**

- Both axes of the headcount table read **bold** — the week/shift row labels as
  well as the day headers. Both are labels; only one was.
- Tab counts became **circular badges** (`Current ●1`) instead of `(1)`,
  matching the badge the routes module already uses.

### Fixed — details card was missing the extension reason (item 5, MOVE-3659)

The card showed an `Extended` tag with nothing to explain it. MOVE-3659 was
rewritten on 21 Aug (and renamed *Shift Details Card*); its table asks for the
tag **plus the reason for extension**, so the hours and reason now read under
the tag: `4h · Covering late run`.

This reverses the 18 Aug reading that confined reasons to the Standby card.
Checking the ticket, as asked, also turned up three other gaps we had not met:

- **Standby always names its reason.** MOVE-3659 wants one beside every standby
  name — *"'Assigned in pattern', or whatever user manually input"*. Standby
  that came from the rule showed nothing; it now reads `Assigned in pattern`.
- **Suspended staff carry a tag.** The ticket says the list includes all
  assigned employees *"regardless of suspension, absence, or leave"*, each
  tagged. Absent and Extended were tagged; Suspended was not.
- **Empty standby copy** matches the ticket's `No employee assigned`.

The ticket also confirms in writing that the bar count and the card list need
not match — which is what the absent-but-listed rule produces.

**Not done, deliberately:** the ticket's `on leave` tag inside shift groups is
bracketed `[Implement after leave module]` and says to assume a zero leave count
for now. Adding it would also contradict MOVE-3608, where On Leave overrides
every other status and is its own exclusive group. Left alone and raised here.

### Changed — public holidays name themselves in the cell (feedback 6)

The flag icon is gone and so is the green cell wash. A holiday now prints its
name on the date row — `17 Independence Day` — in small green text.

- The flag meant nothing until hovered; the name says what the day is on sight.
- Removing the tint also removes a competing signal: with the group colours
  already carrying meaning, a green background made holidays look like a status
  rather than a label. Verified 17 Aug and 18 Aug now share the same white
  background, and no flag icon remains anywhere.
- The name sits on the existing date row rather than a new line, so cell height
  is unchanged in every calendar density; it truncates with an ellipsis and
  keeps the full text in a title tooltip for the compact styles.
- The legend's **Public Holiday chip is dropped**. It keyed the flag and the
  green wash, neither of which is drawn any more, and a holiday is not one of
  the group bars the legend exists to explain.

The green *text* is a judgment call — it keeps the holiday association the wash
used to carry without tinting the day. Say the word if it should be neutral.

### Changed — 19 Aug review: pattern editor and drawer legibility

**Pattern editor**

- **Day headers read Mon–Sun** instead of `M T W T F S S`. The single letters
  were ambiguous (two Ts, two Ss) and the column had room for the full name.
- **Names stack one per line** under each cell. As a comma-separated run they
  wrapped into a four-line block that broke mid-name, so you could not tell
  where one ended and the next began. Cells widened from 112px to 124px and the
  text stepped darker (`#595959`).
- **Effective Date is editable until it has passed.** MOVE-3610 specifies it as
  view-only, derived from the previous rule; the review asks for it to stay
  editable while it is still in the future, and to lock only once the date is
  past — at which point the roster it produced is history. A Current rule stays
  locked wholesale per MOVE-3611. Past dates cannot be picked, and the End Date
  picker re-validates against the new Effective Date.

**Edit Roster drawer**

- **Standby now comes before Extend**, in the header and every layout. Standby
  is the coverage decision; Extend is a detail on top of a shift already
  assigned.
- **The table carries real contrast.** It read as one pale wash: header
  `#fafafa` on light-grey text, `#f5f5f5` row rules, and AntD's default
  `#d9d9d9` control border left unticked checkboxes almost invisible. Header is
  now `#f0f0f0` with `#434343` bold text, borders `#d9d9d9`/`#e8e8e8`, sub-text
  `#595959`, and a scoped `ConfigProvider` darkens the checkbox border to
  `#8c8c8c` for this drawer only. The shift picker's unselected tiles darkened
  to match.

### Fixed — highlight copy was inverted (feedback 5)

The spec table settles the open item raised when this wording first landed:

| Copy | Counts |
|---|---|
| X unassigned **standby** in next 60 days | days where no employee is assigned standby duty |
| X unassigned **shift** in next 60 days | days where no employee is assigned an AM or PM shift |

The two labels had been applied in the order they were written in an earlier
review, which put "unassigned shift" on the standby count and "unassigned
roster" on the AM/PM count — backwards for both, and flagged as an open item at
the time rather than silently swapped. They now read `0 unassigned standby` and
`10 unassigned shift`, and "roster" is gone from the copy entirely.

### Changed — the day being edited keeps its colour (Xing Yun)

Edit mode greys every group bar, which made the mode obvious but also flattened
the day you are actually working on. The day open in the drawer now keeps the
full palette while the rest of the month stays grey, so the selection reads at a
glance. Verified on 6 Aug: before selecting, all four bars are `#f0f0f0`; once
selected they return to Standby blue, AM purple, PM periwinkle and On Leave
amber, while 5 Aug stays grey.

### Changed — status tag holds one position (feedback 3)

The On Leave / Absence tag sat inline after the name, so a long name pushed it
onto a second line and made that row taller than its neighbours. The tag is now
pinned to the right of the Employee cell and never shrinks; the name takes the
remaining width and truncates with an ellipsis, keeping the full text in a title
tooltip. The Employee column also took back the width the checkbox labels gave
up when those were removed.

Measured with a 57-character name injected into a tagged row: the tag's right
edge stays at the same x for every row, before and after, and the set of row
heights is unchanged.

### Changed — AM and PM are mutually exclusive per day again (feedback 4)

Picking someone for AM used to silently pull them out of that day's PM list.
The old per-pattern editor disabled an employee already assigned elsewhere, and
that is the behaviour the review asks for: somebody on AM is now **disabled** in
the same day's PM dropdown, labelled `— on AM` so the reason is visible, and
vice versa. The silent-release code is gone; nothing moves without being asked.

The clash test skips anyone already in the cell being edited, so a person who
somehow ended up in both lists can still be taken out of either.

Standby is unrestricted — it is independent of the shift (MOVE-3608), so an
employee can hold Shift + Standby on the same day.

### Fixed — raw employee ids in the pattern editor

Cells listed `emp-10, emp-12, emp-7…` instead of names. MOVE-3610 limits the
dropdown to Active employees, but a stored pattern can still name someone since
suspended or whose contract ended, and those ids had no entry to resolve
against. Names now come from the full roster, and already-assigned inactive
staff appear in the list tagged `— inactive`: they can be removed, but not
added anywhere new. Surfaced while verifying feedback 4, not reported.

### Changed — edit mode strips every group colour

Entering Edit Roster now turns all calendar bars a single neutral grey, so the
calendar itself says which mode you are in rather than leaving it to the
Save/Cancel buttons. This is also MOVE-3658 §2, "All group color to be remove",
which had not been picked up yet.

**One consequence worth watching:** the red `Standby (0)` gap indicator greys out
with everything else, so while editing you cannot see which days lack standby
cover — arguably the moment you would most want to. The instruction is explicit
in both the review and the ticket, so it ships as asked; say the word if that
one should stay red.

### Removed — repeated checkbox labels in the drawer's table layouts

Each row spelled out "Extend", "Standby" and "Absence" under column headers that
already said EXTEND / STANDBY / ABSENCE. The rows now carry bare checkboxes.
The stacked layout keeps its labels — it has no column headers to lean on.

### Changed — mock roster data made realistic (Daniel, 18 Aug)

The fixtures left several Operations staff unrostered on weekdays, which does
not happen in real operations. Rewritten so each day type carries only the
groups it should:

| Day | Groups |
|---|---|
| Mon–Fri | Standby, AM, PM |
| Sat | Standby, AM, Not Assigned |
| Sun | Standby, Not Assigned |

- All 13 Operations employees now sit in AM or PM every weekday, split into two
  teams that swap between week 1 and week 2 of the cycle. Saturday runs a
  three-person AM crew; Sunday nobody works.
- Standby rotates through the week per person instead of resting on one name.
- Leave is spread across 18 days of August rather than clustering. `lv-4` lands
  deliberately on a standby day (Eka is the week-1 Mon–Wed standby), so the red
  `Standby (0)` state still arises the way it does in real life — somebody was
  rostered to cover and then went on leave. That surfaces on 10–11 Aug.

Verified across all 31 days of August 2026: no day carries a group outside its
allowed set. The one apparent exception is **17 Aug**, a public holiday, where
MOVE-3608 requires every roster to become NA — a rule, not a data problem.

**Worth raising:** with Sunday now a proper rest day, the "unassigned roster"
highlight counts 9 days in the next 60 — 8 Sundays plus Malaysia Day. The badge
is behaving as MOVE-3607 defines it, but flagging intentional non-working days
as a coverage gap may not be what the badge is for.

### Added — Variant 7: shift pattern card style

The rule card's weekly headcounts can now be drawn two ways, on request:

- **Plain** (default, unchanged) — an open grid with no rules or fills.
- **Table** — bordered cells with a shaded header row, and the standby lines
  boxed to match, which is how the design sketch draws it.

Both render from the same `rule.weeks` data; only the chrome differs. The older
matrix variants share the drawer but have no switcher, so the prop defaults to
Plain there.

### Removed — Off Day (18 Aug review §5)

Off Day is gone as a concept. "Rostered but not working today" and "not in any
rule" were always the same thing to an ops user, and the review collapsed them
into a single **Not Assigned** (NA). This confirms the direction MOVE-3608 and
MOVE-3769 took on 18 Aug, which had been held pending the contradiction with
MOVE-3610.

- `ShiftCode` is now `'AM' | 'PM'`; `DailyStatus` loses `'OFF'`; the `OFF` and
  `NO_ROSTER` calendar groups merge into `NOT_ASSIGNED`.
- **Public holidays resolve to NA**, not Off Day. The edit drawer's picker shows
  NA alone that day, and the banner was reworded.
- **Weekends offer AM or NA**; a PM assignment on a weekend resolves to NA
  rather than being rewritten to Off Day.
- `ruleAssignmentFor` no longer needs rule membership: with both states collapsed
  the only question is whether the employee is in a shift list for that day.
- `DailyCoverage.off` dropped; public holidays now count under `na`.
- The two older matrix variants lost their Off Day cell colour, legend entry and
  bulk action, so their weekend bulk bar now offers AM only.

### Changed — fixed group order and the 18 Aug colours (§5, §6)

Order is now **Standby, AM, PM, Not Assigned, On Leave**, and the palette moved
to the review's swatches:

| Group | Fill | Text |
|---|---|---|
| Standby | `#2563eb` | white |
| Standby, count 0 | `#ef4444` | white |
| AM | `#a5a0f5` | black |
| PM | `#aec2fa` | black |
| Not Assigned | `#d4d4d4` | black |
| On Leave | `#fbdc8a` | black |

- **A group with a count of zero is dropped from the calendar — except Standby**,
  which stays and turns red. Zero is the thing worth seeing there: a day with no
  standby cover is a gap, and hiding the bar would hide the gap. In August 2026
  that surfaces four such days (9, 12, 14, 23 Aug).
- Standby regains a solid dark fill, so it no longer depends on being first in
  the order to stand out — the concern noted when the 14 Aug pastel palette
  landed.

### Changed — details card contents (18 Aug review §4)

`DayGroup` now carries `count` separately from `members`, because the two
deliberately disagree.

- **Absent staff are listed but not counted.** They used to be dropped from the
  group entirely, which meant the card could not show who was meant to be
  covering. They now appear with an **Absent** tag while the bar's headcount
  excludes them — verified on 20 Aug: marking one AM employee absent moved the
  bar from `AM (5)` to `AM (4)` with the name still in the card.
- **Extended staff are counted and tagged** `Extended`.
- **Reasons are confined to the Standby card.** The extension reason used to
  ride along in the shift group's card; the review keeps reasons to standby
  only, so a shift card now lists names and tags alone.

### Changed — shift patterns reshaped to the ADR-style grid (18 Aug review)

The three items in the review land together, because the first two change the
same data model.

**1. Button copy.** "Manage Roster" → **Manage Shift Patterns** (the button on
the calendar and the drawer's own title), and the drawer's "+ Add Rule" →
**Add Shift Patterns**. The modal, toasts, delete confirmation and empty states
follow the same vocabulary, so "rule" no longer appears in user-facing copy.
The two older matrix variants share the drawer and were updated with it.

**2. How patterns are added.** The editor is now grouped by week, split by
shift, with each day assigning employees from a dropdown — replacing the
per-employee pattern cards. The old editor asked "which days does this group
work?"; this one asks "who works this shift on this day?".

This required reshaping the stored model. `RosterRulePattern`/`PatternWeek` are
gone; a rule now holds `RuleWeek[]`, where each week carries `am`, `pm` and
`standby` as seven per-day arrays of employee ids. Consequences:

- **Standby moved from per-week to per-day.** It was one checkbox covering the
  whole week; it is now assigned day by day, which is what the sketch's separate
  "Standby week 1" row and the view's "Hity (Mon–Wed, Sat)" summary both need.
- **PM is disabled on Sat/Sun** in the grid rather than accepted and silently
  corrected later, matching MOVE-3608's weekend rule.
- **One shift per employee per day** is enforced as you type: putting someone in
  AM removes them from PM on that day.
- **Not being in a shift list is the whole answer.** An employee not named in
  the AM or PM list for a day is Not Assigned, resolved by `ruleAssignmentFor`
  in the shared logic so all three page variants move together. (This landed
  first as an Off Day / No Roster distinction based on rule membership; §5 of
  the same review then removed Off Day, so the distinction went with it.)
- Day cells are too narrow for name tags, so each control shows a headcount with
  the names listed underneath, as the sketch draws them.

**3. How patterns are viewed.** The rule card now shows a headcount per shift
per day (`Week 1 - AM  3 3 3 3 3 3 3`) with standby summarised per person below
(`Week 1 Standby: Bella Santoso (Mon–Wed, Sat) | Eka Wijaya (Thu–Fri, Sun)`),
consecutive days collapsed into ranges. Edit and Delete keep exactly the
behaviour MOVE-3609/3705 specify — Edit on every card, Delete on Upcoming only,
and a Current rule still locks everything but its End Date.

Mock data was rewritten into the new shape. Calendar output is unchanged except
for standby counts, which now vary by day instead of applying to a whole week.

### Changed — page header reworked to the target design (17 Aug)

- **Breadcrumb is rooted in a home icon** and the Roster 4.0 route now reads
  `/ Roster`. The icon is added in `AppLayout`, so every page in the prototype
  picks it up, not just this one.
- **Page title is plainly "Roster"** (`Roster Calendar 4.0` before), larger and
  bolder. The 4.0 is a prototype variant number and does not belong in product
  copy; the sidebar still names the variant so the three can be told apart.
- **Highlights became stat cards** on their own row between the title and the
  calendar, rather than inline pills floated right of the title. The count reads
  large with what it counts underneath. They remain clickable filters: the
  active card carries a blue border, replacing the old tinted-pill treatment
  that leaned on a per-highlight tone colour.

  The design mock showed a large number *and* a second number inside the label
  (`14` above `12 unassigned shift`). The count is rendered once, as the number —
  showing two different figures on one card would only raise the question of
  which one is real.

### Changed — On Leave rows in the Edit Roster drawer (feedback 2)

- **The On Leave tag now carries the calendar's On Leave swatch** (`#ffa6c9` on
  black) instead of AntD's gold, so the same status reads the same colour in the
  grid and in the drawer.
- **The row highlight is gone.** An On Leave row had a yellow background on top
  of its tag and disabled controls, which made the one row nobody can edit the
  loudest thing in the drawer. It now looks like every other row and says
  view-only the way an Absence row does — through its own disabled fields.
- **On Leave rows keep their Extend / Standby / Absence checkboxes, disabled**,
  rather than leaving three empty cells in the table. Their sub-text is
  suppressed though: leave clears standby (MOVE-3608), so "Standby from Rule"
  under an unticked, disabled box would claim an assignment that does not exist
  that day.

### Fixed

- **"Off Day" wrapped to two lines in the shift picker**, so weekend and holiday
  rows in the Edit Roster drawer stood ~25px taller than weekday rows. The
  buttons no longer wrap and the table's Shift column widened from 148px to
  180px to fit the longest option set. Measured on 15 Aug (weekend) and 20 Aug
  (weekday): row heights and total content height are now identical at 513px.
- **Public holidays overflowed the Shift column.** The picker was built by
  appending Off Day to the day's normal options, which on a weekday holiday gave
  a four-option row (AM/PM/NA/Off Day) too wide for the column — the label was
  clipped into the Extend column. Since the shift is fixed and read-only that
  day, the picker now shows Off Day alone; the banner above already explains
  why. Found while verifying the wrapping fix, not reported.

### Changed — group colours set to the design's "Final Selected" swatches

| Group | Fill | Hover | Text |
|---|---|---|---|
| Standby | `#ffd59e` | `#ffc069` | `#1a1a1a` |
| Off Day | `#d9d9d9` | `#bfbfbf` | `#1a1a1a` |
| AM | `#7fe7d5` | `#4fd8c0` | `#1a1a1a` |
| PM | `#aec2fa` | `#87a5f7` | `#1a1a1a` |
| No Roster | `#fce588` | `#f7d94c` | `#1a1a1a` |
| On Leave | `#ffa6c9` | `#ff7fb2` | `#1a1a1a` |

Set once in `DAY_GROUP_STYLE`, so the calendar bars, the legend chips and the
details card all move together. Two behavioural consequences, both intended by
the swatches but worth recording:

- **Fill no longer encodes severity.** Every group is a light pastel with black
  text, so Standby lost the solid dark blue that made it the loudest bar. Being
  first in `DAY_GROUP_ORDER` is now the only thing that makes it findable.
- **No Roster is a real fill.** It was a transparent, dashed outline that read
  as "nothing here"; it is now solid yellow and drops its border, so a day with
  unrostered staff carries as much visual weight as one without.

The On Leave chip in the drawer's "Separate section" variant now reads from the
On Leave swatch instead of carrying its own red. The two older matrix variants
(`RosterPage`, `Roster3Page`) keep their existing `STATUS_COLORS` palette — the
swatches name the Roster 4.0 groups, and those pages are already flagged for
retirement in Open items.

### Added — fourth review round: Edit Roster drawer layouts (feedback 1)

The stacked list ran too long to scan — at 480px wide, nine staff overflowed the
drawer. Two table layouts were added and put on the switcher as **Variant 6**,
with the stacked list kept as the third option. Measured on 20 Aug 2026 (nine
staff): stacked 929px of content, table 513px, grouped table 621px. Table is now
the default; only the stacked list still scrolls.

- **Table** — one row per employee across fixed columns (Employee / Shift /
  Extend / Standby / Absence), with a sticky header. Drawer widens to 760px for
  the table layouts and stays at 480px for the stacked list.
- **Grouped table** — the same rows split into sections by the shift each
  employee is currently on, each with a count (`AM (5)`, `No Roster (3)`,
  `On Leave (1)`), for reading coverage rather than individuals.

All three layouts share one set of cell renderers, so a behaviour fix lands in
every layout at once — the same reasoning that keeps the status rules in
`rosterStatusLogic.tsx`.

### Changed — fourth review round

- **Calendar bar order is now Standby, AM, PM, Off Day, No Roster, On Leave**,
  set in `DAY_GROUP_ORDER` so every variant follows. Previously On Leave sat
  second, directly under Standby. The 14 Aug review first placed Off Day ahead
  of AM; the 17 Aug review corrected it to sit after PM, because putting Off Day
  second made weekend cells — where most staff are off — read in a different
  sequence from weekday cells. Verified across all 31 populated day cells of
  August 2026, weekends and the 17 Aug public holiday included.
- **Highlight pills reworded** (feedback 3) to `12 unassigned shift in next 60
  days` and `13 unassigned roster in next 60 days`. **Flagged:** applied in the
  order the two labels were written, which puts "unassigned shift" on the
  standby-coverage count and "unassigned roster" on the AM/PM count — the
  reverse of what each one measures. Left as written rather than silently
  swapped; see Open items.

### Removed

- **The page subtitle** "Operations department — month grid with daily coverage"
  and **the legend row** above the calendar (feedback 2). The legend's two
  earlier behaviours stay reachable through **Variant 3**, which became a
  three-way choice — Hidden (the new default), Filters, Plain — rather than the
  on/off switch it was, so the removal ships without losing the filtering
  behaviour built last round.

### Changed — third review round (Edit Roster drawer)

All four items land in the drawer's employee rows.

- **Each modifier's state now sits under its own checkbox** (feedback 2). The
  row's checkboxes became a three-column grid — Extend / Standby / Absence — and
  the detail belonging to each one is rendered directly beneath it: the
  extension reads `4h · <reason>` under Extend, and "Standby from Rule" plus the
  standby reason sit under Standby. Previously both were pooled into a shared
  `Extension: … Standby: …` line at the end of the row, which meant reading the
  label to work out which checkbox a value belonged to.
- **The extension detail is grouped with the Extend checkbox** (feedback 6),
  which is the same move as above seen from the other side: the `Extend 4h` tag
  that used to trail the shift picker is gone, so the hours and the reason are
  in one place rather than split across the row.
- **The Absence tag moved next to the employee name** (feedback 5). It used to
  sit beside the shift selector, where it read as a property of the shift.
  Absence is a property of the person for that day, so it now reads with the
  name. Marking someone absent also disables their Extend and Standby
  checkboxes — an absent employee is not covering a shift, so they cannot be
  extended or held on standby either.
- **Re-ticking rule-assigned standby no longer asks for a reason** (feedback 5).
  Unticking Standby for an employee the roster rule puts on standby and then
  ticking it again used to open the reason modal, as if it were a manual
  assignment. It now restores the rule's standby directly; only standby the user
  is genuinely adding by hand goes through the modal.

### Removed

- **Placeholder text in the Extend and Standby modals** (feedback 3). Both
  fields already carry a label and a required marker, and the placeholders
  ("Why is this employee on standby?", "Why is this shift being extended?",
  "e.g. 2") only restated them. The screenshot marked the standby one; the
  Extend modal's two were removed with it so the pair stays consistent.

### Changed — second review round

- **Public holidays now override No Roster too** (feedback 5). Employees with no
  roster rule used to keep a No Roster bar on a holiday; they now read Off Day
  like everyone else, so 17 Aug went from `Standby (2) · Off Day (6) ·
  No Roster (2)` to `Standby (2) · Off Day (8)`. This puts the holiday check
  ahead of the No Roster check, the reverse of MOVE-3608's priority table —
  nobody is working on a public holiday, rostered or not.
- **The shift picker carries real contrast** (feedback 7). AntD's Segmented
  rendered the selected option as a barely-distinguishable white tile, which lost
  next to the bright blue Standby checkbox. Replaced with a small custom control
  whose selected option is a solid blue fill. Available as **Variant 4** in the
  switcher, with the original look kept as "Subtle".
- **On Leave staff can sit in the main list** (feedback 1) with their shift shown
  but disabled and an On Leave tag, so ops can see which shift the person was
  meant to cover. Available as **Variant 5**, with the original separate
  view-only section kept as "Separate section". `resolveShiftIgnoringLeave`
  derives the underlying shift by re-running the normal rules with that
  employee's leave removed, rather than duplicating the priority chain.

### Removed

- The edit-mode helper line above the calendar.

### Added — MOVE-3769 Edit Roster Calendar Drawer

The drawer spec was split out of MOVE-3658 into its own ticket on 12 Aug and
grew considerably.

- **NA is now a shift option.** Weekdays offer AM/PM/NA, weekends AM/Off Day/NA.
  NA is an explicit "no roster rule applies" pick, distinct from an employee
  simply having no pattern, so `RosterOverride.shift` widened to a new
  `ShiftSelection` type.
- **Extend checkbox.** Ticking it opens a modal asking for the number of hours
  and a reason, both required; the box only turns on once they are saved, so
  cancelling leaves it untouched. Extend is independent of the shift — an
  employee can hold Shift + Extend + Standby.
- **Standby now captures a reason.** Ticking Standby by hand opens a modal
  requiring a reason, shown next to the checkbox afterwards and cleared when
  unticked. Standby that comes from the roster rule does not go through the
  modal.
- **"Standby from Rule" indicator**, shown for employees the rule puts on
  standby and deliberately kept visible even after the user unticks the box.
- **Absence checkbox.** The employee keeps their shift, but the shift control
  locks and an Absence tag appears beside it; unticking restores editing.

### Changed

- Group counts exclude employees marked Absent (MOVE-3608 §2.2). They keep a
  shift in the drawer but are not covering it, so counting them overstated the
  day's coverage. Roster 3.0's coverage strip follows the same rule.
- The details card shows the reason where one was captured — extension reason in
  shift groups, standby reason in the Standby group (MOVE-3659 §1). `DayGroup`
  now carries `members` (employee + reason) rather than a bare employee list.

### Changed — Roster 4.0 aligned with the 11 Aug ticket rewrite

MOVE-3608, MOVE-3658, MOVE-3659 and MOVE-3610 were all rewritten on 11 Aug. Two
of the revisions contradicted what was already built.

- **Standby is now an independent assignment** (MOVE-3608). It previously pulled
  an employee out of their shift group onto the Standby bar. The ticket now
  states that adding or removing standby must not change the AM/PM/Off Day
  assignment and that an employee can hold both, so grouping is additive: an
  employee rostered AM and put on standby appears in `AM (n)` *and*
  `Standby (n)`. On Leave stays exclusive. Because the ticket also says
  employees on leave cannot be assigned standby, `resolveDailyStatus` now clears
  the flag on leave rather than leaving it to each caller.
- **Off Day is no longer assignable on a weekday** (MOVE-3658 §3). The edit
  drawer offers AM/PM on weekdays and AM/Off Day on weekends via a shared
  `shiftOptionsForDay` helper. The Create/Edit Roster Rule week grid follows:
  weekdays cycle `AM → PM → AM` (MOVE-3610), with an existing weekday Off Day
  resolving back to AM so older data is never stuck outside the cycle.
- **The edit drawer has its own Save/Cancel** (MOVE-3658 §3). Changes are staged
  in the drawer and only reach the session draft on drawer Save; Cancel or
  closing discards that day. The page-level Save/Cancel still commits or
  discards the whole session across every edited day.
- **Public holidays lock shift editing** (MOVE-3658, revised 15:02). On a public
  holiday the shift control is disabled with Off Day selected, while the standby
  checkbox stays live and does not affect the Off Day assignment. A banner
  explains the state so the disabled control does not read as a bug.
- **Employees are listed A–Z by name** in the details card (MOVE-3659 §2) and the
  edit drawer (MOVE-3658 §3), replacing the status-then-name ordering the
  rewritten tickets no longer ask for.

### Added

- Hover feedback on the roster bars in each Roster 4.0 day cell, on request.
  Each group darkens one step on the same AntD colour ramp, so a hovered bar
  reads as the same status rather than a different one. "No Roster" is
  transparent and has nothing to darken, so it fills in with a light grey and
  its dashed border deepens instead. The bar whose details card is open stays
  darkened, which doubles as a pointer back to the anchor. Bars do not react in
  edit mode, where the day cell — not the bar — is the click target.

### Changed

- The Off Day group reads **"Off Day"** rather than "Off", in the calendar bars,
  the legend, the Manage Roster rule cards and the Create/Edit Roster Rule week
  grid. The rule card's day cell widened from 44px to 52px so the longer label
  still fits on one line.

### Removed

- The "Click a bar to see which staff are in it…" helper line above the Roster
  4.0 calendar, on request. The edit-mode helper line stays, since that mode's
  interaction is not self-evident.
- The `"No Roster" = joined, no roster set` subtext from the Roster 4.0 legend.
- The leave type/timing tooltip on the On Leave chips in the Edit Roster drawer.
  Operations hours differ from the rest of the company, so someone on leave is
  effectively unavailable regardless of a half-day marker, and surfacing the
  timing invited the wrong inference.
- The "… — click to cycle" tooltip on the Create/Edit Roster Rule week grid.
- The "Hide/Show … from the calendar" tooltip on the legend chips. The chips
  still filter; the greyed-out, struck-through state already says which groups
  are hidden.

### Fixed

- The floating variant switcher covered the edit drawer's Save button. It now
  sits below AntD's drawer/modal layer (z-index 900 vs 1000).

### Added — floating calendar variant switcher (Roster 4.0)

A draggable, hideable demo panel, following the same pattern as
`notification/StatusSwitcher.tsx`. Not a PRD feature.

- **Variant 1 — calendar style**, four densities. Measured at a 1000px viewport:
  Comfortable renders a 1118px page (scrolls), Compact (84px cells) and Chips
  (62px cells) both land at 1000px and fit without scrolling, Detailed (180px)
  trades height for showing staff names inline.
- **Variant 2 — freeze the Mon–Sun header row**, or let it scroll with the grid.
- **Variant 3 — legend chips as filters**: clicking one hides that group from
  every day cell. The toggle turns the behaviour off so the chips read as a
  plain legend.

In Chips style the bar labels shorten to initial + count (`S2`, `A3`, `NR3`);
the full label would not fit on one line and would force the cell wider,
defeating the density the style exists for. Full names remain on hover.

---

## [0.2.0] — 2026-08-07

Roster module release. Adds an Operations section to the sidebar implementing
epic **MOVE-3429 (WLA: HR - Roster)**.

### Added

- **Roster Calendar 4.0** (`Roster4Page.tsx`) — conventional month grid,
  Monday–Sunday, greyed adjacent-month days, today highlighted, roster
  information as grouped bars `Group (n)` for On Leave / AM / PM / Off Day /
  No Roster / Standby, public holiday indicator, 12-month forward navigation,
  legend. As of the 11 Aug rewrite this is the variant that matches the PRD.
- **Roster Highlights** (MOVE-3607) — two badges over a rolling 60-day window
  from today: days with no standby coverage, and days with no AM/PM shift
  assigned. Rendered as compact pills on the title row that also filter the
  calendar to their affected days.
- **Manage Roster drawer** (MOVE-3609) — Current/Upcoming tabs, rule cards with
  effective range, patterns, weekly grids, standby and assignees. Ended rules
  hidden. Per-tab empty states.
- **Create / Edit Roster Rule** (MOVE-3610 / MOVE-3611) — one modal for both.
  Effective Date defaults to the day after the latest rule's end and pre-fills
  the previous rule's patterns; one employee per pattern per rule; a Current
  rule exposes only its End Date and hides Add/Remove Pattern. Overlapping
  periods rejected.
- **Delete Roster Rule** (MOVE-3705) — Upcoming rules only, behind a
  confirmation.
- **Edit Roster mode** (MOVE-3658) — current and future months only, past months
  disabled with a payroll tooltip, month navigation locked while editing, pick a
  day to edit it in a drawer, session-level Save/Cancel.
- **View Details Card** (MOVE-3659) — clicking a roster bar opens a view-only
  popover anchored to it, listing the staff in that group.
- **Roster Calendar** (`RosterPage.tsx`) and **Roster 3.0** (`Roster3Page.tsx`)
  — earlier matrix-layout explorations (employees as rows, dates as columns),
  kept side by side per the repo's original/2.0 convention. Roster 3.0 adds a
  per-day AM/PM headcount strip, status-grouped rows and filters.

### Changed — 7 Aug review feedback (Xing Yun Lee / Daniel Roy)

- Legend moved above the calendar, restyled after the Operations Calendar chip
  row.
- Day cells switched from small count chips to stacked bars `Group (n)`.
- **Coverage Gap removed entirely** — no longer a product concept, so it was
  dropped from the shared logic and all three variants, not just the calendar.
  Roster 3.0 lost its coverage-gaps filter toggle as a consequence.
- Public holidays read light green instead of red; a holiday is not an error
  state.
- Highlights realigned to the title row and made clickable filters.
- Clicking a bar opens a details card anchored to it rather than a drawer; the
  drawer became the edit-mode surface.

### Notes on the domain model

Follows the PRD's vocabulary: a **Roster Rule** owns an effective period and
repeat cycle and contains **Patterns**, each with its own weekly grids, per-week
standby flag and assigned employees. Rules may not overlap. There is no backend,
so mutations edit the shared mock arrays in place, consistent with the rest of
this repo.

---

## Open items

Tracked here so they do not get lost between sessions.

| Item | Status |
|---|---|
| Mobile consistency (11 Nov): Inter in Bus Booking headings/labels and 42dot Sans in Driver Apply Leave balance card (Integral = Roboto); hand-built Return-trip toggle and quantity stepper (Integral `◈ Toggle / Base`, `Quantity Field / Normal` exist, import timed out); 2.1 "Trip 1" hidden; 3.1 "Estimated price" wording | Open — user to decide (screenshots sent) |
| Figma version history: older restore points still say "(Claude, …)" in Figma. The API cannot rename them; the user renames them by hand to `Before … (<date>)` | Open — user |
| Bus Booking (MOVE-4581): the ticket's Trip Summary table and AC still give pick-up and drop-off their own add-ons. The PM comment (10 Nov) asked for one separate Add-ons field, and Figma follows the comment. Also not designed yet from the 3 Nov edits: the Refund Policy link + overlay, and the offline banner | Open — ask the PM to update the ticket; design Refund Policy / offline banner on request |
| Bus Booking (MOVE-4569 / 4582): sales address is sales@westpointbus.com in MOVE-4569 but sales@westpointbus.com.sg in MOVE-4582; MOVE-4569 AC says "Fill in Booking Form" while its table says "Submit Booking Form"; MOVE-4582 AC asks for bus size but its email layout has no field (Figma adds a Bus size row) | Open — ask the PM (see `BUS_BOOKING_KNOWLEDGE.md`) |
| **Public Holiday vs On Leave precedence** — MOVE-3608 carries an unresolved PM note: *"Should be PH over on leave cause it was their rest day hmm"*. Current behaviour keeps **On Leave winning**, per priority 1 as still written. | Awaiting PM decision |
| **Roster Calendar and Roster 3.0 are off-spec** — MOVE-3608 no longer describes a matrix layout at all, and both still use the bulk-select edit model MOVE-3658 replaced. | Awaiting a call on whether to retire them |
| **MOVE-3660 [Payroll] Standby Calculation** — ticket has no description. | Not implemented |
| **MOVE-3759 Design - Roster** — placeholder with no description, attachments, links or comments. | Nothing to build from |
| **"No Roster" vs "Not Assigned"** — resolved by the 18 Aug review: Off Day is removed and both states collapse into Not Assigned. | Resolved |
| **Highlight pill wording is inverted** | Resolved 19 Aug — the spec table confirmed the swap; now "unassigned standby" and "unassigned shift". |
| **MOVE-3608 internal inconsistency** — the AC still says "3 leading and trailing read-only dates", "scrolled into view" and "employee ordering follows the defined employee status sequence", all leftovers from the matrix version the body no longer describes. Implementation follows the body. | Worth raising with the PM |

---

## Earlier history

Changes before the Roster module (Customer Contracts, Invoice, Customer
Notification, Live Tracking) predate this changelog. See `git log` and
`DEVELOPER_GUIDE.md` for the structural picture, and `CLAUDE_SESSION_CONTEXT.md`
for the PRD-derived business rules of those modules.

- 2026-12-22 Typography = UAT: body/AntD fontFamily now `"Helvetica Neue", Helvetica, Arial, sans-serif` (src/theme.ts, src/index.css; Storybook shares theme.ts). Quotation title 32->30px. Measured 1440x1024: titles 30px x266 y111 on Staff/Customer/Fleet/Trips/Quotation/Leave; rows Staff 78, Customer 72, Fleet 78, Trips 77 (was 93), Quotation 70, Leave 75 (UAT 71 — content-driven, not forced). Open: tables inside padded cards on Staff/Customer/Fleet/Trips/Leave sit at x282 w1126 vs UAT x266 w1158 (per-module layout, not changed). Smoke 29 modules 0 errors.

- 22 Dec 2026 — Trips E1–E4: new `ScheduleSection` (cycle grid, curated next/blackout, precise page link) replaces the old schedule blocks; E1/E4 week strips removed. User feedback "Schedule masih sangat jelek". Rationale in designs registry + TRIPS_KNOWLEDGE "Schedule section redesign".

- 22 Dec 2026 · C1–C7 own detail pages (drawerux4 CPage): same StoryHeader (page mode, tinted band), same chips, same Body in page mode, so section order, devices (cycle grid, problem lines, next-changes, next-run card, week strip x2, ticket, status band, C5 two columns) and labels match the drawer; page adds all periods incl. Passed with grids, all Blackout Days, Public Holiday, drivers with plate/fleet owner/phone, Route Details, Future Edits, Additional Information + View Change History; empty fields '-'. Roast fixes: problem lines untinted in C (icon + text + link), drivers chip added to C1 and C6, C5 future-edit note one line with ellipsis. E1–E4 pages already share Sections() with their drawers (same order); unchanged. Test: scratchpad dx/px.mjs (44 flows, 0 fails).

- 22 Dec 2026 — Trips: Drawer v5 "ATOM deep" A1 Descriptions, A2 Timeline, A3 Statistics, A4 Day list (drawer + aligned page each), from user feedback rejecting C7's red-bordered tinted band; problems now shown as Badge status/dots and Timeline dot colour. Page design switcher collapsed to a pill by default so it no longer covers content. Judgment call: A3 Progress = route pax vs capacity (derived).
