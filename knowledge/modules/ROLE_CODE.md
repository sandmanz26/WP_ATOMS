# Role module (Roles and Permissions): code build

Built 22 Dec 2026 from Figma Screen Compare (`EVqdri0sSnM2610T4reZYM`, page `162:2`, frame `162:122`) and its exported
production screenshots `docs/screens/ROL-01.png` … `ROL-05.png` (1440x921). Built in the staging copy
(`WP_ATOMS-staging`); module key `role`, menu item "Role", breadcrumb "Roles & Permissions", page title "Roles and Permissions".
Code: `src/components/role/` (`index.tsx` ModuleRoot with tabs, Create Role button and modal wiring, `EditPermissionsTab.tsx`
roles list + overview + permission editor, `RoleTableTab.tsx`, `CreateRoleModal.tsx`, `roleData.ts`, `role.css`, prefix `rol-`).
No stories (screens live in the app only).

## Screens and states
| Screen / state | Screenshot | Figma node | How to reach it in the app |
|---|---|---|---|
| Edit Permissions tab, All roles overview (4 stat cards, Needs attention, "Select a role" empty state) | ROL-01 | 162:124 | Menu "Role" (default tab; or click "All roles overview") |
| Role Table tab | ROL-02 | 162:128 | Click tab "Role Table" |
| Create Role modal, empty | ROL-03 | 162:132 | Click "Create Role" |
| Create Role modal, required errors | ROL-04 | 162:136 | In the modal, click "Create role" (or "Create & set permissions") with empty fields |
| Permission editor for Head of Human Resources (2 / 206, 1 / 32, 0, Granted 1 / Untouched 31, Role "2 of 4") | ROL-05 | 162:140 | Click "Head of Human Resources" in the roles list (or its row in Role Table) |

## Data
- 11 roles in 5 groups, permission counts as in ROL-01: Super Admin 133; Head of Human Resources 2, Human Resource Manager 4;
  Head of Finance 0, Finance Manager 0; Head of Operations 106, Operations Manager 151, Operations Executive 86, Inspector 0;
  Head of Sales 0, Sales Manager 34 (count not visible, assumed).
- Catalogue: 206 permissions in 32 modules. First five modules as seen in ROL-05 (Administrator, Management, Role (4),
  Tenant Management, "Operations - Sub-Constractors", spelling kept from production); the other 27 are ERP modules
  (Staff … Personal Dashboard). Permissions whose name starts with Delete / Terminate / Deactivate / Suspend / Cancel / Void
  are destructive. Exactly 6 roles grant destructive ones (Super Admin, Human Resource Manager, Head of Operations,
  Operations Manager, Operations Executive, Sales Manager). Head of HR grants Role › View roles + Edit role permissions.
- Role Table dates from ROL-02 (created 10 Apr 2025; last updated 24 Jun 2026, 29 Jan 2026, …); relative times are computed
  against a fixed reference `NOW = 2026-11-25` so they read as in the screenshot ("5 months ago").

## Behaviour
- Roles list: search, order select (Grouped order / A to Z / Most permissions), collapsible groups with role counts,
  zero counts in orange, "N total · N empty". Selected role is highlighted with a ⋮ menu (Delete role, with confirm).
- Overview stats: Roles, Role Groups, Granting Nothing, Duplicated Names (case-insensitive title duplicates). Needs attention
  lists roles granting nothing and roles granting destructive permissions, in grouped order.
- Editor: stats Permissions Granted, Modules Touched, Destructive Permissions; role title + group tag; "Copy from role"
  (dropdown, replaces this role's grants); "Compare with up to 3 roles" adds read-only columns. Search permissions
  (auto-expands matching modules), segmented All / Granted / Untouched (counts are modules). Module rows: + / − expands
  permissions; tag "Nothing granted" / "n of N" (blue partial, green full); module checkbox grants or clears all,
  indeterminate when partial. Permission rows: checkbox, red "Destructive" tag. Every change updates all counts live.
- Last opened role is stored in localStorage (`wp-role-last-opened`) and reopened on the next visit; "All roles overview" clears it.
- Role Table: search by role name, filter popover (Role Group multi-select, dot on the button when active), all four columns
  sortable, row click opens that role in Edit Permissions. Pagination appears above 10 rows.
- Create Role: Role Title (required, max 50, counter), Role Group (required, 5 groups). "Create role" adds the role (0
  permissions) and toasts "Role created successfully"; "Create & set permissions" also opens it in the editor.

## Assumptions (not visible in the screenshots)
- Sales Manager's count (34) and the whole permission catalogue beyond the five visible module names and Role's 4.
- Order options other than "Grouped order"; the ⋮ menu content (only Delete role); Copy from role as a dropdown that copies
  immediately; compare columns placed after the Editing column with a "COMPARE" kicker; the expanded permission rows and the
  "Destructive" tag; the full-module "n of N" tag in green.
- Role Table filter contents (Role Group); the empty first column of the table is kept blank (production shows nothing there).
- Toast texts "Role created successfully" / "Role deleted"; no duplicate-title validation (duplicates only counted in the stat).
- Edits stamp "Date Last Updated" with the fixed reference date, not the real date.

## Differences left
- Shell: our AppLayout (sidebar, no top bar, 13px breadcrumb, 28px title, 32px page padding) instead of production's top
  bar and 18px padding, so content sits ~70px higher and the right column is a little narrower (stat cards 181px vs 183px).
- ROL-03…05 were captured at ~93% browser zoom (wider CSS viewport), so production cards there look wider than ours at 1440.
- Role Table header shows a faint 1px separator at column starts (AntD sorter header), production has none.
- System font renders slightly wider than production's font.

## Open questions
- What does the ⋮ menu on a selected role contain (rename, duplicate, delete)?
- Real Sales Manager permission count and the real module / permission catalogue (only 5 of 32 module names are visible).
- Does "Copy from role" replace or merge, and does it ask for confirmation? Where do compare columns go?
- Is a duplicate role title blocked on create (the overview counts "Duplicated Names")?
