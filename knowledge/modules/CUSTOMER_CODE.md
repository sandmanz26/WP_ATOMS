# Customer module (Sales): code build

Built 22 Dec 2026 from the production screenshots `docs/screens/CUS-*.png` (20 images, 1440x921, captured at 100%).
Code: `src/components/customer/` (`index.tsx` ModuleRoot, `CustomerListPage.tsx`, `CustomerDrawer.tsx`,
`CustomerFormPage.tsx`, `customerData.ts`, `customer.css`). Stories: `src/stories/screens/customer/` (one per screenshot).

## Screens and states
| Page | States (screenshot ids) | Story title |
|---|---|---|
| Listing | default CUS-01, filter popover CUS-02, filter dropdown CUS-03 / CUS-03b, filter applied (tag + Clear All + filter dot) CUS-04, empty search CUS-05, after create CUS-13, after edit CUS-18 / CUS-19 | Screens/Customer/Listing |
| Details drawer (600px) | top CUS-14, scrolled bottom CUS-15 | Screens/Customer/Details drawer |
| Create Customer | blank CUS-06, required errors CUS-07 / CUS-08 (scrolled), phone format CUS-09, PIC row filled CUS-10, PIC not added CUS-11, PIC added CUS-12 | Screens/Customer/Create Customer |
| Edit Customer | form CUS-16, duplicate code CUS-17 | Screens/Customer/Edit Customer |

## Behaviour
- Listing: newest update first; sort on Customer Code and PIC Name; search over code, company, PIC names, phone, remarks; Last Updated On range; filter popover with four multi-selects (Company Name, Customer Code, PIC Name, Status); applied filters show as closable tags with "Clear All"; pagination "You are now viewing a-b of n customers", 10/20/50 per page. Row click opens the drawer; drawer Edit opens Edit Customer.
- Form: PIC entry row + "Add PIC" moves it into the PIC list (edit icon loads it back, delete removes). Entry fields are required only while the list is empty.
- Submit: missing required field → field errors + "Please fill in all required fields"; no PIC in list → "At least one PIC must be provided. Please select 'Add PIC'."; SG phone must be 8 digits starting 3/6/8/9 ("Your phone number format is incorrect."); duplicate code → field error + "The customer company code already exists. Please use a different company code.". Create → listing + "Customer created successfully".
- Postal Code Search fills Street Address from a mock lookup (018989, 238839, 529510). "Same as company address" copies the company address to billing. Account Payable is disabled until a Billing Company is picked.

## Assumptions (not visible in the screenshots)
- Tenth customer "Moka" (code, PIC "Mo Ka", +6591234500): only its company name appears, in the filter list.
- Save on edit toasts "Customer updated successfully" (the toast in CUS-18/19 is faded and unreadable). CUS-18 is rendered as the listing before the remarks refresh.
- Tooltip texts on the (i)/(?) icons, "No address found for this postal code", "The email format is incorrect.", "Please select a role", the PIC role options (Main, Secondary, Finance, Operations), billing companies, accounts and PayNow types, the GST Registration Number input shown when "Registered" is picked.
- Cancel and Return to Listing go back without a confirm dialog.
- No full details page, Actions menu, status change or change history: none appear in the 20 screenshots, so none were built.

## Differences left
- Shell: our AppLayout (sidebar, no top bar, 13px breadcrumb, 28px title, 32px page padding) instead of production's top bar, 16px padding and 30px title, so content is ~55px higher and 32px narrower; table columns and form columns shrink accordingly (form columns ~351px vs 361px).
- Breadcrumb "Customer" is plain text (AppLayout breadcrumbs are not links).
- Filter popover arrow is AntD's default; production's sits a little further right.
- Phone with error: AntD colours the whole input text red, production only the "+65" prefix.

> Screen stories removed (user, 22 Dec 2026: screens live in the app only, Storybook is for components). Any story ids above no longer exist; the module's `initial` prop stays for direct opening of a state.

## Customer Contract: drawer and page mix and match (23 Dec 2026, not committed)
User asked for the Trips drawer and details-page mix and match here too. The UAT look stays the default; a style shows only after it is picked in the Design panel.

- Code: `src/components/contracts/conmix/` (`view.ts` data rules, `mix.ts` parts and presets, `parts.tsx`, `DrawerMix.tsx`, `PageMix.tsx`) on the shared kit `src/components/detailmix/`. Store `contracts.drawer.mix`.
- **One style for drawer and page (23 Dec 2026, user).** The page is a version (v1 to v6) of the drawer's style: `LINK` in `mix.ts`, store `contracts.page.version`. v1 info on right, v2 bento, v3 info on left, v4 halves, v5 bento with floating facts, v6 two header cards. Picking a style on either surface turns both on; Default returns both to UAT.
- **UX audit (23 Dec 2026), basis of every option.** Default problems: when the contract ends has to be worked out; the same start time and days on every trip; Other Charges without amounts, second page easy to miss; who to call is missing in the drawer; on the page, the full month total is small and far right and Price Change History is not newest first. Answers per option: `conmix/audit.ts`.
- 23 Dec 2026: the look is one theme for all modules, the content is this module's own; see TRIPS_KNOWLEDGE "Theme and Customize".
- Style names were made the same in every module on 23 Dec 2026 (`detailmix/styles.ts`): Calm, Sky cards, Airy, Blue, Numbers, Grey top, Soft, Story, Inset, Side titles, Tiles, Grouped, Ticket, Outline, Lean, Two up, Classic. Old names in older sections map through `OLD_NAMES`.
- Data rules: values all trips share are said once ("All trips"); time left in days up to 60, then months, and left out when it would contradict the status; "Show N more" never hides a single item; a billing company equal to the company reads "Same as Company Name"; empty fields named once under Additional Information; void On, By and Reason near the top.
- Decided (user, 23 Dec 2026): the page always shows the calculated Price Summary like UAT, $ 0.00 included; the drawer shows the contract's Price, as in UAT.
- Limits: no column sorting in the mix trips table; up to about 150 px empty in the info-column layouts on short contracts. Not checked: a contract without any trip or charge.

### UAT page versus our looks (24 Dec 2026)
- `style=uat` is our copy of the UAT contract page: Price Summary is a box of its own beside Basic Information (Sub-total, Discount, Surcharge, GST, total), not in the header. Trips table columns (user's UAT screenshot, 29 Dec 2026): Trip Type, Start Date, End Date, Start Time, Capacity, Active Days, Trip Description, Trip Price, Trip Status, Actions; Trips and Other Charges show their sum beside the title.
- Decided (user, 24 Dec 2026): do not open the live UAT contract page to compare; our copy (`style=uat`) is the reference. Do not ask again. Whether contracts there have a description or price per trip is not confirmed; the looks show both when filled in.


## Contract Period line (24 Dec 2026)

User, about "Price beside line": "konsep line bagus tapi ada yang missing yaitu bulan sekarang nya ... orang mengira itu adalah harga". `contracts/conmix/period.tsx`.

- Every period line marks this month ("Now: Apr 2027") and is titled Contract Period, also in headline Price 4 and in Period "Progress line". A new line needs both.
- Five more looks in `below`: Start, now, end; Month boxes; Month dots; Passed and left; Period in own row. The price stands apart, behind a divider.
- Month boxes and dots show at most 14; a longer contract gets 2, 3, 6 or 12 months in one.
- Without an end date, or when the contract is not running, all of them show the dates as text.
- "Now" follows `NOW` in `contractStore.ts` (24 Apr 2027, sample data), not the computer's date.
- Samples: "5-year contract", "Ends in 5 days".

## Price below the header (24 Dec 2026)

User, about Price 4: "saya suka ini tapi kalau kita taruh di header nanti bisa jadi tidak konsisten, km harus siapkan beberapa variasi untuk yang di taruh di under header itu". `contracts/conmix/belowprice.tsx`, part `below`: Progress line, Price beside line, Line as edge, Months, Ring, Three columns, One line, Card, Two cards, Floating card.

- With one of them on, a headline that shows price or period goes back to the contract number. The facts of the theme's row (Booking Type, Customer Code) follow under the price.
- No price: only the period. Not running or no end date: dates as text, no line. With a Bento on the page the price stays in this row and Price Summary is left out.
- One line shows the time left, not the two dates.

## Trips as a table (24 Dec 2026)

User, about Numbers first: "bagian ini saya rasa tambahkan opsi untuk table ya". `TripTable` in `contracts/conmix/tripviews.tsx`: Numbers and table, Table with type below name, by start time, by trip type, with active days. Columns nobody fills are left out; what all trips share stands above. Colours and lines follow the theme's "Tables inside". A page with one trip shows labels and values instead of a table.

## Amounts keep one look (24 Dec 2026)

User: "untuk angka harusnya tetap menggunakan ss 1", about the row Trips, Other Charges, Sub-total, Discount, Surcharge, GST with lines between. `BuildUp` in `contracts/conmix/parts.tsx` is that row: in the header, below it and in Bento 1, 5 and 6. Do not make other boxes for these amounts. Bento 2, 3 and 4 use a list because the column is narrow.

## Below the header and extra chips (24 Dec 2026)

User: "option khusus customer contract agar bisa mengatur berapa jumlah item yang muncul di bawah header ... additional tag / chip ... kalau tidak tampil bisa masuk ke basic information".

- Customize, "Below the header": 0 to 4 items; each item is Automatic or one of Contract Period, Price, Price Type, Booking Type, Customer Code, Contract Group. Picking data that stands in another item swaps the two. One choice for drawer and page; on the page Price Type takes the place of Price, whose total is in Price Summary.
- "Extra chips" beside the status: Booking Type, Price Type, Contract Group, Customer Code. Neutral tag, long text is cut off with the full text on hover.
- A fact shows once: chip, item, or Basic Information. What the headline already says is greyed out (`tellsOf`). Empty data gives no chip and no item.
- The rest goes to Basic Information with "Details section" in the theme; with other key facts looks it stays in the header, and the panel says so.
- Removed from the drawer: By trip type, Cards, One line each. Old links get the suggested look. The page keeps them; its trips look follows the drawer until one is picked there.

## Text beside the section titles (24 Dec 2026)

User: "harusnya ada variant apakah mau ada semacam text kecil di pojok kanan atas tidak" (Trips and Other Charges). Two rows in Customize, right below Trips and Charges: `tripsNote` (Number per type, Number, None) and `chargesNote` (Number and total, Number, Total, None). `tripsExtra` / `chargesExtra` in `conmix/parts.tsx`. Default unchanged. The page follows the drawer until its own choice; "Number and total" starts as Number there, because Price Summary has the total. None also takes away the amount beside the title in the page bento looks.

## Default design (24 Dec 2026)

User pasted a configuration: "simpan ini untuk customer contract default". It belongs to style "Sky cards", which is the default style, so it is also what that style shows.

- Drawer: Basic Information, Trips, Additional Information. Other Charges and Customer Details are off (`SECTIONS` `start`); "Also on the details page" names them. The page keeps all its sections.
- Trips and Charges as tables, also side by side (`fit` leaves this style alone); no text beside Trips. Two items below the header, drawer and page (`start` in `defineHead`).
- The pasted theme had "Tables inside: Soft card". The theme is for all modules, so the shared Default now has Soft card everywhere (Lines before).
- Older stored contract choices are put aside once (`takeOverModule` in `detailmix/theme.ts`, kept under `before.`). Links without the newer parts keep their old text beside the titles.

## Locked design in Figma (24 Dec 2026)

Figma, Screen Compare, page "Locked designs" (`327:3104`), built from the running app (Default). Parts: `328:4024`, tables: `328:4025`.

- Drawer `328:4027`: Normal `329:6467`, Little data `329:6576`, A lot of data `329:6723`.
- On the listing `329:9818`. Table with all columns `329:8789`; table in the drawer `329:8790`.
- Texts follow the UAT form data, updated 24 Dec 2026. "Active Days" above the table is a property of `Section / Trips` (`329:4992`), off by default.

## Customer Contract: UAT form (read 24 Dec 2026, view only)

A contract has no create form: it comes from a confirmed quotation. Edit has Basic Information, Price, Payment Details and Group. The lists live once in `contracts/contractStore.ts`.

| Label | Control | Options and rules |
|---|---|---|
| Contract Start Date, End Date, PIC Name | date, dropdown | the only open fields in Basic Information, with Contract Remarks |
| Contract Remarks | text | max 50 |
| Booking Type | from the quotation | Term, Ad-hoc, "-" (Others) |
| Price Type | from the quotation | Term: Per Month, Per Day, Per Trip. Ad-hoc: Per Trip, Per Day, Lump Sum. Others: Per Month, Once-off |
| Trip Type | from the quotation | Fixed, One-day, Shuttle, Disposal |
| Active Days | text | "Every week - Mon to Fri"; empty for a one-day trip |
| Other Charges: Item Description, Item Remarks | free text | Quantity starts at 1; Amount is computed |
| Discount, Surcharge | $ or %, amount, reason | reason max 120 |
| Billing Company* | closed on the contract | Westpoint Transit, Westpoint Coach, Westpoint Tours, Westpoint Rapid |
| Account Payable* | closed on the contract | DBS, UOB, OCBC |
| Invoice Generation Date*, Invoice Date* | Term: day dropdown; Ad-hoc: date | days 1 to 28, no "last day" |
| Payment Terms* | dropdown | Term: 7, 14, 30, 45, 60, 90, 120 days, Others. Ad-hoc: 50% deposit upon confirmation, Full payment upfront, Cash on delivery, 7 days, 30 days, Others. "Others" asks for a number of days |
| Termination Notice (days)* | number | |
| Group: Group Name*, Invoice Generation Schedule* | text, closed | max 50; "Recurring Monthly" |
| Price Change History | read only | Edit Type "Trips"; Edit Made is one line per trip, "[$ 1,800.00] Route name" |

A contract in a group cannot change its invoice dates and terms itself. Assumed: the edit types Other Charges, Discount and Surcharge (only "Trips" was seen). Contracts 4 to 19 in the sample data still have no price type and payment details, which UAT requires.

## Active Days in the trips tables (29 Dec 2026)

- Part `daysAs`, shared by drawer and page, `src/components/contracts/conmix/activedays.tsx`. Default is UAT's text. The row shows in the panel only where the days stand as a value of their own: tables and Collapsible. Rows, cards and the other views keep the days in a line of text.
- `patternOf` reads "Every 4 weeks - Week 1 | Mon, Sat · Week 2 | Tue, Fri", "Every week - Mon to Fri", "Daily - …" and "Every 2 weeks - Sat". Any other text is shown as it is. Weeks that UAT does not name have no Active Day; only "Strip of the cycle" draws them.
- Incidents have no Active Days. The user wrote "case incident" with a screenshot of this table.
