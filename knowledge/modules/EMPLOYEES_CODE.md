# Employees module (Human Resources): code build

Built 22 Dec 2026 from Figma file Screen Compare (`EVqdri0sSnM2610T4reZYM`, page `162:2`, frame `162:82`) and its exported production screenshots `docs/screens/EMP-01.png` … `EMP-04.png` (1440x921, captured at 100%).
Code (staging copy `WP_ATOMS-staging`): `src/components/employees/` (`index.tsx` ModuleRoot, `EmployeeListPage.tsx`, `CreateEmployeeDrawer.tsx`, `employeesData.ts`, `employees.css`). Highlight cards reuse `HighlightCard` from `src/stories/components/parts/c-listing.tsx`. No stories.

## Screens and states
| Page | State | Screenshot | Figma node | How to reach |
|---|---|---|---|---|
| Listing | default: cards 2 / 0 / 0, table, pagination | EMP-01 | `162:84` | Menu "Employees" |
| Create Employee drawer (738px) | blank form | EMP-02 | `162:88` | "Create Employee" |
| Create Employee drawer | required errors + error toast | EMP-03 | `162:92` | "Create" with the form empty |
| Create Employee drawer | Employment Eligibility dropdown open (errors still shown) | EMP-04 | `162:96` | after EMP-03, click the Employment Eligibility select |

## Behaviour
- Listing: newest update first; sort on Full Name, Employment Eligibility, Hiring Company, Department, Job Title (Access Role not sortable, as in EMP-01); search over name, eligibility, company, department, job title, access role; Last Updated On range; table scrolls horizontally, last column Employment Status (Draft blue / Active green tag; only its "E" is visible in EMP-01). Pagination "You are now viewing Employee a–b of n", 10/20/50 per page. Empty values show "-".
- Highlight cards are derived from the data: Draft Employees (status Draft), Probation Overdue (probation end before today), Vocational Licence Expiring in ≤ 30 Days (expiry within 0–30 days).
- Create drawer: Given Name | Family Name, Employment Eligibility (Select: Citizen, Permanent Resident, Work Pass Holder, Work Pass Not Required) | Driver Profile Required (Yes / No radio, no default), Mobile Number (+65 code + number) | Email. Required: the first four. Invalid submit → inline "<Label> is required to save employee" + toast "Some required fields are missing or invalid. Please check the employee and try again."
- Valid Create → new employee added at the top as Draft (Draft card +1), drawer closes, toast "Employee created successfully".

## Assumptions (not visible in the screenshots)
- Three extra Active employees (Hafiz Rahman, Wei Ming Tan, Priya Nair; Westpoint Transit / Westpoint Coaches; Operations / Human Resources; Bus Captain, Head of Operations, HR Executive; access roles Operations Executive, Head of Operations, Super Admin). They do not change the card counts (2 / 0 / 0), but the listing shows 5 rows ("1–5 of 5") instead of 2.
- New employees are created as Draft; success toast text "Employee created successfully".
- Mobile Number must be 8 digits ("Mobile Number must be 8 digits"); Email format message "Email format is invalid". Both optional.
- Filter button opens a popover with two multi-selects (Employment Eligibility, Employment Status); production's filter content is not shown.
- Highlight cards are not clickable; table rows do nothing on click (no details page/drawer in the screenshots).
- Cancel / X close without a confirm dialog.

## Differences left
- Shell: our AppLayout (sidebar, no top bar, 13px breadcrumb, 28px title, 32px padding) instead of production's top bar; content sits ~58px higher and the table is ~24px narrower, so the Employment Status column's "E" is scrolled fully out of view.
- Font: the app uses the system font stack; production renders Helvetica Neue (slightly narrower text).
- Highlight-card labels are a touch lighter than production's.

## Open questions
- What does the production filter popover contain, and do the highlight cards act as quick filters?
- Real mobile/email validation rules and messages; what row click opens (employee details page?).
- Is "Draft" the correct initial status for a newly created employee?
