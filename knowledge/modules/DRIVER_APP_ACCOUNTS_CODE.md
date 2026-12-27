# Driver App Accounts module (App Management): code build

Built 22 Dec 2026 from Figma Screen Compare (`EVqdri0sSnM2610T4reZYM`): listing page `144:179` (frame `144:206`) and detail round page `164:2` (frame `164:194`), exported as `docs/screens/APM-04.png` and `DAA-01.png` … `DAA-07.png` (1440x921; APM-04 is at 100%, DAA-01…07 at ~93%, which are the size reference).
Code: `src/components/driverappaccounts/` (`index.tsx` ModuleRoot + create/edit state + toasts, `DaaListPage.tsx` toolbar + filter tags + table, `DaaDetailDrawer.tsx`, `DaaFormDrawer.tsx` create/edit drawer, `driverAppAccountsData.ts` mock data + date helpers, `daa.css`). Menu: App Management > Driver App Accounts (module key `driver-app-accounts`).

## Screens and states
| Page | State | Screenshot | Figma node | How to reach |
|---|---|---|---|---|
| Listing | Fleet Owner filter "WP Digimon" preapplied, "No data", Clear All | APM-04 | 144:210 | open the menu item (wait for the toast to go) |
| Listing | same, with toast "A database error occurred. Please try again later." | DAA-01 | 164:198 | open the menu item (toast shows on open) |
| Listing | hover on Clear All | DAA-02 | 164:201 | hover Clear All |
| Listing | filter cleared: 12 records, sorted by Last Updated On (desc); "Click to sort ascending" tooltip on Fleet Owner | DAA-03 | 164:204 | click Clear All (or close the tag), hover the Fleet Owner header |
| Details drawer (615px) | deactivated account: no Edit; Deactivated On / By, Deactivate Reason | DAA-04 | 164:207 | click the "QATEST Driver1" row |
| Details drawer | active account with Edit | DAA-05 | 164:210 | click the "Tom Lim" row |
| Create drawer (737px) | Account Type "Own" and Fleet Owner "WP Digimon" disabled, Driver select, Phone Number disabled, Password prefilled | DAA-06 | 164:213 | Create Driver App Account |
| Create drawer | Create with no driver: toast "Some required fields are missing. Please check the form and try again." + "Please select a driver" | DAA-07 | 164:216 | Create in the empty drawer |

## Behaviour
- Production opens with the Fleet Owner filter set to the signed-in company (WP Digimon) and the query fails (DAA-01 toast), so the table is empty. We reproduce that: on open the list is treated as a failed load (empty + error toast). Any filter, search or date change (Clear All, closing the tag, the filter popover) reloads normally, so the records in DAA-03…05 are reachable by clearing the filter; re-applying Fleet Owner = WP Digimon then shows WP Digimon's own drivers (Jr Jam, Muhammad Hafiz, Tan Ah Kow).
- Columns: Fleet Owner (first owner + "+N" tag, tooltip lists the others), Driver, Phone Number, Account Status (green Active / red Deactivated tag), Last Online On, Last Updated On (date + relative time, "-" when never). All but Phone Number sort; default Last Updated On descending; AntD sorter tooltips.
- Dates use production's "Sept" month spelling. "Now" is fixed at 08 Dec 2026 15:30 (`NOW` in the data file) so "a day ago", "19 days ago" etc. match the screenshots; new/edited records are stamped with `NOW`.
- Row click opens the details drawer: name, status tag, Edit (active only), Basic Information (Account Type, Fleet Owners, Phone Number, Driver Status, Last Online On), Additional Information (Last Updated On/By, Created On/By, and for deactivated accounts Deactivated On/By and Deactivate Reason).
- Create: Driver required; selecting one fills Phone Number (derived with `Form.useWatch`, not `setFieldValue`, see lesson). Success adds an Own / WP Digimon / Active account at the top and toasts "Driver app account created successfully".
- Pagination "You are now viewing 1-10 of 12 records" when there are records.

## Assumptions (not visible in the screenshots)
- The database error is modelled as a failure of the preapplied-filter load only.
- Filter popover content: Fleet Owner and Account Status multi-selects (only the Fleet Owner tag is visible in production).
- Password is prefilled with a generated 12-character password (production shows a redacted filled field and no Password error in DAA-07); its info tooltip text and the "Please enter a password" message are ours.
- Driver options (Ahmad Faizal, Lim Wei Jie, Rajesh Kumar, Siti Nurhaliza) and records after Jr Jam (Muhammad Hafiz, Tan Ah Kow, Kumar Raj), the Deactivate Reason texts ("QATEST account clean-up" etc., production value cut off), Last Updated By names other than those shown.
- Edit (from DAA-05) reuses the create drawer: title "Edit Driver App Account", Driver locked, Password optional, button "Save", toast "Driver app account updated successfully". No deactivate/reactivate action.
- Success toast text for create.

## Differences left
- Shell: our AppLayout (sidebar, no top bar) puts content ~50px higher and ~150px narrower than production, so table columns are proportionally narrower; Fleet Owner cells are kept on one line.
- APM-04 is captured at 100% and is larger than DAA-01…07; we follow the DAA size.
- Font rendering: production text is slightly lighter/narrower.

## Open questions
- Is the database error on open a production bug (the filtered query fails) or expected? With the bug fixed, the default view should list WP Digimon's own accounts.
- Edit form fields, deactivate/reactivate flow, and what the Password info icon says.
- Filter popover fields.
