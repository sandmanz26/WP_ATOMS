# Operations Calendar module (Operations): code build

Built 22 Dec 2026 from Figma Screen Compare (`EVqdri0sSnM2610T4reZYM`, page `162:2`, frame `162:8`) and its exported production screenshots `docs/screens/OPC-01.png` … `OPC-06.png` (1440x921, captured at 100%).
Code (staging copy `WP_ATOMS-staging`): `src/components/opscalendar/` (`index.tsx` ModuleRoot, `OpsCalendarPage.tsx` toolbar + month grid + popovers, `CreateEventDrawer.tsx`, `EventTypeBadge.tsx`, `opsCalendarData.ts`, `opscalendar.css`). Menu: Operations > Operations Calendar (module key `operations-calendar`).

## Screens and states
| Page | State | Screenshot | Figma node | How to reach |
|---|---|---|---|---|
| Calendar | December 2026, today 08 Dec highlighted, banner "78 unassigned trips in next 7 days", two "Christmas Day" events on 25 Dec | OPC-01 | 162:10 | open the menu item |
| Calendar | Filter popover: Event Type, Driver, Vehicle (empty) | OPC-02 | 162:14 | filter (funnel) button |
| Create Event drawer (615px) | empty; Check for Clashes disabled | OPC-03 | 162:18 | Create Event |
| Create Event drawer | Save on empty form: toast + 5 inline errors | OPC-04 | 162:22 | Save |
| Create Event drawer | Driver / Vehicle row with delete icon; Check for Clashes enabled; Add Driver / Vehicle disabled until the row has a value | OPC-05 | 162:26 | Add Driver / Vehicle |
| Calendar | Event popover "Christmas Day", Event Date 25 Dec 2026 | OPC-06 | 162:30 | click a Christmas Day chip in the 25 Dec cell |

## Behaviour
- Month grid is Monday first, AntD fullscreen-Calendar look (2px top rule per cell, right-aligned date, today on `#e6f4ff` with blue date, other-month dates grey). "Today" is fixed at 08 Dec 2026 (`TODAY` in the data file).
- `<` / `>` change month; the calendar-icon button jumps back to the current month and is disabled while it is shown (it looks disabled in the screenshots).
- Search Events filters chips by title or type name. Filter popover (no arrow, bottom-right): single selects with clear for Event Type, Driver, Vehicle; a dot shows on the filter button while any is set; the button turns blue while open.
- Legend chips (9 event types, order and labels as OPC-01) are static.
- Event chips (badge + title) in each day cell; multi-day events show on each day. Click opens a popover (top-left, no arrow): badge + title, "Event Date" with the date (range for multi-day, plus times when not full day), and "Impacted Drivers and Vehicles" when the event has any.
- Create Event: Title, Start Date / End Date, Start Time / End Time, Full day, Event Type, Impacted Drivers and Vehicles. Required: Title ("Event Title is required to save event"), Start Date ("Start Date is required to save event"), Start/End Time unless Full day ("Start Time is required when not full day" / "End Time is required when not full day"), Event Type ("Event Type is required to save event"). Failed save toasts "Some required fields are missing. Please check the fields and try again." (`message.error`, via `message.useMessage`).
- Add Driver / Vehicle adds a Driver + Vehicle select row with a red delete icon; Check for Clashes is enabled once a row exists; Add Driver / Vehicle is disabled while the last row is empty.
- Successful save adds the event, closes the drawer, jumps to the event's month and toasts "Event created successfully".

## Assumptions (not visible in the screenshots)
- Mock events outside weeks 1–3 of December (28–31 Dec, Jan 2027, Nov 2026) and the two Christmas Day entries both typed Public Holiday. Event chip look in the day cell (the screenshots never show row 4).
- A row counts as "filled" when either Driver or Vehicle is picked.
- Full day ticked disables and clears Start/End Time. End Date cannot be before Start Date (dates disabled; changing Start Date past End Date clears End Date). End Date optional.
- Check for Clashes: clash = another event on an overlapping date naming the same driver or vehicle; toasts "Clash found with: …" / "No clashes found." / "Select a Start Date to check for clashes.".
- Success toast text "Event created successfully". Close (X) discards the form without a confirm.
- Filter selects are single-select. Popover "Impacted Drivers and Vehicles" section.
- Legend chips do not toggle anything. No edit / delete of existing events (not in the screenshots).
- Banner count (78) is a static mock value and not clickable.

## Differences left
- Shell: our AppLayout (sidebar, no top bar, 28px title, 32px page padding) vs production's top bar and 16px padding, so content sits ~50px higher and the toolbar card is ~23px narrower; OPC-01 itself is captured at a slightly larger scale than OPC-02…06 (sidebar 273 vs 256px), so OPC-02…06 are the size reference.
- Legend chip gap 12px (production ~16px) so all six first-row chips fit our narrower card.
- Font rendering: production text looks slightly heavier/narrower (e.g. "Create Event" drawer title, popover title).
- Within the drawer error state, rows sit 2–4px lower than production from Full day downward.

## Open questions
- What does "Check for Clashes" show (modal, inline list, toast)? What counts as a clash (roster, trips, other events)?
- Does a Driver / Vehicle row need both fields, or either one?
- Do the legend chips toggle event types on the calendar? Does the banner link to Trips?
- Event chip appearance in day cells, "+N more" overflow, and edit/delete from the popover.
