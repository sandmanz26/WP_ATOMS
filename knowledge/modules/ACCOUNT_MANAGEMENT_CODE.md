# Account Management (top-level): code build

Built 22 Dec 2026 (round 4). Listing from UAT (`UAT_SITE_MAP.md`, `docs/screens/uat/account-management-listing.jpg`). Screen Compare has no Account Management frames (checked pages 162:2, 164:2, 144:145), so drawers/modals/Activity follow Jira MOVE-4449 (`ACCOUNT_MANAGEMENT_KNOWLEDGE.md` §4–7, §13–16; design file `kI1rSu1FAsPpV5K1EI2HvM` not opened).
Code: `src/components/accountmanagement/`: `index.tsx`, `AccountsTab.tsx`, `ActivityTab.tsx`, `AccountDrawers.tsx` (details, create/edit, suspend, unsuspend), `amData.ts` (36 accounts, activity log), `am.css` (`.amx`).
Menu: top-level right after Staff (key `account-management`).

## Screens and states
| Screen | Source | How to reach |
|---|---|---|
| Accounts tab: tabs left, Create Account on tab row, "Last Updated On :" range, Search Accounts, filter (Full Name, Access Roles, Account Type, Account Status, Last Login), 6 columns, "You are now viewing Accounts 1 – 10 of 36" | UAT + MOVE-4452 | menu |
| Details drawer: name + status tag, Actions (Reset Password, Suspend, Unsuspend, View Change History, disabled with tooltip by status), Edit (disabled when Deactivated), Basic + Additional (+ suspension rows) | MOVE-4455 | row click |
| Create ATOMS Account drawer: Work Email / Access Roles only for Employee, username auto-fill, errors + toast, duplicate username | MOVE-4450 | Create Account |
| Edit drawer (Account Type disabled, Save → listing + toast) | MOVE-4456 | Edit |
| Suspend modal (reason required, max 120) / Unsuspend modal, stay on drawer | MOVE-4453/4457 | Actions |
| Activity tab: "Select account" picker, filter Module / Event Type / Date, empty state "Please select an account to view the account activity" | MOVE-4458 (6 Nov) | Activity tab |

## Measurements (1440x1024) vs UAT
Title 266,111 (UAT same) · Create Account 123x32 at y174 (UAT 123x32 y174) · ink bar y211 (UAT ~210–213) · search y229 · table x266 w1158, header y278 h52, rows 71 (UAT same) · columns 200/180/320/170/140/170 (sum 1180, scrolls as UAT) · dates en-GB ("23 Sept 2026, 9:12 am").

## Assumptions
- All toast, tooltip and modal body copy (Jira points to a copy master list we do not have).
- Reset Password and View Change History (KIV MOVE-4460/4465) show an info toast only.
- Seed has Active/Deactivated as UAT; Suspended is reachable via Suspend.

## Open questions
- Copy master list texts; whether Create Account shows on the Activity tab in UAT (hidden here per MOVE-4458 #CR).
