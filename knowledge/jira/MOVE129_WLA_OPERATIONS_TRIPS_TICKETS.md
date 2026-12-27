# MOVE-129 · WLA: Operations - Trips  — Jira snapshot

Snapshot of epic MOVE-129 and all child tickets, fetched 2026-12-27 for sessions without Jira access. Jira stays the source of truth; refresh with `tools/jira-snapshot.py` (see `JIRA_SNAPSHOT_README.md`).

- Epic status: To Do · last updated 2026-03-10
- Child tickets: 36

## Ticket list

| Key | Type | Status | Updated | Summary |
|---|---|---|---|---|
| MOVE-1055 | Story | Done | 2026-08-25 | Create Trip (Trip Type = Internal Ops) |
| MOVE-1056 | Story | Done | 2026-03-25 | Edit Trip (Trip Type = Internal Ops)  |
| MOVE-1057 | Story | Ready For QA Testing | 2026-09-10 | Auto-Create Sales Trips from Quotation (Trip Type =/= Internal Ops)  |
| MOVE-1058 | Story | Ready For QA Testing | 2026-08-07 | Edit Sales Trip (Trip Type =/= Internal Ops)  |
| MOVE-1059 | Story | Done | 2026-03-21 | Trip Details Drawer |
| MOVE-1060 | Story | Done | 2026-03-09 | Trip Details Page |
| MOVE-1061 | Story | Done | 2025-07-23 | Trips Listing  |
| MOVE-1062 | Story | Done | 2026-04-30 | Trips Highlights |
| MOVE-1063 | Story | Done | 2026-03-15 | Download Trips |
| MOVE-1064 | Story | Done | 2026-03-21 | Delete Trips (Trip Type = Internal Ops) |
| MOVE-1065 | Story | Done | 2026-07-06 | Trips Change History |
| MOVE-1373 | Story | Done | 2025-07-14 | [Create Trip] Example active days options and scenarios |
| MOVE-1374 | Story | Done | 2025-07-14 | [Create Trip] Active Days Options |
| MOVE-1375 | Story | Done | 2025-11-07 | [Create Trip] Fields for each active days rule |
| MOVE-1376 | Story | Done | 2026-03-25 | [Create Trip] Fields for each assignment of fleet owner, vehicle, driver |
| MOVE-1604 | Story | Done | 2026-03-15 | [Trips] UAT Bugs (WIP) |
| MOVE-1634 | Story | Done | 2026-08-25 | Bulk Add Blackout Days for Multiple Trips |
| MOVE-1709 | Task | To Define Tasks | 2026-08-17 | [After Sales] Implement customer code filter/search on trip listing |
| MOVE-2003 | Story | Done | 2026-03-15 | Public Hoilday Logic |
| MOVE-2005 | Task | Done | 2026-04-10 | [QA - Trips] Re-Testing |
| MOVE-2138 | Story | Done | 2026-03-21 | Limit Active Day Rule to 2 Year Period |
| MOVE-2321 | Story | Done | 2026-04-14 | [Ops UAT Bugs] Trips  |
| MOVE-2389 | Bug | Closed | 2026-06-12 | [BE] Preventing reset ADR when user updates the trip startdate |
| MOVE-2935 | Story | Ready For QA Testing | 2026-08-25 | Cancel Sales Trip |
| MOVE-3465 | UAT Bug | Reopened | 2026-08-17 | [Trips] Incorrect Change History Data  |
| MOVE-3516 | QA Task | Done | 2026-08-28 | [QA] Auto-Create Sales Trips from Quotation (Trip Type =/= Internal Ops)  |
| MOVE-3562 | Story | To Define Tasks | 2026-07-13 | Auto-end Sales Trip when Linked Customer Contract Ends |
| MOVE-3665 | QA Task | Done | 2026-08-28 | [QA] Cancel Sales Trip |
| MOVE-3739 | QA Task | Done | 2026-10-05 | [QA] Edit Sales Trip (Trip Type =/= Internal Ops)  |
| MOVE-3756 | UAT Deployment | Done | 2026-08-13 | [UAT Deploy] [QA] Auto-Create Sales Trips from Quotation (Trip Type =/= Internal Ops)  |
| MOVE-3892 | Task | Ready For QA Testing | 2026-09-16 | [Redo] Trips Change History |
| MOVE-3919 | QA Task | Done | 2026-08-28 | [QA] [Redo] Trips Change History |
| MOVE-3932 | UAT Deployment | Done | 2026-09-14 | [UAT Deploy] [QA] [Redo] Trips Change History |
| MOVE-3995 | UAT Deployment | Done | 2026-09-14 | [UAT Deploy] [QA] Cancel Sales Trip |
| MOVE-4270 | UAT Deployment | Pending Deploy (UAT) | 2026-12-04 | [UAT Deploy] [QA] Edit Sales Trip (Trip Type =/= Internal Ops)  |
| MOVE-5106 | Story | To Define Tasks | 2026-12-22 | [CR] Edit Sales Trip (Trip Type =/= Internal Ops) - Linked Route is Required |

---

## MOVE-1055 · Create Trip (Trip Type = Internal Ops)

*Story · Done · updated 2026-08-25*

**User Story**

As an operations staff, I want to create trips for internal ops purposes (e.g. training, standby), which are not linked to any customer or sub-con contracts.

All other trip types should be created by Sales via the Quotations/Contracts module. <custom data-type="smartlink" data-id="id-0">https://westpoint.atlassian.net/browse/MOVE-1057</custom> 

  
**Business Requirements**

1. **Input basic trip information**

| **Label** | **Field Type** | **Required** | **Validation** |
| --- | --- | --- | --- |
| Trip Type | Disabled | - | Default input = internal operations |
| Capacity | Number input | Required | - |
| Customer Code | Dropdown | Optional |  |
| Start Time & End Time | Time picker | Required | When trip has linked route selected If user input start time → end time auto-populated based on duration of linked route If user input end time → start time auto-populated based on duration of linked route  When trip has no linked route  User can manually input both start and end time  When user selects linked route Start time remains the same End time auto-populated based on duration of linked route  Toaster message to inform user that end time has auto-updated |
| Start Date  | Date Picker | Required | Cannot select past date |
| End Date | Date Picker | Optional | Must be later than start date |
| Instructions to Driver | Text input | Optional | Character limit 120 |

2. **Create schedule: active days & blackout days**

* Required field: trip requires at least one active days rule to be created 

* Active days define when a trip is happening i.e. trip appear on dates in the daily schedule based on the trip’s active days rule(s)
* Each active day rule has an effective date and end date (i.e. the effective period of the active days rule) 
* User can add >1 active day rule per trip

    * But each active day rule should not overlap in effective periods
    
* See fields for each active days rule [here](https://westpoint.atlassian.net/browse/MOVE-1375)

* Each active days rule appear as an “active days card” in the “schedule: active days” section of the create trip page
* “Active days card” can be collapsed or expanded 

    * Default expanded after assigning driver to active days rule 
    

| **“Active Days Card” Info** | **Description/ Example** | **Collapsed View** | **Expanded View** |
| --- | --- | --- | --- |
| Active days rule effective period  | “Effective date - end date” | _✓_ | _✓_ |
| Selected active days options  | E.g. “Every 2 weeks – Week 1, Mon to Wed \| Week 2, Thu” (see [here](https://westpoint.atlassian.net/browse/MOVE-1373) for more examples)  If active days options too long (>1 row?) to default hide additional rows  | _✓_ (up to 1 row) | _✓_ (full details) |
| Public holiday  | None/ all/ active days only | _✓_ | _✓_ |
| “Driver card” of assigned driver | See biz req #3.3 | x | _✓_ |

| **Conditions** | **Edit**  | **Delete**  |
| --- | --- | --- |
| Before effective date | _✓_  | _✓_ Confirmation prompt  |
| On/after effective date + before end date  | _✓_  Can edit only end date Cannot edit effective date, active days options, or public holidays | x Error prompt: “_Unable to delete as effective date has passed. You may end this rule and add new active days.”_ |
| On/after end date  | x | x |

* Blackout days define when a trip should not happen, even if it is an active day 

    * ~~I.e. trip does not appear on dates in the daily schedule based on the trip’s blackout days rule(s)~~
    * Blackout days override active days 
    * Common use case: ad-hoc cancellation of term booking trips due to company events/policy
    
* Each blackout days rule has an effective date range (i.e. the effective period of the blackout days rule) 
* User can add >1 blackout day rule per trip

| **Effective Date Range** | **Validation** | **Remarks** |
| --- | --- | --- |
| First Date | Default input = tomorrow’s date Cannot select today or past date  Cannot select date after trip end date  | If first date = last date i.e. only one blackout day If date range is over a few days (i.e. first date =/= last date), then trip does not happen for everyday of the blackout effective period |
| Last Date | Default input = day after selected first date Can select same date as first date Cannot select date before first date  Cannot select date after trip end date  |

* Each blackout days rule appear as a “blackout days card” in the “schedule: blackout days” section of the create trip page
* “Blackout days card” displays blackout days rule effective period (i.e. effective date range) 

| **Conditions** | **Edit**  | **Delete**  |
| --- | --- | --- |
| Before effective date | _✓_  | _✓_ Confirmation prompt |
| On/after effective date + before end date  | _✓_  Can edit only end date Cannot edit effective date | x Error prompt: “_Unable to delete as effective date has passed. You may end this rule and add new blackout days.”_ |
| On/after end date  | x | x |

* Status tag on each “active/blackout days card” to help with easy identification 
* Sort “active/blackout days cards” in order: active → upcoming → inactive 

| **Status** | **Definition** | **Example (if today’s date = 1 May)** |
| --- | --- | --- |
| Active | Today’s date is within the effective period of the active/blackout days rule  | Effective period of active days rule = 1 Apr - 30 Jun  Status of “active days card” = active  |
| Upcoming | Effective period of active/blackout days rule starts after today’s date | Effective period of active days rule = 1 Jul - 31 Dec Status of “active days card” = upcoming |
| Inactive | Effective period of active/blackout days rule ended before today’s date | Effective period of active days rule = 1 Jan - 31 Mar Status of “active days card” = inactive |

* Notes: 

    * There should be only one “active days card” with active status at any one time 
    * “Inactive” status tag would not appear on create trip page, since trip start date cannot be a past date, and active days rule effective period has to start from trip start date or after 
    

3. **Assign fleet owner, vehicle, driver**

**\[From progress check #7\] Driver trip assignment active day rule should display in Mon–Sun order on the UI, instead of following the order in which the user selected the active days**

* Optional field: trip can be created without fleet owner, vehicle, driver assignment 

| **Dropdown Fields** | **Dependency** | **Validation/ Other Remarks** | **Format of Options** |
| --- | --- | --- | --- |
| Fleet Owner | Has to be selected first (before vehicle & driver) | Auto-complete search KIV Show only sub-cons with status = “active”  _Or, also show sub-cons with status = “suspended” (i.e. user can use auto-complete search to find sub-con), but only able to select “active” sub-cons; “suspended” sub-cons disabled from selection_  Note that tenant should be one of the fleet owner options | “Sub-contractor name” + status tag? |
| Vehicle | Options dependent on selected fleet owner | Auto-complete search KIV show only vehicles with status = “active” (same consideration as sub-cons) | “Vehicle licence plate (vehicle capacity)” + status tag? |
| Driver | Default input = default driver of selected vehicle Options dependent on selected fleet owner | Auto-complete sesarch KIV show only drivers with driver status = “active” (same consideration as sub-cons) Can manually change driver from dropdown list When manually change driver, selected vehicle is not affected  E.g. default driver of vehicle PC123X is driver A User selects vehicle = PC123X Driver default input = driver A User manually changes driver to driver B  Selected vehicle remains as PC123X | “Driver full name” + status tag? |

* For info: after trip has been assigned to “active” sub-con/vehicle/driver, if sub-con/vehicle/driver becomes “suspended”, assigned sub-con/vehicle/driver should not be auto-unassigned from trip. But if user edits trip, unable to re-select suspended sub-con/vehicle/driver

    * E.g. assign trip to sub-con A (currently “active”)
    * Sub-con A is “suspended”
    * On trips listing/details, still see that trip is assigned to sub-con A 
    * When edit trip, unable to select sub-con A from fleet owner dropdown list 
    

* Each active days rule can be assigned to 1 or more fleet owner/vehicle/driver 

    * Example use case 1: active days rule = “every week – Mon to Sat”
    
        * Due to operational considerations/limitations, need to assign driver A to “every week – Mon to Fri”, and assign driver B to “every week – Sat”
        
    * Example use case 2: active days rule effective period = 1 Jan to 31 Dec 
    
        * Due to operational considerations, need to assign driver A from 1 Jan to 30 June, and assign driver B from 1 Jul to 31 Dec
        
    
* Each fleet owner/vehicle/driver assignment has an effective date and end date (i.e. the effective period of the assignment) 
* But each assignment should not overlap in active days options **and** assignment effective period
* See fields for each assignment of fleet owner, vehicle, driver [here](https://westpoint.atlassian.net/browse/MOVE-1376)  

* Each fleet owner, vehicle, driver assignment appear as a “driver card” in the respective “active days card” that the assignment was for
* “Driver card” can be collapsed or expanded (default collapsed)

| **“Driver Card” Info** | **Description/ Example** | **Collapsed View** | **Expanded View** |
| --- | --- | --- | --- |
| Fleet owner, vehicle, driver  | Fleet owner company name Vehicle licence plate Driver full name  | _✓_ | _✓_ |
| Assignment effective period  | “Effective date - end date” | _✓_ | _✓_ |
| Assigned active days  | E.g. “Week 1, Mon to Wed \| Week 2, Thu” (see [here](https://westpoint.atlassian.net/browse/MOVE-1373) for more examples)  If active days options too long (>1 row?) to default hide additional rows  | _✓_ (up to 1 row) | _✓_ (full details) |

* When user selects vehicle from vehicle dropdown, vehicle capacity must be ≥ trip capacity **for the effective period** (see example scenario)

    * If not, error state for vehicle field: _"Selected vehicle does not meet required capacity"_
    
        * Unable to save fleet owner, vehicle, driver assignment 
        
    

\[Create trip\] 

* Trip start/end dates = 1 Jan - 31 Dec 
* Input for capacity = 40
* Create active days rule with effective period = 1 Jan - 31 Jan 

    * Assign fleet owner, vehicle, driver → select vehicle with capacity = 30 → error state for vehicle field
    * Change selected vehicle to capacity = 43 → default (non-error) state for vehicle field 
    

\[Edit trip\] 

* Trip start/end dates = 1 Jan - 31 Dec 
* Current input for capacity = 40
* Add future edit for capacity = **49, effective 1 Mar onwards** 
* Add active days rule with effective period = 1 Feb - 28 Feb

    * Assign fleet owner, vehicle, driver → select vehicle with capacity = **43** → default (non-error) state for vehicle field 
    
* Add active days rule with effective period = 1 Mar - 31 Mar

    * Assign fleet owner, vehicle, driver → select vehicle with capacity = **43** → error state for vehicle field
    

* Should not be able to assign the same vehicle and driver to another trip happening on the same date with overlapping time
* Based on effective period and active days assigned to vehicle and driver, taking into consideration trip start/end time
* If conflict found, modal to prompt schedule clash: 

    * _“Vehicle \[and/or driver\] has already been assigned to another trip with the same date and time. View trip details here.”_
    * Unable to save fleet owner, vehicle, driver assignment 
    

* Assignment effective period for fleet owner, vehicle, driver should always fall within active days rule effective period 
* If assignment effective period falls outside of active days rule effective period: “driver card” of affected assignment to be shown in error state 

* Trip start/end date = 1 Jan - 31 Dec 
* Today is 1 May; based on customer request, add a new active days rule with effective period **1 Jun** to 31 Dec 

    * Assign fleet owner, vehicle, driver with effective period **1 Jun** to 31 Dec 
    
* Tomorrow, customer changes mind and request to start the new active days rule from 1 Jul instead 

    * Edit active days rule, new effective period is **1 Jul** to 31 Dec 
    * But previously assigned fleet owner, vehicle, driver still has effective period **1 Jun** to 31 Dec → show “driver card” in error state
    

| **Conditions** | **Edit**  | **Delete**  |
| --- | --- | --- |
| Before effective date | _✓_  | _✓_ Confirmation prompt  |
| On/after effective date + before end date  | _✓_  Can edit only end date Cannot edit effective date, active days options, or fleet owner/vehicle/driver | x Error prompt: “_Unable to delete as effective date has passed. You may end this assignment and add new fleet owner, vehicle, driver.”_ |
| On/after end date  | x | x |

* Sort “driver cards” in order: active → upcoming → inactive 
* Different state for each “driver card”, depending on assignment effective period, to help with easy identification 

| **State** | **Definition** | **Example (if today’s date = 1 May)** |
| --- | --- | --- |
| Active | Today’s date is within the effective period of the driver assignment | Effective period of active days rule = 1 Apr - 30 Jun  State of “driver card” = active  |
| Upcoming | Effective period of driver assignment starts after today’s date | Effective period of active days rule = 1 Jul - 31 Dec State of “driver card” = upcoming |
| Inactive | Effective period of driver assignment ended before today’s date | Effective period of active days rule = 1 Jan - 31 Mar State of “driver card” = inactive |

* Notes: 

    * There can be more than one “driver card” in active state at any one time 
    * There would not be any “driver card” in inactive state on create trip page, since trip start date cannot be a past date → active days rule effective period has to start from trip start date or after → driver assignment effective period has to start from trip start date or after 
    

4. **View schedule preview**

To help user visualise the active days/blackout days rules in a calendar view 

* Calendar view by **month**
* User can toggle between months
* Indicate which dates the trip will take place on (active days) - by colour A

    * For each active date, show name of driver assigned to perform the trip on that date
    
* Indicate which dates the trip will not take place (blackout days) - by colour B

5. **Link route to trip** 

**\[From progress check #7\] Link Route Modal to show only Approved routes**  
\- If a linked route's status changes after linking, do not unlink it automatically. The user can still see the linked route, but it won't be visible in the Modal table.   
\- Remove the route status filter from the Link Route Modal filter.

* Optional field: trip can be created without linked route 

* Each trip can be linked to only one route at any one time 
* Open modal to select route to link to trip from a list of routes 

| **Modal Feature/ Button**  | **Validation/ Logic** | **Remarks** |
| --- | --- | --- |
| Table listing of route options available for linking | Routes shown should be shortlisted based on trip’s customer code  I.e. if trip customer code = customer A, user can only select from a list of routes with customer code = customer A  If no input for trip customer code, prompt user: “_Please select a customer code first”_  | Table columns, in order:  Route code (sticky column) Bus label Route type First point (i.e. point description) Last point (i.e. point description) Route status  User select route by clicking on table row Row of selected route should be highlighted |
| Search bar | Keyword search of: Route code Bus label First point Last point | To further shortlist route options shown in linked route modal |
| Filter | Route type (dropdown) Options: see [ticket 939](https://westpoint.atlassian.net/browse/MOVE-939), biz req #1, row 5 Route status (dropdown)  Options: draft, proposal, pending approval, approved, rejected  |
| “Cancel” button | Selected route, if any, will not be linked to the trip | Secondary CTA |
| “Link Route” button | One route has to be selected before user can successfully click “link route”  | Primary CTA |

* On create trip page, show only only details of linked route as per table in biz req #5.1 
* Action for user to view linked route → open linked route details modal with following information

    * Route code, bus label, route type 
    * All route points (point description) in order of route
    
        * With wait time, pax, and timestamp for each point
        * Timestamp for each point based on duration to next point + wait time (if any) + take into account trip start/end time (depending on which was input by user; see biz req #1, rows 4 & 5) 
        
    

6. **Create trip, or cancel**

* After user clicks “create”:

    * Auto-redirect to trip listing page 
    * Display success toaster message: “The trip has been successfully created.” 
    * Able to see trip status on trip listing page 
    
        * If start date = today ➝ trip status = “active”
        * If start date after today ➝ trip status = “upcoming”
        
    
* When any required fields missing input, unable to create trip

Trip is not created, no data saved 

1. Master & Junior System Admin
2. Any tenant staff with permission to “create trip”

    1. All tenant staff with permission to “create trip” should also have permission to “view trip”, but not all users with permission to “view trip” will have permission to “create trip” 
    

**Reference UI** (for Daniel) 

* ![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=56931774-86f5-4034-b1f9-b452c303ff5a&&collection=&height=1132&occurrenceKey=null&width=1354&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)

![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=23e322ec-f7e9-463e-985c-476e3687824a&&collection=&height=427&occurrenceKey=null&width=339&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
---

**Acceptance Criteria** 

* Input trip basic information 
* Create trip schedule by adding multiple active days rules and blackout days rules; effective period limited by trip’s start and end dates

    * View created active days rules as “active days cards”
    * View created blackout days rules as “blackout days cards” 
    
* Edit and delete of active/blackout days rules limited based on the rule’s effective period 
* Assign multiple fleet owner, vehicle, driver to each active days rule; assignment effective period limited by active days rule’s effective period 

    * View assigned fleet owner, vehicle, driver as “driver cards” (within “active days cards”) 
    
* Vehicle and driver assignment meet validation checks as per biz req #3.4, 3.5, 3.6
* Edit and delete of driver assignment limited based on the assignment effective period
* Calendar view of schedule showing active days, assigned driver for each active date, and blackout days
* Link one route to each trip at any one time 

    * View details of linked route, including timestamp of each point
    
* Successfully create trip
* Cancel creation of trip 
* All above features are bug-free
* All below test cases pass

---

## MOVE-1056 · Edit Trip (Trip Type = Internal Ops) 

*Story · Done · updated 2026-03-25*

**User Story**

As an Operations staff, I want to edit a trip so that 

* I can update the current trip
* I can add future edits when there are any changes

**Business Requirements**

1. **Edit trips with status = ‘active’, ‘upcoming’ or ‘ending'**

* User not able to edit trips with status = ‘inactive’ (i.e. end date has passed)

2. **Edit basic trip information** 

* Same fields and validations as [create trip page (trip type = internal ops)](https://westpoint.atlassian.net/browse/MOVE-1055) (see biz req #1)
* Only difference: start date cannot be edited if it has already passed

3. **Add future edits for selected basic trip information**

* User can make future edits for selected basic trip information fields 

    * Capacity
    * Customer Code
    * Start Time
    * End Time
    
* When user clicks on any of the above fields: 

    * Modal prompt for user to input edit + edit effective date 
    * Default input for edit effective date = today’s date (i.e. edit made will be applied immediately) 
    * User able to select future date (i.e. edit made will be applied on future date) 
    * Not able to select past dates
    

1. User clicks on start time time picker → modal opens 

    1. Input 1: ‘Start Time’ 
    
        1. Default input = current start time (e.g. 8:00 AM) 
        2. User change start time input to 8:30 AM
        
    2. Input 2: ‘Edit Effective Date’
    
        1. Default input = today’s date (e.g. 1 May)
        2. User change edit effective date input to 1 Jun 
        
    
2. User clicks ‘save’ on modal → modal closes 
3. Under ‘future edits’ section of edit trip page, user sees a row in the table to reflect start time change to 8:30 AM, effective 1 Jun 
4. Under ‘basic information’ section of edit trip page, user still sees 8:00 AM as the start time input (since that is still the current start time) 

Details for steps #3 & 4 in biz req #4

Example user flow: 

* Today: user edits start time → 8:30 AM, effective 1 Aug → save 
* Tomorrow: user edits start time → 8:15 AM, effective 15 Jul → save 

    * User receives prompt there is an existing future edit for start time, to check all future edits (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Modal: check future edits`)
    

4. **View & delete future edits**

* View list of future edits that are upcoming (i.e. effective dates not yet passed), so user knows what future edits to expect for that trip (related to business requirement #2)
* One future edit added for one field = one row in table 
* User able to delete future edits row by row 
* Table columns: 

    * Effective Date 
    * Field Edited (i.e. capacity/ customer code/ start time/ end time) 
    * Edit Made (i.e. new input for field edited) 
    * Added By
    
        * Main text: name of user who added the future edit
        * Sub-text: date & time that future edit was added
        
    

* After future edits added, field input on edit trip page still shows current effective input, not the future edit input 
* Example: 

    * Today is 1 May, current start time = 8:00 AM
    * User added future edit for start time = 8:30 AM, effective 1 Jun 
    * After user saves future edit, input shown on start time field under ‘basic information’ section on edit trip page = 8:00 AM 
    

5. **View & edit schedule** 

* Add, edit & delete active/blackout days rules on edit trip page same as [create trip page (trip type = internal ops)](https://westpoint.atlassian.net/browse/MOVE-1055) (see biz req #2), including all validation checks 

* For active/blackout days rules which have effective periods that coincide with today’s date – to show in ‘current' tab of schedule section on edit trip page 
* Active days card in ‘current’ tab expanded by default
* If no blackout days rule, display “no blackout days” under blackout days sub-section 

* For active/blackout days rules that are upcoming (i.e. today’s date is before effective date) – to show in ‘upcoming’ tab of schedule section on edit trip page 
* Active days card(s) in ‘upcoming’ tab collapsed by default 
* If no blackout days rule, display “no blackout days” under blackout days sub-section 

* For active/blackout days rules that have passed (i.e. today’s date is after end date) – to show in ‘passed’ tab of schedule section on edit trip page 
* Active days card(s) in ‘passed’ tab collapsed by default 
* If no blackout days rule, display “no blackout days” under blackout days sub-section 

6. **Edit fleet owner, vehicle, driver assignment** 

**\[From progress check #7\] Driver trip assignment active day rule should display in Mon–Sun order on the UI, instead of following the order in which the user selected the active days**

* Add, edit & delete fleet owner, vehicle, driver assignment on edit trip page same as [create trip page (trip type = internal ops)](https://westpoint.atlassian.net/browse/MOVE-1055) (see biz req #3), including all validation checks 

* Trip start/end dates = 1 Jan - 31 Dec 
* Current input for capacity = 40
* Add future edit for capacity = **49, effective 1 Mar onwards** 
* Add active days rule with effective period = 1 Feb - 28 Feb

    * Assign fleet owner, vehicle, driver → select vehicle with capacity = **43** → default (non-error) state for vehicle field 
    
* Add active days rule with effective period = 1 Mar - 31 Mar

    * Assign fleet owner, vehicle, driver → select vehicle with capacity = **43** → error state for vehicle field
    

7. **View schedule preview**

* Same as [create trip page (trip type = internal ops)](https://westpoint.atlassian.net/browse/MOVE-1055) (see biz req #4) 

    * Note that schedule preview should be updated when any active/blackout days rules are edited
    

8. **Change route linked to trip** 

**\[From progress check #7\] Link Route Modal to show only Approved routes**  
\- If a linked route's status changes after linking, do not unlink it automatically. The user can still see the linked route, but it won't be visible in the Modal table.   
\- Remove the route status filter from the Link Route Modal filter.

* Same as [create trip page (trip type = internal ops)](https://westpoint.atlassian.net/browse/MOVE-1055), including all validation checks (see biz req #5) 

9. **Save edits, or cancel** 

* After user clicks ‘save’:

    * Auto-redirect to trip listing page → display success toaster message (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Toaster: save edits successfully`)
    * Able to see trip status on trip listing page 
    
        * If start date after today ➝ trip status = “upcoming”
        * If start date = today or past date ➝ trip status = “active”
        * ~~If start date = past date and end date is within next 14 days → trip status = “ending”~~ \[“ending” status only applicable for trip type =/= internal ops\] 
        * If end date = past date → trip status = “inactive” 
        
    
* When any required fields missing input, unable to save edits 

    * Display error toaster message (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Toaster: unable to create/save`)
    * Required fields with missing input in error state (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Fields error state: create/save`)
    

All edits made within the edit session are not saved

1. Master & Junior System Admin
2. Any tenant staff with permission to “edit internal ops trip”

10. **Prevent concurrent edits**

* Only one user allowed to edit a trip at any time

1. User A clicks on edit button (from trip details drawer/page) → redirect user A to edit trip page 

    1. User A views edit trip page as per “normal”; user A able to edit the trip
    
2. While user A is editing the trip, user B clicks on edit button (from trip details drawer/page) → redirect user B to edit trip page 

    1. User B unable to interact with edit trip page 
    2. User B receives error modal that unable to edit trip (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Modal: unable to concurrently edit`) 
    
3. Meanwhile, user A selects “save”/”cancel” → user A’s edit session ends 
4. User B clicks on edit button (from trip details drawer/page) → redirect user B to edit trip page 

    1. User B views edit trip page of the updated trip that user A saved 
    2. User B able to edit the trip
    

---

**Acceptance Criteria**

* Able to edit all trips except trips with status = “inactive” 
* Edit trip page implemented with similar fields, functions, and validations as per create trip page
* Able to add future edits for basic information fields: capacity, customer code, start time, end time 
* Successfully save trip edits
* Cancel saving of trip edits 
* Concurrent edits of trip by >1 user not allowed 
* All below test cases pass

---

## MOVE-1057 · Auto-Create Sales Trips from Quotation (Trip Type =/= Internal Ops) 

*Story · Ready For QA Testing · updated 2026-09-10*

**User Story**  
As an operations user, I want sales trips to be auto-created when a quotation is confirmed so that it can be ensured that the created trips have exactly the right information as per customer’s requirements.

**Business Requirements**

1. **Auto-create trips when quotation confirmed in quotations module**

* One of the expected results when user [confirms quotation](https://westpoint.atlassian.net/browse/MOVE-2404) if quotation booking type = term / ad-hoc

2. **Information in auto-created trip**

* All sales trip fields have same logic and validation as internal ops trips

| **Label** | **Remarks** |
| --- | --- |
| Status | If trip start date not passed → trip status = upcoming If trip start date is today or passed, but end date not passed → trip status = active  If linked contract booking type = term and trip end date is within the next 14 days → trip status = ending  Not applicable if linked contract booking type = ad-hoc or '-'  If trip end date has passed → trip status = inactive  |
| Customer Code | Customer code of source quotation  |
| Contract ID | Contract ID of linked contract |
| Booking Type | Booking type of source quotation |
| Trip Description | As per stated in source quotation **Note that this field is displayed only in the linked contract**, should not be displayed in the trips module  |
| Trip Type | As per stated in source quotation |
| Capacity | As per stated in source quotation |
| Start Date | As per stated in source quotation |
| End Date | As per stated in source quotation |
| Start Time | As per stated in source quotation |
| End Time | As per stated in source quotation |
| Customer Requests | As per stated in source quotation |
| Instructions to Driver | Default blank  |
| Linked Route | As per stated in source quotation (use route code of linked route) |
| Active Days | As per stated in source quotation |
| Created On | Date & time that the source quotation was confirmed |
| Created By | Name of user who confirmed the source quotation |

3. **Actions available for trips linked to customer contracts**

* Same logic and validation as trip type = internal ops 

    * Download 
    * View change history 
    
* [Differentiated edit permissions](https://westpoint.atlassian.net/browse/MOVE-1058) 
* Only able to [cancel trips from contracts module](https://westpoint.atlassian.net/browse/MOVE-2581) (see biz req 2.1) – unable to cancel trip via trips module 

---

**Acceptance Criteria**

* Trip auto-created in the trips module when a quotation is confirmed, with fields that have the same logic and validations as internal ops trips 
* All auto-created trips are linked to a customer contract (contract ID)
* Able to download and view change history of auto-created trips
* Unable to delete auto-created trips via the trips module

---

## MOVE-1058 · Edit Sales Trip (Trip Type =/= Internal Ops) 

*Story · Ready For QA Testing · updated 2026-08-07*

**User Story**

As a sales/operations user, I want to edit sales trips so that I can update the current trip details when there are change requests from customers or change in operational requirements, and also add future edits when required.

**Business Requirements**

1. **Same logic and validations as edit trip page for internal ops trips**

* Mostly same as [editing internal ops trips](https://westpoint.atlassian.net/browse/MOVE-1056), with some exceptions (see below)
* Unable to edit trip with status = inactive 

![](blob:https://media.staging.atl-paas.net/?type=file&localId=6cb11b91aec7&id=f7e6cbf0-da20-4917-b8a5-060f2971fcf9&&collection=&height=812&occurrenceKey=null&width=1245&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)

* Customer code should be **disabled** field → input based on customer code of source quotation/linked contract 

    * If customer code on linked contract is edited → auto-update customer code field on trip  
    
* _For ref: customer code for internal ops trip is an optional dropdown field_ 

| **Label** | **Field Type** | **Remarks** |
| --- | --- | --- |
| Booking Type | Disabled | Term / Ad-hoc / - |
| Contract ID | Disabled (clickable link) | Open customer contract details page in new tab when click on link |
| Customer Requests | Text input | Optional field Max 120 characters  |

2. **Differentiated edit access to trip fields based on permission**

* To support collaboration, edit access for trip fields is split between Sales and Ops.

Sales users are responsible for defining the core configuration of the trip, including timing, client info, and service commitment.

| **Field** | **Validation / Remarks** |
| --- | --- |
| Capacity | Required field To be used for validation of vehicle assignment  |
| Time | 2 x time picker fields – one for start time, one for end time  If trip type = fixed/one-day → only start time input required (end time optional) If trip type = shuttle/disposal → both start and end time required At least one time input (either start/end time) required to select linked route  If there is linked route If input for start time is provided, then auto-update input for end time based on duration of linked route If only have input for end time, then auto-update input for start time based on duration of linked route When either time input is edited after linked route has been selected, auto-updated the other time input based on duration of linked route For all the above scenarios, time field in warning state when either time input auto-updated (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?sheet=4OP4A6&from=navigation) – `Warning state: time auto-populated`) |
| Start Date | Required field, date picker |
| End Date | Optional field, date picker  |
| Customer Requests | Optional text input, max 120 characters  |
| Active Days | Able to add, edit, delete ADRs as per same validation as internal ops trips, e.g.: ADR effective date always disabled  Only able to add ADR for period of max 2 years  Not able select ADR end date > trip end date  Only able to delete ADR if ADR effective date has not passed  Prompt user to create ADR if there is gap in ADR detected  |

* All other trip fields (in biz req 2.2) will be disabled from editing if user only has permission to “edit trip (sales)”


Ops users are responsible for execution details such as assignment of resources (fleet, vehicle, driver) and route information.

| **Field** | **Validation / Remarks** |
| --- | --- |
| Instructions to Driver | Optional text input, max 120 characters  |
| Manage Driver Assignment | Able to add/edit/remove the driver assignment for an ADR (validation and logic same as internal ops trips) But not able to add/edit the ADR  |
| Blackout Days | Able to add/edit/remove blackout days (validation and logic same as internal ops trips)  |
| Linked Route | Able to link/unlink route (validation and logic same as internal ops trips)  |

* All other trip fields (in biz req 2.1) will be disabled from editing if user only has permission to “edit trip (ops)”


3. **Save edits, or cancel**

* When user clicks ‘save’:

    * Trip edits saved successfully
    * Trip status updated, depending on trip start/end date
    
        * If trip start date not passed → trip status = upcoming
        * If trip start date is today or passed, but end date not passed → trip status = active 
        * If linked contract booking type = term and trip end date is within the next 14 days → trip status = ending 
        
            * Not applicable if linked contract booking type = ad-hoc or '-' 
            
        
    * If user accessed edit trip page from trip details drawer/ trip details page in trips module → redirect to [trips listing page](https://westpoint.atlassian.net/browse/MOVE-1061)
    
        * OR, if user accessed edit trip page from customer contract details page in customer contracts module → redirect to [customer contract details page](https://westpoint.atlassian.net/browse/MOVE-2593)
        
    * View success toaster (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Toaster: save edits successfully`)
    
* When any ‘required’ fields are missing input → unable to save trip

    * Display error toaster message (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Toaster: unable to create/save`)
    * Required fields with missing input in error state (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Fields error state: create/save`)
    

* When user clicks ‘cancel:

    * Trip edits not saved
    * If user accessed edit trip page from trip details drawer/ trip details page in trips module → redirect to [trips listing page](https://westpoint.atlassian.net/browse/MOVE-1061)
    
        * OR, if user accessed edit trip page from customer contract details page in customer contracts module → redirect to [customer contract details page](https://westpoint.atlassian.net/browse/MOVE-2593)
        
    
* Note: similar outcome (trip edits not saved, no data saved) when user close browser, refresh browser, or select ‘back’ on browser

* Master & Junior System Admin
* Any tenant staff with permission to “edit trip (sales)” or  “edit trip (ops)”

    * Each permission can edit the selected fields as per biz req 2
    

---

**Acceptance Criteria**

* Able to edit trips with status = upcoming, active, or ending 
* Validations and logic for (most) fields of sales trips are same as that for internal ops trips
* Customer code on sales trip is auto-updated if customer code of linked contract is edited
* Differentiated access to edit trip fields based on different permissions as per biz req 2.1 & biz req 2.2
* Successfully save trip edits
* Cancel saving of trip edits

---

## MOVE-1059 · Trip Details Drawer

*Story · Done · updated 2026-03-21*

**User Story**

As an Operations staff, I want to have a quick overview of trip details so that I can:

* Retrieve latest trip details updated by Sales and Operations team; and  
* Have quick access to selected trip actions.

**Business Requirements**

1. **View trip information**

* Trip details as per what is shown on [create trip (trip type = internal ops)](https://westpoint.atlassian.net/browse/MOVE-1055) page

    * Excluding schedule preview, route details and future edits  
    * For schedule, show only current active days rule + drivers assigned under that rule 
    
* ‘Linked route’ field: display route code → click on route code, open route details page (in routes module) in new tab 
* Trip status  
* Date of next future edit 

    * If no next future edit, then display “-” 
    
* Created on (date/time) & created by (user)
* Updated on (date/time) & updated by (user) 

Note: for trip type =/= internal ops, will have additional fields (i) contract ID (ii) booking type, and (iii) customer requests   
To align trip details drawer for when other trip types implemented in future sprints, to also include these 3 fields now (?)

2. **Access to other actions**

| **Action type** | **Result when action is selected** | **Allow action when**  | **Access permissions** |
| --- | --- | --- | --- |
| View details page | Expand drawer → open[ trip details page](https://westpoint.atlassian.net/browse/MOVE-1060?atlOrigin=eyJpIjoiYTk2MzI1YzE4NTJiNDUwMzhkNmI2NGFkNmJhMWJkMDYiLCJwIjoiaiJ9) | Any trip  | Master & Junior System Admin Any tenant staff with permission to “view trip”  |
| Edit | Navigate to [edit trip page](https://westpoint.atlassian.net/browse/MOVE-1056) | Any trip  | Master & Junior System Admin Any tenant staff with permission to “edit trip” |
| Mark as reviewed | Change trip status to determined based on: Start date & end date Current date Contract booking type (no ‘ending’ status if booking type = ad-hoc)  (refer to <custom data-type="smartlink" data-id="id-0">https://westpoint.atlassian.net/browse/MOVE-1058</custom> ) Note: ‘mark as reviewed’ action not visible for now while we are only implementing trip type = internal ops (before sales module developed)  | Trip type =/= internal ops and Trip status = ‘to review’ | Master & Junior System Admin Any tenant staff with permission to “edit trip for ops managed field” |
| Delete | Receive prompt to [confirm deletion](https://westpoint.atlassian.net/browse/MOVE-1064?atlOrigin=eyJpIjoiNjQ5ZjdhM2E4MGU2NDkwN2IwY2MwZjdkZTRlNDI3ZDYiLCJwIjoiaiJ9) | Trip type = internal ops and  Trip start date has not passed | Master & Junior System Admin Any tenant staff with permission to “delete trip” |
| View change history | Navigate to trip details page, open [change history](https://westpoint.atlassian.net/browse/MOVE-1065) drawer | Any trip  | Master & Junior System Admin Any tenant staff with permission to “view trip”  |

3. **Permissions allowed to view trip details drawer**

* Master & Junior System Admin
* Any tenant staff with permission to “view trip” 

    * All staff with access to the trip sub-module should have view permission as the most basic level of permission
    

---

**Acceptance Criteria**

* View trip details drawer as per business requirement #1
* For users with the right permissions, they can have access to the respective actions for each trip as per business requirement #2
* All above features are bug-free

---

## MOVE-1060 · Trip Details Page

*Story · Done · updated 2026-03-09*

**User Story**

As an Operations staff, I want to view details of trips so that I can:

* View basic information of the trip;
* View trip’s active days and blackout days;
* View a preview of the trip’s schedule;
* View which driver(s) have been assigned to the trip;
* View details of the trip’s linked route;
* View trip change history; and
* Have access to selected trip actions.  

**Business Requirements**

1. **View trip information**

* Trip details as per what is shown on [create trip (trip type = internal ops)](https://westpoint.atlassian.net/browse/MOVE-1055) 

    * Including all schedules (active, upcoming, passed), respective driver(s) assigned to each schedule, schedule preview, linked route details, and future edits 
    
* Trip Status
* Date of next future edit (if no future edit, then display “-”) 
* Created on (date/time) & created by (user)
* Updated on (date/time) & updated by (user) 

Note: for trip type =/= internal ops, will have additional fields (i) contract ID (ii) booking type, and (iii) customer requests   
To align trip details page for when other trip types implemented in future sprints, to also include these 3 fields now 

2. **Access to other actions**

| **Action type** | **Result when action is selected** | **Allow action when**  | **Access permissions** |
| --- | --- | --- | --- |
| Return to listing | Return to [listing page](https://westpoint.atlassian.net/browse/MOVE-1061), view last applied filter  | Any trip  | Master & Junior System Admin Any tenant staff with permission to “view trip”  |
| Edit | Navigate to [edit trip page](https://westpoint.atlassian.net/browse/MOVE-1056) | Any trip  | Master & Junior System Admin Any tenant staff with permission to “edit trip” |
| Mark as reviewed | Change trip status to determined based on: Start date & end date Current date Contract booking type (no ‘ending’ status if booking type = ad-hoc)  (refer to <custom data-type="smartlink" data-id="id-0">https://westpoint.atlassian.net/browse/MOVE-1058</custom> ) Note: ‘mark as reviewed’ action not visible for now while we are only implementing trip type = internal ops (before sales module developed)  | Trip type =/= internal ops and Trip status = ‘to review’ | Master & Junior System Admin Any tenant staff with permission to “edit trip for ops managed field” |
| Delete | Receive prompt to [confirm deletion](https://westpoint.atlassian.net/browse/MOVE-1064?atlOrigin=eyJpIjoiNjQ5ZjdhM2E4MGU2NDkwN2IwY2MwZjdkZTRlNDI3ZDYiLCJwIjoiaiJ9) | Trip type = internal ops and  Trip start date has not passed | Master & Junior System Admin Any tenant staff with permission to “delete trip” |
| View change history | Navigate to trip details page, open [change history](https://westpoint.atlassian.net/browse/MOVE-1065) drawer | Any trip  | Master & Junior System Admin Any tenant staff with permission to “view trip”  |

3. **Permissions allowed to view trip details**

* Master & Junior System Admin
* Any tenant staff with permission to “view trip” 

    * All staff with access to the trip sub-module should have view permission as the most basic level of permission
    

---

**Acceptance Criteria**

* View trip details page as per business requirement #1
* For users with the right permissions, they can have access to the respective actions for each trip as per business requirement #2
* All above features are bug-free

---

## MOVE-1061 · Trips Listing 

*Story · Done · updated 2025-07-23*

**User Story**  
As an Operations staff, I want to view the list of trips so that I can

* Have an overview of all trips that have been created; and  
* Search/filter/query from the list of trips.

**Business Requirements**

1. **View trips listing table**

| **Label** | **Remarks** |
| --- | --- |
| Start Time | Fixed left-most column  |
| Customer Code  | - |
| Booking Type | - |
| Route Code | To show full Route Code without truncating  Allow for content to overflow into multiple rows if needed  |
| First Point | As per point description of first point of linked route |
| Last Point | As per point description of last point of linked route |
| Fleet Owner  | Main text: display sub-contractor name of current active fleet owner assigned to trip  See definition of “active” [here](https://westpoint.atlassian.net/browse/MOVE-1055), biz req #3.9 If >1 current active fleet owner, show as “fleet owner 1, fleet owner 2”  Sub-text: display sub-con’s PIC contact number If >1 current active fleet owner, show as “PIC contact of fleet owner 1, PIC contact of fleet owner 2”  |
| Vehicle | Display vehicle licence plate of current active vehicle assigned to trip See definition of “active” [here](https://westpoint.atlassian.net/browse/MOVE-1055), biz req #3.9 If >1 current active vehicle, show as “vehicle 1, vehicle 2”  |
| Driver  | Main text: display driver name of current active driver assigned to trip  See definition of “active” [here](https://westpoint.atlassian.net/browse/MOVE-1055), biz req #3.9 If >1 current active driver, show as “driver 1, driver 2”  Sub-text: display driver’s contact number If >1 current active fleet owner, show as “contact of driver 1, contact of driver 2”  |
| Next Future Edit | Display date of next future edit  If multiple future edits on multiple dates, display only the next date E.g. if trip has one future edit effective 1 Jun 2025 and another future edit effective 15 Jun 2025, then to display “1 Jun 2025” under Next Future Edit  If no future edit, then display “-”  |
| Status | Display status tag of trip status (“upcoming”, “active”, “ending”, “inactive”)  |
| Last Updated On | Date that trip was last updated (format: DD MMM YYYY) |

2. **Sort trips listing**

* Default sort by Last Updated On – most recent time/date first

    * View default sort when first open trips listing page
    
* Able to manually sort by any of the listing table columns

3. **Apply search/filter/query to trip listing**

| **Query type** | **Label** | **Remarks** | **Placeholder Text** |
| --- | --- | --- | --- |
| Search bar | Route Code First Point Last Point Route Type | Full-text search | “Search Trips” |
| Filter | Customer Code | Multi-select dropdown With auto-complete search | - |
| Booking Type | Multi-select dropdown Options: Ad-hoc Term Not applicable |
| Trip Type | Multi-select dropdown Options: One-day Fixed Disposal Internal Ops |
| Route Type | Multi-select dropdown  With auto-complete search Options: see [ticket 939](https://westpoint.atlassian.net/browse/MOVE-939), biz req #1, row 5 |
| Fleet Owner | Multi-select dropdown  With auto-complete search Options: Tenant’s name Company name of sub-contractors |
| Vehicle | Multi-select dropdown  With auto-complete search Options: vehicle licence plate of own & subcon vehicles |
| Driver | Multi-select dropdown  With auto-complete search Options: name of own & sub-con drivers |
| Status | Multi-select dropdown Options:  Upcoming Active Ending  Inactive |
| Next Future Edit | Date range picker |
| Start Date  | Date range picker  |
| Date range picker | Last Updated On | - | “From Date” “To Date” |

4. **Access other trips pages from trips listing page**

* Create trip page

    * When user selects “create trip” button 
    * Able to select button only if user has the permission to “create internal ops trip”
    
* Trip details drawer 

    * When user clicks on trip row within trips listing table 
    

‌

---

**Acceptance Criteria**

* Trips listing table implemented with the data columns as per biz req #1 
* Trips listing table default sorted by Last Updated On 
* Trips listing table can be manually sorted by any column
* Apply search/filter/query to the list of trips for each criteria as per biz req #3
* Able to access create trip page and trip details drawer from trip listing page 
* All above features are bug-free 
* All below test cases pass 

| **S/N** | **Condition** | **Action** | **Expected Outcome** | **Permission Required** |
| --- | --- | --- | --- | --- |
|  |  |  |  |  |
|  |  |  |  |  |

---

## MOVE-1062 · Trips Highlights

*Story · Done · updated 2026-04-30*

**User Story**

As an Operations staff, I want to be reminded of outstanding to-dos related to trips, and easily access the to-do items, so that I will not overlook completing them.

**Business Requirements**

1. **View trips highlights** 

| **Highlight** | **Purpose** | **Remarks** |
| --- | --- | --- |
| Unassigned Trips in Next 30 Days | Prompt operations team to assign fleet owner/vehicle/driver | Unassigned trips =  Has ≥1 active days rule that has no drivers assigned; or  Has ≥1 active days rule that has no drivers assigned for  ≥1 active days options; or  Has ≥1 active days rule that has no drivers assigned for part of the active days rule effective period; or  Has ≥1 driver assignment where the fleet owner/vehicle/driver = “unassigned”  See example scenarios below  \[Requirement updated 11 Jul 2025\] |
| ~~Review Changes~~ | ~~For trips that have been updated by sales user, ops user to review changes and follow up if required~~  | ~~Trip status = ‘to review’~~ \[KIV for now - to implement with other trip types linked to sales module\] |
| ~~Trips Ending~~  | ~~Track trips with booking type = term that are ending soon~~ | ~~Trip status = ‘ending’~~ \[KIV for now - to implement with other trip types linked to sales module\] |

Today is 1 Jan; trip X has 2 active days rules: 

1. Current rule: every week, Mon to Fri; effective date 1 Jan 2025, **end date 31 Dec 2025**

    1. Driver A has been assigned to every week, Mon to Fri; effective date 1 Jan 2025, end date 31 Dec 2025
    
2. Upcoming rule: every week, Mon to Fri; **effective date 1 Jan 2026**, end date 31 Dec 2026 

    1. No driver assigned yet 
    

  
Trip X **is an unassigned trip** because there is ≥1 active days rule with no assigned drivers 

BUT trip X not counted as “unassigned trips in next 30 days” (i.e. not included in the trip highlights) because 1 Jan 2026 is > 30 days from today (11 Jul 2025) 

Today is 1 Jan; trip X has 1 active days rule:

1. Every week, **Mon to Fri**; effective date 1 Jan, end date 31 Jan 

    1. Driver A has been assigned to every week, **Mon to Wed**; effective date 1 Jan, end date 31 Jan 
    

  
Trip X **is an unassigned trip** because not all active days rule options (Thurs & Fri) have been assigned to driver(s)

Scenario 3A

Today is 1 Jan; trip X has 1 active days rule:

1. Every week, Mon to Fri; effective date **1 Jan**, end date **31 Jan** 

    1. Driver A has been assigned to every week, Mon to Fri; effective date **1 Jan**, end date **15 Jan** 
    

Trip X **is an unassigned trip** because there is no driver assigned for part of the effective period (15 Jan to 31 Jan)

Scenario 3B

Today is 1 Jan; trip X has 1 active days rule:

1. Every week, Mon to Fri; effective date **1 Jan**, end date **blank** 

    1. Driver A has been assigned to every week, Mon to Fri; effective date **1 Jan**, end date **15 Jan** 
    

Trip X **is an unassigned trip** because there is no driver assigned for part of the effective period (15 Jan to undefined)

Scenario 3C

Today is 1 Jan; trip X has 1 active days rule:

1. Every week, Mon to Fri; effective date **1 Jan**, end date **blank** 

    1. Driver A has been assigned to every week, Mon to Fri; effective date **1 Jan**, end date **blank**
    

Trip X **is NOT an unassigned trip** because the driver assignment covers the full effective period of the active days rule

Today is 1 Jan; trip X has 1 active days rule:

1. Every week, Mon to Fri; effective date **1 Jan**, end date **31 Jan** 

    1. Driver A has been assigned to every week, Mon to Fri; effective date **1 Jan**, end date **31 Jan** 
    2. But input for vehicle assignment = “unassigned” 
    

  
Trip X **is an unassigned trip** because there is no vehicle assigned 

2. **Trips highlights as quick filters** 

* When user clicks on highlight 1, to show list of unassigned trips in next 30 days

    * When user clicks on highlight 2, to show list of trips with trip status = ‘to review’
    * And so on
    
* When using trips highlights as quick filters, it should override any other search/query/filters previously applied  

3. **Permissions to view trips highlights**

1. Master & Junior System Admin
2. Any tenant staff with permission to “view trips” 

    1. All staff with access to the trips sub-module should have view permission as the most basic level of permission
    

---

**Acceptance Criteria**

* View trips highlights on the trips listing page 
* Use trips highlights as a quick filter that overrides any pre-applied search/filter/query before clicking on the highlight 
* All above features are bug-free 
* All below test cases pass

---

## MOVE-1063 · Download Trips

*Story · Done · updated 2026-03-15*

**User Story:**

As an Operations or Sales staff, I want to download a list of trips to provide ops team, sales team or subcon for ease of reference. 

**Business Requirements:**

1. **Download trip**

* Download list of trips from [listing page](https://westpoint.atlassian.net/browse/MOVE-1061)
* Download all trips that user is looking at based on search/filter/query applied

    * E.g. If user selects applies filter to view Customer Code 'ABC Company', trip listing downloaded would reflect all trips for ABC Company 
    * Download format: Excel
    

2. **Permissions allowed to download**

1. Master & Junior System Admin
2. Any tenant staff with permission to “view trip”

---

## MOVE-1064 · Delete Trips (Trip Type = Internal Ops)

*Story · Done · updated 2026-03-21*

**User Story**

As an Operations staff, I want to be able to delete trips created for internal operations so that I can clean up the list of trips in the system.

Note: for trip type =/= internal ops, logic for deleting trip is different (likely not allowed)

**Business Requirements**

1. **Delete trip**

* Able to delete route when

    * Trip Type = Internal Operations
    * Trip start date has not passed 
    
        * Note: If trip start date has already passed, user can only end the trip --> trip becomes inactive (can't delete) 
        
    
* If able to delete trip, prompt user with modal to confirm deletion (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Modal: delete trip)`

    * If unable to delete trip because trip type =/= internal ops and/or trip start date has passed, inform user unable to delete trip (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Modal: unable to delete trip`)
    
* Able to access delete action from

    * Trip details drawer
    * Trip details page 
    
* Once deleted, the trip will be:

    * Permanently removed from Trips Listing
    * Permanently removed from “Daily Schedule” module
    

2. **Permissions allowed to delete trip**

1. Master & Junior System Admin
2. Any tenant staff with permission to “delete trip” 

---

**Acceptance Criteria**

* Trips can be deleted only if Trip Type = Internal Operations, and Trip start date has not passed 
* Trips can be deleted from the trip details drawer & trip details page 
* Deleted trip are removed from the Trips and Daily Schedule module
* Able to delete trip if user has permission to “delete trip”
* All above features are bug-free 
* All below test cases pass

---

## MOVE-1065 · Trips Change History

*Story · Done · updated 2026-07-06*

**User Story**

As an Operations staff, I want to view change history of trips so that I can keep track of edits that has been made.

Sample Data: [Trips Change History Example](https://cjkzpatv06w.sg.larksuite.com/wiki/L83AwZlYMiDsugkoY4klSXLSgXe?sheet=ULbqSt&rangeId=ULbqSt_MosjnIqMgQ&rangeVer=1)

**Business Requirements**

1. **Capture all actions and edits in trips**

1. Date/Time = Updated On
2. Username = Updated By
3. Edit type
4. Field edited
5. Previous input
6. New input

| **Edit type** | **Remarks** | **Field(s) edited** |
| --- | --- | --- |
| Create Trip | When select save on create page  |  |
| Edit \[Trip Field\] | > When user saves any edits (e.g. "edit start time")  
\> One "row" per edit type |  |
| \[Add future edit\] \[edit type\] | > Prefix edit type with "\[add future edit\]"   
\> Previous input always "-"   
\> New input = edit made column on all future edits tab | Effective date of future edit added  |
| \[Remove future edit\] \[edit type\] | > Prefix edit type with "\[remove future edit\]"   
\> Previous input always "-"   
\> New input = edit made column on all future edits tab | Effective date of future edit removed |

2. **Apply search/filter/query to change history**

| **Query type** | **Label** | **Remarks** |
| --- | --- | --- |
| Search bar | Previous input New input  | Full-text search |
| Filter | User (multi-select dropdown with auto-complete search) Edit type (multi-select dropdown with auto-complete search) Field edited ((multi-select dropdown with auto-complete search) | Multi-select dropdown with auto-complete search  |
| Date range picker | Date of change    | - |

3. **Permissions to view trips change history**

1. Master & Junior System Admin
2. Any tenant staff with permission to “view trips”

    1. All staff with access to the route module should have view permission as the most basic level of permission
    

**Acceptance Criteria**

* View change history for each trips
* View edits and change to statuses captured in trips change history as per business requirement #1 
* Apply search/filter/query to route change history  
* All above features are bug-free 
* All below test cases pass

---

## MOVE-1373 · [Create Trip] Example active days options and scenarios

*Story · Done · updated 2025-07-14*

| **Repeat every x…** | **Example Scenario** | **Active Days Options**   
(When assign fleet owner, vehicle, driver) | **Active Days Display**  
(On “driver card”) | **Active Days Display**  
(On “active days card”) |
| --- | --- | --- | --- | --- |
| Day(s) | x = 1 | No options (i.e. just set effective date and end date for driver assignment)  |  |   |
| x = 8 Pattern selected:   
1, 2, 3, 6, 8 | Options:   
“Day 1” “Day 2” “Day 3” “Day 6” “Day 8” | If driver A assigned to “Day 1” “Day 2” “Day 3”  Display: “Days 1 to 3” If driver B assigned to “Day 6” “Day 8”  Display: “Day 6, day 8”  | “Every 8 days – days 1 to 3, day 6, day 8” |
| Week(s) | x = 1 Pattern selected:  
Mon, Wed, Fri, Sat, Sun | Options:  
“Mon” “Wed” “Fri” Sat” “Sun” | If driver A assigned to “Mon” “Wed” “Fri” Display: “Mon, Wed, Fri”  If driver B assigned to “Sat” “Sun” Display: “Sat to Sun” | “Every week – Mon, Wed, Fri to Sun” |
| x = 2 Pattern selected:  
Week 1 – Mon, Tue, Wed, Thu, Fri  
Week 2 – Sat, Sun | Options:  
”Week 1, Mon”  
”Week 1, Tue”  
”Week 1, Wed”  
”Week 1, Thu”  
”Week 1, Fri”  
”Week 2, Sat”  
”Week 2, Sun” | If driver A assigned to week 1 “Mon” “Tue” “Fri” and week 2 “Sat” “Sun”  Display: “Week 1 \| Mon to Tue, Fri • Week 2 \| Sat to Sun”  If driver B assigned to week 1 “Wed” “Thu” Display: “Week 1 \| Wed to Thu”  | “Every 2 weeks – Week 1 \| Mon to Fri • Week 2 \| Sat to Sun” |
| Month(s) | x = 1 Pattern selected:  
On days – 1, 2, 3, 15, 16  | Options:  
”1st”  
”2nd”  
”3rd”  
”15th”  
”16th” | If driver A assigned to “1st” “2nd” “15th”  Display: “1st to 2nd, 15th”  If driver B assigned to “3rd” “16th” Display “3rd, 16th”  | “Every month – 1st to 3rd, 15th to 16th”  |
| x = 2 Pattern selected:  
On days  
Month 1 – 1, 15   
Month 2 – 2, 16 | Options:  
”Month 1, 1st”  
”Month 1, 15th”  
”Month 2, 2nd”  
”Month 2, 16th”  | If driver A assigned to month 1 “1st” and month 2 “2nd” Display: “Month 1 \| 1st • Month 2 \| 2nd” If driver B assigned to month 1 “15th” and month 2 “16th” Display: “Month 1 \| 15th • Month 2 \| 16th”  | “Every 2 months – Month 1 \| 1st, 15th • Month 2 \| 2nd, 16th” |
| x = 3 Pattern selected:   
On dates    
Month 1 – first Mon, third Mon   
Month 2 – second Tue, second Wed  
Month 3 – last Fri | Options:  
”Month 1, First Mon”  
”Month 1, Third Mon”  
”Month 2, Second Tue”  
”Month 2, Second Wed”  
”Month 3, Last Fri”  | If driver A assigned to month 1 “first Mon” and month 3 “last Fri”  Display: “Month 1 \| first Mon • Month 3, last Fri”  If driver B assigned to month 1 “third Mon” and month 2 “second tue” “second wed”  Display: “Month 1 \| third Mon • Month 2 \| second Tue to Wed”  | “Every 3 months – Month 1 \| first Mon, third Mon • Month 2 \| second Tue to Wed • Month 3 \| last Fri”  |
| x = 3 Pattern selected:  
On days  
Month 1 - first Mon, first Tue, first Wed, first Thur, first Fri, first Sat, first Sun  
Month 2 -  no selection  
Month 3 - first Mon, first Wed, first Fri | Options:   
”Month 1, First Mon”  
”Month 1, First Tue”  
”Month 1, First Wed”  
”Month 1, First Thur”  
”Month 1, First Fri”  
”Month 1, First Sat”  
”Month 1, First Sun”  
”Month 3, First Mon”  
”Month 3, First Wed”  
”Month 3, First Fri” | If driver A assigned to month 1 “first Mon”, “first Tue”, “first Wed”, “first Thur”, “first Fri”, “first Sat”, “first Sun”  Display: “Month 1 \| first Mon to Sun”  If driver B assigned to month 3 “first Mon”, “first Wed”, “first Fri”  Display: “Month 3 \| first Mon, Wed, Fri”  | “Every 3 months – Month 1 \| first Mon to Sat • Month 3 \| first Mon, Wed, Fri”  |
| No repeat  | N.A. |

1. Active days rule created

    1. Effective period: 1 Jan to 31 Dec 
    2. Pattern selected: repeat every 2 weeks
    
        1. Week 1 – Mon, Tue, Wed, Thu, Fri
        2. Week 2 – Sat, Sun
        
    
2. Assign **driver A** 

    1. Effective period: 1 Jan to 30 Jun 
    2. Active days available for selection: all 
    3. Active days assigned: Week 1, “Mon” “Tue” “Wed” “Thu” “Fri” 
    
3. Assign **driver B**

    1. Effective period: 1 Jan to 31 Mar (overlap with driver A effective period) 
    
        1. Active days available for selection: Week 2 “Sat” “Sun”
        
    2. Change effective period: 1 Jul to 31 Dec (**no overlap** with driver A effective period) 
    
        1. Active days available for selection: all 
        
    

_Note: active days pattern selected can only be edited before rule effective date_ 

1. Active days rule created

    1. Effective period: 1 Jan to 31 Dec 
    2. Pattern selected: repeat every 2 weeks
    
        1. Week 1 – Mon, Tue, Wed, Thu, Fri
        2. Week 2 – Sat, Sun
        
    
2. Assign **driver A** 

    1. Effective period: 1 Jan to 31 Dec
    2. Active days assigned: Week 1, “Mon” “Tue” “Wed” “Thu” “Fri” 
    
3. Assign **driver B**

    1. Effective period: 1 Jan to 30 Jun 
    2. Active days assigned: Week 2 “Sat” “Sun”
    
4. Assign **driver C**

    1. Effective period: 1 Jul to 31 Dec (no overlap with driver B effective period)
    2. Active days assigned: Week 2 “Sat”
    
5. Assign **driver D** 

    1. Effective period: 1 Jul to 31 Dec (no overlap with driver B effective period)
    2. Active days assigned: Week 2 “Sun”
    
6. Edit active days rule

    1. Effective period: 1 Jan to 31 Dec _(no change)_
    2. Pattern selected: repeat every 2 weeks
    
        1. Week 1 – Mon, Tue, Wed, Thu, Fri
        2. Week 2 – Sat _**(removed Sun) **_
        
    
7. Active days assigned to **driver B** auto-updated

    1. Effective period: 1 Jan to 30 Jun 
    2. Active days assigned: Week 2 “Sat” 
    
8. **Driver D** assignment auto-removed 

    1. Since driver was assigned only to an active day option that no longer exists; driver D has no other active day assigned
    2. No more “driver card” for driver D shown in “active days card”

---

## MOVE-1374 · [Create Trip] Active Days Options

*Story · Done · updated 2025-07-14*

| **Repeat**  | **Description** | **Example Scenarios** |
| --- | --- | --- |
| x Day(s) | x number of options appear If x = 1 i.e. trip is active every day → no need to show any number options | x = 5, effective date = 1 Jan 2025, end date = 31 Dec 2025  5 options appear, labelled “1” “2” “3” “4” “5” User selects “1” & “3” → trip will take place on the first and third day of every 5 days  I.e. trip will be active on 1 Jan, 3 Jan, 6 Jan, 8 Jan, etc.  |
| x Week(s) | x number of weeks appear  Each week has the options “mon” “tue” “wed” “thur” “fri” “sat” “sun”  | x = 2, effective date = 1 Jan 2025, end date = 31 Dec 2025  2 rows (each row = 1 week) appear User selects week 1: “mon” “tue”  User selects week 2: “wed” “thur”  I.e. trip will be active on 8 Jan (wed), 9 Jan (thur), 13 Jan (mon), 14 Jan (tue), 22 Jan (wed), 23 Jan (thur), etc.  Week of 1 Jan = week 1, but 1 Jan is a wed i.e. miss the mon & tue of the first week 1 (30 & 31 Dec 2024)  |
| x Month(s) | x number of months appear  Each month as an expandable accordion (default collapse)  Radio option to choose “on dates” or “on days”  “**On dates**” e.g. 1st, 3rd, 5th of the month  Options = 1 to 28  “**On days**” e.g. first monday, last friday of the month  Dropdown 1 options = first, second, third, fourth, last (referring to the weeks of the month)  Dropdown 2 options = Monday, Tuesday, Wednesday, Thursday, Friday, Saturday, Sunday | x = 2, effective date = 1 Jan 2025, end date = 31 Dec 2025 2 months (i.e. 2 accordions) appear  If user selects “**on dates**”  Expand month 1: 28 options appear → user selects “1” & “15” Expand month 2: 28 options appear → user selects “2” & “16”  Trip will take place on 1st & 15th of month 1, and 2nd & 16th of month 2 I.e. trip will be active on 1 Jan, 15 Jan, 2 Feb, 16 Feb, 1 Mar, 15 Mar, etc.  If user selects “**on days**” Expand month 1: user selects “first” + “Monday” and “third” “Monday”  Expand month 2: user selects “first” + “Friday” and “third” “Friday”  Trip will take place on first & third Monday of month 1, and first & third Friday of month 2  I.e. trip will be active on 6 Jan (first Mon), 20 Jan (third Mon), 7 Feb (first Fri), 21 Feb (third Fri), 3 Mar (first Mon), 17 Mar (third Mon), etc.  |
| No repeat | User cannot manually select this option (see row 4 of biz req #2.1.1)  This option is auto-populated if active days rule end date = active days rule effective date  Dropdown field disabled  If clear/select different end date, dropdown field enabled again (can select day(s)/week(s)/month(s) ) | - |

---

## MOVE-1375 · [Create Trip] Fields for each active days rule

*Story · Done · updated 2025-11-07*

| **Label** | **Field Type** | **Required** | **Validation** | **Remarks** |
| --- | --- | --- | --- | --- |
| Effective Date | Disabled | Required | If no existing active days rule, default effective date = trip start date If have existing active days rule, default effective date = day after previous active days rule end date | E.g. trip start date = 1 Jan 2025  When create first active day rule, default effective date = 1 Jan 2025; user input end date = 30 June 2025  When create next active day rule, default effective date = 1 Jul 2025  If previous active days rule has no end date, prompt user to add end date to previous active days rule before can create a new rule See [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Toaster: end previous active days rule` |
| End Date | Date picker | Optional | Default input = trip end date Cannot select date before active days rule effective date Cannot select date after trip end date  If active days rule effective date = active days rule end date, default input for “repeat every” dropdown = “no repeat”  | If no input for trip end date, default input = blank (user can manually select date) Option to clear end date  If select active days end date after trip end date Show active days end date in error state (see   [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) –`Error state: active days end date > trip end date)` |
| Repeat Every | Number input | Required | - | Default input = 1 Field disabled (no input required) if dropdown option = “no repeat” |
| Dropdown | Required | Dropdown options:  Day(s) Week(s) Month(s) No repeat (cannot manually select this option) | Default input = “week(s)” Active days options that appear dependent on what user selects for “repeat every” (see details [here](https://westpoint.atlassian.net/browse/MOVE-1374)) “No repeat” option cannot be manually selected Auto-populate “no repeat” if input active days rule end date = active days rule effective date  Dropdown field disabled  If clear end date input/select different end date, dropdown field enabled again Note: no limitation/validation on which repeating patterns user can choose, based on effective period  E.g. user able to select “repeat every 2 months” even if effective period of active days rule is only 1 Jan to 31 Jan Dates that will be populated in schedule preview & daily schedule module ultimately dependent on effective period of active days rule  |
| Public Holidays | Radio | Required | Ratio options: None (default option selected) All Active days only  | “None”  Trip is not active (i.e. not reflected in daily schedule) on all PH, even if the PH falls on an active day “All”  Trip is always active on all PH, even if the PH does not fall on an active day  “Active days only”  Trip is active on PH only if the PH falls on an active day |

---

## MOVE-1376 · [Create Trip] Fields for each assignment of fleet owner, vehicle, driver

*Story · Done · updated 2026-03-25*

| **Label** | **Field Type** | **Required** | **Validation** | **Remarks** |
| --- | --- | --- | --- | --- |
| Effective Date | Date picker | Required | Default input = active days rule start date Cannot select date before active days rule start date Cannot select date after active days rule end date |  |
| End Date | Date picker | Optional | Default input = active days rule end date Cannot select date before assignment effective date Cannot select date after active rules end date  | If no input for trip end date, default input = blank (user can manually select date) |
| Fleet Owner | Dropdown | Required | Options for Fleet Owner = tenant, unassigned, sub-contractors (only active & suspended)  \*Able to select only active sub-cons; suspended sub-cons disabled for selection | Auto-complete search Format of options for sub-contractors: “sub-contractor’s name” + status tag |
| Vehicle | Dropdown | Required | Options for Vehicle = unassigned, vehicles under selected fleet owner (only active & suspended) \*Able to select only active vehicles; suspended vehicles disabled for selection If no vehicles under selected fleet owner, only see option ‘unassigned’  | Auto-complete search Format of options for all vehicles: “vehicle licence plate (passenger capacity)” + status tag |
| Driver | Dropdown | Required | Options for Driver = unassigned, drivers under selected fleet owner (only active & suspended)  \*Able to select only active drivers; suspended drivers disabled for selection If no drivers under selected fleet owner, only see option ‘unassigned’   | Auto-complete search Format of options for all drivers: “driver’s name” + status tag |
| Active Days  | Buttons with selected/ unselected state | Required | Options based on  (1) Active days rule that fleet owner, vehicle, driver is currently being assigned to; and (2) Selected effective period  | Refer to examples [here](https://westpoint.atlassian.net/browse/MOVE-1373)  |

\*Note: after trip has been assigned to “active” sub-con/vehicle/driver, if sub-con/vehicle/driver becomes “suspended”, assigned sub-con/vehicle/driver should not be auto-unassigned from trip. But if user edits trip, unable to re-select suspended sub-con/vehicle/driver

* E.g. assign trip to sub-con A (currently “active”)
* Sub-con A is “suspended”
* On trips listing/details, still see that trip is assigned to sub-con A 
* When edit trip, unable to select sub-con A from fleet owner dropdown list

---

## MOVE-1604 · [Trips] UAT Bugs (WIP)

*Story · Done · updated 2026-03-15*

**Pre-requisites**

* 

**Steps to Reproduce**

1. 

**Data/Test Account**

Date - Superadmin

**Actual Result**

1.  

---

**Expected Result**

1. 

**References**

---

## MOVE-1634 · Bulk Add Blackout Days for Multiple Trips

*Story · Done · updated 2026-08-25*

**User Story**

As an operations user, I want to select multiple trips and apply blackout days in bulk, so that I can efficiently manage schedules without having to add blackout dates one by one.

**Business Requirements**

1. **Trip Listing**

    * When user select ‘[Add Blackout Days](https://cjkzpatv06w.sg.larksuite.com/wiki/EOIvwUSxwiDoMzkQJHJlUSM3gOg?sheet=pDGNxP&rangeId=pDGNxP_EThT09udDm&rangeVer=1)’ checkboxes are displayed in the trip listing view.
    * Users can select multiple trips at once, but only if they belong to the **same Customer Code**.
    
        * Throw error message if user tried to proceed with different customer code
        
    
2. **Bulk Action**

    * After selecting trips, user clicks ‘[Proceed](https://cjkzpatv06w.sg.larksuite.com/wiki/EOIvwUSxwiDoMzkQJHJlUSM3gOg?sheet=pDGNxP&rangeId=pDGNxP_bzkEViBHj3&rangeVer=1)’
    * A modal appears (refer to figma design)
    * Modal includes:
    
        * Effective Date Range field
        * Ability to add more than one blackout date range.
        
    * Behaviour follows the rules defined in <custom data-type="smartlink" data-id="id-0">https://westpoint.atlassian.net/browse/MOVE-1055</custom>  biz req 2.4, about adding a blackout day rule.
    
3. **After comfirmation**

    * Once confirmed, the trip listing updates to show the trips with newly applied blackout dates.
    * Show [success toaster](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?sheet=4OP4A6&rangeId=4OP4A6_YNCGmTgYIi&rangeVer=1)
    
4. **Displaying Blackout Day Rules**

    * Added blackout days must appear consistently across:
    
        * Trip details page
        * Details drawer
        * Edit page
        
    * Behaviour should match how individually added blackout days are displayed (see <custom data-type="smartlink" data-id="id-1">https://westpoint.atlassian.net/browse/MOVE-1059</custom>  & <custom data-type="smartlink" data-id="id-2">https://westpoint.atlassian.net/browse/MOVE-1060</custom>)
    
5. **Editing & Deleting**

    * Blackout day rules created via bulk action can only be edited or deleted individually at the trip level.
    * Bulk edit/delete is not allowed.
    
6. **Permissions allowed to Bulk Add Blackout Days**

* Master & Junior System Admin
* Any tenant staff with permission to “bulk add blackout days”

‌

**Design:** <custom data-type="smartlink" data-id="id-3">https://www.figma.com/design/6eXKTOkWGg2T8aMLNI4mSU/%F0%9F%A7%A9-Trips?node-id=5591-536400&t=zFpsz6HINBNWzv5s-1</custom> 

![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=4963c88c-b892-4b79-ac65-86f6c891c39d&&collection=&height=460&occurrenceKey=null&width=1486&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=ddf52a90-6e61-44f4-b8e8-9d6a77d1bc7d&&collection=&height=1112&occurrenceKey=null&width=1492&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
‌

![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=88f9fbff-5e60-49fd-8360-0059a6b12b8e&&collection=&height=366&occurrenceKey=null&width=602&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
---

**Acceptance Criteria**

* Checkbox is available in trip listing view for selecting multiple trips.
* User can only select trips with the same Customer Code.
* User can add one or more blackout date ranges in the modal.
* Blackout days created via bulk action reflect on the trip details page, details drawer, and edit page.
* Ensure existing trip logic is not disrupted.
* Editing and deleting blackout day rules remains possible only individually at the trip level.

---

## MOVE-1709 · [After Sales] Implement customer code filter/search on trip listing

*Task · To Define Tasks · updated 2026-08-17*

_(no description)_

---

## MOVE-2003 · Public Hoilday Logic

*Story · Done · updated 2026-03-15*

**User Story**

As a system, I want to handle changes in Public Holiday (PH) dates under the Active Day Rule so that the Daily Schedule remains accurate when PH calendars are updated.

**Business Requirements**

#biz req 1 to 3 Applies only to trips still in **Pending Confirmation** (not confirmed or edited by user).

1. **PH Rule Selected = ALL**

    1. When PH dates change, the system should:
    
        1. Delete/Hide Daily Schedule trips that were loaded based on the old PH dates
        2. Load/Show new trips according to the updated PH dates.
        
            1. If the PH falls within the ADR, the system should display the assigned driver based on the driver assignment.
            2. If the PH falls outside of the ADR, the system should display the Fleet Owner, Driver, and Vehicle as Unassigned. 
            
        
    
2. **PH Rule Selected = NONE**

    1. If new PH date falls within the trip’s active day rule
    
        1. Delete/Hide the loaded trips that now fall on the new PH date.
        
    2. If old PH date is no longer a PH falls within the trip’s active day rule
    
        1. Load/Show back trips that fall on that old date.
        
    
3. **PH Rule Selected** **= ACTIVE DAY ONLY**

    * The trip load/show logic depends entirely on whether the day falls within the active day rule.
    * PH changes do not affect the schedule, the system should simply **retain the existing schedule** as-is.
    
4. **Trip Status Handling** 

| **Case** | **Edited** | **Non-edited** |
| --- | --- | --- |
| Status = Pending Confirmation | Remain for manual review. Ops to cancel manually if no longer valid. | Refer to biz req 1 - 3 |
| Status = Confirmed | Revert to **Pending Confirmation** for manual review.  Ops to cancel manually if no longer valid. |
| Status = Cancelled | Remain Cancelled. No change or reloading. |
| Status = Replaced | Remain Replaced. No new trip loaded. |
| Status = Blackout | Refer to biz req 1 - 3 and update accordingly |
| Passed Trip Date & Start Time  | Remain as-is. Follow Daily Schedule logic for edit restrictions. |

> We will not introduce a new “PH Changed” status, as this scenario is uncommon and can be manually managed by ops.

5. **Edge Considerations**

    * If the PH update adds or removes multiple days at once (e.g. government changes PH range), the same logic applies for each affected day.
    * If PH updates occur retroactively (e.g. a PH date in the past), system should not modify historical trips that are already completed.
    * Any changes should only apply to future dates ≥ today to prevent data inconsistency.
    

---

**Acceptance Criteria**

* When PH = ALL and PH dates change, system deletes/hide old PH trips and loads new ones for updated PH dates.
* When PH = NONE and PH changes, system deletes/hide new PH trips and loads back old ones that are no longer PH.
* When PH = ACTIVE DAY ONLY, PH changes do not affect the schedule
* Confirmed or user-edited trips revert to Pending Confirmation for manual ops review.
* Cancelled, Replaced, and Blackout trips maintain their existing states.
* Passed trips remain unchanged and follow existing daily schedule edit rules.

---

**Remarks**

* Confirmed trips are considered “user-edited” under BE restriction; system will not auto-delete.
* Manual review flow (revert → pending → ops cancel) keeps the logic simple for MVP1

---

## MOVE-2005 · [QA - Trips] Re-Testing

*Task · Done · updated 2026-04-10*

_(no description)_

---

## MOVE-2138 · Limit Active Day Rule to 2 Year Period

*Story · Done · updated 2026-03-21*

BE requirement to limit each ADR to 2 year period to manage checking of assignment clash for vehicle/driver. 

**Summary of Requirement**

1. Trip end date can be (i) blank, or (ii) = trip start date, or (iii) any date after trip start date 
2. If trip end date ≤ 2 years after trip start date

    1. Default ADR end date = trip end date 
    2. ADR end date cannot exceed trip end date 
    
3. If trip end date > 2 years after trip start date 

    1. Default ADR end date = 2 years after ADR start date 
    2. ADR end date cannot exceed 2 years after ADR start date **and** cannot exceed trip end date 
    3. Error state if user tries to seelct ADR end date > 2 years after ADR start date
    
        1. ADR end date field has error message: “Invalid date selection. Please create additional active day rule.” 
        
    
4. If no trip end date

    1. Default ADR end date = 2 years after ADR start date 
    2. ADR end date cannot exceed 2 years after ADR start date 
    
5. User unable to remove ADR end date (i.e. cannot be blank)

---

## MOVE-2321 · [Ops UAT Bugs] Trips 

*Story · Done · updated 2026-04-14*

Bugs in the Trips module that were discovered during/while preparing for the ops UAT sessions (4 Feb - 13 Feb 2026)

---

## MOVE-2389 · [BE] Preventing reset ADR when user updates the trip startdate

*Bug · Closed · updated 2026-06-12*

_(no description)_

---

## MOVE-2935 · Cancel Sales Trip

*Story · Ready For QA Testing · updated 2026-08-25*

**User Story**

As an ops user, I want to know when trips have been cancelled so that I know resources are not required for that trip, without it seeming like there is a bug in the system (trip is not deleted so that it does not suddenly simply “disappear” from view)

Note: “cancelled” status applicable only to sales trips (i.e. =/= internal ops). If ops user does not require an internal ops trip before the trip start date, [the trip can simply be deleted](https://westpoint.atlassian.net/browse/MOVE-1064)

**Business Requirements**

1. **Auto-update trip status = cancelled** 

* Two situations that will result in auto-update of trip status = cancelled

    * When sales user [void customer contract](https://westpoint.atlassian.net/browse/MOVE-2587)
    * When individual trip is cancelled via [edit customer contract price](https://westpoint.atlassian.net/browse/MOVE-2581) (see biz req 2.1)
    
* Able to view status change in [trips change history ](https://westpoint.atlassian.net/browse/MOVE-1065)
* Note: there is no action to manually cancel trip from the trip details drawer / details page in trips module

2. **Auto-unassign cancelled trips** 

* Fleet owner, vehicle, driver = “unassigned” 

3. **Special behaviour for unassigned cancelled trips** 

* If trip is unassigned and trip status = cancelled 

    * Trip is not counted towards “unassigned trips” count on [trips module](https://westpoint.atlassian.net/browse/MOVE-1062) and [ops calendar](https://westpoint.atlassian.net/browse/MOVE-1449) 
    * Trip is not shown in the “unassigned trips” row on [daily schedule](https://westpoint.atlassian.net/browse/MOVE-1402) 
    

---

**Acceptance Criteria**

* Auto-update trip status to cancelled when the linked customer contract is voided, or when sales user cancels the trip on edit customer contract price page
* Able to view trip status change to cancelled in the trip change history
* Auto-unassign cancelled trips
* Do not consider unassigned trips with status = cancelled as “unassigned trip” on trips module, daily schedule, and ops calendar 

    * Not counted on unassigned trips highlight on trips listing
    * Not counted on unassigned trips highlight on ops calendar
    * Not shown in the unassigned trips row on daily schedule

---

## MOVE-3465 · [Trips] Incorrect Change History Data 

*UAT Bug · Reopened · updated 2026-08-17*

**Pre-requisites**

\-

**Steps to Reproduce**

1. Create trip 

    1. Check change history
    
2. Edit trip (e.g. add ADR, add driver, add instructions to driver, change customer code, etc.) 

    1. Check change history
    

**Data/Test Account**

6 Jul 2026 - Superadmin

**Actual Result**

1. Create data in change history appears as multiple line items, with some data types displayed weirdly 
2. No edit data in change history even though trip details successfully updated

---

**Expected Result**

1. Create data in change history should appear as single line item (see reference screenshot below) 
2. Edit data should appear in change history after saving 

    1. Customer code should be the customer code (e.g. “Dyson”) instead of string of numbers 
    2. Trip type should be “internal” instead of “TRIP_TYPE_INTERNAL” 
    3. Unable to double check how other data types (e.g. ADR, driver info, instructions to drivers) are displayed 
    

**References**

Current incorrect trips change history:

![](blob:https://media.staging.atl-paas.net/?type=file&localId=64061d039979&id=5fb69e23-dedd-4473-ba5f-97612b8592c2&&collection=&height=975&occurrenceKey=null&width=724&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
‌

Example from incidents module on how create change history should be:

![](blob:https://media.staging.atl-paas.net/?type=file&localId=1c95e53aac8d&id=1ab2f020-91ec-4f0d-8ab2-f583b4cd261a&&collection=&height=1031&occurrenceKey=null&width=734&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)

---

## MOVE-3516 · [QA] Auto-Create Sales Trips from Quotation (Trip Type =/= Internal Ops) 

*QA Task · Done · updated 2026-08-28*

_(no description)_

---

## MOVE-3562 · Auto-end Sales Trip when Linked Customer Contract Ends

*Story · To Define Tasks · updated 2026-07-13*

_(no description)_

---

## MOVE-3665 · [QA] Cancel Sales Trip

*QA Task · Done · updated 2026-08-28*

_(no description)_

---

## MOVE-3739 · [QA] Edit Sales Trip (Trip Type =/= Internal Ops) 

*QA Task · Done · updated 2026-10-05*

_(no description)_

---

## MOVE-3756 · [UAT Deploy] [QA] Auto-Create Sales Trips from Quotation (Trip Type =/= Internal Ops) 

*UAT Deployment · Done · updated 2026-08-13*

_(no description)_

---

## MOVE-3892 · [Redo] Trips Change History

*Task · Ready For QA Testing · updated 2026-09-16*

**User Story**

As an ops user, I want to view change history of trips so that I can keep track of edits that have been made.

**Business Requirements**

1. **Capture all trip edits and actions** 

![](blob:https://media.staging.atl-paas.net/?type=file&localId=7e583775d2da&id=61863257-dd0e-4833-92bd-06a15bad1ac4&&collection=&height=155&occurrenceKey=null&width=499&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
| **Edit type** | **Field edited** | **Previous input** | **New input** | **Remarks** |
| --- | --- | --- | --- | --- |
| “Create Trip” | _-_ | “-” | “-” | Updated on = date & time that trip was created Updated by = user who created the trip |
| “Edit” \[See biz req 1.2 for details\] | Field label | Previous input of field edited | New input of field edited | When use edit function  One “row” in change history timeline per edited field (even if edited in same session)  See biz req 1.2 for details |
| “Add Future Edit” | Field label | “-” | Future edit input of field edited + “(Effective: DD MMM YYYY)” Where DD MMM YYYY = edit effective date of the future edit E.g. “3:30PM (Effective: 1 Dec 2026)” | When use edit function → if edit any of the following fields and edit effective date = **future date** Capacity Customer Code Start Time End Time  One “row” in change history timeline per edited field (even if edited in same session)  |
| “Remove Future Edit” | Field label | “-” | Future edit input of field edited + “(Effective: DD MMM YYYY)” Where DD MMM YYYY = edit effective date of the future edit E.g. “3:30PM (Effective: 1 Dec 2026)” | When use edit function → if delete any future edit in the future edits table Applicable field labels: Capacity Customer Code Start Time End Time  One “row” in change history timeline per edited field (even if edited in same session)  |
| Cancel Trip | “-” | “-” | “-” | When use [complete hiring](https://westpoint.atlassian.net/browse/MOVE-3417) action |

Note: **no need** to show auto-updates to trip status (based on trip start/end dates in change history) 

* On trip start date → trip status change from ‘upcoming’ to ‘active’
* 30 days before trip end date (if trip’s booking type = fixed) → trip status change from ‘active’ to ‘ending'
* After trip end date → trip status change from ‘active’/'ending' to ‘ended'

When edit type = edit (biz req 1.1, row 2)

| **Field label to use under “field edited”**  | **Previous input** | **New input** | **Remarks** |
| --- | --- | --- | --- |
| Start Date | Previous trip start date | New trip start date | Format: DD MMM YYYY |
| End Date | Previous trip end date | New trip end date | Format: DD MMM YYYY |
| Instructions to Driver | Previous instructions to driver | New instructions to driver  |  |
| Linked Route | Route code of previous linked route | Route code of new linked route  |  |
| Capacity | Previous trip capacity | New trip capacity |  |
| Customer Code | Previous customer code | New customer code | Reflect in change history only if customer code manually changed by user picking a different dropdown option  No need to reflect in change history if customer code auto-updated by user editing existing customer code in customers module |
| Start Time | Previous start time | New start time | Format: HH:MM AM/PM |
| End Time | Previous end time | New end time | Format: HH:MM AM/PM |
| Active Days  | Previous “repeating pattern \[PH: option\] (effective date - end date)”  E.g. “Every week - Mon to Fri \[PH: active days only\] (1 Jan 2026 - 31 Dec 2026)” If added new ADR → previous input = “-”  | New “repeating pattern \[PH: option\] (effective date - end date)”  E.g. “Every week - Mon to Fri \[PH: active days only\] (1 Jan 2026 - 31 Dec 2026)” | When ADR is added OR edited Repeating pattern as per displayed on ADR card  E.g. “Every week - Mon to Fri”  E.g. “Every 8 days - days 1 to 3, days 7 to 8” |
| Blackout Days | Previous “reason for blackout days: previous effective date range”  E.g. “Company event: 1 Jan 2026 - 1 Jan 2026” If added new blackout day → previous input = “-”  | New “reason for blackout days: new effective date range”  E.g. “Company event: 2 Jan 2026 - 2 Jan 2026” | When blackout day is added OR edited Including bulk blackout day function → reflect in change history of all affected trips  |
| Driver Assignment | Previous “driver, vehicle, fleet owner \[active days\] (effective date - end date)”  E.g. “John Tan, PC123X, Westpoint Transit \[Week 1 \| Wed to Fri\] (1 Jan 2026 - 31 Jan 2026)”  If added new ADR → previous input = “-”  | New “driver, vehicle, fleet owner \[active days\] (effective date - end date)”  E.g. “John Tan, PC123X, Westpoint Transit \[Week 1 \| Wed to Fri\] (1 Jan 2026 - 31 Jan 2026)”  | When use manage driver function (edit / delete / assign driver)  Active days as per displayed on driver card  E.g. “Week 1 \| Wed to Fri” E.g. “Mon 1 \| 15th • Month 2 \| 16th” |

2. **Apply search/filter to change history** 

| **Query type** | **Label** | **Remarks** |
| --- | --- | --- |
| Search bar |  | Full-text search of  Previous input New input |
| Filter | User | Multi-select dropdown with auto-complete search |
| Edit type |
| Field Edited |
| Date range picker | Date of Edit | - |

3. **Permissions to view employee change history**

* Master & Junior System Admin
* Any tenant staff with permission to “view trips”

---

**Acceptance Criteria**

* For each trip, able to view change history capturing all trip edits and actions
* Apply search/filter/query to trips change history

---

## MOVE-3919 · [QA] [Redo] Trips Change History

*QA Task · Done · updated 2026-08-28*

_(no description)_

---

## MOVE-3932 · [UAT Deploy] [QA] [Redo] Trips Change History

*UAT Deployment · Done · updated 2026-09-14*

_(no description)_

---

## MOVE-3995 · [UAT Deploy] [QA] Cancel Sales Trip

*UAT Deployment · Done · updated 2026-09-14*

_(no description)_

---

## MOVE-4270 · [UAT Deploy] [QA] Edit Sales Trip (Trip Type =/= Internal Ops) 

*UAT Deployment · Pending Deploy (UAT) · updated 2026-12-04*

_(no description)_

---

## MOVE-5106 · [CR] Edit Sales Trip (Trip Type =/= Internal Ops) - Linked Route is Required

*Story · To Define Tasks · updated 2026-12-22*

_(no description)_
