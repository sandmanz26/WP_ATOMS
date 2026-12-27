# Route Point Manager: code build (from production screenshots)

Built 22 Dec 2026 from the production screenshots `docs/screens/RPM-01.png` … `RPM-09.png`. Business rules: `ROUTE_POINT_MANAGER_KNOWLEDGE.md` (epic MOVE-131). Module key `route-point`, folder `src/components/routepoint/`.

## Capture scale
The RPM screenshots were taken at about **110% browser zoom**: 32px controls measure ~35px, the 44px side-menu rows 48px, the 40px Google map controls 43–44px. Everything was built at 100% (sizes = screenshot px / 1.1), and the story frames are the 100% equivalent, **1309 x 837**.

## Screens and stories

| Screenshot | Screen / state | Story id |
|---|---|---|
| RPM-01 | Listing landing, "Please select or filter to view route points" | `screens-route-point-manager-listing--rpm-01-empty-search-prompt` |
| RPM-07 | Listing after Create: only the new point + toast "Route point created successfully" | `screens-route-point-manager-listing--rpm-07-created-result` |
| RPM-02 | Create Route Point, empty, map | `screens-route-point-manager-create-route-point--rpm-02-empty` |
| RPM-03 | Create clicked with no pin: toast "Please select a location on the map" (no field errors) | `screens-route-point-manager-create-route-point--rpm-03-no-location-error` |
| RPM-04 | Address chosen, Landmark Type dropdown open | `screens-route-point-manager-create-route-point--rpm-04-landmark-type-open` |
| RPM-05 | Bus Stop chosen, Bus Stop Name appears | `screens-route-point-manager-create-route-point--rpm-05-bus-stop-chosen` |
| RPM-06 | All fields filled, Town focused | `screens-route-point-manager-create-route-point--rpm-06-filled` |
| RPM-08 | Point drawer | `screens-route-point-manager-point-drawer--rpm-08-drawer` |
| RPM-09 | Drawer Actions menu (Delete / View Change History) | `screens-route-point-manager-point-drawer--rpm-09-actions-menu` |

Story files: `src/stories/screens/routepoint/` (`frame.tsx` holds the shared frame). Stories pass `initialView` and a `story` prop (open menu, form values, focus, static toast, offline map) to `ModuleRoot`.

## Files
- `index.tsx`: `ModuleRoot` with page state (list + drawer, detail, create, edit, history), breadcrumbs, "Return to Listing", `StaticToast` for stories. Listing search/filters are kept while on other pages.
- `ListingPage.tsx`: search-first listing, Last Updated On range, search, filter popover (Landmark Type multi, Linked Routes Yes/No) with tags, table (#f2f2f2 header, 12px text), AntD pagination "You are now viewing x-y of n route points", Linked Routes count opens a modal.
- `PointDrawer.tsx`: 600px drawer, as RPM-08.
- `PointFormPage.tsx`: create / edit form + map in a Splitter, per-landmark extra fields, town shortlist by postal code, duplicate (5 m) check modal, MOVE-736 locked fields.
- `DetailPage.tsx`, `HistoryPage.tsx`, `PointParts.tsx` (Actions + delete modals, Linked Routes table, fields), `RouteMap.tsx`, `routePointData.ts` (12 mock points, bus stops, taxi stands, addresses, towns).

## Map
Production uses Google Maps. The app uses react-leaflet with OpenStreetMap tiles (satellite: Esri imagery) and HTML copies of Google's controls (Map/Satellite, fullscreen, camera/recentre, Pegman, zoom). Click or drag places the pin. If 3 tiles fail before any loads, or `offline` is set (all stories), it draws a plain street background, so stories always render the same. The map content therefore never matches production's Google tiles.

## Assumptions (not shown in screenshots)
- Field error messages: "Please enter Address", "Please select Landmark Type", "Please select Town", "Please enter Point Description", "Please select Bus Stop Name" etc. Production RPM-03 shows only the toast when no pin is set; the field errors show once a pin exists.
- Toasts: "Route point updated successfully", "Route point deleted successfully".
- Delete modals and "Unable to save point" copy from the KB (MOVE-745 / MOVE-735). Linked-route links show an info toast (Routes is another module).
- Full details page, Edit page ("Edit Route Point", Save), Change History page and Linked Routes modal are designed from the tickets.
- Drawer: production's "Basic Information" section is empty (RPM-08); kept empty in the visible part, with the fields and Linked Routes table placed below the map.
- Point Description auto text copies production exactly, including its bug: "(Bus Stop) - , undefined" before a stop is chosen.
- After Create the listing shows only the new point (RPM-07).
- Seed point "QATEST (Bus Stop) Telok Ayer Stn Exit A , Cross St" is ~10 m from the Telok Ayer Stn Exit A stop so the RPM-06 flow does not trip the 5 m duplicate check.

## Differences left
- Shell: our AppLayout (sidebar items, no top bar, 28px page title, breadcrumb all grey and "Manager/ Create" spacing) differs from production. Content padding is 32px to line up with our header (production 17px).
- Map tiles (see above); pin positions differ because the offline map is not geographic.
- Dates: stories show today's date for the new point (production 08 Dec 2026).
- RPM-04: production shows the hover clear icon in the Landmark Type select; ours shows the search icon.

> Screen stories removed (user, 22 Dec 2026: screens live in the app only, Storybook is for components). Any story ids above no longer exist; the module's `initial` prop stays for direct opening of a state.
