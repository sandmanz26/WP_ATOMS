# MOVE-137 · WLA: Operations - Incidents — Jira snapshot

Snapshot of epic MOVE-137 and all child tickets, fetched 2026-12-27 for sessions without Jira access. Jira stays the source of truth; refresh with `tools/jira-snapshot.py` (see `JIRA_SNAPSHOT_README.md`).

- Epic status: To Do · last updated 2026-03-17
- Child tickets: 40

## Ticket list

| Key | Type | Status | Updated | Summary |
|---|---|---|---|---|
| MOVE-2010 | Story | Ready For QA Testing | 2026-07-07 | Incident Listing |
| MOVE-2011 | Story | Ready For QA Testing | 2026-04-20 | Incident Details Drawer |
| MOVE-2012 | Story | Ready For QA Testing | 2026-04-27 | Incident Full Details Page |
| MOVE-2013 | Story | Ready For QA Testing | 2026-07-01 | Incident Highlights |
| MOVE-2014 | Story | Ready For QA Testing | 2026-05-19 | Create Incident |
| MOVE-2015 | Story | Ready For QA Testing | 2026-05-25 | Edit Incident |
| MOVE-2016 | Story | Ready For QA Testing | 2026-04-17 | Cancel Incident |
| MOVE-2017 | Story | Ready For QA Testing | 2026-04-17 | Manage Taxi Claims |
| MOVE-2018 | Story | Ready For QA Testing | 2026-04-17 | Mark Incident as Resolved |
| MOVE-2019 | Story | Ready For QA Testing | 2026-04-17 | Reopen Incident  |
| MOVE-2081 | Story | Ready For QA Testing | 2026-04-27 | Download Incident |
| MOVE-2442 | Story | Ready For QA Testing | 2026-06-04 | Incident Change History |
| MOVE-2876 | QA Task | Done | 2026-06-02 | [QA] Manage Taxi Claims |
| MOVE-2877 | QA Task | Done | 2026-05-19 | [QA] Reopen Incident  |
| MOVE-2878 | QA Task | Done | 2026-05-18 | [QA] Cancel Incident |
| MOVE-2879 | QA Task | Done | 2026-04-28 | [QA] Mark Incident as Resolved |
| MOVE-2880 | QA Task | Done | 2026-05-19 | [QA] Incident Details Drawer |
| MOVE-2888 | QA Task | Done | 2026-06-09 | [QA] Incident Highlights |
| MOVE-2889 | QA Task | Done | 2026-05-19 | [QA] Incident Listing |
| MOVE-2890 | QA Task | Done | 2026-05-24 | [QA] Create Incident |
| MOVE-2891 | QA Task | Done | 2026-06-02 | [QA] Edit Incident |
| MOVE-2921 | QA Task | Done | 2026-05-19 | [QA] Incident Full Details Page |
| MOVE-2922 | QA Task | Done | 2026-06-02 | [QA] Download Incident |
| MOVE-2998 | Task | Ready For QA Testing | 2026-09-16 | Resolve EOF Error When Uploading Video Attachment in Create/Edit Incident |
| MOVE-3066 | UAT Deployment | Done | 2026-06-12 | [UAT Deploy] [QA] Cancel Incident |
| MOVE-3073 | UAT Deployment | Done | 2026-06-12 | [UAT Deploy] [QA] Incident Full Details Page |
| MOVE-3076 | UAT Deployment | Done | 2026-06-12 | [UAT Deploy] [QA] Reopen Incident  |
| MOVE-3079 | UAT Deployment | Done | 2026-06-12 | [UAT Deploy] [QA] Incident Details Drawer |
| MOVE-3082 | UAT Deployment | Done | 2026-06-12 | [UAT Deploy] [QA] Incident Listing |
| MOVE-3108 | UAT Deployment | Done | 2026-06-12 | [UAT Deploy] [QA] Create Incident |
| MOVE-3118 | Story | To Define Tasks | 2026-05-25 | [MVP2?] Prevent concurrent editing of incident |
| MOVE-3160 | UAT Deployment | Done | 2026-06-12 | [UAT Deploy] [QA] Manage Taxi Claims |
| MOVE-3163 | UAT Deployment | Done | 2026-06-12 | [UAT Deploy] [QA] Edit Incident |
| MOVE-3166 | UAT Deployment | Done | 2026-06-12 | [UAT Deploy] [QA] Download Incident |
| MOVE-3176 | QA Task | Done | 2026-06-12 | [QA] Incident Change History |
| MOVE-3211 | UAT Deployment | Done | 2026-06-14 | [UAT Deploy] [QA] Incident Highlights |
| MOVE-3234 | UAT Deployment | Done | 2026-06-14 | [UAT Deploy] [QA] Incident Change History |
| MOVE-3511 | QA Task | Done | 2026-08-28 | [QA] Resolve EOF Error When Uploading Video Attachment in Create/Edit Incident |
| MOVE-4001 | UAT Deployment | Done | 2026-09-14 | [UAT Deploy] [QA] Resolve EOF Error When Uploading Video Attachment in Create/Edit Incident |
| MOVE-4311 | Story | To Define Tasks | 2026-10-06 | [CR] Rename Payment Voucher Field in Taxi Claims  |

## Epic description

figma link: <custom data-type="smartlink" data-id="id-0">https://www.figma.com/design/klLZVU6RWB07TZP3uq0n9K/%F0%9F%A7%A9-Incident?node-id=23691-148675&t=OfaaVk8AsHLTtnh0-1</custom>

---

## MOVE-2010 · Incident Listing

*Story · Ready For QA Testing · updated 2026-07-07*

**User Story**

As an operations user, I want to view the list of incidents reports so that I can have an overview of all reports and monitor the progress.

**Business Requirements**

1. **View incidents listing table**

| **Label** | **Remarks** |
| --- | --- |
| Incident No. | e.g INC-2025-0003 |
| Reported Date |  |
| Incident Date |  |
| Incident Category | If multiple selected → display the first, with the remaining hidden under (+N). Example: Feedback +3 |
| Customer Code | Customer Code of related schedule, if any Display “-” if no related schedule |
| Route Code | Route Code of related schedule, if any Display “-” if no related schedule |
| Fleet Owner | Fleet Owner of related schedule, if any Display “-” if no related schedule |
| Vehicle | Vehicle of related schedule, if any Display “Vehicle Licence Plate (Capacity)” e.g. “PC123X (23)” Display “-” if no related schedule |
| Driver | Driver of related schedule  Display “-” if no related schedule |
| Status | Incident Status (Open, Reopened, Closed, Cancelled) |
| Last Updated On |  |

2. **Sort incidents listing**

* Default sort by last updated on – newest to oldest
* Able to manually sort in alphabetical order by (1) Incident No., (2) Incident Category, (3) Customer Code, (4) Route Code, (5) Fleet Owner, (6) Vehicle, (7) Driver, ~~(8) Status~~
* Able to manually sort in chronological order by (1) Reported Date, (2) Incident Date

3. **Apply search/filter/query to incidents listing**

| **Query type** | **Label** | **Remarks** |
| --- | --- | --- |
| Search bar | “Search Incident” (as placeholder text) | Full-text search of the following fields: Incident No ~~Incident Category~~ Customer Code Route Code Fleet Owner Vehicle Driver |
| Filter | Reported Date | Date range picker |
| Incident Date | Date range picker |
| Incident Category | Multi-select dropdown With auto-complete search |
| Customer Code | Multi-select dropdown With auto-complete search |
| Route Code | Multi-select dropdown With auto-complete search |
| Fleet Owner | Multi-select dropdown With auto-complete search |
| Vehicle | Multi-select dropdown With auto-complete search |
| Driver | Multi-select dropdown With auto-complete search |
| Status | Multi-select dropdown Options: Open Reopened Closed Cancelled |
| Date range picker | Last Updated On | - |

4. **Access other incidents  actions/pages from listing page**

* [Incidents Details Drawer](https://westpoint.atlassian.net/browse/MOVE-2011)

    * When user clicks on Incidents row within the Incidents listing table
    

---

**Acceptance Criteria**

* Listing table implemented as per Business Requirement #1
* Default sorting by newest update
* Manual sorting enabled as per Business Requirement #2
* Search and filter functions work as per Business Requirement #3
* Can access Details Drawer pages from listing
* All above features are bug-free
* All below test cases pass

---

## MOVE-2011 · Incident Details Drawer

*Story · Ready For QA Testing · updated 2026-04-20*

**User Story**  
As an operations user, I want to quickly view key details of an incident through a details drawer, and perform actions like edit or cancel, so that I can manage incidents efficiently without navigating away from the listing page.

**Business Requirements**

1. **View Incident details drawer**

| **Field/ Label** | **Remarks** |
| --- | --- |
| Header = Incident No. | e.g INC-2025-0003 |
| Status tag | Shows Incident Status (Open, Closed, Reopened, Cancelled) |
| Sub-header = Basic Information | - |
| Reported Date |  |
| Incident Date | - |
| Liable Party | - |
| Other Parties Involved | - |
| Taxi Claims | Total value ($) of taxi claim submitted If no taxi claim, display “-”. |
| Reason Provided to Customer  | - |
| Remarks | - |
| Category & Offence Details | sub-header |
| Incident Category  | - |
| Offence Type | - |

| **Field/ Label** | **Remarks** |
| --- | --- |
| Sub-header = Related Schedule  | If no related schedule, hide all below fields, and display “No Related Schedule”. |
| Start Time | - |
| Customer Code | - |
| Route Code | - |
| Fleet Owner | - |
| Vehicle | Display “Vehicle Licence Plate (Capacity)” e.g. “PC123X (23)” |
| Driver | - |

| **Field/ Label** | **Remarks** |
| --- | --- |
| Sub-header = Penalties  | - |
| Penalty Amount | If no penalty amount, display “-” |
| Performance Adjustment  | If adjustment type is “penalty” - display amount as negative (e.g. -$100, -10%) If adjustment type if “incentive” - display amount as positive (e.g. +$100, +10%)  If no performance adjustment, display “-”  |
| Final Action(s) | - |
| Penalty Remarks | - |

| **Field/ Label** | **Remarks** |
| --- | --- |
| Sub-header = Additional Information | - |
| Reason for Reopening | Only show if  Incident Status = “Reopened” |
| Reopened On | Only show if  Incident Status = “Reopened” |
| Reopened By | Only show if  Incident Status = “Reopened” |
| Reason for Cancellation | Only show if  Incident Status = “Cancelled” |
| Cancelled On | Only show if  Incident Status = “Cancelled” |
| Cancelled By | Only show if  Incident Status = “Cancelled” |
| Resolved On | Only show if Incident Status = “Closed” |
| Resolved By | Only show if Incident Status = “Closed” |
| Created On | - |
| Created By | - |
| Last Updated On | - |
| Last Updated By | - |

2. **Access to other actions**

| **Action type** | **Result when action is selected** | **Allow action when**  | **Access permissions** |
| --- | --- | --- | --- |
| Edit | Navigate to <custom data-type="smartlink" data-id="id-0">https://westpoint.atlassian.net/browse/MOVE-2015</custom>  | Incident status == Open/Reopened | Master & Junior System Admin Any tenant staff with permission to “edit incident”  |
| Manage Taxi Claims | Open taxi claims modal  <custom data-type="smartlink" data-id="id-1">https://westpoint.atlassian.net/browse/MOVE-2017</custom>  | Incident status == Open/Reopened | Master & Junior System Admin Any tenant staff with permission to “manage taxi claims”  |
| Resolve | Incident status update == “Closed” <custom data-type="smartlink" data-id="id-2">https://westpoint.atlassian.net/browse/MOVE-2018</custom>  | Incident status == Open/Reopened All Taxi claim status == Paid | Master & Junior System Admin Any tenant staff with permission to “mark as resloved”  |
| Cancel | Open cancel modal  <custom data-type="smartlink" data-id="id-3">https://westpoint.atlassian.net/browse/MOVE-2016</custom>  | Incident status == Open/Reopened | Master & Junior System Admin Any tenant staff with permission to “cancel incident”  |
| Reopen | Incident status update == “Reopened” <custom data-type="smartlink" data-id="id-4">https://westpoint.atlassian.net/browse/MOVE-2019</custom>  | Incident status == Closed/Cancelled | Master & Junior System Admin Any tenant staff with permission to “reopen incident”  |
| View Change History | Navigate to view change history | - | Master & Junior System Admin Any tenant staff with permission to “view incident”  |
| See full details | Navigate to <custom data-type="smartlink" data-id="id-5">https://westpoint.atlassian.net/browse/MOVE-1892</custom>  | - | Master & Junior System Admin Any tenant staff with permission to “view incident”  |

3. **Permissions allowed to view incident details drawer**

* Master & Junior System Admin
* Any tenant staff with permission to “view incident”

    * All staff with access to the incident module should have view permission as the most basic level of permission
    

---

**Acceptance Criteria**

* View incident full details page as per biz req #1
* For users with the right permissions, they can have access to the respective actions for each incident as per biz req #2
* All above features are bug-free
* All below test cases pass

---

## MOVE-2012 · Incident Full Details Page

*Story · Ready For QA Testing · updated 2026-04-27*

**User Story**  
As an operations user, I want to view the full details of an incident in a full page, and perform actions like edit or delete, so that I can manage incidents with full context.

**Business Requirements**

1. **View Incident details**

| **Field/ Label** | **Remarks** |
| --- | --- |
| Header = Incident No. | e.g INC-2025-0003  |
| Status tag | Shows Incident Status (Open, Closed, Cancelled) |
| Sub-header = Basic Information | - |
| Reported Date |  |
| Reported Time |  |
| Reported By |  |
| Incident Date | - |
| Liable Party | - |
| Other Parties Involved | - |
| Incident Category | - |
| Offence Type | - |
| Reason Provided to Customer  |  |
| Remarks |  |

If a schedule is linked to the incident, display the info below.

If no schedule selected, hide all below fields, and display “No Related Schedule”.

| **Field/ Label** | **Remarks** |
| --- | --- |
| Sub-header = Related Schedule | - |
| Incident history of liable party |  |
| Start Time |  |
| Customer Code |  |
| Route Type |  |
| Route Code |  |
| Bus Label |  |
| Fleet Owner |  |
| Vehicle | Display “Vehicle Licence Plate (Capacity)” e.g. PC123X (23) |
| Driver |  |
| Link | Clickable link to open in new tab the trip details page in daily schedule module |

| **Field/ Label** | **Remarks** |
| --- | --- |
| Sub-header = Incident Details | - |
| Weather | If no input, display “-” |
| Road Condition | If no input, display “-” |
| Visibility | If no input, display “-” |
| Timeline | Show in a simple table with: Date Time Description Attachment If no timeline details, display “No details added” |
| Response & Follow Up | Show formatted text (rich text). If no input, display “No response provided” |

Show add attachemtns and label

| **Field/ Label** | **Remarks** |
| --- | --- |
| Sub-header = Penalties  | - |
| Incident history of liable party | On click, open an overlay displaying the list of incident records for the selected liable party. |
| Penalty Amount | If no penalty amount, display “-” |
| Performance Adjustment  | If adjustment type is “penalty” - display amount as negative (e.g. -$100, -10%) If adjustment type if “incentive” - display amount as positive (e.g. +$100, +10%)  If no performance adjustment, display “-”  |
| Final Action(s) | - |
| Penalty Remarks | - |

| **Field/ Label** | **Remarks** |
| --- | --- |
| Sub-header = Taxi Claims | - |
| Claims Received | Show in a simple table with: Claim Date Receipt Date & Time Amount Attachment Remarks Payment Vouchers No. Status (Unpaid, Paid) |
| Total Claims | ~~Below/at bottom of “claims received” table,~~ display sum of all claims amounts Unit: $, 2 decimal place |

| **Field/ Label** | **Remarks** |
| --- | --- |
| Sub-header = Additional Information | - |
| Reason for Cancellation | Only show if  Incident Status = “Cancelled” |
| Cancelled On | Only show if  Incident Status = “Cancelled” |
| Cancelled By | Only show if  Incident Status = “Cancelled” |
| Resolved On | Only show if Incident Status = “Closed” |
| Resolved By | Only show if Incident Status = “Closed” |
| Created On |  |
| Created By | - |
| Last Updated On | - |
| Last Updated By | - |

2. **Access to other actions**

| **Action type** | **Result when action is selected** | **Allow action when**  | **Access permissions** |
| --- | --- | --- | --- |
| Edit | Navigate to <custom data-type="smartlink" data-id="id-0">https://westpoint.atlassian.net/browse/MOVE-2015</custom>  | Incident status == Open | Master & Junior System Admin Any tenant staff with permission to “edit incident”  |
| Manage Taxi Claims | Open taxi claims modal  <custom data-type="smartlink" data-id="id-1">https://westpoint.atlassian.net/browse/MOVE-2017</custom>  | Incident status == Open | Master & Junior System Admin Any tenant staff with permission to “manage taxi claims”  |
| Resolve | Incident status update == “Closed” <custom data-type="smartlink" data-id="id-2">https://westpoint.atlassian.net/browse/MOVE-2018</custom>  | Incident status == Open All Taxi claim status == Paid | Master & Junior System Admin Any tenant staff with permission to “resloved incident”  |
| Cancel | Open cancel modal  <custom data-type="smartlink" data-id="id-3">https://westpoint.atlassian.net/browse/MOVE-2016</custom>  | Incident status == Open | Master & Junior System Admin Any tenant staff with permission to “cancel incident”  |
| Revert | Incident status update == “Open” <custom data-type="smartlink" data-id="id-4">https://westpoint.atlassian.net/browse/MOVE-2019</custom>  | Incident status == Closed  | Master & Junior System Admin Any tenant staff with permission to “revert incident”  |
| View Change History | Navigate to view change history | - | Master & Junior System Admin Any tenant staff with permission to “view incident”  |
| Back to listing | Navigate to back to listing page |  | Master & Junior System Admin Any tenant staff with permission to “view incident”  |

3. **Permissions allowed to view incident full details**

* Master & Junior System Admin
* Any tenant staff with permission to “view incident”

    * All staff with access to the incident module should have view permission as the most basic level of permission
    

---

**Acceptance Criteria**

* View incident full details page as per biz req #1
* For users with the right permissions, they can have access to the respective actions for each incident as per biz req #2
* All above features are bug-free
* All below test cases pass

---

## MOVE-2013 · Incident Highlights

*Story · Ready For QA Testing · updated 2026-07-01*

**User Story**

As an operations staff, I want to be reminded of important incident conditions, so that I can quickly identify active or recently resolved incidents that require attention.

**Business Requirements**

1. **View incidents highlights** 

| **Highlight** | **Purpose** | **Remarks** |
| --- | --- | --- |
| Unresolved Incidents | Quickly identify all incidents that are still unresolved | Count all incidents with status = Open AND Reopen |
| Unpaid Taxi Claims | Quickly identify all incidents has pending payment | Incidents with taxi claim status =/= Paid |
| Recently Resolved (Last 7 Days) | Track incidents that were closed recently for monitoring or follow-up | Count incidents with status = Closed AND Resolved Date ≥ Today − 7 days |
| Incidents This Month | Monitor incident trends within the current month | Count incidents where: Incident Date is within the current calendar month Count all Incident Category that is =/= ‘Accident’ |
| Accidents This Month | Monitor accident trends within the current month | Count incidents where: Incident Date is within the current calendar month Incident Category == Accident |

2.  **Incidents highlights  as quick filters** 

* Clicking a highlight filters the listing page by its respective condition.
* Highlight filter overrides any previously applied filters.

3. **Permissions to view incidents highlights** 

1. Master & Junior System Admin
2. Any tenant staff with permission to “view incidents” 

    1. All staff with access to the inspection sub-module should have view permission as the most basic level of permission
    

---

**Acceptance Criteria**

* View incidents highlights on the incidents listing page 
* Use incidents highlights as a quick filter that overrides any pre-applied search/filter/query before clicking on the highlight 
* All above features are bug-free 
* All below test cases pass

---

## MOVE-2014 · Create Incident

*Story · Ready For QA Testing · updated 2026-05-19*

**User Story**

As an operations user, I want to record incidents or accidents that have already occurred, so that we can track, follow up, and take corrective action accurately.

**Business Requirements**

1. **Input basic info**

| **Label** | **Field Type** | **Required** | **Validation / Remarks** |
| --- | --- | --- | --- |
| Sub-header | - | - | Basic information |
| Reported Date | Date Picker | Required  | Default date = today’s date  Allow selecting past dates up to today.  Future dates are not allowed. |
| Reported Time | Time Picker | Required | If Reported Date = today → cannot select a future time. |
| Reported By | Text Input | Required | Max 120 characters  |
| Incident Date | Date Picker | Required | Allow selecting past dates up to today.  Future dates are not allowed. |
| Liable Party | Dropdown | Required | Options:  List of Sub-contractors List of Sub-contractor Drivers List of Own Drivers List of Tenant Staff |
| Other Parties Involved | Multi-select chips | Optional | Options:  List of Sub-contractors List of Sub-con Drivers List of Own Drivers List of Tenant Staff |
| Incident Category | Dropdown | Required | Options refer to this list <custom data-type="smartlink" data-id="id-0">https://docs.google.com/spreadsheets/d/1Dc1WIW8_3nGoqb-WWa0TvSgJOPQu2UPHI6Z01Y8XklQ/edit?usp=sharing</custom>   
  
Offence filtered based on Category selection |
| Offence Type | Dropdown | Required |
| + Add new category | Button | - | - Allows the user to add another Incident Category + Offence Type If an Offence Type has already been selected, it should not be available for selection again for the current incident  |
| Reason Provided to Customer  | Text Area | Optional | Max 1,000 characters |
| Remarks | Text Area | Optional |  |

* Allow user to select only 1 related schedule from a list of schedules (in “select related schedule” modal)

    * Result in list of schedules based on filter applied (see below) and selected incident date (biz req 1.1, row #4)
    
* Dropdown filters with auto-complete and multi-select: 

    * (1) Customer Code, (2) Route Type, (3) Route Code, (4) Fleet Owner, (5) Vehicle, (6) Driver
    
* Columns in “select related schedule” modal:

    * (1) Start Time (2) Customer Code, (3) Route Type, (4) Route Code, (5) Bus Label, (6) Fleet Owner, (7) Vehicle, (8) Driver, (9) Trip Status
    
        * For (7) Vehicle, display “Vehicle Licence Plate (Capacity)” e.g. PC123X (23)
        
    * Info pulled from **daily schedule** module
    * The related schedule table should refresh dynamically after filtering
    * If no schedule matches the applied filter(s), show message: _“No schedules found for the selected date.”_
    
* After selecting related schedule in modal, display info of selected schedule in create form 

    * Same fields as columns in “select related schedule” modal
    * “Trip Status” field - clickable link to open in new tab trip details page on daily schedule 
    * Button to remove or change related schedule selected 
    

2. **Input incident details** 

| **Label** | **Field Type** | **Required/ Optional** | **Validation/ Remarks** |
| --- | --- | --- | --- |
| Sub-header | - | - | Environmental Conditions |
| Weather | Dropdown | Optional | Options:  Cloudy Clear Rain Heavy Rain |
| Road Condition | Dropdown | Optional | Options:  Dry Wet Slippery Construction |
| Visibility | Dropdown | Optional | Options: Clear Low Poor |

* Allows the user to document the incident in detail, at least one row has to be filled in
* User can create multiple rows with **+ Add** button (consider re-using “add point” table component from create route page) 

| **Column** | **Field Type** | **Required** | **Validation / Remarks** |
| --- | --- | --- | --- |
| Date | Date Picker | Required | Default date = incident date (see biz req 1.1, row #4) Allow selecting past dates up to today.  Future dates are not allowed. |
| Time | Time Picker | Required | If Date = today → cannot choose future time |
| Description | Text Area | Optional | Max 1,000 characters |
| Upload File | File Upload | Optional | Accept document (doc, pdf), image (jpg, png), or video (mp4, mov, avi) Max 10MB per file |
| Delete | Icon | - | Delete rows |

| Label | Field Type | Required | Validation / Remarks |
| --- | --- | --- | --- |
| Response & Follow Up | Rich Text Editor | Optional | Supports bold, italics, underline, bullets; HTTPS links only; max 1,000 chars |

* Consider re-using document upload component from create vehicle page 
* Allow user to manually input attachment label (text input)
* Accept document (doc, pdf), image (jpg, png), or video (mp4, mov, avi)
* Max 10MB per file
* Allow user to remove attachment 

3. **Input penalties**

Section populated after inputting “Liable Party”+”Category”+”Offence”

| **Label** | **Field Type** | **Required** | **Validation / Remarks** |
| --- | --- | --- | --- |
| Sub-header | - | - | Penalties |
| Incident history of liable party | button | - | On click, open an overlay displaying the list of incident records for the selected liable party. Display the list of incident under the following table cloumns: Incident No (clickable – opens the respective incident in a new tab) Incident Date Incident Category offence type penalty amount performance adjustment Status **Filtering:** Allow users to filter incidents by  Incident date (date range) Incident category (dropdown) **Empty state**  - if no liable party is selected  Display msg: 'Select a Liable Party to view incident history records.' - if no records under selected liable party or after selecting the filiter  Display msg: ‘No records found.’ |
| Penalty Amount | Number input | Optional | Unit: $, 2 decimal places  [This item should be reflected in the related sub-con payment voucher of the month](https://westpoint.atlassian.net/browse/MOVE-1471), if liable party is a sub-contractor or sub-contractor driver   |
| Performance Adjustment | Dropdown | Optional | **Display/enable field only if liable party = own driver or tenant staff**  Select adjustment type: “Penalty” or “Incentive” |
| Number input | Optional | Default input “blank” Options; allow users to select by $ % \[For info\] this item should be reflected in the driver/staff payslip for the month, when we develop HR modules |
| Final Action(s)  | Multiple Selection Checkbox | Required | Options: Pending  If “pending” is selected unable to select the other options Verbal warning Issue of warning letter Deduction  Suspend sub-contractor No future actions required |
| Penalty Remarks | Text Area | Optional | Max 1,000 characters  |

4. **Create incident , or cancel**

* When user clicks ‘create’:

    * Create incident with Incident Status = “Open” 
    * Auto generate incident number
    * Redirect to incident listing page
    * View success toaster (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Toaster: create successfully`)
    
* When any ‘required’ fields are missing input → unable to create incident

    * Display error toaster message (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Toaster: unable to create/save`)
    * Required fields with missing input in error state (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Fields error state: create/save`)
    

* When user clicks ‘cancel:

    * Incident is not created, no data saved
    * Redirect to incident listing page
    
* Note: similar outcome (incident not created, no data saved) when user close browser, refresh browser, or select ‘back’ on browser

* Master & Junior System Admin
* Any tenant staff with permission to “create incident”

---

**Acceptance Criteria**

* Create Incident form displays all fields as per biz req 1-3
* Related Schedule filtering works correctly.
* Penalty calculation loads correctly after a driver/schedule is selected.
* User can add multiple Incident Detail rows and Appendices.
* All features work without bugs.
* All related test cases pass.

---

## MOVE-2015 · Edit Incident

*Story · Ready For QA Testing · updated 2026-05-25*

**User Story**

As an operations user, I want to edit an incident report that has been created, so that I can update or correct the information with accurate details.

**Business Requirements**

1. **Edit incident with status = ‘opened’** 

* For incident with status = ‘open’ or ‘reopened’  – “edit” button on incident details drawer and full details page

    * If not, disable ‘edit’ button with tooltip (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) - `Toaster: unable to edit incident`)
    

2. **Edit information** 

    1. Same validation as Create Incident applies 
    

| **Label** | **Behaviour** |
| --- | --- |
| **Incident No.** | New field on edit page. Always Read-only. Displays generated incident number (INC-YYYY-XXXX) |

3. **Save incident , or cancel**

* When user clicks ‘Save’:

    * Redirect to incident listing page
    * View success toaster (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Toaster: save edits successfully`)
    
* When any ‘required’ fields are missing input → unable to save incident

    * Display error toaster message (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Toaster: unable to create/save`)
    * Required fields with missing input in error state (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Fields error state: create/save`)
    

* When user clicks ‘cancel:

    * Incident is not save, no data saved
    * Redirect to incident listing page
    
* Note: similar outcome (incident not save, no data saved) when user close browser, refresh browser, or select ‘back’ on browser

* Master & Junior System Admin
* Any tenant staff with permission to “edit incident”

4. **Prevent concurrent edits**

* Only one user allowed to edit the same incident at any time

Update: 25 May 2026 – icebox requirement to prevent concurrent edits due to significant effort to implement websocket. [Will implement in future](https://westpoint.atlassian.net/browse/MOVE-3118) 

---

**Acceptance Criteria**

* Able to edit incident only when status = Open/Reopened
* Incident Number is displayed and read-only.
* Report Date, Report Time, and Report Type are disabled.
* All editable fields follow Create Incident validation rules.
* All features work without bugs.
* All related test cases pass.

---

## MOVE-2016 · Cancel Incident

*Story · Ready For QA Testing · updated 2026-04-17*

**User Story**

As an operations user, I want to cancel an open incident, so that it will no longer be considered active if the incident report is invalid or no longer applicable.

**Business Requirements**

1. **Access ‘cancel’ action** 

* Cancel individual incident
* ‘Cancel Incident’ option under the ‘actions’ button on the incident details drawer and full details page
* Action available only when Incident Status = Open or Reopen

    * If not, disable “cancel” button with tooltip (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Tooltip: cancel action disabled`)
    

2. **Prompt user to input reason for cancellation**

* Open text input, max 120 characters, required field 
* For modal copy & options, see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Modal: cancel incident` & `Toaster: successfully cancel incident`

3. **Result of ‘cancel’ action**

* ‘Cancelled’ incident still visible in listing
* Unable to edit ‘cancelled’ incident 
* “Reason for cancellation”, “cancelled on” and “cancelled by” to be displayed in details drawer and full details page (under additional details)

4. **Permissions allowed to cancel incident**

* Master & Junior System Admin
* Any tenant staff with permission to “cancel incident”

    * All tenant staff with permission to “cancel incident” should also have permission to “view incident , but not all users with permission to “view incident” will have permission to “cancel incident”
    

---

**Acceptance Criteria**

* Able to cancel any incident with status = Open/Reopened
* Required to provide a reason for cancellation 
* Cancelled incident have the incident status = ‘cancelled’ 
* Cancelled incidents display the “reason for cancellation”, “cancelled on” and “cancelled by” info in the details drawer & details pageTo

---

## MOVE-2017 · Manage Taxi Claims

*Story · Ready For QA Testing · updated 2026-04-17*

**User Story**

As an operations or accounting user, I want to manage taxi claims for an incident by adding or editing claim entries, so that I can ensure all taxi reimbursement records linked to the incident are accurate before payment is processed.

**Business Requirements**

1. **Manage Taxi Claims for Incident with status = ‘open’ or ‘reopen’**

* ‘Manage taxi claims’ button disabled with tooltip if incident status = “Closed” or “Cancelled” (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Tooltip: manage taxi claims action disabled`)

2. **Manage taxi claims via modal**

* Open manage taxi claims modal when user selects “manage taxi claims” action in incident [details drawer](https://westpoint.atlassian.net/browse/MOVE-2011) or [details page](https://westpoint.atlassian.net/browse/MOVE-2012)

    * User can view, add, edit, and delete taxi claims linked to the incident
    
* Consider re-using “add point” table component from create route page for taxi claims modal 

| **Label** | **Field Type** | **Required/ Optional** | **Remarks** |
| --- | --- | --- | --- |
| Claim Date | Date Picker | Required | Cannot select future dates |
| Receipt Date | Date Picker | Required | Cannot select future dates |
| Receipt Time | Time Picker | Required | If Submission Date = today → cannot select a future time. |
| Amount | Number input | Required | Unit: $, 2 decimal places  Default input = 0 |
| Attachment | File Upload | Required | Accepted: JPG/PNG/PDF, Max 2MB |
| Remarks | Text input | Optional | Max 120 characters  |
| Payment Voucher No. | Text input | Optional | When voucher number is entered → Status → Paid When voucher number is blank/removed → Status → Unpaid |
| Payment Status | Auto-updated | - | Unpaid / Paid |

Editable fields when Status = Unpaid

* All fields are editable.

Editable fields when Status = Paid

* Only Remarks is editable. 
* All other fields become read-only.

* Claims with Status = Unpaid → **can delete**
* Claims with Status = Paid → **cannot delete (disabled)**

3. **Save taxi claims edits, or cancel**

* After user clicks ‘save’

    * Manage taxi claims modal closes
    
        * If accessed add adjustment modal from details drawer → drawer remains open
        * If accessed add adjustment  modal from details page → remain on details page
        
    * Display success toaster message (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Toaster: successfully save taxi claims`)
    
* When any required fields missing input, unable to save taxi claims

    * Display error toaster message (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Toaster: unable to save taxi claims`)
    * Fields with missing input in error state (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Fields error state: manage taxi claims`)
    

 Taxi claims edits are not saved

* Master & Junior System Admin
* Any tenant staff with permission to “manage taxi claims”

---

**Acceptance Criteria**

* User can open manage taxi claims modal when Incident Status = Open or Reopen
* Manage taxi claims modal implemented with the fields and validation as per biz req #2
* Able to save or cancel adding of adjustments

---

## MOVE-2018 · Mark Incident as Resolved

*Story · Ready For QA Testing · updated 2026-04-17*

**User Story**

As an operations user, I want to mark an open incident as resolved, so that it is formally closed and no longer requires active follow-up.

**Business Requirements**

1. **Access ‘mark as resolved’ action** 

* Resolve individual incident
* ‘Resolve’ option under the ‘actions’ button on the incident details drawer and full details page
* Action available when Incident Status = Open/Reopened and all taxi claims have Payment Status = Paid (if any)

    * If incident status = open/reopened but there is at least one unpaid taxi claim, display an error toaster message (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Toaster: unable to resolve incident`)
    * If incident status =/= open/reopened, disable “mark as resolved” button with tooltip (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Tooltip: mark as resolved action disabled`)
    

2. **Result of ‘mark and resolved’ action** 

* Display success toaster message (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Toaster: successfully resolve incident`)
* 'Closed’ incident still visible in listing
* Unable to edit ‘closed’ incident, only view
* Reflect ‘resolved on’ and ‘resolved by’ in “additional information” section of details drawer & details page

3. **Permissions allowed to resolve incident**

* Master & Junior System Admin
* Any tenant staff with permission to “resolve incident”

    * All tenant staff with permission to “resolve incident” should also have permission to “view incident , but not all users with permission to “view incident” will have permission to “resolve incident”
    

---

**Acceptance Criteria**

* Able to mark as resolved any incident with status = Open/Reopened
* Resolved incidents have the incident status = ‘Closed’ 
* Resolved incidents display the “resolved on” and “resolved by” info in the details drawer & details page

---

## MOVE-2019 · Reopen Incident 

*Story · Ready For QA Testing · updated 2026-04-17*

**User Story**

As an operations user, I want to reopen a closed or cancelled incident, so that I can make corrections or updates if the incident was resolved prematurely or requires further follow-up.

**Business Requirements**

1. **Access ‘reopen’ action** 

* Reopen individual incident
* ‘‘Reopen” option under the ‘actions’ button on the incident details drawer and full details page
* Action available when Incident Status = closed / cancelled

    * If not, disable “reopen” button with tooltip (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Tooltip: reopen action disabled`)
    

2. **Prompt user to provide reason for reopening**

* Open text input, max 120 characters, required field
* For modal copy & options, see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Modal: reopen incident` 

3. **Result of ‘reopen' action**

* Upon selecting ‘confirm’ in reopen incident modal → update incident status = reopened
* Show success toaster  (see [copy master list](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) – `Toaster: successfully reopen incident`)
* Reflect ‘reopened on’, ‘reopened by’ and ‘reason for reopening' in the incident report's “additional details” section

4. **Permissions allowed to revert incident**

* Master & Junior System Admin
* Any tenant staff with permission to “reopen incident”

    * All tenant staff with permission to “reopen incident” should also have permission to “view incident , but not all users with permission to “view incident” will have permission to “reopen incident”
    

---

**Acceptance Criteria**

* Able to revert any incident with status = closed / cancelled
* Reverted incident have the incident status = reopened

---

## MOVE-2081 · Download Incident

*Story · Ready For QA Testing · updated 2026-04-27*

**User Story:**

As an Operations staff, I want to download incident records either as a summary or as a full individual report, so that I can share accurate incident information with customers, subcontractors, or internal teams efficiently.

**Business Requirements:**

1. **Access download incident action**

| **Page** | **Download** |
| --- | --- |
| [Incidents Listing](https://westpoint.atlassian.net/browse/MOVE-2010) | Downloads an Excel file containing all incident records currently visible in the listing table. |
| [Incidents Details Drawer](https://westpoint.atlassian.net/browse/MOVE-2011) | Downloads Individual Incident  |
| [Incidents Full Details Page](https://westpoint.atlassian.net/browse/MOVE-2012) |

2. **Summary Download**

    1. When the user clicks Download on the Incidents Listing Page:
    
        * System downloads an Excel file containing all incident records currently visible in the listing table.
        
    

* The Excel file MUST follow the exact same column structure and order as the listing page.

    * Exclude Last Updated On cloumn 
    
* All applied filters (status, date range, category, offence, driver, liable party, search keywords, etc.) must be respected.

3. **Individual Incident Download**

![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=5d203dd5-b974-4527-a562-e30c92045569&&collection=&height=null&occurrenceKey=null&width=null&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)4. **Permissions allowed to download incident** 

1. Master & Junior System Admin
2. Any tenant staff with permission to “view incident” 

---

**Acceptance Criteria**

* Download button is available on incident listing, details drawer, full details pages.
* Clicking Download on listing exports a single-sheet Excel summary of all visible incident
* Downloaded data accurately matches what’s shown in the listing table.
* Clicking Download on individual incident download a word doc of the selected incident
* All features function as expected and are bug-free.
* All below test cases pass successfully.

---

## MOVE-2442 · Incident Change History

*Story · Ready For QA Testing · updated 2026-06-04*

**User Story**

As an Operations staff, I want to view change history of incident so that I can keep track of edits that has been made.

Sample Data: [Incident Change History Example](https://cjkzpatv06w.sg.larksuite.com/wiki/L83AwZlYMiDsugkoY4klSXLSgXe?sheet=rMC8EM&rangeId=rMC8EM_P4jmoSYrEC&rangeVer=1)

**Business Requirements**

1. **Capture all actions and edits in incident**

1. Date/Time = Updated On
2. Username = Updated By
3. Edit type
4. Field edited
5. Previous input
6. New input

| **Edit type** | **Remarks** | **Field(s) edited** |
| --- | --- | --- |
| Create | - | - |
| Edit \[field label\] | > When user saves any edits (e.g. "edit landmark type")  
\> One "row" per edit type | Leave blank, or just repeat field label (whichever is lower dev effort) |
| Cancel | Reason for cancellation | Incident status |
| Reslove |  | Incident status |
| Reopen | Reason for reopen | Incident status |
| Manage Taxi Claims | > When user saves any edits (e.g. "edit landmark type")  
\> One "row" per edit type | Leave blank, or just repeat field label (whichever is lower dev effort) |

2. **Apply search/filter/query to change history**

| **Query type** | **Label** | **Remarks** |
| --- | --- | --- |
| Search bar | Previous input New input  | Full-text search |
| Filter | User (multi-select dropdown with auto-complete search) Edit type (multi-select dropdown with auto-complete search) Field edited ((multi-select dropdown with auto-complete search) | Multi-select dropdown with auto-complete search  |
| Date range picker | Date of change    | - |

3. **Permissions to view incident change history**

1. Master & Junior System Admin
2. Any tenant staff with permission to “view incident”

    1. All staff with access to the incident module should have view permission as the most basic level of permission
    

**Acceptance Criteria**

* View change history for each incident
* View edits and change to statuses captured in incident change history as per business requirement #1 
* Apply search/filter/query to incident change history  
* All above features are bug-free 
* All below test cases pass

---

## MOVE-2876 · [QA] Manage Taxi Claims

*QA Task · Done · updated 2026-06-02*

_(no description)_

---

## MOVE-2877 · [QA] Reopen Incident 

*QA Task · Done · updated 2026-05-19*

_(no description)_

---

## MOVE-2878 · [QA] Cancel Incident

*QA Task · Done · updated 2026-05-18*

[https://docs.google.com/spreadsheets/d/1vPzGWJN4COYSmz-IGCj95j09JKYr_N5x1F6nk14FKpE/edit?gid=523577368#gid=523577368](https://docs.google.com/spreadsheets/d/1vPzGWJN4COYSmz-IGCj95j09JKYr_N5x1F6nk14FKpE/edit?gid=523577368#gid=523577368)

---

## MOVE-2879 · [QA] Mark Incident as Resolved

*QA Task · Done · updated 2026-04-28*

_(no description)_

---

## MOVE-2880 · [QA] Incident Details Drawer

*QA Task · Done · updated 2026-05-19*

_(no description)_

---

## MOVE-2888 · [QA] Incident Highlights

*QA Task · Done · updated 2026-06-09*

_(no description)_

---

## MOVE-2889 · [QA] Incident Listing

*QA Task · Done · updated 2026-05-19*

_(no description)_

---

## MOVE-2890 · [QA] Create Incident

*QA Task · Done · updated 2026-05-24*

_(no description)_

---

## MOVE-2891 · [QA] Edit Incident

*QA Task · Done · updated 2026-06-02*

_(no description)_

---

## MOVE-2921 · [QA] Incident Full Details Page

*QA Task · Done · updated 2026-05-19*

_(no description)_

---

## MOVE-2922 · [QA] Download Incident

*QA Task · Done · updated 2026-06-02*

_(no description)_

---

## MOVE-2998 · Resolve EOF Error When Uploading Video Attachment in Create/Edit Incident

*Task · Ready For QA Testing · updated 2026-09-16*

In create/edit incident, when a video attachment (<10MB) is uploaded, API response is returning the error as shown below:

```
{
    "error_code": 200001,
    "message": "Post \"http://move-wl-atoms-api:8080/api/v1/incident/edit_incident\": EOF"
}
```

---

## MOVE-3066 · [UAT Deploy] [QA] Cancel Incident

*UAT Deployment · Done · updated 2026-06-12*

_(no description)_

---

## MOVE-3073 · [UAT Deploy] [QA] Incident Full Details Page

*UAT Deployment · Done · updated 2026-06-12*

_(no description)_

---

## MOVE-3076 · [UAT Deploy] [QA] Reopen Incident 

*UAT Deployment · Done · updated 2026-06-12*

_(no description)_

---

## MOVE-3079 · [UAT Deploy] [QA] Incident Details Drawer

*UAT Deployment · Done · updated 2026-06-12*

_(no description)_

---

## MOVE-3082 · [UAT Deploy] [QA] Incident Listing

*UAT Deployment · Done · updated 2026-06-12*

_(no description)_

---

## MOVE-3108 · [UAT Deploy] [QA] Create Incident

*UAT Deployment · Done · updated 2026-06-12*

_(no description)_

---

## MOVE-3118 · [MVP2?] Prevent concurrent editing of incident

*Story · To Define Tasks · updated 2026-05-25*

_(no description)_

---

## MOVE-3160 · [UAT Deploy] [QA] Manage Taxi Claims

*UAT Deployment · Done · updated 2026-06-12*

_(no description)_

---

## MOVE-3163 · [UAT Deploy] [QA] Edit Incident

*UAT Deployment · Done · updated 2026-06-12*

_(no description)_

---

## MOVE-3166 · [UAT Deploy] [QA] Download Incident

*UAT Deployment · Done · updated 2026-06-12*

_(no description)_

---

## MOVE-3176 · [QA] Incident Change History

*QA Task · Done · updated 2026-06-12*

_(no description)_

---

## MOVE-3211 · [UAT Deploy] [QA] Incident Highlights

*UAT Deployment · Done · updated 2026-06-14*

_(no description)_

---

## MOVE-3234 · [UAT Deploy] [QA] Incident Change History

*UAT Deployment · Done · updated 2026-06-14*

_(no description)_

---

## MOVE-3511 · [QA] Resolve EOF Error When Uploading Video Attachment in Create/Edit Incident

*QA Task · Done · updated 2026-08-28*

_(no description)_

---

## MOVE-4001 · [UAT Deploy] [QA] Resolve EOF Error When Uploading Video Attachment in Create/Edit Incident

*UAT Deployment · Done · updated 2026-09-14*

_(no description)_

---

## MOVE-4311 · [CR] Rename Payment Voucher Field in Taxi Claims 

*Story · To Define Tasks · updated 2026-10-06*

rename “payment voucher no.” → “payment reference no.” 

\+ generate claim number when add taxi claim 

\+ cannot delete taxi claim? can only cancel. so that claim number is retained 

note: separate running sequence for customer claims (taxi claims in incidents) and internal claims (claims module)
