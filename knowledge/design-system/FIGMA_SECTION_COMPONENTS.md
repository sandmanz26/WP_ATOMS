# Section components in Figma, file "Untitled" (31 Dec 2026)

User: a page of its own with the section components of the drawers and of the details pages (with their tables); only what is agreed and in use in the app, not the options of the design panel; "bukan semua section terus dibikin jadi 1 component atau masing masing section dibuat component tapi harus ada grouping juga".

File `p1VutRj3s8FIbt2oJ7r7C8`, page "Section components" `32:39814`. Source: the app, `style=default`. Restore point "Before section components page (31 Dec 2026)"; finished version "Section components grouped (31 Dec 2026)". This page replaces the parts sections named in the module notes of 30 Dec (`12:2`, `23:54845`, `24:54859`, `24:54894`, `29:107867`, `29:107868` are gone); masters that were moved keep their node id, names changed.

## Pages (31 Dec 2026, later the same day)

User asked for: a tidy component page with documentation for designers; a page for developers and product managers with the section variations, not per module, including changed components (table, highlight, pagination), with an Implementation section per module; and a page with full screens.

| Page | Id | What is on it |
|---|---|---|
| Screen | `0:1` | All screens and states per module, as before |
| Full screens | `56:765859` | One section `56:765860`: per module listing, drawer open and details page at 1440; the listing stands behind the drawer |
| Section variations | `56:747801` | Tiles with a code (N, H, F, T, L, S, A, B, R + number), when to use, used in. Section "Implementation" `56:760107`: Trips, Incidents, Customer Contract, Fleet with the codes they use |
| Components | `56:744284` | All main components in 12 groups, one documentation card each (use, do not, properties, variants with names, link to the guideline sheet), index "Start here", "Guidelines" `33:164682` below |

- Restore point "Before component, variation and full screen pages (31 Dec 2026)", finished version "Components, variations and full screens (31 Dec 2026)".
- The page "Section components" `32:39814` and the sections `32:39815`, `32:39816`, `32:39817`, `18:14164`, `19:14177` are gone. Masters kept their ids.
- **Listings of the other modules (31 Dec 2026, later):** page Screen has sections Incidents listing `57:785698` (Normal `57:785704`, Scrolled `57:786220`), Customer Contract listing `57:786740` (`57:786959`, `57:787456`), Fleet listing `57:787953` (`57:787959`, `57:788469`). No component per module: `Listing / Listing Table` View=Custom has the slots Header Cells and Rows, `Listing / Row` View=Custom has the slot Cells, `Listing / Highlight Cards` has the slot Cards, `Listing / Cell` has Small Text, Small Two Lines (12 px) and Status Tag (COMPASS tag), `Listing / Header Cell` has Show Help, `Listing / Pagination` has First of 2 and One Page, `Listing / Highlight Card` has more Share steps, `Listing / Toolbar` has Date Label, Show Download and Show Second Button. The page body of these three is a frame with Highlight Cards, Toolbar Area and Listing Table, not a Listing Body: rows cannot be filled in a table nested in it without the bridge timing out. Filter popover, No data and hover are drawn for Trips only.
- **Listing colours follow `LOCKED` in the app:** header gray-2, line gray-4, header text gray-10, text gray-13, second line gray-9 (was blue-1).
- Renamed: Key Fact and Inline Fact are `Header / …`, Price Line is `Field / Price Line`; `Trips / …` and the local listing parts are `Listing / …`; Nav Item is `App / Menu Item`; the calendar icon is `App / Calendar Icon`.
- Doc helpers: `Doc / Property` `56:744285` (property row) and `Doc / Variation` `56:747802` (variation tile), both in the section Guidelines.
- A new or changed variation: update the component card, the guideline sheet, the tile and Implementation.
- **A tile shows every condition that changes what is visible (user, 31 Dec 2026).** Read the conditions in the app code (button or not, extra column, tag, one or many, missing data). Normal case first with the Implementation data, then each case as a `Guide / State` `33:167855` (label, one line that says when, example) inside the tile's slot, in rows named `Cases`. Skip a case another tile shows and name its code. Most states can be cloned from the guideline sheets. After growing a tile: section height = Variations + 60, and Implementation 200 below the tallest section (now y 6154).
- A section cloned from a screen is set to Fill and collapses in a hugging slot: set it to Fixed and give it its width (drawer 568, page 764).
- Route panel: header 115 high, 56 when scrolled; stop rows 50 high, the last one 38; section Route Details 357, with two stops 303, both with the button.
- The Contract page header has Edit as a menu, as in the app (was a plain button in the example).

## Grouping rule (atomic, 31 Dec 2026)

User: "gunakan prinsip jangan per modul beda component tapi gunakan konsep atomic flexible, sehingga walaupu nanti beda module beda value beda text beda jumlah itu masih tetap aman".

- One generic set for all modules. Another module, value, text or number of items never needs a new component: use text properties, Show properties and slots (add, remove, reorder children in the instance).
- A separate component only when the anatomy exists nowhere else (schedule, timeline, route).
- A module only has a section order (`Stack / ...`) with a Show property per section, in Module examples.
- Restore point "Before atomic structure (31 Dec 2026)", finished version "Atomic components (31 Dec 2026)". Old per-module masters were deleted once unused.
- Sections: see Pages above.

## Generic components
| Group | Name | Id | Purpose | Properties | Replaced |
|---|---|---|---|---|---|
| Container | Section Card | 23:54846 | White card of every section | Content slot, Actions slot, Title, Action, Show Action, Show Actions, Show Header | about 38 per-module section wrappers (Trip Details, Basic Information ×3, Penalties, Equipment, Trip Schedule, Expiry Dates, Future Edits, Other Charges, Taxi Claims ...) |
| Container | Drawer Shell | 23:54855 | Drawer 600 wide | Header slot, Body slot | kept |
| Header | Drawer Header | 13:4690 | Header of every drawer | Title, Tags slot, Sub Line + Show, Small Line + Show | Header Trip, Incident 24:57114, Contract 26:64805, Fleet 30:108887 |
| Header | Page Header | 45:634298 | Header of every details page | Title, Tags slot, Facts slot, Sub Line + Show, Show Facts | set 32:94673 (6 module variants) |
| Header | Scrolled Header | 45:632334 | Header after scrolling | Place Drawer/Details page, Title, Tags slot, Facts slot | 24:57252, 26:79137, 19:14367 |
| Header | Key Facts | 26:64806 | Row of key facts | Facts slot | 28:89039, 24:56950, 30:108779, wrapper 26:79197 |
| Field | Key Fact | 54:658372 (One line 25:63249) | One key fact | Label, Value, Show Hint, Text One line/Wraps | was 25:63249; Wraps is new |
| Field | Field Pair | 13:4615 | Label and value | Label, Value, Sub Line + Show, Long Text, Type Text/Link/Person/Attention/Note/Flag/Expiry/Empty/Long Text | Full Text 24:55597 |
| Field | Field Row | 29:107985 | Row of 2, 3 or 4 fields | Columns, Place First/Middle/Last/Alone, Show Field 2, 3, 4, Show Field 2 (Alone) | Three Fields 24:55575, Two People 24:55588 |
| Field | Inline Fact | 45:638201 | Short fact, scrolled header | Label, Value, Show Label, Show Hint | new |
| Information | Price Line | 32:105594 | Line of a price summary | Label, Value, Type Line/Line after rule/Total | kept |
| Table | Table | 45:249208 | Frame of any table | Rows slot, Show Show More | all per-module tables |
| Table | Row | 32:75365 | Header, row, last row | Type, Cells slot, Fixed Cells slot, Show Fixed Cells | about 40 module row variants, Header Row set 32:75236 |
| Table | Header Cell | 32:72501 | Cell of the header | Align | kept |
| Table | Cell | 32:72544 | Cell of a row | Type (20), Text, Sub Text + Show, Icon | kept |
| Table | Show More | 32:79327 | Rest of a long table | none | kept |
| Notes | Alert Card | 32:93137 | 1 to 6 alerts | Type Card/Line, Show Alert 2 to 6 | One, Two, Three |
| Notes | Alert Row | 32:93116 | One alert | Tone, Link, Show Link | kept |
| Notes | Note Row | 45:638828 | Long text, label on the left | Label, Text, Width Wide/Narrow | 13:4631 and 19:14666 (now variants) |
| Actions | Split Button | 25:62968 | Edit and more actions | Edit, State | kept |
| Actions | Menu | 50:645077 | Any number of items | Items slot | More Menu 32:87281 (13), Edit Menu 25:63248 (3) |
| Dialog | Dialog | 30:117874 | Any dialog | Type Action/Danger/Message | per-module dialogs |
| Dialog | Dialog Content | 30:117749 | Text and reason field | Type Reason/Message, Line 1 to 3, Show Line 2, 3, Reason Label | same |
| Record | Additional Information | 32:75531 | Who created and changed | Layout, Content | kept |
| Files | File Row | 32:105936 | One file | Name, File Name | kept |
| Footer | Footer Line | 25:63351 | Names what is missing | Not Filled In + Show, Also On Details Page + Show | kept |

## Own anatomy (kept separate; parts no other section has)
| Group | Name | Id |
|---|---|---|
| Schedule, drawer | Schedule Card / Driver Row / No Driver Row / Blackout Days / Blackout Row | 13:4820 / 13:4662 / 13:4667 / 28:88884 / 13:4640 |
| Schedule, page | Schedule Section / Schedule Tabs / Blackout Card / Calendar Day / Schedule Preview Content / Timeline Event | 28:89434 / 19:14943 / 19:14233 / 19:14689 / 23:52447 / 32:105728 |
| Route | Route Details / Route Card / Stop Row / Route Panel | 28:89448 / 19:14308 / 32:100328 / set 67:808850 (`Scrolled=No` 32:100329, `Scrolled=Yes` 67:808750) |

New: Route Card Show Start Details, Show End Details; Stop Row Show Details. The words Start and End are gone.

## Module examples
Section order (components, content composition only, a Show property per section):
- Drawer: Trip 28:91199, Incident 26:83968, Contract 26:65364, Fleet 30:108907
- Details page: Trip 28:90970, Fleet 30:121044, Contract 32:147206, Incident 32:148270 (the last two have no live instance)
Plain instances of the generic parts: Drawer Header ×4, Key Facts ×4, Page Header ×4, Menu ×16, Dialog ×3.

## Same part in the app and in Figma (by name and purpose, not audited)

App `detailmix/`: Head = Drawer Header / Page Header, UnderRows = Key Facts, Sec = Section Card, Fields = Field Row, Issues = Alert Card, Record = Additional Information, Stack = section order.

## Guidelines, section `33:164682`

User: "kamu harus buat component guideline untuk setiap section. misal empty data seperti apa, kemudian padding size dll nya harus jelas". One sheet per section, blocks in a fixed order: purpose, anatomy, size and spacing (measured marks and a table with token names), states (normal, empty, some empty, long, many, statuses), content, do and avoid. The sheet Basics holds what every section shares; others only say what is special. A sheet covers drawer and page.

| Group | Sheets |
|---|---|
| Basics and header | Basics `33:196593`, Header `33:197892`, Key facts `33:198835` |
| Information | Basic Information `33:200356`, Specifications and Financial Data `33:201625`, Penalties `33:202419`, Incident Details `33:203276` |
| Customer Contract | Customer Details and Payment Details `33:204276`, Price Summary `33:205104`, Discount and Surcharge `33:205509`, Voided card `33:205761` |
| Notes, record, equipment | Notes for the driver `33:206072`, Alerts `33:206478`, Additional Information `33:207132`, In-Vehicle Equipment `33:214082` |
| Actions | Actions `33:217607`, Footer line `33:218070`, Dialog `33:218465` |
| Tables | Table (general) `33:209570`, Contract Trips `33:221852`, Other Charges `33:224201`, Price Change History `33:225119`, Future Edits `33:226039`, Taxi Claims `33:235831`, Expiry Dates `33:228246`, Images & Documents `33:229697`, Category and Offence Details `33:234930` |
| Schedule and route | Schedule `33:236978`, Blackout Days `33:237995`, Schedule Preview `33:238736`, Route Details `33:239726` |

Template: Sheet `33:167871`, Marker `33:167843`, Measure `33:167846`, Spec Row `33:167851`, State `33:167855`, Do / Avoid `33:167865`. Numbers are measured from the masters and checked against the app (`style=default`). **When a component or the Default changes, change its sheet too.** Finished version "Table rows shared and guidelines (31 Dec 2026)".

## Open

- To decide by product: what an incident without an offence shows; the words "Not in place" and "Not filled in" for equipment; the look of the Pending section; a maximum length for reasons.
- Date and time, empty wording, counts, links and button size are the same everywhere since 31 Dec 2026 (`CONSISTENCY_SCAN.md`). Still different in the app: "$ 1,200.00" in Customer Contract and "$536,200.00" in Fleet and Incident; "Final Actions" in the Incident drawer and "Action(s) Taken" on the page; Taxi Claims amounts stand left, all others right. The sheets describe the app as it is.
- Not compared with the app: equipment state "One not in place". Fleet menu "suspended" comes from the code, no sample has it. Bold in Figma is weight 600 in the app.

- The Pending section of the Fleet page was taken out of the components: it is not in the Default and its look is not chosen. Frame `30:125935` now equals "Checks pending"; the old one is in the restore point.
- Contract drawer frame "All trips shown" `26:69061` equals Normal: the app no longer has that line.
- Customer Contract and Incident details pages have components, no full page frames yet.
- Fleet page "A lot of data" `30:123316`: one fleet owner instead of six, no "Show 1 more" under the alerts, only one of two reasons.
- `#ad4e00` and `#8c8c8c` (stop dot) are plain values. Page Header for a closed incident shares its number with the open one.
- Not compared with the app: Incident drawer scrolled, closed-incident menu, long text with notes open; the four small Trips page headers.
- Atomic structure: Key Fact must be set to "Wraps" by hand for a long value. Route Details and Schedule Section keep their own title row instead of Section Card's. The Contract and Incident page bodies have no live instance. About 29 of 91 screens match in text and position but not pixel for pixel; not looked at one by one.
- To try in the app: a key fact that wraps, 7 tags in the header, a long title in the scrolled header.

## Color guideline page (31 Dec 2026)

Page `60:796383`: start `61:796404`, Colors we use `61:796423` (was Colors by role; columns ATOM token, Ant Design color, value, use, example), Status and alerts `61:797620`, Palettes `61:796555`, Contrast `61:797334`, Do and do not `61:797440`, page components `60:796384` (Guide / Color Row, Color Step, Contrast Pair). When a color role changes in the app, change the row here too.
`Guide / Color Row` has a slot `Example` (an instance of a real part) and `Guide / Color Head` names the columns. In Palettes "Used" marks a step on our screens (30 of them). Colors without an ATOM token: gray-6, gray-7, gray-8, gray-9, gray-11 (use the Ant color).
COMPASS variables: collection "1. Colors", `Colors/Base/<Hue>/<1-10>` and `Colors/Neutral/...`; all 156 import in about 8 s.
**Done 31 Dec 2026:** listing lines, second line, side navigation and top bar use the app colors (gray-4, gray-9, colorText, colorTextSecondary).

**Icon size:** an Ant icon in the app fills its box, a COMPASS icon has a margin inside. For the same look make the instance 1.143 times the app size (16 px in the app is 18.29 in Figma, 14 is 16). Bold ticks: 0.625 px stroke in the same color. The split button dots are drawn (`Dots`, 3.75 px each), because that library icon is flatter. Listing toolbar: `Size=Compact` `65:800115` for all but Trips.
