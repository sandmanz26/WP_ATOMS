# GPS Trip Reports module (Operations): code build

Built 22 Dec 2026 from Figma Screen Compare (`EVqdri0sSnM2610T4reZYM`, page `144:51`, frame `144:57`) and its exported production screenshots `docs/screens/GPS-01.png` … `GPS-04.png` (1440x921, captured at 100%).
Code: `src/components/gpsreports/` (`index.tsx` ModuleRoot, `GpsReportPage.tsx` toolbar + filter popover + table, `gpsReportsData.ts` mock trips and formatters, `gpsreports.css`). Menu: Operations > GPS Trip Reports (module key `gps-trip-reports`). Breadcrumb "GPS Trip Reports", page title "GPS Report".

## Screens and states
| Page | State | Screenshot | Figma node | How to reach |
|---|---|---|---|---|
| GPS Report listing | Date 08 Dec 2026 → 08 Dec 2026, empty table with "Please search or filter to view trip GPS reports.", export button disabled | GPS-01 | 144:61 | open the menu item |
| GPS Report listing | Filter popover: Customer Code, Fleet Owner, Vehicle, Driver, Driver Start Time (Any), Status, Average speed (km/h) 0–200 slider with two number inputs | GPS-02 | 144:65 | filter (funnel) button |
| GPS Report listing | 90 days of data (09 Sep 2026 → 08 Dec 2026), rows newest first, export enabled | GPS-03 | 144:70 | change the Date range (or type a search / set any filter) |
| GPS Report listing | Status filter options: Pending, Confirmed, Cancelled, Replaced, Blackout | GPS-04 | 144:74 | filter button, then the Status select |

## Behaviour
- "Today" is fixed at 08 Dec 2026 (`TODAY` in the data file); the date range defaults to today → today.
- Nothing is listed until the user "searches": the Date range differs from the default, the search box has text, or any filter differs from its default. Then rows show filtered by date range, search (customer code, route code, first/last point, vehicle, driver, fleet owner), and the filters.
- Columns: Date, Planned Start Time, Actual Start Time (sortable), Customer Code, Route Code, First Point, Last Point, Action (fixed right). Default order: date desc, planned start desc. Actual Start Time "-" when the driver has not started. The 08 Dec rows reproduce GPS-03 row for row.
- The table scrolls horizontally; Last Point is clipped by the fixed Action column, as in production.
- Filter popover (bottom-right): single selects with search and clear; Driver Start Time defaults to "Any"; speed range 0–200 by slider or the two number inputs. A dot shows on the filter button while any filter is set; the button turns blue while open.
- Toolbar export button and the per-row Action download icon both download a CSV (all filtered rows / that one trip) and toast via `message.useMessage`.
- Pagination below the table: "You are now viewing 1-10 of N records", 10/20/50 per page.

## Assumptions (not visible in the screenshots)
- What the Action download and the toolbar export actually produce (production screenshots show only the icons): built as a CSV download plus toasts "GPS report downloaded" / "N GPS reports exported". The export button is disabled while no rows are listed (it looks disabled in GPS-01, enabled in GPS-03).
- Columns after Last Point (if any): production scrolls horizontally but no screenshot shows further columns, so none were added; Last Point is just wide enough to be clipped.
- Driver Start Time options other than "Any": "On Time" (started ≤ 5 min after planned), "Late", "Not Started".
- Filter selects are single-select. Trips with no GPS speed yet drop out only once the speed range is narrowed.
- Empty result after searching: "No trip GPS reports found.". Pagination and its wording (not visible in GPS-03).
- Mock data before 08 Dec (customers, routes, drivers, vehicles, fleet owners, statuses) is generated deterministically.

## Differences left
- Shell: our AppLayout (sidebar, no top bar, 28px title, 32px page padding) vs production's top bar, so content sits ~50px higher.
- App font is wider than production's, so "Poh Wah Machinery & Trading Pte Ltd" wraps to two lines in First Point (one line in production) and that row is taller.
- Filter popover has no arrow (production shows a small arrow pointing at the filter button); the active option in the Status dropdown is grey, production light blue.

## Open questions
- What does the row Action download produce (PDF trip report, CSV of GPS points, KML)? And the toolbar export?
- Are there more columns to the right of Last Point (Vehicle, Driver, Status, Average speed)?
- What are the Driver Start Time options, and are the filter selects multi-select?
- Is a row click supposed to open a trip detail / map replay?
