# Sample data — Fleet, Route Point Manager, Routes

Consistent fictional data for agents without Jira access, built from `FLEET_JIRA_RULES.md`, `ROUTE_POINT_MANAGER_JIRA_RULES.md` and `ROUTES_JIRA_RULES.md` (Jira read 28 Dec 2026). Uses the same customers, fleet owners and trips as `OPS_SALES_SAMPLE_DATA.md`. Bus stop codes and addresses are taken from the tickets' own examples; everything else is made up. "Today" = **Mon 28 Dec 2026**.

## 1. Vehicles

| Plate | Fleet owner(s) | Type | Cap. | Driver | Vehicle status | Approval | Notes |
|---|---|---|---|---|---|---|---|
| PD456A | Westpoint Transit (own) | Bus | 43 | Ahmad Yusof | Active | Approved | all [xx] valid |
| PE789B | Westpoint Transit (own) | Bus | 49 | Lee Wei Ming | **Suspended** | Approved | reason "expired road tax" (road tax 20 Dec 2026) — auto |
| PC123X | Westpoint Transit (own) | Bus | 23 | John Tan | Active | Pending Information | COE no. missing → cannot send for approval |
| SG2211K | Eastlink Coaches, Harbour Buses (sub-con, 2 owners) | Bus | 40 | Ravi Kumar | Active | Pending Approval | Harbour suspended but Eastlink active → not auto-suspended |
| SH3344M | Harbour Buses (sub-con) | Bus | 45 | Tan Boon Hock | **Suspended** | Approved | auto (only owner suspended), no reason |
| SJ5566P | Eastlink Coaches (sub-con) | Van | 13 | – | Active | **Rejected** | reason "Log card does not match plate" |
| PA1010Z | Westpoint Transit (own) | Bus | 40 | – | **Deactivated** | Approved | reason "Sold to scrap dealer", 1 Nov 2026 by Priya Nair |

### PD456A full record (own vehicle)

```json
{
  "fleetOwner": ["Westpoint Transit"], "chassisNumber": "WDB9066331P123456",
  "licencePlate": "PD456A", "countryOfRegistration": "Singapore", "vehicleType": "Bus",
  "passengerCapacity": 43, "roadTaxExpiry": {"date": "2027-06-30", "tag": "Valid"},
  "busCheck": "Pending", "defaultDriver": "Ahmad Yusof", "purchaseDate": "Mar 2021",
  "registrationDate": "2021-04-12", "dieselTagNumber": "DT-55120", "dieselTagPin": "****",
  "remarks": "Bus has two doors",
  "inVehicleEquipment": {"cctv": "Yes", "simIccid": "8965012345678901234", "gps": "Yes",
    "safetyBeltCheck": true, "fireExtinguisherExpiry": {"date": "2028-01-31", "tag": "Valid"},
    "firstAidKit": "Available", "onBoardUnit": "1234567890", "electronicDisplay": "Yes", "speaker": "No"},
  "certificatesPermits": {"coeNumber": "COE-778812", "coeExpiry": "2031-04-11",
    "vpcNumber": "VPC-20391", "vpcExpiry": "2027-03-31",
    "carpark": {"operator": "HDB", "address": "Blk 25 Tuas Ave 2, Singapore 639449", "number": "B-14"},
    "permits": [{"type": "Malaysia Vehicle Entry Permit", "expiry": "2027-02-15"}]},
  "specifications": {"manufacturingYear": 2020, "make": "Mercedes-Benz", "model": "OC500",
    "fuelType": "Diesel", "unladenKg": 11800, "maxLadenKg": 18000, "heightM": 3.40, "batteryModel": "Varta 225Ah"},
  "financial": {"insuranceProvider": "NTUC Income", "policyNumber": "MV-2026-44120",
    "policyExpiry": "2027-04-11", "openMarketValue": 285000.00, "quotaPremium": 98450.00,
    "vehicleTax": 31200.00, "insurancePremium": {"amount": 8600.00, "plan": "per year"}},
  "documents": ["Log Card.pdf", "Inspection Certificate.pdf", "Road Tax.pdf"],
  "vehicleStatus": "Active", "approvalStatus": "Approved"
}
```

Highlights today (active + suspended only): Pending Information 1 (PC123X) · Pending Approval 1 (SG2211K) · Rejected 1 (SJ5566P) · Unassigned 0 own (PA1010Z deactivated, not counted) · Road Tax Expiring ≤ 30 days 1 (PE789B, already expired) · Certificate/Permit ≤ 30 days 0 · Fire Extinguisher ≤ 30 days 0.

**PE789B change history**

| Date | User | Edit type | Field | Previous | New |
|---|---|---|---|---|---|
| 20 Dec 2026 0:00 AM | system | Suspend | Vehicle Status | Active | Suspended |
| 20 Dec 2026 0:00 AM | system | Suspend | Reason for Suspension | - | expired road tax |

## 2. Route points

| Point description | Landmark | Town | Linked routes | Coordinates |
|---|---|---|---|---|
| (Bus stop) 01012 Hotel Grand Pacific, Victoria St, Singapore | Bus stop | Bugis | 1 | 1.296848, 103.852536 |
| (Bus stop) 03579 Opp Downtown Stn, Straits View, Singapore | Bus stop | Marina | 0 | 1.278832, 103.852918 |
| (Drop off point) Alexandra Retail Centre, 460 Alexandra Rd, Singapore 119963 | Building | Alexandra | 1 | 1.274200, 103.801500 |
| (Outside gate) Northvale Secondary School, 20 Clementi Ave 1, Singapore 129957 | Building | Clementi | 1 | 1.314100, 103.765900 |
| (Roadside) In front of Blk 110 Clementi St 13, Clementi Rd, Singapore | Roadside | Clementi | 1 | 1.318700, 103.769200 |
| (Taxi stand) Changi T3 Arrival Taxi Stand, 65 Airport Blvd, Singapore 819663 | Taxi stand | Changi | 1 | 1.355600, 103.986100 |
| 18 Andrew Rd, Singapore 299951 | Others | Novena | 0 | 1.322500, 103.833800 |

## 3. Routes

| Route code | Customer | Bus label | Type | Overview | Points | Next future edit | Linked trips | Status |
|---|---|---|---|---|---|---|---|---|
| NUS-AM-01 | NUSH | NV1 | School / In | Clementi | 2 | – | 1 (TRP-0001) | Approved |
| ORC-SHT-02 | ORCH | OH Shuttle | Shuttle | Bugis > Changi | 2 | 1 Feb 2027 | 1 (TRP-0003) | Approved |
| ORC-SHT-03 | ORCH | OH Late | Shuttle | Alexandra > Bugis | 2 | – | 0 | Draft |
| PSL-SHIFT-01 | PSAL | PL1 | Shift / In | Novena > Clementi | 2 | 10 Jan 2027 | 0 | Pending Approval |

**NUS-AM-01 current route**

| # | Point | Wait | Pax | Duration to next |
|---|---|---|---|---|
| 1 | (Roadside) In front of Blk 110 Clementi St 13, Clementi Rd, Singapore | 5 min | 32 | 9 min |
| 2 | (Outside gate) Northvale Secondary School, 20 Clementi Ave 1, Singapore 129957 | 0 | 0 | 0 |

Summary: 2 points · 32 pax · 14 min. Duration check: Google 300 s → 300 + 120 + 60 = 480 s → 8 min (manual override to 9).

**ORC-SHT-02 all future edits**

| Effective | Edit type | Field edited | Edit made | Added by | Status |
|---|---|---|---|---|---|
| 1 Feb 2027 | Add point | (Drop off point) Alexandra Retail Centre… | - | Kelvin Ong, 15 Dec 2026 10:05 AM | Approved |
|  | Change point position | All points | 1 Hotel Grand Pacific > 2 Alexandra Retail Centre > 3 Changi T3 | | |

Download example (ORC-SHT-02, linked trip start 8:00 AM): Hotel Grand Pacific 8:00 AM → Changi T3 8:42 AM (duration 42 min).

## 4. Negative-case fixtures

| Id | Module | Input | Expected |
|---|---|---|---|
| FX-F1 | Fleet | Create own vehicle with chassis "WDB9066331P12345" (16) | Error; other fields disabled |
| FX-F2 | Fleet | Create vehicle with plate PD456A | Duplicate plate error |
| FX-F3 | Fleet | Create vehicle with plate PA1010Z (deactivated) | Allowed |
| FX-F4 | Fleet | Send PC123X for approval without COE number | Blocked |
| FX-F5 | Fleet | Edit SG2211K (Pending Approval) | Edit not available |
| FX-F6 | Fleet | Approve SG2211K as the user who created it | Not available |
| FX-F7 | Fleet | Unsuspend PE789B before renewing road tax | Not available |
| FX-F8 | Fleet | Set PE789B road tax to 30 Jun 2027 and save | Auto-unsuspended, reason removed |
| FX-F9 | Fleet | Suspend PD456A (assigned to TRP-0003) | "Unable to Suspend…" with trip link |
| FX-F10 | Fleet | Reactivate PA1010Z | No such action |
| FX-F11 | Fleet | Reactivate Harbour Buses | SH3344M auto-unsuspended (auto-suspended, [xx] valid) |
| FX-F12 | Fleet | On-board unit "12345" | Error (10 digits) |
| FX-P1 | RPM | New point 3 m from Hotel Grand Pacific stop | "Unable to save point" |
| FX-P2 | RPM | Edit address of Alexandra Retail Centre point (1 linked route) | Locked |
| FX-P3 | RPM | Delete Hotel Grand Pacific point | "Unable to delete point" |
| FX-P4 | RPM | Delete 18 Andrew Rd point | Confirm modal, deleted |
| FX-R1 | Routes | New route "nus-am-01" for NUSH | "route code is already in use" |
| FX-R2 | Routes | New route "NUS-AM-01" for ORCH | Allowed |
| FX-R3 | Routes | Edit PSL-SHIFT-01 (Pending Approval) | Edit not available |
| FX-R4 | Routes | Delete NUS-AM-01 (1 linked trip) | Error modal |
| FX-R5 | Routes | Link ORC-SHT-03 (Draft) to TRP-0003 | Not listed |
| FX-R6 | Routes | Delete approved future edit 1 Feb 2027 on ORC-SHT-02 | Error toaster |
| FX-R7 | Routes | Download ORC-SHT-02 without start time | Cannot download |
