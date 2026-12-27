# Daily Schedule module (Operations): code build

Built 22 Dec 2026 from Figma Screen Compare (`EVqdri0sSnM2610T4reZYM`, page `162:2`, frame `162:34`) and its exported production screenshots `docs/screens/DSC-01.png` … `DSC-06.png` (1440x921, captured at 100%).
Code (staging copy `WP_ATOMS-staging`): `src/components/dailyschedule/` (`index.tsx` ModuleRoot, `ListingPage.tsx`, `EditPage.tsx`, `ScheduleGrid.tsx`, `dailyScheduleData.ts`, `dailyschedule.css`). No stories.

## Screens and states
| Page | State | Screenshot | Figma node | How to reach in the app |
|---|---|---|---|---|
| Listing | default, 08 December 2026, "Unassigned (12 trips)" collapsed with "12 Trips Hidden" chip | DSC-01 | 162:36 | Operations > Daily Schedule |
| Listing | Edit Assignment with no driver pinned: error toast "Please pin at least 1 driver before editing assignments." | DSC-02 | 162:40 | click Edit Assignment with no pin |
| Edit Daily Schedule | pinned driver only, Cancel / Save / Save and confirm, Return to Listing, footer "Drivers: 1 (pinned only) \| Unassigned: 12 trips" | DSC-03 | 162:44 | pin Johnny Tim, then Edit Assignment |
| Listing after Cancel | pinned driver keeps its pin; plates intact (production bug NOT reproduced, see below) | DSC-04 | 162:48 | Cancel on the edit page |
| Listing | filter popover: Customer Code, Driver, Vehicle, Vehicle Capacity (Min / Max), Fleet Owner, Booking Type, Trip Type, Route Type, Status | DSC-05 | 162:52 | filter button |
| Listing | Unassigned expanded: 11:00 PM trip, "N/A (Internal Ops)", "Pending Confirmation" | DSC-06 | 162:56 | click the "Unassigned (12 trips)" tag (or the chip) |

## Behaviour
- Timeline: 30-minute columns (123px), 12:00 AM to 6:00 AM next day, after-midnight area shaded. Sticky left column (286px): Timeline / Unassigned / one row per driver (name, "PLATE (capacity) • phone", fleet owner truncated, pin button).
- Trips stack into lanes per row (greedy packing); row height = lanes x 62px + 6px gaps + 8px padding (gives the production heights 49 collapsed / 146 / 350 / 214).
- On today's date (mock "today" = 08 Dec 2026, clock = real time of day) a red now-line with an HH:mm tag is drawn and the grid scrolls so it sits 185px from the left. Other dates scroll to 6:00 AM.
- Date switcher: < / > move one day; the calendar button opens a DatePicker. Search Schedule matches driver name, plate, phone, fleet owner. Filters: driver-side (Driver, Vehicle, Capacity, Fleet Owner) hide driver rows; trip-side (Customer Code, Booking/Trip/Route Type, Status) hide trips. Filter button shows a dot when any filter is set.
- Pin toggles per driver (pinned = blue boxed icon). Edit Assignment needs ≥1 pin, otherwise the DSC-02 toast. The edit page lists only pinned drivers; pins there are read-only.
- Cancel / Return to Listing go back to the listing with the pins and plates unchanged.

## Assumptions (not visible in the screenshots)
- Mock data: 6 drivers (Johnny Tim, Cindy | Diem Huong from the screenshots + 4 more), 12 unassigned trips (an 8:30 PM–2:00 AM overnight shuttle fills lane 1 so the 11:00 PM trip lands on lane 2 as in DSC-06), customer codes SATS / NUH / JTC / CHANGI / N/A. The same trips show on every date.
- Status values "Pending Confirmation" and "Confirmed" (green tag); Booking Type Term/Adhoc, Trip Type Internal Ops/Customer, Route Type Office In/Office Out/Shuttle (copied from the Trips module data).
- Confirm All: marks all assigned trips Confirmed, toast "All assigned trips confirmed". Save: toast "Daily schedule saved successfully"; Save and confirm: confirms pinned drivers' trips, toast "Daily schedule saved and confirmed successfully"; both return to the listing. No confirm dialogs.
- No drag-and-drop or reassignment on the edit page (not shown); no listing footer (none visible above the fold); trip block click does nothing.
- Filter selects are multi-select (look identical when empty).

## Differences left
- Shell: our AppLayout (250px sidebar, no top bar, 28px title) instead of production's; content starts higher.
- Production shading of the after-midnight area starts ~7 minutes after 12:00 AM; ours starts exactly at midnight.
- Production DSC-01 is at a slightly larger zoom (131px columns) than DSC-02…06 (123px); we follow DSC-02…06.
- The small drag-handle glyph near the now-line in DSC-01 and the grey band at the bottom of DSC-02/04/05 (likely a scrollbar) are not reproduced.
- Production bug DSC-04 ("No Vehicle" on every driver after Cancel until reload) is deliberately not reproduced.

## Open questions
- What does "Confirm All" confirm (all trips of the day, assigned only, or pinned only), and does it ask for confirmation?
- What can be edited on the Edit Daily Schedule page (drag trips between drivers / from Unassigned?), and what do Save vs Save and confirm toast?
- Is the "12 Trips Hidden" chip clickable, and why are trips hidden (collapsed group or outside the visible window)?
- Fix for the DSC-04 Cancel bug: production should keep vehicle plates after Cancel.
