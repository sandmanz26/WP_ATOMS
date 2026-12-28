# Jira snapshot — index

Offline copy of every module epic in Jira project MOVE (westpoint.atlassian.net), fetched **2026-11-26**. It exists so a Claude session without the Atlassian connector can still read the tickets. Each file holds the epic plus every child ticket with its full description (markdown).

**Rules:** Jira is the source of truth. A session with Jira access should refresh this snapshot before relying on it for recent edits. A session without Jira must say it is working from the snapshot dated above.

| Epic | Module | Status | Tickets | File |
|---|---|---|---|---|
| MOVE-125 | WLA: Operations - Fleet | To Do | 40 | `MOVE125_WLA_OPERATIONS_FLEET_TICKETS.md` |
| MOVE-129 | WLA: Operations - Trips | To Do | 36 | `MOVE129_WLA_OPERATIONS_TRIPS_TICKETS.md` (fetched 2026-12-27) |
| MOVE-137 | WLA: Operations - Incidents | To Do | 40 | `MOVE137_WLA_OPERATIONS_INCIDENTS_TICKETS.md` (fetched 2026-12-27) |
| MOVE-131 | WLA: Operations - Route Point Manager | To Do | 10 | `MOVE131_WLA_OPERATIONS_ROUTE_POINT_MANAGER_TICKETS.md` |
| MOVE-132 | WLA: Operations - Routes | To Do | 32 | `MOVE132_WLA_OPERATIONS_ROUTES_TICKETS.md` (fetched 2026-12-28) |
| MOVE-136 | WLA: Operations - Customer Notification | To Do | 36 | `MOVE136_WLA_OPERATIONS_CUSTOMER_NOTIFICATION_TICKETS.md` |
| MOVE-1608 | WLA: Operations - Live Tracking | In Progress | 59 | `MOVE1608_WLA_OPERATIONS_LIVE_TRACKING_TICKETS.md` |
| MOVE-1963 | WL Mobile Apps: Passenger - Trips | To Do | 20 | `MOVE1963_WL_MOBILE_APPS_PASSENGER_TRIPS_TICKETS.md` |
| MOVE-2397 | WLA: Sales - Customer Contracts | To Do | 56 | `MOVE2397_WLA_SALES_CUSTOMER_CONTRACTS_TICKETS.md` (fetched 2026-12-27) |
| MOVE-2543 | WLA: Change Requests | To Do | 39 | `MOVE2543_WLA_CHANGE_REQUESTS_TICKETS.md` |
| MOVE-3410 | WLA: HR - Leave | To Do | 57 | `MOVE3410_WLA_HR_LEAVE_TICKETS.md` |
| MOVE-3411 | WLA: HR - Payroll | To Do | 15 | `MOVE3411_WLA_HR_PAYROLL_TICKETS.md` |
| MOVE-3412 | WLA: HR - Personal Dashboard | To Do | 23 | `MOVE3412_WLA_HR_PERSONAL_DASHBOARD_TICKETS.md` |
| MOVE-3429 | WLA: HR - Roster | To Do | 36 | `MOVE3429_WLA_HR_ROSTER_TICKETS.md` |
| MOVE-4021 | WLA: HR - Claims | To Do | 14 | `MOVE4021_WLA_HR_CLAIMS_TICKETS.md` |
| MOVE-4113 | WL Mobile Apps: Driver - Accounts Tab | To Do | 18 | `MOVE4113_WL_MOBILE_APPS_DRIVER_ACCOUNTS_TAB_TICKETS.md` |
| MOVE-4449 | WLA: ATOMS Account Management | To Do | 14 | `MOVE4449_WLA_ATOMS_ACCOUNT_MANAGEMENT_TICKETS.md` |

## Refreshing

1. Run `searchJiraIssuesUsingJql` (cloudId `e42e860c-a0bf-47e3-8f55-c39fb332b7c5`) with `parent in (<epics>) OR key in (<epics>)`, fields `summary, description, status, updated, parent, issuetype`, `responseContentFormat: markdown`, `maxResults: 100`, paging with `nextPageToken` until `hasNextPage` is false.
2. Large results are saved to files; copy each page to the scratchpad.
3. `python3 -I tools/jira-snapshot.py <YYYY-MM-DD> page1.json page2.json …`
4. Add new epics to the JQL when a new module starts. Not included: comments, attachments, sub-tasks of child tickets, changelog.
