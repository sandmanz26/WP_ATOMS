# Staff module: code build

Built 22 Dec 2026 from Figma Screen Compare (`EVqdri0sSnM2610T4reZYM`, page `162:2`, frame `162:60`) and the production screenshots `docs/screens/STF-01.png` … `STF-05.png` (1440x921; STF-03…05 were captured at ~93% browser zoom).
Code (staging copy `WP_ATOMS-staging`): `src/components/staff/` (`index.tsx` ModuleRoot, `StaffListPage.tsx`, `StaffActivityTab.tsx`, `CreateStaffModal.tsx`, `staffData.ts`, `staff.css`). Top-level menu item "Staff" (module key `staff`).

## Screens and states
| Page | State | Screenshot | Figma node | How to reach |
|---|---|---|---|---|
| Staff tab | listing (columns Staff, Departments, Job Title, Contact Number, Employment Date, Last Login, Access Roles; horizontal scroll) | STF-01 | `162:62` | Menu "Staff" |
| Staff Activity tab | no staff picked: "Please select a staff to view staff activity" | STF-02 | `162:66` | Tab "Staff Activity" |
| Create new staff modal | blank, "Create staff" disabled | STF-03 | `162:70` | "Create Staff" button |
| Create new staff modal | Access Roles dropdown grouped by role group | STF-04 | `162:74` | Click Access Roles in the modal |
| Staff tab | filter popover (Department, Job Title, Access Role, Status, Clear All Filters) | STF-05 | `162:78` | Filter icon button right of the search |

## Behaviour
- Page: title "Staff", tabs Staff / Staff Activity (AntD `Tabs`), "Create Staff" (primary, plus icon) on the tab bar's right, shown on both tabs.
- Staff tab: search "Search for staff" over name, email, username, job title, phone; sort on Staff, Job Title, Employment Date; filter popover with four multi-selects; a dot on the filter button when any filter is set; pagination "You are now viewing a-b of n staff" (10/20/50).
- Rows: grey initials avatar, name, email (small, blue-grey); "-" for empty values; phone as "+65 xxxxxxxx"; dates "DD MMM YYYY" with September written "Sept" (as production); Last Login shows date plus relative time.
- Staff Activity tab: "Last Updated On :" range, "Search Staff" searchable select, filter button; empty-state card until a staff is picked.
- Create new staff (572px modal): Username (max 30, counter "0 / 30"), Given Name + Family Name (one row), Work Email Address, Departments (multi), Job Title, Contact No. (SG flag select + "+65" prefix, large size), Employment Start Date ("Select Date"), Access Roles (multi, grouped: Management, Human Resource, Finance, Operations, Sales). All required. "Create staff" is disabled until every field is valid (silent `validateOnly` on every change). Create adds the staff to the top of the list, switches to the Staff tab and toasts "Staff created successfully".
- Role groups and roles match the Role module: Management (Super Admin); Human Resource (Head of Human Resources, Human Resource Manager); Finance (Head of Finance, Finance Manager); Operations (Head of Operations, Operations Manager, Operations Executive, Inspector); Sales (Head of Sales, Sales Manager).

## Assumptions (not visible in the screenshots)
- Success toast text "Staff created successfully"; new staff get status Active and no last login.
- Access Roles column after Last Login (only its header edge "Access R…" and "Operation…" are visible in STF-03); table scrolls horizontally.
- Validation: SG phone 8 digits starting 3/6/8/9, email format, unique username; no inline error texts are shown because the button is simply disabled.
- Department options (Management, Human Resources, Finance, Operations, Sales), Status options (Active, Inactive), country select has SG only.
- Staff Activity after picking a staff: a simple table (Date & Time, Module, Activity) from mock data; its filter popover has one "Module" multi-select + Clear All Filters.
- Pagination (not visible; the screenshots cut off before the table end).
- No row click / staff details / edit / deactivate: none appear in the screenshots, so none were built.
- The back office rows after the eight production rows (Daniel Roy, Siti Nurhaliza Binte Ahmad, Wei Ming Tan, etc.) are invented realistic data; "Ops One QATEST" and the driver rows are copied from STF-01/05.

## Differences left
- Shell: our AppLayout (sidebar, no top bar, 28px title, 32px padding) instead of production's top bar; content sits ~80px higher.
- Relative times use the real current date, so e.g. "02 Dec 2026" reads "20 days ago" instead of production's "6 days ago".
- The empty leading table column (~104px before Staff) is reproduced as in production; its purpose is unknown.
- Modal top offset set to 150px to match STF-03 (scaled); like production, the "Create staff" button sits below the fold at 921px height.

## Open questions
- What is the blank first table column in production for (row selection, expand)?
- Which columns follow Last Login (Access Roles, Status, Actions)?
- What does Staff Activity show once a staff is picked, and what does its filter contain?
- Are Departments and Access Roles truly multi-select (labels are plural)?
