# Inspection module (Operations): code build

Built 22 Dec 2026 from Figma Screen Compare (`EVqdri0sSnM2610T4reZYM`): the listing on page `144:77` (frame `144:90`) and the detail round on page `164:2` (frame `164:3`). The production screenshots exported from it are `docs/screens/INS-01.png` … `INS-15.png` (1440x921). INS-02…15 are captured at the majority scale (sidebar 256px) and are the size reference. INS-01 is captured about 6.7% larger (sidebar 273px), so its sizes were scaled down.
Code: `src/components/inspection/`:
- `index.tsx`: ModuleRoot with page state (list / create / detail / checklist / edit), mock data in useState, and toasts via `message.useMessage`.
- `InspectionList.tsx`
- `InspectionCreate.tsx`
- `InspectionDetail.tsx`
- `Checklist.tsx`: checklist details and edit.
- `ui.tsx`
- `inspection.css`: scoped to `.insx`.
- `inspectionData.ts`

Menu: Operations > Inspection (module key `inspection`).

## Screens and states
| Page | State | Screenshot | Figma node | How to reach |
|---|---|---|---|---|
| Listing | 4 stat cards (7 Scheduled Inspection, 2 Ongoing Inspection, 0 Odometer ≥ 80,000 KM, 2 Expired/NA Fire Extinguisher), toolbar, table in production row order | INS-01 | 144:94 | open the menu item |
| Create Inspection | empty form | INS-02 | 164:7 | Create |
| Create Inspection | Create on an empty form: error toast plus 4 inline errors | INS-03 | 164:10 | Create (header) |
| Create Inspection | Assigned Inspector dropdown open (Xing Yun Lee, Lau Cheryl) | INS-04 | 164:13 | click Assigned Inspector |
| Create Inspection | Customer Code dropdown open (OB, QATEST01, AHB, TB, CQ009, Progress check 2, Progress check, …) | INS-05 | 164:16 | click Customer Code |
| Create Inspection | Fleet Owner dropdown: WP Digimon, then the "Sub Contractor" group with Active tags | INS-06 | 164:19 | click Fleet Owner |
| Create Inspection | Filter Schedule with no Inspection Date: toast "The request contains invalid parameters…", "Reset All Filters" link, and "No active schedules found for the Inspection date and filters." | INS-07 | 164:22 | pick Customer Code QATEST01, then Filter Schedule |
| Inspection Details | title "30 Jun 2026 Westpointdigital [Office Out]" with the Pending Review tag; Basic Information, Linked Schedules table, Additional Information | INS-08 | 164:25 | click the 3rd listing row (30 Jun 2026) |
| Inspection Details | Actions menu: Mark as Reviewed | INS-09 | 164:28 | Actions |
| Inspection Checklist Details | top of the page: Basic Information (4 columns), Schedule Detail, Checklist | INS-10 | 164:31 | eye icon in Linked Schedules |
| Inspection Checklist Details | scrolled: Trip, Vehicle and Assignment Verification, Safety and Compliance, Comfort | INS-11 | 164:34 | scroll |
| Inspection Checklist Details | scrolled further: down to Overall Bus Condition and Additional Information | INS-12 | 164:37 | scroll |
| Edit Inspection Checklist | top of the page (Save button) | INS-13 | 164:40 | Edit (checklist details) or the pencil icon in Linked Schedules |
| Edit Inspection Checklist | Trip, Vehicle & Assignment Verification (Upload plus hint), Safety & Compliance | INS-14 | 164:43 | scroll |
| Edit Inspection Checklist | Odometer cleared, then Save: toast "Some required fields are missing. Please check the inspection schedule and try again" (no full stop) and the error "Enter odometer reading in KM" | INS-15 | 164:46 | clear Odometer Reading (KM), then Save |

## Behaviour
- **Listing**
  - The default row order is the production order, which is **not sorted by date**. That is a production bug (Figma caption on INS-01: "Inspection listing: default order not by date"); it is kept on purpose and should be raised with product.
  - Sortable columns: Inspection Date, Inspection Time, Customer Code, Inspector. Clicking a row opens Inspection Details.
  - "Customer Code" shows the customer name (Testing Customer 01, Westpointdigital), as production does.
  - Route Type and Route Code show the first value plus a "+N" chip.
  - Toolbar: Last Updated On range, search, filter popover, Create. Pagination text reads "You are now viewing 1-10 of N records".
- **Stat cards** are computed from the data:
  - Scheduled and Ongoing are counts of inspection status.
  - Odometer ≥ 80,000 is a count of linked schedules.
  - Expired/NA Fire Extinguisher counts linked schedules with Expired or N/A.
- **Create Inspection**
  - Required fields: Inspection Date, Inspection Time, Assigned Inspector (searchable) and Customer Code. Error messages read "<Field> is required to save inspection schedule". A failed create toasts "Some required fields are missing. Please check the inspection schedule and try again." (with a full stop). Each error clears when its field is filled.
  - Remarks has a 0 / 120 counter.
  - Linked Schedule: the Route Type, Route Code, Vehicle and Driver options come from the active schedules of the chosen customer. Fleet Owner is grouped as in INS-06.
  - Filter Schedule without a date (or customer) gives the INS-07 state. With a date, it lists matching schedules with checkboxes.
  - "Reset All Filters" brings the button back. Successful Create toasts "Inspection has been created successfully." and returns to the listing (new row on top, status Scheduled).
- **Inspection Details**
  - The title is "<date> <customer name> [<route types>]".
  - Actions > Mark as Reviewed is enabled only while the status is Pending Review. It sets the status to Reviewed (green tag) and toasts "Inspection has been marked as reviewed.".
  - In Linked Schedules, the eye icon opens the checklist details and the pencil opens the checklist edit.
- **Edit Inspection Checklist**
  - Required fields: Arrival Time, Departure Time, Logo Match, License Plate Match, Driver Match, Bus Capacity Match, Odometer Reading (KM), Seat Belt Check, First Aid Kit, Fire Extinguisher (the * marks as in INS-14/15).
  - Pax Boarded and Odometer accept digits only. Logo Image and Photo Attachments upload .png/.jpg/.jpeg.
  - Save toasts "Inspection checklist has been saved successfully.", sets that schedule to Completed and returns to the checklist details. The inspection becomes Pending Review once all its schedules are Completed, otherwise Ongoing.
- "Return to Listing" (top right) is on every non-listing page. The breadcrumb reads Inspection / Create Inspection, Inspection Details (details and checklist details) or Edit Inspection.

## Assumptions (not visible in the screenshots)
- The listing columns after Remarks: production's table seems to continue to the right, but only 7 columns are visible, so only those 7 are built.
- The full search placeholder "Search Inspection Schedules" (production truncates it as "Search Inspection Sc…").
- Filter popover fields: Customer Code, Route Type, Inspector.
- Customer codes after "Progress check" (WPD = Westpointdigital), the code-to-name mapping, and the schedule pool used by Filter Schedule.
- The schedule result table and its checkbox selection after a successful Filter Schedule. Whether Create needs a linked schedule (not required here).
- Status names Scheduled / Ongoing / Pending Review / Reviewed and progress names Not Started / In Progress / Completed. Only Pending Review and Completed are seen in production.
- The Mark as Reviewed result (no confirm modal) and every success toast text.
- Edit fields below Driver Attire (Comfort and Overall Bus Condition), their option lists (Good/Average/Poor, Excellent/Good/Fair/Poor, Yes/No, Valid/Expired/N/A) and their inline error texts. Only "Enter odometer reading in KM" is seen.
- The Created On / Created By columns of Additional Information on the checklist details (INS-12 cuts off after Last Updated By).

## Production quirks noted
- The listing default order is not by date (bug, see above).
- The listing shows times zero-padded ("03:32 AM") while details show "3:32 AM".
- The "Customer Code" column shows customer names, while the Create form shows codes.
- The two "missing fields" toasts differ by a trailing full stop (Create has it, Edit checklist does not).
- The checklist details headings say "and" (Vehicle and Assignment Verification) while the edit headings say "&".

## Differences left
- Shell: our AppLayout (sidebar, no top bar) puts content about 60px higher. Our content area is narrower than INS-02…15 (1190 vs 1263px at that scale), so table columns and grids are slightly narrower. In Linked Schedules, "Inspection Progress" fits on one line in ours (two lines in production).
- Detail cards are a few px shorter than production. Font rendering differs slightly (the Create Inspection title uses letter-spacing 1.4px to match production's width).

## Open questions
- Should the listing default to sorting by Inspection Date (desc)? Production does not.
- What does Filter Schedule show when schedules are found, and must at least one be linked before Create?
- What are the option lists and required rules for the Comfort and Overall Bus Condition fields?
- Is there a confirm step for Mark as Reviewed, and can a Reviewed inspection be reverted?
