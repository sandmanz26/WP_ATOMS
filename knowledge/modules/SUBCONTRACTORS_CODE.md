# Sub-contractor Drivers and Sub-contractor Fleet: code (built 22 Dec 2026)

Built from the production screenshots `docs/screens/SCD-01 … SCD-22` (drivers) and `SCF-01 … SCF-10` (fleet), all at 100% (1440x921, 32px controls). Business background: `SUBCON_DRIVER_KNOWLEDGE.md`.

## Files
- `src/components/subcontractors/index.tsx`: `ModuleRoot({ module, onNavigate, initial? })`. `subcon-drivers` renders `drivers.tsx`, `subcon-fleet` renders `fleet.tsx`. `initial` (type in `initial.ts`) is for stories only: page, record, open drawer / menu / dialog / history, form preset + validate, open select, static toast.
- `data.ts`: mock drivers, vehicles, owners, highlights, change history. Mock clocks `DRIVER_NOW` = 7 Dec 2026 and `FLEET_NOW` = 8 Dec 2026 (the days the screenshots were taken), so "5 days ago" etc. read as in production (dayjs `fromNow`).
- `ui.tsx` + `subcon.css`: status tags, highlight cards, field grid (drawer 2 columns, details 3 columns), change-history drawer (AntD Timeline, left labels), Suspend / Unsuspend / Deactivate dialog, static toast, upload block.
- Stories: `src/stories/screens/subcontractors/*.stories.tsx`, one story per screenshot, story name = screenshot id. Titles `Screens/Sub-contractor Drivers/{Listing, Create Form, Drawer, Edit Form, Details}` and `Screens/Sub-contractor Fleet/{Listing, Create Form, Details}`.

## Screens → screenshots
| Screen | Screenshots |
|---|---|
| Drivers listing (4 highlights, date range, search, filter popover, table, pagination) | SCD-01, SCD-08 (created toast) |
| Create driver form (errors, licence class dropdown, vocational / licence-number rules) | SCD-02 … SCD-07 |
| Driver drawer + Actions + dialogs + toasts | SCD-09 … SCD-16 |
| Edit driver | SCD-17 |
| Driver details page, Actions, change history, deactivate | SCD-18 … SCD-22 |
| Fleet listing, Create Vehicle menu, drawer | SCF-01, SCF-07 |
| Create Sub-contractor Vehicle (owner multi-select with Active tags, driver select) | SCF-02 … SCF-06 |
| Vehicle details, Actions, change history | SCF-08 … SCF-10 |

## Behaviour
- Driver create: required Fleet Owner, Given / Family Name, Mobile, Licence Class, Vocational Licence Type. Licence Number is disabled until a class other than "Pending information" is chosen, then required and exactly 9 characters. "Not applicable" vocational type disables its expiry date and the Add button. Failed submit shows "Some required fields are missing. Please check the form and try again."
- Actions: Active → Suspend, Deactivate, View Change History; Suspended → Unsuspend, Deactivate, View Change History; Deactivated driver → no Actions / Edit (SCD-22). Vehicles: Deactivated → View Change History only, no Edit (SCF-09). Dialog reasons are required (max 100), changes update status, Last Updated and history, and show the toast.
- Create Own Vehicle goes to the app's existing Fleet create page (`fleet-create`, own).
- Data lives in ModuleRoot state; the app keeps it in a module-level copy so it survives page changes, but switching to another module and back while the app runs keeps it too (stories always start fresh).

## Assumptions (not in the screenshots)
- Driver toasts for unsuspend / save / send for approval, vehicle toasts, deactivation reason error "Please input reason for deactivation".
- Driver "Other Information" card (Phone Details select Android / iOS, Traffic Offence Record, Remarks), vocational licence and permit type lists, "Additional Information" (Created On / By, Last Updated On / By) in drawers and details, vehicle In-Vehicle Equipment and Documents (Log Card, Inspection Certificate, Road Tax) content, vehicle form validation messages.
- Listing filter fields (Full Name, Fleet Owner, Sub-contractor Driver Status, Approval Status), a Last Updated column as the last driver / fleet column, rows below the fold.
- The suspension / deactivation reason is stored in the history entry, not in Remarks (production drawer keeps Remarks "-" after a suspension).
- Driver options in the vehicle form = active drivers of the selected owners (Test Driver + three Kaya Travel drivers, as SCF-05 shows).

## Differences left
- Shell: our AppLayout has no top bar (search, language, user) and a different side menu; content therefore sits 54px higher, page padding is 32px (production 16px), so the table shows a little less of the last column. Breadcrumb parents are plain text (AppLayout takes strings), not blue links.
- Page background is AppLayout's `#f5f5f5` (production `#f6f7fb`).
- Drawer and modal heights follow the browser window, so a story rendered in a shorter window cuts the drawer.
- Console warnings come from AntD internals (`dropdownStyle` deprecated, a key-spread warning in a motion wrapper) and the static `message` API (same pattern as other modules). No page errors.

> Screen stories removed (user, 22 Dec 2026: screens live in the app only, Storybook is for components). Any story ids above no longer exist; the module's `initial` prop stays for direct opening of a state.
