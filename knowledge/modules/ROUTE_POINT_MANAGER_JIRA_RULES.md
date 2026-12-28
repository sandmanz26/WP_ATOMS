# Route Point Manager (WLA Operations) — business rules from Jira

Epic **MOVE-131** "WLA: Operations - Route Point Manager" (RPM). For agents **without Jira access**. Source: full read of snapshot `MOVE131_WLA_OPERATIONS_ROUTE_POINT_MANAGER_TICKETS.md` on 28 Dec 2026 (Jira re-checked: no edits since 26 Nov). Figma / migration notes: `ROUTE_POINT_MANAGER_KNOWLEDGE.md`, code notes `ROUTE_POINT_MANAGER_CODE.md`. Routes that use points: `ROUTES_JIRA_RULES.md`. Sample data: `FLEET_ROUTES_SAMPLE_DATA.md`.

## 0. Ticket map

| Ticket | Topic | Status |
|---|---|---|
| MOVE-735 | Create route point (master field spec) | Done |
| MOVE-736 | Edit route point (editable fields depend on linked routes) | Done |
| MOVE-737 | Listing | Done |
| MOVE-967 | Listing "landing page" (search first) | Done |
| MOVE-738 | Route point details (drawer / page) | Done |
| MOVE-739 | Change history | Done |
| MOVE-745 | Delete route point | Done |
| MOVE-936 | Handle bus stop / taxi stand list changes ("error points") | To Define (not built) |
| MOVE-2311 / 2135 | UAT bugs / re-testing | Done (no spec) |

## 1. Concept

A **route point** is a reusable stop (pick-up / drop-off location) identified by its **coordinates**. Routes are ordered lists of route points. A point is "linked" when at least one route (any route status) uses it. Coordinates are the unique identifier (5 m duplicate radius) and are locked once linked.

## 2. Fields (MOVE-735) — all required unless the landmark type hides them

| Field | Type | Rules |
|---|---|---|
| Address | text with auto-complete (Google Maps; address name first, postal code second; Singapore first) | Sets the coordinates. Updated when the pin moves, or when a bus stop / taxi stand is chosen. |
| Town | dropdown | Options shortlisted by the **first 2 digits of the postal code** (postal sector); auto-selected when only one option (e.g. 61 → Jurong); cleared if those 2 digits change. |
| Landmark Type | dropdown: Bus stop, Taxi stand, Building, Bus bay, Roadside, Others (this order) | Auto-set to Bus stop / Taxi stand when the pin matches a stored stop/stand. |
| Bus Stop Name | dropdown, auto-complete (LTA DataMall dataset), only for Bus stop | Choosing one auto-fills Address and coordinates; also auto-filled when the pin matches. Format "01012 Hotel Grand Pacific". |
| Taxi Stand Name | same, only for Taxi stand | |
| Building Name | free text, any length, case kept, only for Building | |
| Additional Details | dropdown: Inside gate, Outside gate, Drop off point, NA; only for Building | |
| Bus Bay Name | free text, only for Bus bay | |
| Roadside Details | prefix dropdown (Behind, In front of, Beside, Opposite) + free-text suffix; only for Roadside | |
| Point Coordinates | pin on map | Auto-dropped from address; user can drag. Duplicate check (§4). |
| Point Description | auto-built text, editable | Format in §3. |
| Image of Point | one image, optional, ≤ **2 MB**, removable | Was KIV for cost; built. |

## 3. Point Description format

| Landmark type | Format | Example |
|---|---|---|
| Bus stop | (Bus stop) Bus Stop Name, Address | (Bus stop) 18111 Fairfield Meth Pr Sch, Dover Road, Singapore |
| Taxi stand | (Taxi stand) Taxi Stand Name, Address | (Taxi stand) J12 Boon Lay Way outside Lakeside MRT Station, 201 Boon Lay Wy, Singapore 649845 |
| Building | (Additional Details) Building Name, Address | (Outside gate) The Seaview, 41 Amber Rd, Singapore 439948 |
| Bus bay | (Bus bay) Bus Bay Name, Address | (Bus bay) Venture Road Bus Bay 5, 2 Venture Ave, Singapore 608526 |
| Roadside | (Roadside) Prefix Suffix, Address | (Roadside) In front of Blk 110 Clementi St 13, Clementi Rd, Singapore |
| Others | Address | 18 Andrew Rd, Singapore 299951 |

Town examples: 082001 → Anson, Tanjong Pagar · 271254 / 259436 → Ardmore, Bukit Timah, Holland Road, Tanglin · 618781 → Jurong (auto).

## 4. Duplicate prevention

Compare coordinates with **every** point of the tenant, with a **5 m radius**. Inside 5 m → modal header **"Unable to save point"**, body **"An existing point has similar point coordinates. Please edit the existing point here, or edit this point's coordinates."** ("here" links to the existing point). Not needed when editing a linked point (coordinates locked).

## 5. Create / edit / delete

- **Create** (MOVE-735): Save needs all shown fields; errors on missing fields; history row "Create"; Cancel = nothing saved. Points can also be created inside Create/Edit Route (saved to RPM only when the route is saved).
- **Edit** (MOVE-736): same validation. Editable fields depend on linked routes:

| Linked routes | Landmark type | Editable |
|---|---|---|
| 0 | any | everything (duplicate check still runs) |
| > 0 | Bus stop / Taxi stand | Town, Point Description, Image only |
| > 0 | Building / Bus bay / Roadside / Others | Town, Landmark Type, landmark sub-fields, Point Description, Image (**not** Address or coordinates) |

  Clicking a locked field shows **"Not allowed to change coordinates of point currently in use by route(s)"**. Saved edits flow into every route using the point (route history logs "[From Route Point Manager] Edit point").
- **Delete** (MOVE-745): only when linked routes = 0, from drawer / page / listing. In use → header **"Unable to delete point"**, body **"[Point description] is currently in use by existing routes. Only points not in use by any routes can be deleted."** Free → header **"Delete point"**, body **"There are currently no routes using [point description]. Once deleted, this point will no longer be available for use in any route. To proceed, please select [action]."** Cancel exits.

## 6. Listing (MOVE-737, 967)

- **Landing page**: table is empty until the user searches or filters; message "Use the search bar or filters to view results".
- Columns: Point Description (full, wraps, wide) · Linked Routes (count; click → sub-table Client/Customer Code, Route Code, Bus Label, Route Status, link to route page) · Last Updated On (default sort newest first). All sortable.
- Search: Point Description. Filters: Landmark Type (multi), Linked Routes (Yes ≠ 0 / No = 0), Last Updated On (date range).
- Row actions: View (drawer) · Edit · Delete (only if linked routes = 0). "Create route point" button.

## 7. Details (MOVE-738) and change history (MOVE-739)

- Details: every field of §2 + image + **linked routes table** (Client Code, Route Code, Bus Label, Route Status, link) + change history. Actions Edit; Delete (linked = 0).
- Change history: Updated On · Updated By · Edit type (Create / Edit [field], one row per field) · Field edited · Previous · New. Search previous/new; filters user, edit type, field edited, date range.

## 8. Not built: error points (MOVE-936)

When the LTA dataset drops a bus stop / taxi stand used by a point: show an error tag on the listing, add an "error point" filter, highlight affected routes in the Routes module, and exclude error points from the route point picker. Low priority.

## 9. Permissions

view route point (base) · create route point (also required by "create route" / "edit route") · edit route point · delete route point (implies edit). Master & Junior System Admin: all. (Change history ticket calls it "view route point manager".)

## 10. Negative cases (test checklist)

| # | Case | Expected |
|---|---|---|
| R-N1 | Save with any required field empty (e.g. Town) | Field errors; not saved |
| R-N2 | New pin 3 m from an existing point | "Unable to save point" modal with link |
| R-N3 | New pin 6 m away | Allowed |
| R-N4 | Change postal sector after Town was picked | Town cleared |
| R-N5 | Landmark = Bus stop, pick stop "03579 Opp Downtown Stn" | Address "Straits View, Singapore" + coordinates auto-filled; description "(Bus stop) 03579 Opp Downtown Stn, Straits View, Singapore" |
| R-N6 | Building selected but Additional Details empty | Required error |
| R-N7 | Upload 2.5 MB image / second image | Rejected / only one image allowed |
| R-N8 | Edit Address of a linked Building point | Locked, message "Not allowed to change coordinates…" |
| R-N9 | Change Landmark Type of a linked Bus stop point | Locked |
| R-N10 | Delete a point used by a draft route | "Unable to delete point" (any route status counts) |
| R-N11 | Open listing with no search | Empty table + prompt |
| R-N12 | Filter Linked Routes = No, delete each | Allowed |
| R-N13 | User without "delete route point" | Delete action hidden |

## 11. Open questions

1. Whether linked-route counting includes deleted / rejected routes (ticket: "regardless of Route Status").
2. Error-point handling (MOVE-936) undefined; current behaviour when a dataset stop disappears is unknown.
