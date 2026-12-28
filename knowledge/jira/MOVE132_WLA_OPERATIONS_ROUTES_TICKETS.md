# MOVE-132 · WLA: Operations - Routes — Jira snapshot

Snapshot of epic MOVE-132 and all child tickets, fetched 2026-12-28 for sessions without Jira access. Jira stays the source of truth; refresh with `tools/jira-snapshot.py` (see `JIRA_SNAPSHOT_README.md`).

- Epic status: To Do · last updated 2026-03-10
- Child tickets: 32

## Ticket list

| Key | Type | Status | Updated | Summary |
|---|---|---|---|---|
| MOVE-938 | Story | Done | 2026-04-17 | Create Route: Overall  |
| MOVE-939 | Story | Done | 2026-04-17 | Create Route: Current Route Tab |
| MOVE-941 | Story | Done | 2025-11-04 | Edit Route: All Future Edits Tab |
| MOVE-942 | Story | Done | 2026-04-17 | Edit Route: Overall |
| MOVE-943 | Story | Done | 2025-07-14 | Approve or Reject Route |
| MOVE-944 | Story | Done | 2025-07-14 | Route Listing |
| MOVE-945 | Story | Done | 2025-07-14 | Route Highlights |
| MOVE-946 | Story | Done | 2025-08-18 | Route Details Drawer |
| MOVE-947 | Story | Done | 2025-07-14 | Route Details Page (Route Status =/= "Pending Approval")  |
| MOVE-948 | Story | Done | 2026-03-21 | Download Route |
| MOVE-949 | Story | Ready For QA Testing | 2026-04-13 | Route Change History |
| MOVE-951 | Story | Done | 2025-07-14 | Revert to Draft |
| MOVE-960 | Story | Done | 2025-11-04 | Route Details Page (Route Status = "Pending Approval") |
| MOVE-975 | Story | Done | 2026-03-18 | Edit Route: Future Route Tab  |
| MOVE-976 | Story | Done | 2025-07-14 | Delete Route |
| MOVE-1289 | Story | Done | 2026-03-18 | Edit Route: Current Route Tab |
| MOVE-1326 | Story | Done | 2025-07-14 | Edit Route: Cancel Route Edit Session |
| MOVE-1542 | Story | Done | 2026-03-15 | [Route] UAT Bugs |
| MOVE-1609 | Story | Done | 2026-03-15 | [Route] Linked trips of Routes |
| MOVE-1632 | Story | Done | 2026-03-09 | Handling Passed Future Edit |
| MOVE-1633 | Story | Done | 2025-09-12 | View Route in Google Maps |
| MOVE-1635 | Story | Done | 2026-03-21 | [Progress Check #7] Route Change Requests |
| MOVE-2133 | Task | Done | 2026-04-10 | [QA - Route] Re-Testing |
| MOVE-2335 | Story | Done | 2026-04-14 | [Ops UAT Bugs] Routes  |
| MOVE-2614 | Bug | Open | 2026-06-12 | [BE][Test][Route] The Route changes history is displayed unexpected data when user just create a Draft Route |
| MOVE-2615 | Bug | Closed | 2026-06-12 | [FE][Test][Route] The History format is incorrect when creating a route |
| MOVE-2616 | Bug | Open | 2026-06-12 | [BE][Test][Route] Duplicate Audit When user update Draft to Ready For Proposal and vice verse |
| MOVE-2617 | Bug | Open | 2026-06-12 | [BE][FE][Test][Route] Add Future Edit is logged as N/A in History |
| MOVE-2618 | Bug | Closed | 2026-06-12 | [FE][Test][Route] The dropdown does not close when user open the View History |
| MOVE-2619 | Bug | Open | 2026-06-12 | [BE][Test][Route] Unable to capture the change history for Bus Label |
| MOVE-2821 | QA Task | Done | 2026-06-20 | [QA] Route Change History |
| MOVE-3337 | UAT Deployment | Done | 2026-08-13 | [UAT Deploy] [QA] Route Change History |

---

## MOVE-938 · Create Route: Overall 

*Story · Done · updated 2026-04-17*

**User Story** 

As an operations staff, I want to create routes so that :

* Drivers and passengers will know which points a trip will go to and in what order; and
* I can plan route proposals for sending to customers.  

**Business Requirements**

1. **Create current route** ~~and future route (tabs 1 & 2)~~

* See <custom data-type="smartlink" data-id="id-0">https://westpoint.atlassian.net/browse/MOVE-939</custom> 

2. ~~Display all future edits info (tab 3)~~ 

3. **Save route, send for approval, or cancel**

![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=971bb1cd-a235-4f71-95e6-64c0fb79796b&&collection=&height=1110&occurrenceKey=null&width=1166&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
* Save function to have 2 options: save as draft or save as proposal

    * **Save as draft:** route status = “draft” 
    
        * Purpose/meaning of “draft”: ops team still editing the route/still checking with subcon if route is ok 
        * After save as draft – auto redirect user back to route listing page
        
            * Display success toaster message: “\[route code\] has been saved as draft.”
            
        
    * **Save as proposal:** route status = “ready for proposal”
    
        * Purpose/meaning of “ready for proposal”: ready for sales/customer service team to send proposal route to customer
        * After save as proposal – auto redirect user back to route listing page
        
            * Display success toaster message: “\[route code\] is now ready for proposal.”
            
        
    
* When any required fields missing input, unable to save route 
* Capture creation of route in [change history](https://westpoint.atlassian.net/browse/MOVE-949)

* Route status = “pending approval” 
* When any required fields missing input, unable to send route for approval 
* After send for approval – auto redirect user back to route listing page

    * Display success toaster message: “\[route code\] is now pending approval.”
    
* Capture creation of route in [change history](https://westpoint.atlassian.net/browse/MOVE-949) 

* No route is created 

1. Master & Junior System Admin
2. Any tenant staff with permission to “create route”

    1. Any tenant staff with permission to “create route” should also have permission to “create route point”
    2. All tenant staff with permission to “create route” should also have permission to “send route for approval”, but not all users with permission to “send route for approval” will have permission to “create route” (e.g. sales user can send for approval, but should not be allowed to create route) 
    

---

**Acceptance Criteria**

* Create route 
* All route actions as per business requirement #3 are implemented with the right validations
* All above features are bug-free
* All below test cases pass

---

## MOVE-939 · Create Route: Current Route Tab

*Story · Done · updated 2026-04-17*

Update: no longer a “tab” on create route page, since no longer allowing future edits on create route page

‌

**User Story**

As an operations staff, I want to create routes on the current route tab so that I plan all route details effective as at current date.  

**Business Requirements**

1. **Input basic route information**

|  | **Label** | **Field Type** | **Validation** | **Remarks** |
| --- | --- | --- | --- | --- |
| 1 | ~~Date (DD MMM YYYY)~~ | ~~-~~ | ~~Today’s date~~ | ~~Disabled field~~ No need date field since not allowing for future edits on create route page |
| 2 | Customer Code | Select dropdown | Select only one Customer Code per route  | Dropdown options: from customers module  To prompt the user to create a new customer in the customer module if there are no valid results. |
| 3 | Route Code | Input | Prevent duplicate check  Not case sensitive i.e. “Route 123” is a duplicate of “ROUTE 123” Max 50 characters  | If Route Code is a duplicate of an existing route, to prompt user that “route code is already in use”  |
| 4 | Bus Label | Input | Max 50 characters  | - |
| 5 | Route Type | Select dropdown | Select only one Route Type per route  | With auto-complete search  Options: Office / In  Office / Out Shift / In Shift / Out  Lunch / In Lunch / Out  School / In School / Out  Shuttle  Disposal ~~Standby~~ ~~Driver Training~~ ~~Fetch Staff~~ ~~App Testing~~ Others |
| 6 | Route Overview | Auto-populated | If there are any consecutive points within the route with the same town, the town should only appear once within the Route Overview | Auto-populated based on "town" information of points added to the route |

2. **Add points to the route**

* Minimum one point required to save route 

* Fields in add point modal: 

| **Label** | **Field Type** | **Validation** | **Remarks** |
| --- | --- | --- | --- |
| Point Description | Select dropdown | Able to select only one point at once  | Keyword search with auto-complete function  If no results matching search, prompt user to add new point (see next expand)  |
| Pax | Number input | Accept integer only, up to 99 (2 digits)  | Default input = 0  Contributes towards count of Total Pax in route summary (see biz req #5)  |
| Wait Time | Number input | Accept integer only, unit = minutes  | Default input = 0 Contributes towards count of Total Duration in route summary (see biz req #5) |

* New points i.e. points that do not exist in Route Point Manager (RPM) at time of creating the route 
* When search of route point manager (see expand above) returns nil results, to prompt user to add new point 

    * To consider: also giving user the option (a button) to directly add new point without having to first search RPM 
    
* Fields in add point modal: 

| **Label** | **Field Type** | **Validation** | **Remarks** |
| --- | --- | --- | --- |
| Same fields (and validation for each field) as when creating points in the RPM   
(see <custom data-type="smartlink" data-id="id-0">https://westpoint.atlassian.net/browse/MOVE-735</custom> )  | - | Should also have prevent duplication check based on point coordinates (with 5m buffer radius)  Unable to create point if coordinates already exist for another point in RPM | New point is saved in RPM only after user selects “save as draft/proposal” or “send for approval” on create route page  Before new point is saved in RPM, user able to edit any of the point information (see biz req #4)  Editable fields include point coordinates, but still with prevent duplication check |
| Pax | Number input | Accept integer only, up to 99 (2 digits)  | Default input = 0  Contributes towards count of Total Pax in route summary (see biz req #5)  |
| Wait Time | Number input | Accept integer only, unit = minutes  | Default input = 0 Contributes towards count of Total Duration in route summary (see biz req #5) |

3. **View points in the route**

* Whenever a point is added to the route, default position = last position (when it is the first point added, then last position = first position) 
* For all points added to the route, the following information should be displayed as a list/table: 

|  | **Label** | **Remarks** |
| --- | --- | --- |
| 1 | Point Position | Don’t have to show label  Numbering starts from 1  Numbering should auto-update if points are reordered (see biz req #4)  |
| 2 | Point Description  | Should be able to view full point description without any truncating of text  |
| 3 | Wait Time | Suggestion: can be shown as “sub-text” below Point Description, if there is any wait time “Wait time: 10 minutes”  Hide if wait time = 0 minutes  |
| 4 | Pax | - |
| 5 | Duration to Next Point | Number input, accept integers only  No maximum value Default input = 0 minutes, when point is first added  Not updated in real time; updated only when user selects “update” button (see biz req #4)  When user selects “update” button, Duration to Next Point should auto-populate based on Google Maps API (see biz req #4)  Can be manually edited by user  |

* Action/icon beside each point to view image of point in modal? 
* If point has no image attached, to display “no image available” 

* User able to see map view of points side by side with list view of points 
* Map view should just be a display; user should not be able to change points/order of points in the route from the map view
* Map view features should include: 

| **Map view feature**  | **Remarks** |
| --- | --- |
| Updated in real time whenever points added to/removed from the list of points | If user just added a point, map view should immediately reflect the newly added point (default last position), with the driving route updated to included new point If user just removed a point, map view should immediately reflect the new route with one less point, with the driving route updated to exclude removed point |
| Display all points in the route, labelled with its point position | Point position on map view should be updated in real time if point list is reordered Good to have (very low priority, depending on effort): additional label – point description  Appear when user hovers over the point marker  |
| Display driving route between the points, in order of point position | Driving route between points should be updated immediately if point list is reordered  |
| Default zoom level of map: able to view all points  | If no points added to route yet, map can default display whole of Singapore  |
| Interaction between map view and list view of route | When select point on map, highlight point row in list view When select point in list, highlight point marker on map view  |
| Other expected features (from Google Maps API): zoom in, zoom out, street view |  |

Example visual:

![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=ca6be411-e1cd-41ee-8cfe-019123986f77&&collection=&height=438&occurrenceKey=null&width=682&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)

4. **Adjust points/point information in the route** 

* For “existing points” (as in, points existing in the RPM), user can only edit pax & wait time 

    * To edit all other point information, to direct user to edit point in RPM 
    
* For “new points” (as in, points that were just created within the create route page, before it is saved to the RPM), user can edit any point information 

    * Prevent duplication check based on point coordinates still required (compare point coordinates to all points that already exist in RPM) 
    

* For “existing points” (as in, points existing in the RPM), removing the point from the route does not remove it from the RPM 

    * I.e. point still exists in RPM even when it is removed from route 
    
* For “new points” (as in, points that were just created within the create route page, before it is saved to the RPM), removing the point from the route permanently deletes the point 

    * I.e. if user wants to add the point again, have to re-create the point as a new point and re-key in all point information 
    

* Drag and drop points to reorder point position 
* Updates map view of points in real time, but does not update Duration to Next Point in real time (see below expand on “update duration to next point”) 

* Default duration to next point when point is added to route = 0 minutes 
* To update duration to next point with auto-populated input from Google Maps API, user has to click on an “update” button 

    * Purpose: minimise API calls and costs by updating duration estimates only when requested by user (instead of updating automatically each time a point is added, moved, etc.) 
    
* (Ideal) “update” button has haptic feedback to prompt user to click whenever at least one change action is done to the list of route points 

    * Change action = add point, remove point, reorder point, edit point
    * No haptic feedback once user clicks the “update” button 
    * Haptic feedback triggered again if user makes at least one change action again 
    * KIV feature: depending on feedback from devs on effort 
    
* Calculation details of for auto-population of duration to next point : 

| **Item** | **Description** | **Remarks** |
| --- | --- | --- |
| Google Maps API | trafficModel=BEST_GUESS Unspecified departureTime | Have ever experimented with trafficModel=PESSIMISTIC in current FMS; estimated duration way too long |
| Buffer formula | If x = result from Google Maps API  
Then duration to next point =   
x + (x\*0.4) + 60 seconds | Buffer is to adjust result from Google Maps API (optimised for car navigation) to be more suitable for heavy vehicle navigation + stopping for boarding/alighting of passengers (in Westpoint’s context) “0.4” and “60” should be configurable for experimentation and accuracy adjustments  |
| Units  | Duration to next point should be calculated in seconds, then final result rounded up to nearest minute  |  |

* As mentioned in biz req #3 (list of points in the route), duration to next point can be manually edited by user 

    * Accept integers only, no maximum value 
    * Manual editing by user can be done both before/after duration to next point has been auto-populated by API
    

5. **View route summary**

* Route summary fields should be auto-updated “live” as user makes changes to the route (e.g. whenever user adds a point, removes a point, edit duration to next point, etc.) 

| **Label** | **Validation** | **Remarks** |
| --- | --- | --- |
| Total Points | Sum of number of points in the route Unit = points | Can consider hiding labels, to save space/reduce text on the screen, since the information is quite intuitive with the heading “route summary” + units of each information type  |
| Total Pax | Sum of pax per point for all points in the route  Unit = pax |
| Total Duration | Sum of duration to next point + wait times of each point, for all points in the route Unit = minutes |

---

**Acceptance Criteria**

* All basic route information fields as per business requirement #1 are implemented with the right validations 
* Add points to the route by selecting point from Route Point Manager, or creating a new point 
* Have a list view of route points with the information displayed as per business requirement #3, including access to view image of each point 
* Have a map view of route points and navigation that is updated in real time as changes are made to the list of points 
* Edit selected point information, depending on whether point currently exists in route point manager, or was just newly created on the create route page 
* Remove point from the list of points 
* Reorder points via drag and drop function 
* Duration to next point is auto-populated with updated result based on Google Maps API only when “update” button is selected 
* View auto-populated route summary 
* All above features are bug-free 
* All below test cases pass 

---

**Reference Wireframes (for Daniel)**

![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=a35b820c-e525-49bd-b0a9-b19595ea8303&&collection=&height=598&occurrenceKey=null&width=873&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=6715cbda-5036-4a31-bf76-560b8c53065f&&collection=&height=339&occurrenceKey=null&width=910&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)

---

## MOVE-941 · Edit Route: All Future Edits Tab

*Story · Done · updated 2025-11-04*

**User Story**

As an Operations staff, I want to view the list of added future edits that are queued to take place on a future date.  
 

**Business Requirements**

1. **View list of future edits** 

* Edit types with the corresponding input for field edited and edit made, based on edit type 

|  **Edit Effective Date** |  **Edit Type** |  **Edit Made** | **Added By** |
| --- | --- | --- | --- |
| Format: DD MMM YYYY Date that future edit will take effect from Based on selected date in date picker on [future route tab](https://westpoint.atlassian.net/browse/MOVE-975), when user added future edit | 1 | Edit customer code | \[Edited customer code\] | Show “added by” as main text Added by = name of user who added the future edit  Show “date & time added” as “sub-text” (similar to how subcon contact number is displayed under company name on subcon module) Date & time added = date & time that the future edit was added  Date format = DD MMM YYYY Time format = HH:MM AM/PM |
| 2 | Edit route code | \[Edited route code\] |
| 3 | Edit bus label | \[Edited bus label\] |
| 4 | Edit route type | \[Edited route type\] |
| 5 | Add point | \[Point description\] |
| 6 | Remove point | \[Point description\] |
| 7 | Change point position | \[Updated route with all points\] |
| 8 | Edit pax  | \[Point description\]: \[Edited pax\] |
| 9 | Edit wait time | \[Point description\]: \[Edited wait time\] |
| 10 | Edit duration to next point | \[Point description\]: \[Edited duration to next point\] |

* Each time user clicks “add edits” button on [future route tab](https://westpoint.atlassian.net/browse/MOVE-975), all future edits added to that future date are considered one “group” of future edits 

    * One “group” of future edits may comprise more than one edit action (e.g. add point + reorder point + edit route code, etc.) 
    
* Each “group” of future edits should appear as a single row on the all future edits tab 

1. On future route tab, user selects date = 1 Apr 2025 

    1. See that existing route is A > B > C > D
    2. Add point X, route becomes A > B > C > D > X
    3. Reorder points, route becomes A > X > B > C > D 
    4. Click “add future edit” button, receive success toaster message 
    
2. Still on future route tab, user selects date = 1 May 2025 

    1. See that existing route is A > X > B > C > D
    2. Remove point D, route becomes A > X > B > C
    3. Edit route code, change from “TestRoute” to “TestRoute2”
    4. Click “add future edit” button, receive success toaster message 
    
3. Still on future route tab, date = 1 May 2025 

    1. Add point Z, route becomes A > X > B > C > Z
    2. Click “add future edit” button, receive success toaster message
    
4. Switch to all future edits tab, see the following table: 

| **Edit Effective Date** | **Edit Type** | **Field Edited** | **Edit Made** | **Added By** |
| --- | --- | --- | --- | --- |
| 1 Apr 2025 | Add point  | X | - | User A   
4 Mar 2025 10:00 AM |
| Change point position | All points | A X B C D |
| 1 May 2025 | Remove point | D | - | User A  
4 Mar 2025 10:10 AM |
| Edit route code | - | TestRoute2 |
| 1 May 2025 | Add point | Z | - | User A  
4 Mar 2025 10:12 AM |

* Each action recorded on the all future edits tab is equivalent to an “instruction” given by user to the system to perform this action on the edit effective date 

    * Hence, auto-populated updates (e.g. changes to total duration when wait time or duration to next point is edited) should not be captured in the all future edits tab 
    
* When edit type = change point position

    * Ideal: based on above point, change point position is recorded when user does an action i.e. uses drag and drop function to reorder points 
    * Also acceptable (if ideal is too high effort): record change point position based on changes to absolute point position
    
        * Example: in a route A > B > C > D, A has position 1, B has position 2, C has position 3, D has position 4
        
            * When point B is removed, route becomes A > C > D, where A is position 1, C is position 2, D is position 3 
            * I.e. there is a change in point position recorded when point B is removed, even though user did not use drag and drop function to reorder points
            
        
    

2. **Delete future edit**

(4 Nov 2024)   
\- Once a **future edit** has been **approved** (i.e. user submits the route for approval and it gets approved), it **can no longer be deleted.**  
\- If user delete an approved future edit show error toaster:  [Toaster: unable to delete approved future edits](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?sheet=c454ec&rangeId=c454ec_E5bQY7iwux&rangeVer=1)  
\- Other future edits status will still allow delete as usual

* Allow user to delete future edits that have been added by deleting an entire row “group” in the all future edits table 

    * Reason: does not always make sense for user to delete individual edit types 
    
        * E.g. if user added a point then reordered the route, does not make sense for user to delete only the edit type = add point
        
    * Example use case: customer changes their mind about an earlier request 
    
* Deleted future edit will not be implemented 
* Unable to edit a future edit – user would have to delete and add a new future edit

* When user selects delete, modal prompt for user to confirm delete action 
* Header: “Delete future edit” 
* Body:  
  ”This action cannot be undone. Please confirm if you want to delete the following future edit:  
  Edit Type: \[edit type\]  
  Field Edited: \[field edited\]”

| **Edit Effective Date** | **Edit Type** | **Field Edited** | **Edit Made** | **Added By** |
| --- | --- | --- | --- | --- |
| 1 Apr 2025 | Add point  | X | - | User A   
4 Mar 2025 10:00 AM |
| Change point position | All points | A X B C D |
| 1 May 2025 | Remove point | D | - | User A  
4 Mar 2025 10:10 AM |
| Edit route code | - | TestRoute2 |
| 1 May 2025 | Add point | Z | - | User A  
4 Mar 2025 10:12 AM |

* For above table on all future edits tab, user deletes second row (i.e. future edit effective 1 May 2025 to remove point + edit route code) 
* Table updates to as shown below (other future edit effective 1 May 2025 to add point Z is not deleted and will still be implemented) 

| **Edit Effective Date** | **Edit Type** | **Field Edited** | **Edit Made** | **Added By** |
| --- | --- | --- | --- | --- |
| 1 Apr 2025 | Add point  | X | - | User A   
4 Mar 2025 10:00 AM |
| Change point position | All points | A X B C D |
| 1 May 2025 | Add point | Z | - | User A  
4 Mar 2025 10:12 AM |

3. **Quick link to future route tab** 

* When user clicks on the edit effective date on all future edits tab, to auto redirect user to future route tab with selected date = selected edit effective date

4. **Displaying Future Edit Status Tags (4 Nov 2025)**

    To improve clarity for users in identifying the different statuses of future edits, we will display a **status tag** in the future edit row to indicate its current state.



    Display **all status tags** consistently across the **All Future Edits tab** on difference pages, status tags to be shown:



    * Draft
    

    * Proposal
    

    * Approved
    

    * Expired
    

    * Pending Approval  
    

    **Future Edit Status Logic: Basically follows the route status of the edit**



    **In Edit Route:**



    * When a new future edit is added → **Draft**
    

    * When the route is sent for approval → newly added future edit changes to **Pending Approval**
    

    * When the route is saved as draft/proposal → newly added future edit updates to **Draft/Proposal**
    

    **In View Route:**



    * When future edit status == Proposal:
    

    * Route is sent for approval → future edit updates to **Pending Approval**
    

    * Route is revert back to draft → future edit updates to **Draft**
    

    * When future edit status == Pending Approval:
    

    * Route is Approved → future edit updates to **Approved**
    

    * When a future edit status =/= Approved and passes its edit effective date:
    

    * Future edit status updates to **Expired**
    

5. **Sort all future edits table** 

* Default sort by edit effective date – nearest date on top
* If there are 2 or more of the same edit effective dates, to sort based on date & time of added by – latest (most recent) date & time on top 
* Able to sort manually by added by date 

5. **Search/filter list of future edits**

| **Query type** | **Label** | **Remarks** |
| --- | --- | --- |
| Search bar | Field edited Edit made | Keyword search |
| Filter | Edit type | Multi-select dropdown |
| Added by (user name) | Multi-select dropdown with auto-complete search |
| Added by (date) | Date picker |
| Date range picker | Edit effective date | - |

---

**Acceptance Criteria**

* All future edits table implemented with the columns as per business requirement #1 
* Future edits that are made for the same date within the same session (each time user clicks “add edits” button) are “grouped” and appear as one row on the all future edits table
* Future edits can be deleted by row “groups” 
* Quick link to future route tab on selected date when click on edit effective date on all future edits table 
* All future edits table default sorted by edit effective date  
* All future edits table can be manually sorted by added by (date) column
* Apply search/filter/query to the list of future edits for each criteria as per business requirement #5
* All above features are bug-free 
* All below test cases pass 

---

**Reference wireframes**

![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=731bdacd-8f73-444a-9e9f-5bc61cfb4d37&&collection=&height=653&occurrenceKey=null&width=1020&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)

---

## MOVE-942 · Edit Route: Overall

*Story · Done · updated 2026-04-17*

Latest updates: 20 May 2025 (following discussion at sprint 12 planning meeting)

‌

**User Story**

As an Operations staff, I want to edit a route so that I can update the current route or add future edits when there are any changes.  
 

**Business Requirements**

1. **Edit route**

* Tab 1: edit current route – see [create route](https://westpoint.atlassian.net/browse/MOVE-939)

    * Fields, functions, and validations for edit route page are same as mostly same as create route page 
    * Differences from create route page: 
    
        * + Disabled “effective date” field – always shows today’s date 
        * + “Add edits” button – see biz req #2
        
    
* Tab 2: add future edits – see [future route tab](https://westpoint.atlassian.net/browse/MOVE-975)
* Tab 3: display all future edits info – see [all future edits tab](https://westpoint.atlassian.net/browse/MOVE-941)

* Reason for separating current route and future route: 

    * Minimise human error of editing on a future date (i.e. not realising what date was chosen on the date picker) when they meant to edit on current date
    * Erroneous future edits are more “reversible” and has less significant impact than erroneous current edits 
    
* Reason for separating future route and all future edits table:

    * The functions of creating (or editing) a route are already quite a lot in itself
    * If the route has many points (e.g. some of Westpoint’s actual routes >20 points), it’s lot of information/to scroll on one screen 
    

2. **“Add edits” button to prompt user to save edits made for each date**

* “Add edits” button on current route tab & future route tab 

    * ![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=6393f540-c912-427c-a933-483063d0d27e&&collection=&height=541&occurrenceKey=null&width=1333&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
    
* Expected outcome when user clicks on “add edits” 

    * (1) User receive success toaster message: “Edits for \[selected date\] added”
    * (2) When user views any future date (on future route tab) later than the effective date of edits added in (1), user sees the edits added in (1) reflected on the future date 
    
        * I.e. edits made to the route for the selected date will only take effect from that selected date onwards
        
    * (3) Edits that were added in (1) appear as 1 row on the all future edits tab
    * ~~Edits that user made on the selected date before clicking “add edits” button are saved i.e. added to change log~~ 
    * ~~Route status changed to “draft” (regardless of route status before user started editing route)~~ 
    

* Open edit route page → **default view = current route tab**

    1. Points in current route: A, B, C
    
* **Switch to future route tab** → default date = tomorrow’s date

    1. Select 1 Jun 2025
    
        1. Add point X; route is now A, B, C, X
        2. Click “add edits” button
        3. Receive success toaster message – “Edits for 1 Jun 2025 added.”
        
    2. Select 1 Aug 2025
    
        1. See the route A, B, C, X
        2. Add point Y; route is now A, B, C, X, Y
        3. Click on “add edits” button
        4. Receive success toaster message – “Edits for 1 Aug 2025 added.”
        
    
* **Switch to all future edits tab**

    1. See 2 rows in the table – 1 row for point X to be added 1 Jun 2025, another row for point Y to be added 1 Aug 2025
    

* Expected outcome when user does not click on “add edits” and tries to navigate away from selected date (while remaining on edit route page) 

    * (1) User receive warning modal – “Please select “add edits” before proceeding, or the edits you just made effective \[selected date\] will be lost.”
    
        * Modal options: “add edits”, “proceed without adding”
        
    * (2) If user selects “proceed without adding” 
    
        * Edits that user made on the selected date are not saved i.e. not reflected on a future date
        
    * (3) If user selects “add edits” on warning modal, then expected outcome same as when user click on “add edits” button
    

1. Open edit route page → default view = current route tab

    1. Points in current route: A, B, C
    
2. Switch to future route tab → default date = tomorrow’s date

    1. Select 1 Jun 2025
    
        1. Add point X; route is now A, B, C, X
        2. Reorder points; route is now X, A, B, C
        
    2. **Select 1 Aug 2025 (i.e. change date on future route tab, without clicking “add edits”)**
    
        1. User receive warning modal – “Please select “add edits” before proceeding, or the edits you just made effective 1 Jun 2025 will be lost.”
        
            1. User selects “proceed without adding” on modal
            
        2. Date picker on future route tab changes to 1 Aug 2025
        
            1. See that route is still A, B, C (since edits made in 2ai & 2aii not saved)
            
        
    
3. Switch to all future edits tab

    1. No future edits added  (since edits made in 2ai & 2aii not saved)
    

* “Navigate away from selected date while remaining on edit route page” i.e. 

    * Change tab within edit route page (e.g. user currently viewing current route tab, tries to switch to future route tab), or 
    * Change selected date on future route tab (e.g. user currently viewing route for 1 Aug 2025, tries to change date to 1 Sep 2025) 
    
* If user navigates away from edit route page, refer to expected outcomes of using “cancel” (see biz req #3) 

3. **Prevent concurrent edits**

* Only one user allowed to edit a route at any time 

1. User A clicks on edit button (from route details drawer/page) → redirect user A to edit route page 

    1. User A views edit route page as per “normal”; user A able to edit the route 
    
2. While user A is editing the route, user B clicks on edit button (from route details drawer/page) → redirect user B to edit route page 

    1. User B unable to interact with edit route page 
    2. User B receives modal prompt: “Unable to make changes to \[route code\] as it is currently being edited by \[user A\]. Please try again later.”
    
        1. Modal option: “Return to Routes Listing” → redirect user B to routes listing page 
        
    
3. Meanwhile, user A selects “save as draft”/”save as proposal”/”send for approval”/”cancel” → user A’s edit session ends 
4. User B clicks on edit button (from route details drawer/page) → redirect user B to edit route page 

    1. User B views edit route page of the updated route that user A saved 
    2. User B able to edit the route 
    

4. **Save edits, send for approval, or cancel**

![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=5e391a37-3d3b-46b3-8c4d-6d38778c28c6&&collection=&height=594&occurrenceKey=null&width=1464&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
* Save function to have 2 options: save as draft or save as proposal

    * **Save as draft:** route status = “draft” 
    
        * Purpose/meaning of “draft”: ops team still editing the route/still checking with subcon if route is ok 
        * After save as draft – auto redirect user back to route listing page
        
            * Display success toaster message: “\[route code\] has been saved as draft.”
            
        
    * **Save as proposal:** route status = “ready for proposal”
    
        * Purpose/meaning of “ready for proposal”: ready for sales/customer service team to send proposal route to customer
        * After save as proposal – auto redirect user back to route listing page
        
            * Display success toaster message: “\[route code\] is now ready for proposal.”
            
        
    
* When any required fields missing input, unable to save route 
* Capture creation of route in [change history](https://westpoint.atlassian.net/browse/MOVE-949)

* Route status = “pending approval” 
* When any required fields missing input, unable to send route for approval 
* After send for approval – auto redirect user back to route listing page

    * Display success toaster message: “\[Route code\] is now pending approval.”
    
* Capture creation of route in [change history ](https://westpoint.atlassian.net/browse/MOVE-949)

* All edits in current edit session (both current and future edits) are not saved 
* Any future edits deleted are also not saved (i.e. future edits will not be deleted in saved route)
* Edit session = from when user enters edit route page, to when user leaves edit route page 

    * If user leaves edit route page via browser action buttons (e.g. refresh, back, close tab) → same effect as user selecting “cancel” (i.e. edits in current edit session will not be saved) 
    
* Route status remains whatever it was before user started edit session

1. Master & Junior System Admin
2. Any tenant staff with permission to “edit route”

    1. Any tenant staff with permission to “edit route” should also have permission to “create route point'
    

‌

---

**Acceptance Criteria**

* Edit route page has 3 tabs: current route, future route, all future edits 

    * User can edit current route,
    * User can add future edits 
    * User can view the added future edits on the all future edits tab
    
* Add edits by editing route information and points on current/future route tab, then clicking the “add edits” button 
* After clicking the “add edits” button: 

    * Receive success toaster message
    * View added edits reflected on route versions from selected date onwards 
    * If edits effective future date, view added edits in the all future edits tab 
    
* If did not click the “add future edits” button:

    * Receive warning prompt 
    * If select “add edits” on warning prompt – same outcome as clicking the “add edits” button 
    * If select “proceed without adding” on warning prompt – edits not added, no change to route status
    
* All route actions as per business requirement #3 are implemented with the right validations
* All above features are bug-free
* All below test cases pass

---

## MOVE-943 · Approve or Reject Route

*Story · Done · updated 2025-07-14*

**User Story**

As an Operations staff, I want to be able to approve or reject routes so that I can check and indicate whether routes meet both operational and customer requirements.  

**Business Requirements**

1. **Approve or reject route**

* Able to approve/reject route when

    * Route Status = “pending approval”
    
* Able to access approve/reject action from

    * Route details drawer
    * Route details page 
    

| **Action** | **Confirmation** | **Route Status change** | **Remarks** |
| --- | --- | --- | --- |
| Approve | Header: “Approve \[route code\]” Body:   
”Once approved, edits made will be implemented on the respective effective dates.   
To proceed, please select \[action\].” User able to select cancel | “Approved” | Re-approval is required for all edits  |
| Reject | User must provide Reason for Rejection before able to confirm rejection Header: “Reject \[route code\]”  Body:   
”Rejected edits will not be implemented.  
To proceed, please provide the reason for rejection below.”  User able to select cancel  | “Rejected”  | After confirming rejection, the Reason for Rejection should be captured in the [route change history](https://westpoint.atlassian.net/browse/MOVE-949)  Assuming change history opens in a drawer, users can easily refer to it e.g. when editing the route  Once rejected, user can edit and save as draft, save as ready for proposal, or send for approval Same user flow and logic as per [edit route](https://westpoint.atlassian.net/browse/MOVE-942) |

2. **Capture approval/rejection in route change history**

* See <custom data-type="smartlink" data-id="id-0">https://westpoint.atlassian.net/browse/MOVE-949</custom> 

3. **Permissions allowed to approve/reject route**

1. Master & Junior System Admin
2. Any tenant staff with permission to “approve route” 

---

**Acceptance Criteria**

* Only routes with Route Status = “pending approval” can be approved or rejected
* Routes can be approved or rejected from the route details drawer & page 
* Approved routes have the Route Status = “approved”
* Rejected routes have the Route Status = “rejected”
* Require user to provide Reason for Rejection before user is allowed to confirm rejection
* View approval and rejection record in route’s change history 
* Able to approve route if user given permission to “approve route”
* All above features are bug-free 
* All below test cases pass

---

## MOVE-944 · Route Listing

*Story · Done · updated 2025-07-14*

**User Story**  
As an Operations staff, I want to view the list of routes so that I can

* Have an overview of all routes that have been created; and  
* Search/filter/query from the list of routes.  

**Business Requirements**

1. **View routes listing table**

| **Label** | **Remarks** |
| --- | --- |
| Route Code | Fixed left-most column  To show full Route Code without truncating  Allow for content to overflow into multiple rows if needed  |
| Customer Code | - |
| Bus Label | - |
| Route Type | - |
| Route Overview | - |
| Next Future Edit | Display date of next future edit  If multiple future edits on multiple dates, display only the next date E.g. if route has one future edit effective 1 Apr 2025 and another future edit effective 1 May 2025, then to display “1 Apr 2025” under Next Future Edit  If no future edit, then display “-”  |
| Linked Trips  | Display number of linked trips  “Linked trips” = number of trips that are linked to this route  When number of Linked Trips is clicked, to show the following linked trip details as a sub-table (possibly as an accordion below the selected row, or modal?) Customer Code Start Time  Capacity Fleet Owner Vehicle Driver Trip Status  Clickable link to view trip details page Example data for linked trip details  ![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=cdc5ebea-f63b-4e20-94b8-0ad9db6fe4cb&&collection=&height=215&occurrenceKey=null&width=744&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null) |
| Route Status |  Options:  Draft Ready for proposal Pending approval Approved  Rejected |
| Last Updated On | - |

![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=f28d8bcd-a4a9-4a22-8dab-8957a2c28919&&collection=&height=397&occurrenceKey=null&width=1356&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
2. **Sort routes listing**

* Default sort by Last Updated On – most recent date/time first
* View default sort when first open routes listing page
* Able to manually sort by any of the listing table columns

3. **Actions available for each route, and respective permissions** 

* Only users with the right permission should be allowed to view and access the respective actions

| **Action type** | **Result when action is selected** | **Allow action when**  | **Access permissions** |
| --- | --- | --- | --- |
| View | Open [route details drawer ](https://westpoint.atlassian.net/browse/MOVE-946) | Any route  | Master & Junior System Admin Any tenant staff with permission to “view route”  All staff with access to the routes module should have view permission as the most basic level of permission |
| Download | Open[ download route](https://westpoint.atlassian.net/browse/MOVE-948) modal | Any route  | Master & Junior System Admin Any tenant staff with permission to “view route”  |

4. **Apply search/filter/query to routes listing**

| **Query type** | **Label** | **Remarks** | **Placeholder Text** |
| --- | --- | --- | --- |
| Search bar | Route Code Bus Label Route Overview | Full-text search | “Search Routes” |
| Filter | Customer Code | Multi-select dropdown | - |
| Route Type | Multi-select dropdown |
| Next Future Edit | Date range picker? |
| Linked Trips  | Dropdown?  Yes (Linked Routes =/= 0) No (Linked Routes = 0)  |
| Date range picker | Last Updated On | - | “From Date” “To Date” |

5. **Access create route page from routes listing page**

* Able to select action only if user has the permission to [create route](https://westpoint.atlassian.net/browse/MOVE-938)

6. \[Added 13 Jun\] **Force search/query/filter when first open route listing page (i.e. “landing page”)**

* Display 0 results in route listing table until user applies a search/query/filter (i.e. empty listing table)
* Prompt user to apply search/query/filter to see results in table listing

    * Message where empty table is: “Please search or filter to view routes.”
    

---

**Acceptance Criteria**

* Routes listing table implemented with the data columns as per business requirement #1 
* Routes listing table default sorted by Last Updated On 
* Routes listing table can be manually sorted by any column
* For users with right permission, they can see and access the respective actions (view, edit, or delete route)
* Apply search/filter/query to the list of routes for each criteria as per business requirement #4 
* All above features are bug-free 
* All below test cases pass 

| **S/N** | **Condition** | **Action** | **Expected Outcome** | **Permission Required** |
| --- | --- | --- | --- | --- |
|  |  |  |  |  |
|  |  |  |  |  |

---

## MOVE-945 · Route Highlights

*Story · Done · updated 2025-07-14*

**User Story**

As an Operations staff, I want to be reminded of outstanding to-dos related to routes, and easily access the to-do items, so that I will not overlook completing them.  

**Business Requirements**

1. **View route highlights** 

| **Highlight** | **Remarks** |
| --- | --- |
| Draft  | Route Status = “draft” |
| Ready for proposal | Route Status = “ready for proposal” |
| Pending approval | Route Status = “pending approval” |
| Rejected  | Route Status = “rejected”  |

2. **Route highlights as quick filters** 

* When user clicks on highlight 1, to show list of routes with Route Status = “draft”

    * When user clicks on highlight 2, to show list of routes with Route Status = “ready for proposal”
    * And so on
    
* When using route highlights as quick filters, it should override any other search/query/filters previously applied  

3. **Permissions to view route highlights**

1. Master & Junior System Admin
2. Any tenant staff with permission to “view route” 

    1. All staff with access to the routes sub-module should have view permission as the most basic level of permission
    

---

**Acceptance Criteria**

* View route highlights on the routes listing page 
* Use route highlights as a quick filter that overrides any pre-applied search/filter/query before clicking on the highlight 
* All above features are bug-free 
* All below test cases pass

---

## MOVE-946 · Route Details Drawer

*Story · Done · updated 2025-08-18*

**User Story**

As an Operations staff, I want to have a quick overview of route details so that I can:

* Check which points are in the current route; and  
* Have quick access to selected route actions.  

**Business Requirements**

1. **View route information**

* Route details as per what is shown on the [current route tab](https://westpoint.atlassian.net/browse/MOVE-939)
* Route status  
* Date of next future edit 

    * If no next future edit, then display “-” 
    

2. **View route change history**

* Access [route change history](https://westpoint.atlassian.net/browse/MOVE-949) from details drawer (KIV, pending decision on design for change history) 

3. **Access to other actions**

| **Action type** | **Result when action is selected** | **Allow action when**  | **Access permissions** |
| --- | --- | --- | --- |
| View details | Expand drawer → open [route details page](https://westpoint.atlassian.net/browse/MOVE-947) | Any route  | Master & Junior System Admin Any tenant staff with permission to “view route”  |
| Edit | Navigate to [edit route page](https://westpoint.atlassian.net/browse/MOVE-942)  | Route status = "draft",  "rejected" or "approved" | Master & Junior System Admin Any tenant staff with permission to “edit route” |
| Download | Open [download route](https://westpoint.atlassian.net/browse/MOVE-948) modal | Any route  | Master & Junior System Admin Any tenant staff with permission to “view route”  |
| Delete | Receive prompt to [confirm deletion](https://westpoint.atlassian.net/browse/MOVE-976) | Linked Trips = 0 | Master & Junior System Admin Any tenant staff with permission to “delete route” |
| Send for approval | Receive success toaster: “The route is now pending approval.” Same as when user sends for approval from [create route](https://westpoint.atlassian.net/browse/MOVE-938)/ [edit route](https://westpoint.atlassian.net/browse/MOVE-942) page Details drawer closes Route status change to “pending approval”   
 | Route status = “ready for proposal” | Master & Junior System Admin Any tenant staff with permission to “send route for approval” |
| Revert to draft | Receive prompt to input [reason for revert](https://westpoint.atlassian.net/browse/MOVE-951) | Route status = “ready for proposal” | Master & Junior System Admin Any tenant staff with permission to “revert route to draft” |
| Approve | Open [approve route](https://westpoint.atlassian.net/browse/MOVE-943) confirmation modal | Route status = “pending approval”  | Master & Junior System Admin Any tenant staff with permission to “approve route” |
| Reject | Open [reject route](https://westpoint.atlassian.net/browse/MOVE-943) modal to provide reason for rejection | Route Status = “pending approval” | Master & Junior System Admin Any tenant staff with permission to “approve route” |

* Context/purpose of “send for approval” and “revert to draft” actions in details drawer: 

    * For sales/customer service team to communicate outcome of customer’s decision to operations team 
    * If customer accepted proposal: sales/customer service can send route for (ops) approval 
    * If customer rejected proposal: sales/customer service can revert route to draft, for ops to edit and re-propose again 
    
* “Send for approval" should be its own permission (e.g. sales user can send for approval, but should not be allowed to create/edit route) 

4. **Permissions allowed to view route details**

* Master & Junior System Admin
* Any tenant staff with permission to “view route” 

    * All staff with access to the route sub-module should have view permission as the most basic level of permission
    

---

**Acceptance Criteria**

* View route details drawer as per business requirement #1
* Access and view route change history
* For users with the right permissions, they can have access to the respective actions for each route as per business requirement #3
* All above features are bug-free

---

## MOVE-947 · Route Details Page (Route Status =/= "Pending Approval") 

*Story · Done · updated 2025-07-14*

**User Story**

As an Operations staff, I want to view details of routes so that I can:

* Check which points are in the current route; 
* Check which points are in future versions of the route; 
* View list of trip(s) that use the route;
* View route change history; and
* Have access to selected route actions.  

**Business Requirements**

1. **View route information**

* Tab 1: route details as per what is shown on the [current route tab ](https://westpoint.atlassian.net/browse/MOVE-939)
* Tab 2: route details as per what is shown on the [future route tab](https://westpoint.atlassian.net/browse/MOVE-975), including option to change date to view different routes on different dates 
* Tab 3: route details as per what is shown on the [all future edits tab](https://westpoint.atlassian.net/browse/MOVE-941)
* Tab 4: details of linked trip(s) – see biz req #2 
* Route status 

2. **View details of linked trips**

* Linked trips = trips that are using this route
* View table of linked trips with the following columns :

    * Customer Code
    * Start Time
    * Capacity
    * Fleet Owner
    * Vehicle
    * Driver
    * Trip Status
    * Clickable link to view trip details page
    
* Example data: 

    ![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=e9b66c07-c6c3-40ec-9b02-f28fa8356e6c&&collection=&height=215&occurrenceKey=null&width=744&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
* Same as what is shown on [routes listing page](https://westpoint.atlassian.net/browse/MOVE-944)
* Table is blank if linked trips = 0

3. **View route change history**

* Access[ route change history](https://westpoint.atlassian.net/browse/MOVE-949) from details page 

4. **Access to other actions**

| **Action type** | **Result when action is selected** | **Allow action when**  | **Access permissions** |
| --- | --- | --- | --- |
| Edit | Navigate to [edit route](https://westpoint.atlassian.net/browse/MOVE-942) page  | Route status = "draft",  "rejected" or "approved" | Master & Junior System Admin Any tenant staff with permission to “edit route” |
| Download | Open [download route](https://westpoint.atlassian.net/browse/MOVE-948) modal | Any route  | Master & Junior System Admin Any tenant staff with permission to “view route”  |
| Delete | Receive prompt to [confirm deletion](https://westpoint.atlassian.net/browse/MOVE-976) | Linked Trips = 0 | Master & Junior System Admin Any tenant staff with permission to “delete route” |
| Send for approval | Receive success toaster: “The route is now pending approval.” Same as when user sends for approval from [create route](https://westpoint.atlassian.net/browse/MOVE-938)/ [edit route](https://westpoint.atlassian.net/browse/MOVE-942) page Details drawer closes Route status change to “pending approval”  | Route status = “ready for proposal” | Master & Junior System Admin Any tenant staff with permission to “send route for approval” |
| Revert to draft | Receive prompt to input [reason for revert](https://westpoint.atlassian.net/browse/MOVE-951) | Route status = “ready for proposal” | Master & Junior System Admin Any tenant staff with permission to “revert route to draft” |

5. **Permissions allowed to view route details**

* Master & Junior System Admin
* Any tenant staff with permission to “view route” 

    * All staff with access to the route sub-module should have view permission as the most basic level of permission
    

---

**Acceptance Criteria**

* View route details as per business requirement #1
* View table of linked trips details for each route 
* Access and view route change history
* For users with the right permissions, they can have access to the respective actions for each route as per business requirement #4
* All above features are bug-free

---

## MOVE-948 · Download Route

*Story · Done · updated 2026-03-21*

**User Story:**

As an Operations or Sales staff, I want to download a route with sufficient info and context to send to customer and/or subcon for their agreement.  

**Business Requirements:**

1. **Access download route action**

| **Page** | **Downloaded Route** |
| --- | --- |
| [Route listing](https://westpoint.atlassian.net/browse/MOVE-944) | Download current route (i.e. route info and points from current route tab) of the selected route  |
| [Route details drawer](https://westpoint.atlassian.net/browse/MOVE-946) | Download current route (i.e. route info and points from current route tab) of the selected route   |
| [Route details page](https://westpoint.atlassian.net/browse/MOVE-947)  | If user is on current route tab when click on download button, then download route as per current route tab  If user is on future route tab e.g. 1 Mar 2025 when click on download button, then download route as per 1 Mar 2025 If user is on future route tab e.g. 2 Mar 2025 when click on download button, then download route as per 2 Mar 2025 Note: there is no download route button on “all future edits” tab or “linked trips” tab |

2. **Prompt user to select download choices**

* Allow user to select whether want to download only the first page or all pages
* First page = summary of route information (see biz req #3, required information in downloaded PDF, rows #1-10)
* Remaining pages = mainly to download/view images of points 
* Refer to PDF mock up reference in biz req #3

* Start time is required so that timestamp for each point can be displayed in the downloaded route

    * Timestamp calculated based on duration to next point + wait time at each point (if any) 
    
* If route already has linked trips 

    * Show the start time of each linked trip as radio button options 
    
        * Example: if route is linked to 2 trips, one with start time 11:30 AM, another with start time 3:00 PM 
        * Then display 2 radio button options: 11:30 AM and 3:00 PM
        
    * Allow user to manually input start time using time picker
    
* If route has no linked trips

    * Indicate that there are “no linked trips” 
    * Allow user to manually input start time using time picker
    

![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=cc0998a1-adff-4344-8e76-b1fb81653f18&&collection=&height=521&occurrenceKey=null&width=741&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
3. **PDF format**

| **Info required** | **Remarks** |
| --- | --- |
| Tenant logo |  |
| Tenant name + contact number  |  |
| Customer code  |  |
| Route code |  |
| Bus label |  |
| Vehicle number | Display vehicle licence plate  From vehicle assigned to selected linked trip – when user selects start time of a linked trip  Or, display blank (nothing) If no vehicle assigned to selected linked trip, or  If user did not select linked trip before downloading route (i.e. manually input start time using time picker)  |
| Capacity | Display capacity of linked trip – when user selects start time of a linked trip  Or, display blank (nothing) – if user did not select linked trip before downloading route (i.e. manually input start time using time picker)  |
| List of route points | To display: Order of point position Point description – with wait time as “sub-text” (if any)  Timestamp of point – calculated based on duration to next point + wait time at each point (if any) Pax for each point  |
| Clickable link to view route in Google Maps | When user clicks on link in PDF, it opens Google Maps site in their browser, with points “pre-loaded” in order of the route Preferred, because depending on route, embedding an image of map might be meaningless.  If high effort/cost, then omit feature for MVP 1. Devs to advise. |
| Effective date | If download from current route tab  If selected linked trip (when select start time), display either today's date or trip start date – whichever is later If did not select linked trip (manually input start time), display “-”  If download from future route tab, always display future route date |
| Image of each point | To display Order of point position Point description – with wait time as “sub-text” (if any)  Timestamp of point – calculated based on duration to next point + wait time at each point (if any) Pax for each point  Image of each point (if any)  |

![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=0618a28b-4e60-4c7e-a94f-33b72edbdef2&&collection=&height=838&occurrenceKey=null&width=1189&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
4. **Logo for PDF**

![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=6e4eb808-115c-479c-bc09-d56f761580ac&&collection=&height=57&occurrenceKey=null&width=444&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
‌

5. **Permissions allowed to download route**

1. Master & Junior System Admin
2. Any tenant staff with permission to “view route” 

---

**Acceptance Criteria**

* Download current route from route listing and route details drawer 
* Download current route or future route on specified date from route details page, depending on which tab/date user is looking at when user clicks download button
* Require user to select pages for download and start time before initiating route download  
* Downloaded PDF of route has all required information as per business requirement #3 
* Able to download route if user has permission to “view route”
* All above features are bug-free 
* All below test cases pass

---

## MOVE-949 · Route Change History

*Story · Ready For QA Testing · updated 2026-04-13*

**User Story**

As an Operations staff, I want to view change history of route so that I can keep track of edits that has been made.

Sample Data: [Route Change History Example](https://cjkzpatv06w.sg.larksuite.com/wiki/L83AwZlYMiDsugkoY4klSXLSgXe?sheet=v4xr3X&rangeId=v4xr3X_Tiia8LjaOg&rangeVer=1)

**Business Requirements**

1. **Capture all actions and edits in route**

1. Date/Time = Updated On
2. Username = Updated By
3. Edit type
4. Field edited
5. Previous input
6. New input

| **Edit type** | **Remarks** | **Field(s) edited** |
| --- | --- | --- |
| Create | When select save as draft/save as proposal/send for approval on create page  | Route status |
| Ready for proposal | When select save as proposal on create/edit page  | Route status |
| Revert to draft |  | Route status  
Reason for revert  |
| Send for approval | When select send for approval on create/edit page  | Route status  |
| Approve |  | Route status  |
| Reject |  | Route status   
Reason for rejection |
| Add point | When user saves any edits  | Point description of point added  |
| Remove point | When user saves any edits  | Point description of point removed |
| Change point position | When user saves any edits  | All Points |
| Update route summary | When user saves any edits  | Total points  
Total pax  
Total duration  
(Show only those that had changes)  |
| Edit \[field label\] | > When user saves any edits to route info (client code, route code, bus label, route type) or point info (pax, wait time, duration to next point)  
\> One "row" per edit type | Leave blank, or just repeat field label (whichever is lower dev effort) |
| \[Add future edit\] \[edit type\] | > Prefix edit type with "\[add future edit\]"   
\> Previous input always "-"   
\> New input = edit made column on all future edits tab | Effective date of future edit added  |
| \[Remove future edit\] \[edit type\] | > Prefix edit type with "\[remove future edit\]"   
\> Previous input always "-"   
\> New input = edit made column on all future edits tab | Effective date of future edit removed |
| \[From Route Point Manager\] Edit point  | When point that is being used in route has been edited in route point manager  | Label of point field that was edited  |

2. **Apply search/filter/query to change history**

| **Query type** | **Label** | **Remarks** |
| --- | --- | --- |
| Search bar | Previous input New input  | Full-text search |
| Filter | User (multi-select dropdown with auto-complete search) Edit type (multi-select dropdown with auto-complete search) Field edited ((multi-select dropdown with auto-complete search) | Multi-select dropdown with auto-complete search  |
| Date range picker | Date of change    | - |

3. **Permissions to view route change history**

1. Master & Junior System Admin
2. Any tenant staff with permission to “view route”

    1. All staff with access to the route module should have view permission as the most basic level of permission
    

**Acceptance Criteria**

* View change history for each route
* View edits and change to statuses captured in route change history as per business requirement #1 
* Apply search/filter/query to route change history  
* All above features are bug-free 
* All below test cases pass

---

## MOVE-951 · Revert to Draft

*Story · Done · updated 2025-07-14*

**User Story**

As a Sales/Customer Service staff, I want to be able to revert proposal routes back to draft if customer has any feedback so that Operations staff will know that the route requires re-editing.  

**Business Requirements**

1. **Revert route**

* Able to revert route to draft when

    * Route Status = “Ready for Proposal”
    
* Able to access revert to draft action from

    * Route details drawer
    * Route details page 
    

| **Action** | **Confirmation** | **Approval Status change** | **Remarks** |
| --- | --- | --- | --- |
| Revert to draft | User must provide Reason for Revert before able to confirm  Header: “Revert \[route code\]” Body:  
”Please provide the reason for reverting route back to draft.” User able to select cancel | “Draft” | After confirming revert to draft, the Reason for Revert should be captured in the [route change history](https://westpoint.atlassian.net/browse/MOVE-949)  Assuming change history opens in a drawer, users can easily refer to it e.g. when editing the route  Once reverted, user can edit and save as draft, save as ready for proposal, or send for approval Same user flow and logic as per [edit route](https://westpoint.atlassian.net/browse/MOVE-942)  |

2. **Capture revert in route change history**

* See <custom data-type="smartlink" data-id="id-0">https://westpoint.atlassian.net/browse/MOVE-949</custom> 

3. **Permissions allowed to revert route**

1. Master & Junior System Admin
2. Any tenant staff with permission to “revert route to draft” 

---

**Acceptance Criteria**

* Only routes with Route Status = “Ready for Proposal” can be reverted
* Routes can be reverted from the route details drawer & page 
* Reverted routes have the Route Status = “Draft”
* Require user to provide Reason for Revert before user is allowed to confirm revert
* View revert record in route’s change history 
* Able to revert route if user has permission to “revert route”
* All above features are bug-free 
* All below test cases pass

---

## MOVE-960 · Route Details Page (Route Status = "Pending Approval")

*Story · Done · updated 2025-11-04*

**User Story**

As an Operations staff approving the routes, I want to view details of routes with the changes highlighted so that I can easily identify the changes to be approved.  

**Business Requirements**

1. **View route information** (same as <custom data-type="smartlink" data-id="id-0">https://westpoint.atlassian.net/browse/MOVE-947</custom> )

* Tab 1: route details as per what is shown on the [current route tab](https://westpoint.atlassian.net/browse/MOVE-939)
* Tab 2: route details as per what is shown on the [future route tab](https://westpoint.atlassian.net/browse/MOVE-975), including option to change date to view different routes on different dates 
* Tab 3: route details as per what is shown on the [all future edits tab ](https://westpoint.atlassian.net/browse/MOVE-941)
* Tab 4: details of linked trip(s) – see biz req #3
* Route status 

2. **Highlight changes (edits) to route information** 

* Highlight changes based on comparing to last approved route 

    * I.e. if last approved route Route Code = ABC, user edited it = XYZ, then edited it again = ABC before sending for approval → Route Code would not be highlighted as a “change”
    * “Highlight” here = literal highlight (e.g. highlight text in yellow) 
    
* Only applicable to routes that have been sent for approval before, regardless whether it was approved or rejected 

    * I.e. Route Status has ever = “approved” or “rejected” 
    
* Not applicable to routes that are sent for approval for the first time 

    * Since everything is “new”, nothing to highlight in particular 
    

* Current route tab 

    * If edit any route info input (e.g. Route Code, Bus Label, etc.): highlight input of changed route info
    * If any point added: highlight point description, wait time (if any), pax (if any) and duration to next point (if any) of new point 
    * If any point position changed (because of add new point, remove point, or reorder route): highlight changed point numbers 
    * If total no. of points changed (because of add new point, remove point): highlight total points in route summary
    * If edit pax, resulting in change in total pax: highlight edited pax for that point(s) 
    * If total pax changed (because of add new point, remove point, or edit pax): highlight total pax in route summary  
    * If edit wait time: highlight edited wait time for that point(s) 
    * If edit duration to next point: highlight edited duration to next point for that point(s)
    * If total duration changed (because edit duration to next point or wait time): highlight total duration in route summary 
    
* Future route tab

    * Same as current route tab + the below: 
    * On date picker, highlight dates (colour A) that have future edits that have been approved (same as when edit route/view route details)
    * On date picker, highlight dates (colour B) that have future edits that are pending approval 
    
* All future edits tab

    * Display a “pending approval” status tag beside each future edit row that has not yet been approved   
      (4 Nov 2024)
    * Display a “Approved” status tag beside each future edit row that has been approved
    * Display a “Expired” status tag beside each future edit row that has not been aproved but passed edit effective date
    

3. **View details of linked trips** (same as <custom data-type="smartlink" data-id="id-1">https://westpoint.atlassian.net/browse/MOVE-947</custom> )

* Linked trips = trips that are using this route
* View table of linked trips with the following columns :

    * Customer Code
    * Start Time
    * Capacity
    * Fleet Owner
    * Vehicle
    * Driver
    * Trip Status
    * Clickable link to view trip details page
    
* Example data: 

    ![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=7a4d30ae-b79a-4d39-92b3-4b3b0b1c9c96&&collection=&height=215&occurrenceKey=null&width=744&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
* Same as what is shown on [routes listing page](https://westpoint.atlassian.net/browse/MOVE-944) 
* Table is blank if linked trips = 0

4. **View route change history**

* Access route change history from details page 

5. **Access to other actions**

| **Action type** | **Result when action is selected** | **Allow action when**  | **Access permissions** |
| --- | --- | --- | --- |
| Approve | Open [approve route](https://westpoint.atlassian.net/browse/MOVE-943) confirmation modal | Route status = “pending approval”  | Master & Junior System Admin Any tenant staff with permission to “approve route” |
| Reject | Open [reject route](https://westpoint.atlassian.net/browse/MOVE-943) modal to provide reason for rejection | Route Status = “pending approval” | Master & Junior System Admin Any tenant staff with permission to “approve route” |
| Download | Open [download route](https://westpoint.atlassian.net/browse/MOVE-948) modal | Any route  | Master & Junior System Admin Any tenant staff with permission to “view route”  |
| Delete | Receive prompt to [confirm deletion](https://westpoint.atlassian.net/browse/MOVE-976) | Linked Trips = 0 | Master & Junior System Admin Any tenant staff with permission to “delete route” |

6. **Permissions allowed to view route details**

* Master & Junior System Admin
* Any tenant staff with permission to “view route” 

    * All staff with access to the route sub-module should have view permission as the most basic level of permission
    

---

**Acceptance Criteria**

* View route details as per business requirement #1
* View highlight changes as per business requirement #2
* View table of linked trips details for each route 
* Access and view route change history
* For users with the right permissions, they can have access to the respective actions for each route as per business requirement #4
* All above features are bug-free

---

## MOVE-975 · Edit Route: Future Route Tab 

*Story · Done · updated 2026-03-18*

**User Story**

As an Operations staff, I want to create future routes that reflect route information and points that would **take effect on a future date**, so that users can input future edits in advance.  

**Business Requirements**

|  | **Current Route Tab** | **Future Route Tab** |
| --- | --- | --- |
| Purpose | Create/edit route to take effect immediately (from approval)  | **Add future edits** to the route on a specified future date  |
| Fields and features | As per [current route tab](https://westpoint.atlassian.net/browse/MOVE-939) | As per [current route tab](https://westpoint.atlassian.net/browse/MOVE-939) +  **additional date picker to select future date**  |
| Edit effective date | All edits made are effective immediately (today’s date onwards) | Edits made are effective from a **future date** onwards (biz req #1) |
| Impact on “[all future edits](https://westpoint.atlassian.net/browse/MOVE-941)” Tab | - | Whenever user adds future edits to the route, it should be reflected on the All Future Edits tab |

1. **Select date of future route to view**

* Can only select future date (tomorrow onwards) 
* Default input whenever user first opens create/edit page: tomorrow’s date 

    * Today’s date will be on the [current route tab](https://westpoint.atlassian.net/browse/MOVE-939)
    
* \[If possible\] cache the date that user selected when switching between tabs

    * E.g. user manually select 31 Dec 2025 on future route tab → switch to current route tab to view current route → switch back to future route tab, it shows 31 Dec 2025 (instead of tomorrow’s date) 
    
* Within date picker, highlight dates that have future edit(s) added 

    * Example visual: 
    
        ![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=22cd1151-9ab8-4c49-8c9f-384f203bbdba&&collection=&height=447&occurrenceKey=null&width=389&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
    
* Display route information and points on future route tab based on selected future date

2. **View future route information and points on selected future date** 

* The route on a specified date = the route on the previous date + apply future edits added for the specified date (if any) 

| **Scenario** | **Example 1: no future edits added to TestRoute** | **Example 2: future edits added to TestRoute** Route Code changed to “TestRoute2”, effective 1 Apr 2025 Point X added as second point, effective 1 May 2025  |
| --- | --- | --- |
| Today’s date = 3 Mar 2025 Route information & points on current route tab: Route Code = TestRoute Route points, in order:   
1\. Point A  
2\. Point B  
3\. Point C  
4\. Point D  | Default date on future route tab = 4 Mar 2025  Route Code = TestRoute  Route points, in order: Point A Point B Point C Point D  | Default date on future route tab = 4 Mar 2025 Route Code = TestRoute Route points, in order: Point A Point B Point C Point D    
_(No future edits added for 4 Mar 2025, so 4 Mar 2025 route = 3 Mar 2025 route exactly)_  |
| User selects another date on future route tab = 1 Apr 2025 Route Code = TestRoute  Route points, in order: Point A Point B Point C Point D  | User selects another date on future route tab = 1 Apr 2025  Route Code = **TestRoute2** Route points, in order: Point A Point B Point C Point D   
_(Route code changed effective 1 Apr 2025, but no change to route points)_  |
| User selects another date on future route tab = 1 May 2025 Route Code = TestRoute  Route points, in order: Point A Point B Point C Point D  | User selects another date on future route tab = 1 May 2025 Route Code = **TestRoute2** Route points, in order: Point A **Point X** Point B Point C Point D   
_(See point X in the route when select to view route for 1 May 2025; route code is still the updated route code)_ |

3. **~~Add future edit for a specified future date  ~~Refer to new biz req #2 on** [**edit route ticket**](https://westpoint.atlassian.net/browse/MOVE-942)

* ~~User can edit the route information and points exactly as per on the~~ [~~current route tab~~](https://westpoint.atlassian.net/browse/MOVE-939) ~~(e.g. edit Route Code, add point, remove point, reorder points, etc.)~~ 
* ~~Edits made to the route for the date selected in the date picker (biz req #1) will only take effect from that selected date onwards~~

    * ~~E.g. select 1 Apr 2025 on date picker → user add point X to future route~~ 
    * ~~I.e. route on 30 Mar does not have point X. But route on 1 Apr, 2 Apr, 3 Apr etc. should all have point X~~
    

* ~~Available only on the future route tab~~ 
* ~~Expected outcome when user clicks on “add future edit” button~~ 

    * ~~Edits that were just added on the selected date are saved~~ 
    * ~~Edits that were just added on the selected date appear as 1 row on the~~ [~~all future edits tab~~](https://westpoint.atlassian.net/browse/MOVE-941)
    * ~~User receive success toaster message: “Future edits for \[selected date\] added”~~ 
    * ~~Route status = draft~~ 
    
* ~~If user navigates to different date/tab/page without clicking “add future edit” button,~~ 

    * ~~Edits that were just added on the selected date are not saved~~ 
    * ~~User receive warning modal - “Please select “add future edit” before proceeding, or the edits you just made effective \[selected date\] will be lost.”~~ 
    * ~~Modal options: “add future edits”, “proceed without adding”~~ 
    

4. **Add edits in non-chronological order**

* It is possible for user to add future edits for a specified date (e.g. x+y), then add edits for an earlier date (e.g. x) 

    * In which case, when adding future edits for x date, there would already be an existing future edit on a later date x+y 
    * In particular if the future edits involve adding, removing, or reordering points, below are the expected outcomes
    

If existing current route today (1 Mar) = A > B > C > D 

| **Newly added future edit on x date**   
(e.g. future edit for 20 Mar was added on 28 Feb) | **Existing future edit on x+y date**  
(e.g. future edit for 1 Apr was added on 1 Feb)  | **Expected route on x+y date, after adding future edit on x date**  
(i.e. route on 1 Apr, after adding future edit for 20 Mar) |
| --- | --- | --- |
| Add point   
Route: A > **X** > B > C > D | Reorder points   
Route: B > A > C > D | Add new point as last point of route   
Expected 1 Apr route: B > A > C > D > **X** |
| Remove point   
Route: A >B > D | Remove point from route  
Expected 1 Apr route: B > A > D |
| Reorder points  
Route: A > B > D > C  | Reorder on x+y date overrides reorder on x date  
Expected 1 Apr route: B > A > C > D |
| Add point  
Route: A > **X** > B > C > D | Remove point (e.g. point C)  
Route: A > B > D | Remove point from route  
Expected 1 Apr route: A > **X** > B > D |
| Remove point  
Route: A > C > D | Remove point from route  
Expected 1 Apr route: A > D |
| Reorder points  
Route: B > A > C > D  | Remove point from reordered route  
Expected 1 Apr route: B > A > D |
| Add point (scenario A)  
Route: A >  B > C > **Z** > D | Add a point only (e.g. point X, without reordering points)  
Route: A > B > C > D > **X**  (New points default added as last point)  | Add new point to route  
Expected 1 Apr route: A > B > C > **Z** > D > **X**  |
| Add point (scenario B - position of both new points X & Z “clash”)  
Route: A >  B > C > D > **Z**  | Add new point to route  
In this scenario where position of X & Z “clash”, and both points would end up side by side, can be arranged in random order (or point added for x+y date is always added last – whichever is lower dev effort)  Expected 1 Apr route: A > B > C > D > **X** > **Z**  
or  A > B > C > D > **Z** > **X**  |
| Remove point  
Route: A > C > D | Remove point from route  
Expected 1 Apr route: A > C > D > **X** |
| Reorder points   
Route: B > A > C > D  | Use reordered route, new point remains as last point  
Expected 1 Apr route: B > A > C > D > **X** |
| Reorder points   
Route: B > A > C > D  | Add point and reorder points   
Route: A > **X** > B > C > D (Point X default added as last point, but was moved by user to second point)  | Add new point as last point of route   
Expected 1 Apr route: B > A > C > D > **X** |

* When user adds a future edit on date x, and there is already a future edit on later date x+y 
* When user clicks “add edits” button for date x, receive prompt to check the route for later date: 

    * “Please review the route on \[date x+y\], as there are already future edits added.” 
    
* If more than one later date already has future edits added, to show all relevant dates in the prompt: 

    * E.g. “Please review the route on 1 Apr 2025, 10 Apr 2025, and 1 May 2025, as there are already future edits added.” 
    
* User has to dismiss prompt to check later date, before success toaster for adding future edit appears (see biz req #3, “add edits” button)

---

**Acceptance Criteria**

* Future route tab implemented with the same fields as features as the current route tab – but with a addition of a date picker where user can select future date
* Dates that have future edits added are highlighted a different colour on the date picker 
* View route information and points as at selected future date when change the date on the date picker
* ~~Add future edits by editing route information and points on future route tab, then clicking the “add future edit” button~~ 
* ~~After clicking the “add future edits” button:~~ 

    * ~~Receive success toaster message~~
    * ~~Route status changed to “draft”~~ 
    * ~~View added future edits in the all future edits tab~~ 
    
* ~~If did not click the “add future edits” button:~~

    * ~~Receive warning prompt~~ 
    * ~~If select “add future edits” on warning prompt – same outcome as clicking the “add future edits” button on future route tab~~ 
    * ~~If select “proceed without adding” on warning prompt – future edits not added~~
    
* Achieve the expected outcomes when adding future edits in non-chronological order, as per the scenarios in business requirement #4 
* Receive prompt to check route on later dates that already have future edits added, if future edits added in non-chronological order
* All above features are bug-free 
* All below test cases pass 

---

**Reference Wireframes (for Daniel)**

![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=25a8c6bc-b0c6-4a41-a5e7-87c965f2716c&&collection=&height=646&occurrenceKey=null&width=1002&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)

---

## MOVE-976 · Delete Route

*Story · Done · updated 2025-07-14*

**User Story**

As an Operations staff, I want to be able to delete routes that are not linked to any trips so that I can clean up the list of routes in the system.  

**Business Requirements**

1. **Delete route**

* Able to delete route when

    * Linked Trips = 0
    
* Able to access delete action from

    * Route details drawer
    * Route details page 
    
* Once deleted, the route will be permanently removed from system 
* Confirmation:

    * Header: “Delete \[route code\]”
    * Body:  
      ”This route will be permanently deleted. To proceed, please selection \[action\].”
    * User able to select cancel
    
* Error:

    * Header: “Delete \[route code\]”
    * Body:  
      ”This route could not be permanently deleted. To proceed, please ensure that there are no linked trip.”
    * User able to select cancel
    

2. **Permissions allowed to delete route**

1. Master & Junior System Admin
2. Any tenant staff with permission to “delete route” 

---

**Acceptance Criteria**

* Only routes with Linked Trips = 0 can be deleted
* Routes can be deleted from the route listing, route details drawer & route details page 
* Deleted routes are removed from the system
* Able to delete route if user has permission to “delete route”
* All above features are bug-free 
* All below test cases pass

---

## MOVE-1289 · Edit Route: Current Route Tab

*Story · Done · updated 2026-03-18*

_(no description)_

---

## MOVE-1326 · Edit Route: Cancel Route Edit Session

*Story · Done · updated 2025-07-14*

\[From biz req #4 of [edit route: overall](https://westpoint.atlassian.net/browse/MOVE-942) ticket\]

When user selects cancel on edit page: 

* All edits in current edit session (both current and future edits) are not saved 
* Any future edits deleted are also not saved (i.e. future edits will not be deleted in saved route)
* Edit session = from when user enters edit route page, to when user leaves edit route page 

    * If user leaves edit route page via browser action buttons (e.g. refresh, back, close tab) → same effect as user selecting “cancel” (i.e. edits in current edit session will not be saved) 
    
* Route status remains whatever it was before user started edit session

---

## MOVE-1542 · [Route] UAT Bugs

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

## MOVE-1609 · [Route] Linked trips of Routes

*Story · Done · updated 2026-03-15*

_(no description)_

---

## MOVE-1632 · Handling Passed Future Edit

*Story · Done · updated 2026-03-09*

**User Story**

As an operations user, I want the system to restrict actions when a route contains passed future edits so that I can resolve them and preventing invalid route statuses.

**Business Requirements**

When there is a passed future edit in route:

1. **View Details Drawer / Details Page**

1. Only allow Edit action.
2. User must go into edit mode to remove the passed future edit.
3. If the user selects Send for Approval, show prompt refer to [“Toaster: with a passed future edits”](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink)

1. Only allow Revert to Draft.
2. Allow the user to remove the passed future edit while in Draft.
3. If the user selects Send for Approval, show prompt refer to [“Toaster: with a passed future edits”](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink)

1. Follow current logic: only allow Reject.
2. If the user selects Approve, show prompt refer to [“Toaster: with a passed future edits”](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink)

2. **Edit Page**

**Draft / Reject status**

* Allow Add Edit, Save as Draft/Proposal, or Send for Approval only if there are no passed future edits.
* If there is ≥1 passed future edit,  show prompt ( [“Toaster: with a passed future edits”](https://cjkzpatv06w.sg.larksuite.com/wiki/Fow2we8Yji8m0Akh5RQlgU8Pgfc?from=from_copylink) ) to get user to remove it from all future edits before proceeding.

**All Future Edit Tab**

On Edit Page (Status = Draft/Reject) and Details Page for all status

* Highlight future edits with a passed effective date by showing an “Expired” status tag beside the effective date (pending design advice).
* Backend will provide a toggle flag response to indicate expired status.

**Design:** <custom data-type="smartlink" data-id="id-0">https://www.figma.com/design/gm0jNGKxZAMLLDCrUoOfty/%F0%9F%A7%A9-Route-Template?node-id=14632-130841&t=QA3s2NxULLlIqYG9-1</custom>  

![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=f2a93a4f-27d9-4a89-968b-320052c8f7fa&&collection=&height=282&occurrenceKey=null&width=1322&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
---

**Acceptance Criteria**

* System correctly detects the presence of passed future edits.
* Action buttons are restricted as per the business requirements.
* When blocked actions are attempted, the specified prompts display with the exact wording.
* Logic applies consistently across:

    * Details Drawer
    * Details Page
    * Edit Page

---

## MOVE-1633 · View Route in Google Maps

*Story · Done · updated 2025-09-12*

**User Story**

As a operations user, I want a clickable link that opens the route directly in Google Maps, so that I can easily view and navigate the route without manually copying the address.  
  
Note: Currently Google Map Link is a requirement within “[Download Route](https://westpoint.atlassian.net/browse/MOVE-948)” PDF

**Business Requirements**

1. **Feature**

    1. Add a clickable "View in Google Maps" link in the route details drawer/page 
    2. The link should open Google Maps in a new tab/window (desktop) or Google Maps app (mobile) with the route preloaded
    3. If the routes has less than 10 points, a single "View in Google Maps" link is displayed and consist of all the point
    4. If a route has more than 10 points, the system should automatically split them into multiple Google Maps links
    
        1. Links must be clearly labelled in sequence (e.g. "View in Google Maps – Part 1", "Part 2")
        
    
2. **Page view**

    1. Drawer (Current Route): 
    
        * Show "View in Google Maps" link(s) for the current route.
        
    2. Page View (Tabs):
    
        * Tab 1: Current Route Show "View in Google Maps" link(s) for the current route (same as drawer).
        * Tab 2: Future Route Show "View in Google Maps" link(s) for the selected date’s route.
        
            * When user changes date, the Google Maps link(s) should update automatically.
            
        
    

**Design:** <custom data-type="smartlink" data-id="id-0">https://www.figma.com/design/gm0jNGKxZAMLLDCrUoOfty/%F0%9F%A7%A9-Route-Template?node-id=14632-130841&t=QA3s2NxULLlIqYG9-1</custom> 

Drawer -

![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=25fbbe36-b6d3-43e6-b21e-8235cf09f533&&collection=&height=1248&occurrenceKey=null&width=850&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
Page View -

![](blob:https://media.staging.atl-paas.net/?type=file&localId=null&id=ca634b73-ff79-474c-979f-223d15106b2d&&collection=&height=1106&occurrenceKey=null&width=1008&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
‌

‌

---

**Acceptance Criteria**

* For routes with ≤ 10 points, a single "View in Google Maps" link is displayed
*  For routes with > 10 points, multiple links are displayed, split into groups of 10 points
*  Each link correctly loads the corresponding segment of the route in Google Maps
* Links open in a new tab/window (desktop) or in the Google Maps app (mobile)
*  Placement and styling follow design team’s guidance

‌

Related to: <custom data-type="smartlink" data-id="id-1">https://westpoint.atlassian.net/browse/MOVE-946</custom> & <custom data-type="smartlink" data-id="id-2">https://westpoint.atlassian.net/browse/MOVE-947</custom>

---

## MOVE-1635 · [Progress Check #7] Route Change Requests

*Story · Done · updated 2026-03-21*

**Business Requirements**

1. **Route Code Validation**

    1. Current logic/validation does not allow the same route code to be used across different customers.
    
        * Remove this validation
        
    
2. **UI Updates**

    1. Route codes should be displayed in **ALL CAPS**.
    
3. **~~Session Time Limit (cancel)~~**

    1. ~~Apply a **12-hour time limit** on the Routes page if no one else is accessing concurrently.~~
    2. ~~After 12 hours, the user should be logged out of the session.~~
    
        1. ~~Dev team to advise if the system can auto-save the route as **Draft** before the session times out.~~

---

## MOVE-2133 · [QA - Route] Re-Testing

*Task · Done · updated 2026-04-10*

_(no description)_

---

## MOVE-2335 · [Ops UAT Bugs] Routes 

*Story · Done · updated 2026-04-14*

Bugs in the Trips module that were discovered during/while preparing for the ops UAT sessions (4 Feb - 13 Feb 2026)

---

## MOVE-2614 · [BE][Test][Route] The Route changes history is displayed unexpected data when user just create a Draft Route

*Bug · Open · updated 2026-06-12*

### Steps

1. Create 1 draft route
2. Observe the change history

### Actual

Display 113 unexpected data

![](blob:https://media.staging.atl-paas.net/?type=file&localId=799719bfcc6d&id=1fbb2e8b-5884-4a56-be28-ff216f612c1b&&collection=&height=914&occurrenceKey=null&width=2528&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
### Expected

Only display 1 log that route was created

---

## MOVE-2615 · [FE][Test][Route] The History format is incorrect when creating a route

*Bug · Closed · updated 2026-06-12*

### Steps

1.  Create a route with status is Draft
2. Observe the History

### Actual

Missing:

* Field Edit: Route Status (From - to Draft)

![](blob:https://media.staging.atl-paas.net/?type=file&localId=57f8edfa1e49&id=4e884888-0cf6-49cc-b690-022fe5d3c0f6&&collection=&height=915&occurrenceKey=null&width=2549&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)

---

## MOVE-2616 · [BE][Test][Route] Duplicate Audit When user update Draft to Ready For Proposal and vice verse

*Bug · Open · updated 2026-06-12*

### Steps

1. Create 1 draft route
2. Save As Proposal → Observe The View Change History
3. Revert to Draft → Observe The View Change History

### Actual

Duplicate event

![](blob:https://media.staging.atl-paas.net/?type=file&localId=ba32c7f2722f&id=409ab927-1fec-4e09-bd3b-a824866806c2&&collection=&height=1008&occurrenceKey=null&width=1903&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
‌

### Expected

Should show 1 Event

---

## MOVE-2617 · [BE][FE][Test][Route] Add Future Edit is logged as N/A in History

*Bug · Open · updated 2026-06-12*

### Steps

1. Create 1 draft route
2. Add A future Edit:

    1. Add 1 point
    
3. Save as Draft and View History

### Actual

Audit was logged as N/A

![](blob:https://media.staging.atl-paas.net/?type=file&localId=53a895c7c32e&id=620953dd-bf40-456b-8fc7-36388c7ccf43&&collection=&height=1008&occurrenceKey=null&width=1870&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
### Expected

![](blob:https://media.staging.atl-paas.net/?type=file&localId=1b5fe712bbf5&id=940e9381-4868-4850-bf2d-19834caef5db&&collection=&height=104&occurrenceKey=null&width=2264&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)

---

## MOVE-2618 · [FE][Test][Route] The dropdown does not close when user open the View History

*Bug · Closed · updated 2026-06-12*

### Steps

1. Go to Route List Page → Click on a Route
2. When the action dropdown is shown → Click View History

### Actual

The dropdown is still shown

![](blob:https://media.staging.atl-paas.net/?type=file&localId=6e9a5897bd3d&id=346afd33-e075-4b92-86fc-1407fcbba7c7&&collection=&height=1548&occurrenceKey=null&width=2838&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
### Expected

The dropdown should be hidden

---

## MOVE-2619 · [BE][Test][Route] Unable to capture the change history for Bus Label

*Bug · Open · updated 2026-06-12*

### Steps

1. Go to the Route List → Select 1 Route → Edit the Bus Label → Save
2. Observe the change history

### Actual

Audit was logged as N/A

![](blob:https://media.staging.atl-paas.net/?type=file&localId=4a4ee745c723&id=ee59c8c3-d05c-43ad-a596-f77af0961a70&&collection=&height=1548&occurrenceKey=null&width=2838&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)
‌

### Expected

The change should be captured

![](blob:https://media.staging.atl-paas.net/?type=file&localId=597f74069670&id=0c73c083-060b-438e-bfde-e0cb9a25d5aa&&collection=&height=47&occurrenceKey=null&width=1032&__contextId=null&__displayType=null&__external=false&__fileMimeType=null&__fileName=null&__fileSize=null&__mediaTraceId=null&url=null)

---

## MOVE-2821 · [QA] Route Change History

*QA Task · Done · updated 2026-06-20*

_(no description)_

---

## MOVE-3337 · [UAT Deploy] [QA] Route Change History

*UAT Deployment · Done · updated 2026-08-13*

_(no description)_
