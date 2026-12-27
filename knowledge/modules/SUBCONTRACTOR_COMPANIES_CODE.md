# Sub-contractors (companies) module (Operations): code build

Built 22 Dec 2026 from Figma Screen Compare (`EVqdri0sSnM2610T4reZYM`): listing on page `144:145`, frame `144:151`; detail round on page `164:2`, frame `164:96`. Exported production screenshots `docs/screens/SUB-01.png` … `SUB-09.png` (1440x921; SUB-01 is captured at a slightly larger scale than SUB-02…09, so SUB-02…09 are the size reference).
Code: `src/components/subconcompanies/` (`index.tsx` ModuleRoot + page switch + toasts, `SubconListing.tsx` highlight cards, toolbar, filter popover, chips, table, `SubconForm.tsx` create / edit page, `subconCompaniesData.ts` mock rows and helpers, `subconcompanies.css`). Menu: Operations > Sub-contractors (module key `subcontractors`). Not to be confused with SUBCONTRACTORS_CODE.md, which is the Sub-contractor Drivers / Fleet module in `src/components/subcontractors/`; this module only reuses `PaginationBar` (leave) and `Flag` (fleet) read-only.

## Screens and states
| Page | State | Screenshot | Figma node | How to reach |
|---|---|---|---|---|
| Listing | highlight cards 1 / 0 / 2, toolbar, table (Sub-contractor, Person-in-charge, Remarks, Sub-contractor Status, Approval Status, Last Updated) | SUB-01 | 144:155 | open the menu item |
| Create Sub-contractors | empty form, Person-in-Charge tab selected, page at top | SUB-02 | 164:100 | Create Sub-contractor, click the Person-in-Charge tab, scroll back up |
| Create Sub-contractors | Create on empty form: toast, 4 inline errors, tab badges 1 / 3 | SUB-03 | 164:103 | Create |
| Create Sub-contractors | Send for Approval on empty form: second toast, plus UEN and Email "required for approval" errors, badges 2 / 4 | SUB-04 | 164:106 | Send for Approval |
| Create Sub-contractors | Billing Information tab selected, page scrolled to the bottom (Billing card) | SUB-05 | 164:109 | Billing Information tab |
| Listing | filter popover, Subcontractor Status dropdown open (Active, Deactivated, Suspended) | SUB-06 | 164:112 | funnel button, click Subcontractor Status |
| Listing | Approval Status dropdown open (Approved, Pending Approval, Pending Information) | SUB-07 | 164:115 | Approval Status select in the popover |
| Listing | chips "Subcontractor Status: Active", "Approval Status: Pending Approval", Clear All, red dot on the funnel, empty table "No data" | SUB-08 | 164:118 | pick Active + Pending Approval, close the popover |
| Listing | row click fails: toasts "Requested data could not be found." and "Failed to fetch Sub-contractor details" | SUB-09 | 164:121 | click the Kaya Travel row |

## Behaviour
- Highlight cards count rows by approval status and toggle a filter on that status (blue border while on).
- Toolbar: "Last Updated On :" range picker (filters by last-updated day), "Search Sub-contractors" (name, business phone, PIC name, PIC phone, remarks), funnel with filter popover, "Create Sub-contractor".
- Filter popover (no arrow, bottom-right): single searchable selects with clear; "Clear all filters". While any filter is set: red dot on the funnel, a chip per filter (closable) and a primary "Clear All" under Create.
- Table: all columns sortable (default last updated, newest first); avatar with initials; PIC phone and business phone in small grey under the name; "Last Updated" shows date ("Sept" for September as in production) and relative time rounded like moment `fromNow`. Pagination bar below (`PaginationBar`, 10 / page).
- Row click: records flagged `detailsMissing` (Kaya Travel) show the two error toasts of SUB-09 and stay on the listing; other rows open the edit page (see Assumptions).
- Create page: breadcrumb "Sub-contractors / Create Sub-contractors", "Return to Listing" top right; title "Create Sub-contractors" with Cancel, Create, Send for Approval. Tab bar (Basic Information, Person-in-Charge, Billing Information) scrolls to the card and marks the clicked tab; it shows a red count badge with the number of field errors in each section (on the selected tab the badge is translucent white).
- Basic Information: Company Name*, UEN No. (tooltip), Website; Business Contact No. (SG / MY + number), Country of Incorporation*, Country of Operation* (default Singapore, with flag); Postal Code + Search, Street Address (disabled, filled by Search), Unit No., Building Name.
- Person-in-Charge: Given name*, Family name*, Contact No.*; Email address (tooltip), Remarks (0 / 500 counter).
- Billing Information: GST Registered? Yes / No; Unit No., Building Name, Postal Code + Search, Street Address (disabled) and "Same As Office Address".
- Validation: Create needs Company Name, Given name, Family name, Contact No. Send for Approval also needs UEN No. ("UEN No. is required for approval") and Email address ("Email address is required for approval"). Failure toasts "Some required fields are missing or invalid. Please check the form and try again." (via `message.useMessage`).
- Success: Create adds the row as Pending Information, Send for Approval as Pending Approval, both Active; back to the listing with a success toast.

## Form mix (28 Dec 2026)
Create and Edit can be mixed like the other screens; panel "Sub-contractor form", only on the form page. UAT (`style=uat`) stays as built. Files: `useSubconForm.ts` (values, rules, both saves, shared by both looks), `SubconForm.tsx` (UAT look and the switch), `SubconFormMix.tsx` (in `formmix/FormFrame`), `formMix.ts` (parts, suggestion per style, audit), `formControls.tsx`. Address: `#/subcontractors?page=create&style=…&form=…`.
| Part | Problem in the UAT form | Options |
|---|---|---|
| Basic Information | ten fields without a break | all together, small titles, address as its own section |
| Address | Street Address looks like a field but only Search fills it | one row, same width as other fields, street as text, grey block |
| Same as office | asked after the four fields it fills | checkbox below, checkbox on top, choice that hides the fields and shows the address as one line |
| Needed for approval | the extra needs of Send for Approval show only after pressing | after pressing, marked at the fields, checklist on top, count at the buttons |
| Save and send | two equal blue buttons | both blue, send stands out, save stands out, send in a menu |
| GST Registered | cannot be emptied after a wrong click | radio, buttons, with "Not set", dropdown with a cross |

- Two columns: Basic Information is the narrow left column, so the reading order stays.
- Phone fields have no option: the code is shown twice (SG and +65), which is small and not a task problem.
- In the mix a ticked "Same As Office Address" follows later changes of the office address. UAT copies once, when it is ticked (kept as built, see Open questions).
- Hidden billing fields stay mounted: antd saves only fields that are in the form.

## Assumptions (not visible in the screenshots)
- No detail screen exists in the screenshots (the only row click shown fails), so a working row opens the same form as "Edit <company name>" with Save / Send for Approval, breadcrumb "Sub-contractors / Edit Sub-contractors". Edit keeps the approval status on Save and sets Pending Approval on Send.
- Tabs change only on click (no scroll-spy). Production shows Person-in-Charge selected with the page at the top, which only fits a clicked tab followed by scrolling up.
- Toast texts on success ("Sub-contractor created successfully", "Sub-contractor sent for approval", "<name> has been updated", "<name> has been sent for approval") and on a failed postal search ("No address found for this postal code."). Postal lookup is a 4-entry mock.
- Tooltip texts for UEN No., Postal Code, Email address, GST Registered?. Email format check.
- "Same As Office Address" copies the office unit, building, postal code and street and disables the billing address fields.
- Rows 7–11 and the details behind every row (UEN, email, addresses) are invented; one Pending Information row so the card reads 1. Highlight cards act as filters. Pagination bar (not visible in SUB-01).

## Differences left
- Shell: our AppLayout (sidebar, no top bar) vs production's top bar, so content sits ~50px higher and is ~150px narrower; columns are narrower, so the long company name wraps one word earlier.
- The filter popover opens under the funnel and is ~30px narrower than production's.
- Production quirk kept: the Approval Status filter offers no "Rejected" although rows and a card use it; label reads "Subcontractor Status" (no hyphen) in the filter and chips, "Sub-contractor Status" in the table.

## Open questions
- What should a working row click open (detail page, drawer, or edit form)? Why does Kaya Travel fail to load?
- Should the Approval Status filter include Rejected?
- Do the tabs follow scroll position (scroll-spy) or only clicks?
- Success toast texts, postal-code lookup source and its not-found message, and what "Same As Office Address" does to the billing fields.
- Should a ticked "Same As Office Address" follow a later change of the office address? The mix does, the UAT look does not.
