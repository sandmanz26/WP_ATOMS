# Passenger Announcements and Driver Announcements (App Management): code build

Built 22 Dec 2026 from Figma Screen Compare (`EVqdri0sSnM2610T4reZYM`; listing page `144:179` frames `144:185` / `144:192`; detail page `164:2` frames `164:122` passenger and `164:154` driver) and its exported production screenshots `docs/screens/APM-01.png`, `APM-02.png`, `APM-05.png` … `APM-14.png`, `DAN-01.png` … `DAN-04.png` (1440x921; APM-01/02 are at a slightly larger scale, sidebar 273 vs 256px, so APM-05+ are the size reference). `APM-03` / `APM-04` are Passenger App Settings, not this module.
Code: `src/components/announcements/` (`index.tsx` ModuleRoot switching on the `module` prop, `config.ts` per-module wording, `ListingPage.tsx`, `FormPage.tsx` create + read-only view, `MessageEditor.tsx`, `SelectScheduleModal.tsx`, `TemplatesPage.tsx`, `announcementsData.ts`, `announcements.css`). Menu: App Management > Passenger Announcements (module key `passenger-announcements`) and App Management > Driver Announcements (`driver-announcements`). One component serves both keys; it is keyed by kind so the two menu items never share state.

## Screens and states
| Page | State | Screenshot | Figma node | How to reach |
|---|---|---|---|---|
| Passenger listing | default date filter tag "Date: 01 Dec 2026 - 31 Dec 2026", range picker empty, red dot on filter, Clear All, "No data" | APM-01 | 144:189 | open the menu item |
| Driver listing | same, columns Fleet Owner / Driver, search "Search Driver Announcements" | APM-02 | 144:196 | open the menu item |
| Passenger listing | same with Status column | APM-05 | 164:126 | open the menu item |
| Create Passenger Announcement | empty form: Basic Information, Linked Schedule, Message | APM-06 | 164:129 | Create Announcement |
| Create Passenger Announcement | Create on empty form: toast "Announcement Type is required to save announcement" + 3 inline errors | APM-07 | 164:132 | Create |
| Create Passenger Announcement | Announcement Type dropdown (Immediate, Scheduled) while errors show | APM-08 | 164:135 | click Announcement Type after APM-07 |
| Create Passenger Announcement | Scheduled picked: Scheduled Date / Scheduled Time row appears (no error yet) | APM-09 | 164:138 | pick Scheduled |
| Create Passenger Announcement | Category dropdown (10 categories, scrolls after 8) | APM-10 | 164:141 | click Category |
| Create Passenger Announcement | General Notice picked, only Customer Code error left | APM-11 | 164:144 | pick General Notice |
| Create Passenger Announcement | Customer Code dropdown: Select all, OB, QATEST01, AHB, TB, CQ009, Progress check 2, Progress check … (search icon while open) | APM-12 | 164:147 | click Customer Code |
| Select Schedule modal | empty: "Please select a trip date to show schedule trips" / "Please select a trip date to view schedules" | APM-13 | 164:150 | Select Schedule (page scrolled) |
| Passenger Announcement Templates | Category + Message table, messages unwrapped and cut at the card edge, `&nbsp;` shown literally | APM-14 | 164:153 | Announcement Templates |
| Driver listing | default, with Status column | DAN-01 | 164:158 | open the menu item |
| Create Driver Announcement | empty; Fleet Owner (required) / Driver ("Select drivers", disabled) | DAN-02 | 164:161 | Create Announcement |
| Create Driver Announcement | Create on empty form: toast + 3 inline errors incl. "Fleet Owner is required to save announcement" | DAN-03 | 164:164 | Create |
| Driver Announcement Templates | Category, Message, Attachment, Last Updated On; "No data" | DAN-04 | 164:167 | Announcement Templates |
| Listing with records | seeded Oct–Nov 2026 records + anything created | (not in screenshots) | – | Clear All, the tag's x, or pick a wider range |
| View announcement | read-only cards | (not in screenshots) | – | click a listing row |

## Behaviour
- Default listing = production: date filter 01–31 Dec 2026 shown only as a tag (the range picker stays empty, as in production), table "No data". All seeded records are dated Oct–Nov 2026, so production's empty default is kept and the records are reached by Clear All / tag x / picking a range. Creating an announcement stamps it 22 Dec 2026 10:30 (`NOW`), so it shows straight away inside the default filter.
- Toolbar right-aligned: "Last Updated On :", range picker (255px), search (195px, placeholder cut with ellipsis), filter button with red dot while any filter is set, Announcement Templates, Create Announcement. Tag row with Clear All on the right; tags: date, Category, Status.
- Columns: Date, Time (sortable), Customer Code / Fleet Owner, Route Code / Driver, Category (sortable), View Count (sortable), Status. Default sort newest first. Pagination ("You are now viewing 1-6 of 6 records", 10 / page) only when there are rows.
- Create form: Announcement Type (Immediate / Scheduled), Category, Customer Code / Fleet Owner (multi, searchable, "Select all" picks every option), Route Code / Driver (multi, disabled until a target is picked; options follow the picked targets). Scheduled adds required Scheduled Date ("Select date", past dates disabled) and Scheduled Time ("Select time"). Required message pattern "<Label> is required to save announcement"; a failed Create toasts the first error (`message.useMessage`). Message is NOT required (APM-13 shows no Message error after a failed Create).
- Message card: toolbar B, I, U, Normal, bullet, numbered, link, image, undo, redo; 285px body; "0 / 1000 characters" counter (hard cap 1000); Attachment Upload (one file, 5MB cap) with "Maximum file size: 5MB".
- Select Schedule (1152px modal, no footer): trip date + search; after a date, mock trips for that date; clicking a row links it and closes the modal; the Linked Schedule card then shows that trip with Remove.
- Templates pages: breadcrumb "Announcement Templates", Return to Listing; no menu item highlighted (as production).
- Success: toast "Announcement created successfully", back to listing; status "Scheduled" for Scheduled type, else "Sent".

## Assumptions (not visible in the screenshots)
- Status column kept (APM-05 / DAN-01 have it; APM-01 / APM-02 do not, older capture). Status values "Sent" / "Scheduled" and their tag colours.
- Filter popover content (Category, Status multi-selects, "Clear all filters").
- Row click opens a read-only "View Passenger/Driver Announcement" page (title, breadcrumb, disabled fields) — production detail/edit view not captured.
- Categories after "App Notice" (Events, Poll) taken from the templates page; driver categories assumed equal to passenger ones. Customer codes after "Progress check", route codes, fleet owners, drivers, trips and seeded announcements are mock.
- Picking a category loads its template message when the editor is empty.
- Select Schedule rows after a date, single selection by row click, hint text after a date ("Showing schedule trips on …"), "No schedules found", Remove link.
- Success toast text. Cancel leaves without a confirm. "Server connection timeout!" toasts in DAN-02 / DAN-04 are production backend noise and are not reproduced.

## Differences left
- Shell: our AppLayout (sidebar, no top bar, 28px breadcrumb area, 32px padding) vs production top bar; content sits ~55px higher. Breadcrumb first item is grey text, not a blue link (AppLayout takes strings).
- Font: production text renders slightly smaller/narrower (13px-looking buttons and table text); ours uses theme 14px for controls.
- The sidebar does not scroll to App Management on open (our menu order differs).
- Listing: Time column 170px and Status 109px (production ~184 / 95) so the "Scheduled" tag fits.

## Open questions
- What does a row click open in production (view, edit, resend, delete)? Is there an edit / delete flow?
- Status values and when a scheduled announcement flips to sent; does View Count come from the apps?
- Is Message really optional? What does the Normal (heading) control offer?
- Select Schedule: single or multiple trips, footer buttons, how the selection shows on the form; must the trip belong to the picked Customer Code?
- Driver categories and templates (production has none).
