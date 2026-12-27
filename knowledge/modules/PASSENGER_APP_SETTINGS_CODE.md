# Passenger App Settings module (App Management): code build

Built 22 Dec 2026 from Figma Screen Compare (`EVqdri0sSnM2610T4reZYM`; listing page `144:179`, frame `144:199`; detail round page `164:2`, frame `164:168`) and its exported production screenshots `docs/screens/APM-03.png` (100%) and `PUA-01.png` … `PUA-08.png` (captured at ~94% zoom).
Code: `src/components/passengerapp/` (`index.tsx` ModuleRoot + listing/details switch, `PassengerAppListPage.tsx`, `PassengerAppDetailPage.tsx`, `PassengerAppModals.tsx` Linked Trips modal + Create Account modal + change history drawer, `SettingsDrawer.tsx` create/edit drawer, `ui.tsx` pagination/status tag/info grid, `passengerAppData.ts`, `passengerapp.css`). Menu: App Management > Passenger User Account (module key `passenger-user-account`); production's page itself is titled "Passenger App Settings".

## Screens and states
| Page | State | Screenshot | Figma node | How to reach |
|---|---|---|---|---|
| Listing | 4 settings, toolbar (Last Updated On range, search, filter, Create Passenger App Settings), "You are now viewing 1-4 of 4 records" | APM-03 | 144:203 | open the menu item |
| Listing | same at ~94% zoom; the 8th column "Last Updated On" (date over relative time) starts at the right edge, table scrolls horizontally | PUA-01 | 164:172 | open the menu item, scroll the table right |
| Details (top) | title "A & A", Actions + Edit, Basic Information (3 cols), Linked Trips card, Passenger App Accounts heading | PUA-02 | 164:175 | click a listing row |
| Details (scrolled) | Passenger App Accounts table (Account Type, Name, Phone Number, Email, Account Status, Last Online On), Additional Information | PUA-03 | 164:178 | scroll down |
| Details | Actions dropdown: "View Change History" | PUA-04 | 164:181 | Actions |
| Change history drawer | "A & A's Change History": search, date range, filter, timeline of "Linked Trip / Westpoint - HH:MM" | PUA-05 | 164:184 | Actions > View Change History |
| Linked Trips modal | 6 columns, 16 trips, page 1 of 2 | PUA-06 | 164:187 | Show Linked Trips |
| Create Account modal | Account Type, Name, Phone Number (SG +65), Email, Password; Linked Trips selectable table, "…of 16 trips"; Cancel / Create | PUA-07 | 164:190 | Create Passenger Account |
| Create Account modal | Create on empty form: 4 inline errors ("… is required to save passenger app settings") | PUA-08 | 164:193 | Create |
| Create / Edit drawer (520px) | not in the screenshots (see Assumptions) | – | – | Create Passenger App Settings / Edit |

## Behaviour
- Listing: columns Customer Code, Registration Code, Company Display Name, Subscription, Linked Trips, No. of Accounts, Remarks, Last Updated On, all sortable; row click opens the details page. Search matches customer code, registration code, company name and remarks; the range filters by Last Updated On; the filter popover has a Subscription multi-select (dot on the button while set).
- Details: breadcrumb "Passenger App Settings / Passenger App Settings Details", Return to Listing top right. Title is the Company Display Name. Accounts table sorts by Account Type and Account Status, 10 per page.
- Create Account: required Account Type (Individual / Admin), Name, Email, Password; errors clear per field as it is filled. Success adds the account (Active), bumps No. of Accounts and toasts "Passenger account created successfully".
- "Today" is fixed at 09 Dec 2026 (`TODAY`) so relative times match production ("a month ago", "7 days ago"). Dates print September as "Sept" as production does ("23 Sept 2026, 11:52 am").

## Assumptions (not visible in the screenshots)
- Create / Edit Passenger App Settings is a 520px drawer with Customer Code, Registration Code, Company Display Name, Subscription, Start Date / End Date, Trip Settings, Remarks (the fields the details page shows). Required: first five; error text follows the Create Account wording; failed save toasts "Some required fields are missing. Please check the fields and try again."; success toasts "Passenger app settings created successfully" / "… updated successfully".
- Filter popover content (Subscription only). Last Updated On listing cell shows date only (production's cell is cut off).
- Linked trips for the Westpointdigital settings (13 / 0 / 2) and their accounts are mock; trips per account are not shown anywhere.
- Account rows are not clickable; no edit/deactivate of accounts. Password field has no visibility toggle.

## Differences left
- Shell: our AppLayout (sidebar, no top bar, 28px title) vs production's top bar; the detail breadcrumb's "Passenger App Settings" is plain text, not a blue link (AppLayout takes string crumbs).
- PUA screenshots are at ~94% zoom, so our details page and modals look ~6% larger; modal width is 85% of the viewport (max 1240) to match the screenshot's 105px side margins.
- "Registration Code" / "No. of Accounts" headers wrap onto two lines in production; ours stay on one where the column fits.
- Production's modal trip tables appear to scroll inside a fixed-height body (10th row cut); ours show all rows.

## Open questions
- Details say "28 Trips linked to this setting" but the Linked Trips modal lists 16 records (kept as production shows). Which count is right?
- What do Create Passenger App Settings and Edit look like (drawer or page, fields, validation)?
- What is in the listing filter popover? Can accounts be opened, edited or deactivated?
- Error text "Account type is required to save passenger app settings" in the Create Account modal says "passenger app settings", not "account". Intended?
