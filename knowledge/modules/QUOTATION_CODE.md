# Quotation module (Sales): code build

Built 22 Dec 2026 from the production screenshots `docs/screens/QUO-*.png` (38 images, 1440x921, captured at 100%: 32px controls; table text 12px, labels 14px, page title 30-32px bold, Helvetica Neue).
Business rules and Figma nodes: `QUOTATION_KNOWLEDGE.md`.

Code: `src/components/quotation/`
- `index.tsx` ModuleRoot: page state (list / details / create / edit), data, toasts, AppLayout (`activeKey="quotation"`). Optional `initial` prop opens a page in a given state (stories only).
- `QuotationListPage.tsx` listing, filter popover, Create Quotation menu, row drawer.
- `QuotationDrawer.tsx` 700px drawer; `QuotationActions.tsx` Actions menu + confirm dialogs + `ChangeHistoryDrawer.tsx` (600px, stacks on the drawer).
- `QuotationFormPage.tsx` create / edit form (Term, Ad-hoc, Others) + `SummaryCard`; `AddTripDrawer.tsx` (680px).
- `QuotationDetailPage.tsx` full details; `QuoParts.tsx` (status tag, read-only field rows, pill tabs with error badges, confirm modal, static toast); `quotationData.ts` (types, 12 mock quotations, own 10-customer list, history builders, story seeds); `quotation.css`.

Stories: `src/stories/screens/quotation/` (`shared.tsx` frame hosts every popup inside the 1440x921 box; `--quo-vh: 921px` sizes the scroll areas).

## Screens and stories
| Story title | Stories (screenshot) |
|---|---|
| Screens/Quotation/Listing | QUO-01 listing, 02 filter, 06 create menu, 23 created toast, 28 edit saved toast, 30 duplicated toast, 32 deleted toasts |
| Screens/Quotation/Drawer | QUO-03 confirmed, 04 actions (confirmed), 05 lower part, 24 draft, 25 actions (draft), 26 change history, 29 duplicate confirm, 31 delete confirm |
| Screens/Quotation/Create Form | QUO-07 term, 08 errors at Trips, 09 errors at Payment, 10 errors at Basic, 11 errors at Customer/Trips, 12 date picker, 13 price type, 14 customer code, 15 customer filled, 22 trips table, 35 ad-hoc, 36 ad-hoc errors, 37 others, 38 others errors |
| Screens/Quotation/Add Trip Drawer | QUO-16 empty, 17 errors, 18 trip types, 19 One-day, 20 time picker, 21 complete |
| Screens/Quotation/Details | QUO-33 basic, 34 trips |
| Screens/Quotation/Edit | QUO-27 |

Story ids: `screens-quotation-<group>--quo-NN-<name>`, e.g. `screens-quotation-listing--quo-01-listing`.

## Behaviour
- Listing: newest update first; sort on Quotation No., Customer Code, Title, Contract Period, Last Updated; search over number, title, customer code, company; Last Updated On range; filter (Customer Code, Booking Type, Contract Period, Quotation Expiry Date, Created By, Status). Row opens the drawer.
- Drawer / details: Actions = Confirm, Duplicate, Download, Delete, divider, Change History. Edit and Delete are off once Confirmed. Duplicate and Delete use the production dialogs and toasts ("Quotation duplicated successfully", "Quotation deleted successfully"); both close the drawer.
- Form: Term (Contract End optional), Ad-hoc (Contract End required), Others (Booking Type "-", no Trips section, at least one Other Charge). Create / Save validates: field errors, red count badges on the pill tabs (left as they are until the next press, as in production), toast "Some required fields are missing. Please check the form and try again.", jump to the first section with errors. Customer Code fills company, address, PIC and contact (all read-only). Tabs follow the scroll.
- Add Trip: One-day sets End Date = Start Date (required, disabled) and shows the Active Days card; Select Linked Route is enabled once a time is picked. Start Date defaults to the contract start date.
- Create → listing + "Quotation has been created."; Save → listing + "Quotation changes have been saved.". History entries: "Create Quotation", "Updated Quotation - Add Trip" per trip, "Updated Quotation" with From/To field diffs.

## Assumptions (not in the screenshots)
- Columns after Quotation Expiry Date (Status, Created By, Last Updated On); listing pagination.
- Confirm is enabled for a draft with sent and expiry dates; its dialog text and toast "Quotation confirmed successfully". Download toast "<id>.pdf has been downloaded.".
- "Please add at least one other charge." (QUO-38 shows the badge only); Other Charges rows are inline inputs (description + quantity).
- Price / Actual Total: sub-total counts only for "Per Month" (production shows $ 0.00 for a $ 100 per-day quote), then discount, surcharge, GST 9%. Ad-hoc / Others label "Actual Total".
- Tooltip texts, Enquiry Source / Billing Company / Account Payable / Payment Terms options, Active Days weekday picker, linked route list, "+ Create New Customer Code" shows an info toast, trip row ⋮ menu has Delete, details eye icon opens a Trip Details modal, details Payment Terms / Termination Notice / Confirmed On rows.
- Mock clock pinned to 7 Dec 2026 11:54 AM for "x days ago"; new records use the real time. History author "Roy Daniel" (production writes the user that way).

## Differences left
- Shell: our AppLayout (no top bar, 48px breadcrumb bar, sidebar) instead of production's, so content sits ~60px higher. AppLayout breadcrumb renders "Quotation/ Create Quotation" (missing space, flex trims it) — shared file, reported.
- Font: theme uses the system font; production renders Helvetica Neue, so text is ~5-10% wider (titles wrap at different points, e.g. "Trip Start date is before contract start date"; the summary total label wraps to two lines). Sizes and weights match.
- Production bugs kept in the seed data only: saved contract / trip start date one day early (19 vs 20 Dec 2026), and the extra "Requested data could not be found." toast after delete (QUO-32 story shows it; the app does not).
- Date picker "today" is the real date, not 7 Dec 2026. QUO-10/12 faded tab animation not reproduced. Grammarly icon in QUO-21 not reproduced.

> Screen stories removed (user, 22 Dec 2026: screens live in the app only, Storybook is for components). Any story ids above no longer exist; the module's `initial` prop stays for direct opening of a state.
