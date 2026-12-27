# Sample data — Trips, Incidents, Customer Contracts

Shared, internally consistent sample data for agents without Jira access. Built from the rules in `TRIPS_JIRA_RULES.md`, `INCIDENTS_KNOWLEDGE.md` and `CUSTOMER_CONTRACTS_KNOWLEDGE.md` (Jira read 27 Dec 2026). **All names, numbers and companies are fictional** except the tenant name "Westpoint" and the billing-company / account-payable option lists, which are hard-coded in the tickets.

"Today" for every example below = **Mon 28 Dec 2026** (term "Ending" = end date ≤ 11 Jan 2027).

## 1. Reference data

**Customers**

| Code | Company | Address | PIC | Contact | Email | Billing co. | Account payable | GST reg. |
|---|---|---|---|---|---|---|---|---|
| NUSH | Northvale Secondary School | 20 Clementi Ave 1, Singapore 129957 | Grace Lim | +65 6123 4501 | grace.lim@northvale.edu.sg | Westpoint Transit | DBS | yes |
| ORCH | Orchid Hotel Group | 1 Cuscaden Rd, Singapore 249715 | Marcus Teo | +65 6234 5502 | marcus.teo@orchidhotels.sg | Westpoint Tours | UOB | yes |
| PSAL | Pasir Logistics Pte Ltd | 9 Tuas South St 5, Singapore 637791 | Siti Rahman | +65 6345 6603 | siti@pasirlog.sg | Westpoint Coach | OCBC | no |

**Fleet owners / vehicles / drivers**

| Fleet owner | Type | Status | Vehicle (capacity) | Default driver |
|---|---|---|---|---|
| Westpoint Transit | tenant | – | PC123X (23), PD456A (43), PE789B (49) | John Tan, Ahmad Yusof, Lee Wei Ming |
| Eastlink Coaches | sub-con | active | SG2211K (40) | Ravi Kumar |
| Harbour Buses | sub-con | **suspended** | SH3344M (45) | Tan Boon Hock |

Staff: Denise Tan (sales), Kelvin Ong (ops), Priya Nair (ops supervisor), Amir Hassan (own driver).

**Routes**: NUS-AM-01 (Approved, customer NUSH, Clementi Ave 1 → Kent Ridge Stn, 45 min) · ORC-SHT-02 (Approved, ORCH, Orchard Rd → Changi T3, 60 min) · ORC-SHT-03 (**Draft**, ORCH).

## 2. Quotation → contract → trips chain

```json
{
  "quotation": {"no": "QT-2026-305101522", "title": "Northvale school bus 2027", "type": "Term Booking",
    "status": "confirmed", "confirmedOn": "2026-11-01T10:15:22+08:00", "confirmedBy": "Denise Tan"},
  "contract": {"no": "CC-2026-305101522", "status": "Upcoming", "title": "Northvale school bus 2027",
    "bookingType": "Term", "priceType": "Per month", "start": "2027-01-04", "end": "2027-12-31",
    "customerCode": "NUSH", "group": null, "sourceQuotation": "QT-2026-305101522",
    "payment": {"billingCompany": "Westpoint Transit", "accountPayable": "DBS",
      "invoiceGenerationDate": 1, "invoiceDate": 5, "paymentTerms": "30 days", "terminationNotice": 30},
    "trips": ["TRP-0001", "TRP-0002"],
    "otherCharges": [{"description": "Bus captain (attendant)", "qty": 1, "unitPrice": 600.00, "amount": 600.00, "remarks": "-"}],
    "price": {"subtotalTrips": 9200.00, "subtotalOther": 600.00, "subtotal": 9800.00,
      "discount": {"type": "%", "value": 5, "amount": 490.00, "reason": "Contract Renewal Discount"},
      "surcharge": null, "gst": 837.90, "actualTotalFirstFullMonth": 10147.90}}
}
```

GST check: 9% × (9,800 − 490 + 0) = 837.90; total = 9,310 + 837.90 = 10,147.90.

| Contract no. | Customer | Booking / price | Period | Status today | Group | Price shown |
|---|---|---|---|---|---|---|
| CC-2026-305101522 | NUSH | Term / per month | 4 Jan 2027 – 31 Dec 2027 | Upcoming | – | $10,147.90 (Actual Total for 1st Full Month) |
| CC-2026-152093010 | ORCH | Term / per trip | 1 Jun 2026 – *no end date* | Active | Orchid monthly | $5,450.00 |
| CC-2026-201140000 | ORCH | Term / per day | 1 Feb 2026 – 8 Jan 2027 | **Ending** (≤14 days) | Orchid monthly | $3,270.00 |
| CC-2026-330090512 | ORCH | Ad-hoc / lump sum | 20 Dec 2026 – 20 Dec 2026 | Ended | – | $1,090.00 (Total Contract Value) |
| CC-2026-340161245 | PSAL | `-` (Others) / once-off | 15 Jan 2027 – *no end date* | Upcoming | – | $872.00 (Total Contract Value; GST $0) |
| CC-2026-280113000 | PSAL | Ad-hoc / per trip | 10 Jan 2027 – 12 Jan 2027 | **Voided** | – | $2,180.00 |

Note PSAL: billing company "Westpoint Coach" treated as not GST-registered in this sample → GST $0; total = sub-total − discount + surcharge = $800 + $72 surcharge = $872.00.

Group **"Orchid monthly"**: customer ORCH, recurring monthly, effective month Jul 2026, invoice generation 10, invoice date 15, payment terms 30 days, status Active. Members: CC-2026-152093010 (effective Jul 2026), CC-2026-201140000 (joined later, effective Aug 2026). Removed: none.

Voided CC-2026-280113000: voided on 2 Dec 2026 by Denise Tan, reason "Customer postponed event to Q2" → its trip TRP-0007 Cancelled + unassigned.

## 3. Trips

| Trip | Type / booking | Contract | Customer | Capacity | Time | Period | Status today | Route | Next future edit |
|---|---|---|---|---|---|---|---|---|---|
| TRP-0001 | Fixed / Term | CC-2026-305101522 | NUSH | 40 | 6:30 AM–7:15 AM | 4 Jan 2027 – 31 Dec 2027 | Upcoming | NUS-AM-01 | – |
| TRP-0002 | Fixed / Term | CC-2026-305101522 | NUSH | 40 | 2:00 PM–2:45 PM | 4 Jan 2027 – 31 Dec 2027 | Upcoming | – | – |
| TRP-0003 | Shuttle / Term | CC-2026-152093010 | ORCH | 45 | 8:00 AM–9:00 AM | 1 Jun 2026 – *no end* | Active | ORC-SHT-02 | 1 Feb 2027 (Start Time → 7:45 AM) |
| TRP-0004 | Disposal / Term | CC-2026-201140000 | ORCH | 23 | 7:00 PM–11:00 PM | 1 Feb 2026 – 8 Jan 2027 | **Ending** | – | – |
| TRP-0005 | Internal Ops / – | – | – | 43 | 5:30 AM–6:00 AM | 1 Mar 2026 – *no end* | Active | – | 4 Jan 2027 (Capacity → 49) |
| TRP-0006 | One-day / Ad-hoc | CC-2026-330090512 | ORCH | 49 | 9:00 AM–5:00 PM | 20 Dec 2026 – 20 Dec 2026 | Inactive | – | – |
| TRP-0007 | One-day / Ad-hoc | CC-2026-280113000 | PSAL | 40 | 8:00 AM–6:00 PM | 10 Jan 2027 – 12 Jan 2027 | **Cancelled** | – | – |

**TRP-0003 schedule (multi-ADR, multi-driver)**

| ADR | Period | Pattern | PH | Status |
|---|---|---|---|---|
| ADR-1 | 1 Jun 2026 – 31 Dec 2026 | Every week – Mon to Fri | None | Active (until 31 Dec) |
| ADR-2 | 1 Jan 2027 – 31 Dec 2028 (max 2 yrs) | Every week – Mon to Sat | Active days only | Upcoming |

| Assignment | ADR | Fleet owner / vehicle / driver | Days | Period |
|---|---|---|---|---|
| A1 | ADR-1 | Westpoint Transit / PD456A (43) / Ahmad Yusof | Mon to Fri | 1 Jun – 30 Sep 2026 |
| A3 | ADR-1 | Westpoint Transit / PE789B (49) / Lee Wei Ming | Mon to Fri | 1 Oct – 31 Dec 2026 |
| A4 | ADR-2 | Westpoint Transit / PE789B (49) / Lee Wei Ming | Mon to Fri | 1 Jan 2027 – 31 Dec 2028 |
| A6 | ADR-2 | Unassigned / Unassigned / Unassigned | Sat | 1 Jan 2027 – 31 Dec 2028 |

Rejected attempts (not saved): Eastlink SG2211K (40) and PD456A (43) for ADR-2 Sat — both under capacity 45 (see FX-T2).

→ TRP-0003 counts in **Unassigned Trips in Next 30 Days** (Saturdays from 2 Jan 2027 have no driver).

Drawer today shows ADR-1 + A3 only (current rule). Details page shows ADR-1 (A1, A3), ADR-2 (A4, A6), future edit 1 Feb 2027.

Blackout on TRP-0001/TRP-0002 (bulk, same customer NUSH): "School holidays: 30 May 2027 - 27 Jun 2027".

**Change-history rows (TRP-0003)**

| Date | User | Edit type | Field | Previous | New |
|---|---|---|---|---|---|
| 1 May 2026 9:02 AM | system | Create Trip | - | - | - |
| 20 Sep 2026 4:10 PM | Kelvin Ong | Edit | Driver Assignment | Ahmad Yusof, PD456A, Westpoint Transit [Mon to Fri] (1 Jun 2026 - 31 Dec 2026) | Ahmad Yusof, PD456A, Westpoint Transit [Mon to Fri] (1 Jun 2026 - 30 Sep 2026) |
| 15 Dec 2026 11:20 AM | Denise Tan | Add Future Edit | Start Time | - | 7:45AM (Effective: 1 Feb 2027) |

## 4. Incidents

| Incident | Reported | Incident date | Category (+N) | Liable party | Related schedule | Taxi claims | Status |
|---|---|---|---|---|---|---|---|
| INC-2026-0041 | 14 Dec 2026 9:30 AM by Priya Nair | 14 Dec 2026 | Service Delay +1 | Eastlink Coaches (sub-con) | TRP-0003 run 14 Dec, ORCH / ORC-SHT-02 / SG2211K (40) / Ravi Kumar | 2 claims, $48.60 total, 1 Unpaid | Open |
| INC-2026-0042 | 18 Dec 2026 6:05 PM by Kelvin Ong | 17 Dec 2026 | Accident | Amir Hassan (own driver) | No related schedule | – | Closed (resolved 22 Dec 2026 by Priya Nair) |
| INC-2026-0043 | 21 Dec 2026 10:00 AM by Kelvin Ong | 20 Dec 2026 | Feedback | Westpoint Transit staff (Kelvin Ong) | TRP-0006 run 20 Dec | – | Cancelled ("Duplicate of INC-2026-0042") |
| INC-2026-0039 | 2 Dec 2026 | 1 Dec 2026 | Service Delay | Eastlink Coaches | TRP-0003 run 1 Dec | 1 claim Paid | Reopened ("Customer disputed reply", 26 Dec 2026) |

INC-2026-0041 detail:

```json
{
  "incidentNo": "INC-2026-0041", "status": "Open",
  "reportedDate": "2026-12-14", "reportedTime": "09:30", "reportedBy": "Priya Nair",
  "incidentDate": "2026-12-14", "liableParty": "Eastlink Coaches",
  "otherParties": ["Ravi Kumar"],
  "categories": [{"category": "Service Delay", "offence": "Late arrival > 15 min"},
                 {"category": "Customer Complaint", "offence": "Rude behaviour"}],
  "reasonToCustomer": "Heavy traffic on PIE after an accident; driver did not inform the hotel.",
  "environment": {"weather": "Heavy Rain", "road": "Wet", "visibility": "Low"},
  "timeline": [{"date": "2026-12-14", "time": "08:05", "description": "Bus left depot 20 min late", "file": null},
               {"date": "2026-12-14", "time": "09:10", "description": "Guests took taxis to Changi T3", "file": "dashcam_0910.mp4 (8.2 MB)"}],
  "responseAndFollowUp": "Apology sent; see <a href=\"https://example.com/policy\">policy</a>",
  "attachments": [{"label": "Hotel complaint email", "file": "complaint.pdf (0.4 MB)"}],
  "penalty": {"amount": 150.00, "performanceAdjustment": null,
              "finalActions": ["Verbal warning", "Deduction"], "remarks": "Second delay this month"},
  "taxiClaims": [
    {"claimDate": "2026-12-15", "receiptDate": "2026-12-14", "receiptTime": "09:25", "amount": 26.40,
     "attachment": "receipt1.jpg (0.6 MB)", "remarks": "Guest A", "paymentVoucherNo": "PV-2026-1203", "status": "Paid"},
    {"claimDate": "2026-12-15", "receiptDate": "2026-12-14", "receiptTime": "09:28", "amount": 22.20,
     "attachment": "receipt2.png (0.5 MB)", "remarks": "Guest B", "paymentVoucherNo": null, "status": "Unpaid"}]
}
```

→ Resolve is blocked until claim 2 is Paid. Penalty $150 flows to Eastlink's sub-con payment voucher. Performance adjustment not available (liable party is a sub-con).

INC-2026-0042 (own driver): performance adjustment **Penalty −10%**, final action "Issue of warning letter".

Highlights today: Unresolved 2 (0041, 0039) · Unpaid Taxi Claims 1 (0041) · Recently Resolved 1 (0042, ≥ 21 Dec) · Incidents This Month 3 (0041, 0043, 0039 — excludes accident) · Accidents This Month 1 (0042).

## 5. Contract change history / price history samples

**CC-2026-152093010 change history**

| Date | User | Edit type | Field | Previous | New |
|---|---|---|---|---|---|
| 20 May 2026 3:00 PM | system | Create | - | - | - |
| 25 Jun 2026 10:00 AM | Denise Tan | Edit Contract Group | Contract Group | - | Orchid monthly (Jul 2026) |
| 25 Jun 2026 10:00 AM | Denise Tan | Edit Invoice Generation Date | Invoice Generation Date | 1 | 10 |
| 25 Jun 2026 10:00 AM | Denise Tan | Edit Invoice Date | Invoice Date | 5 | 15 |
| 25 Jun 2026 10:00 AM | Denise Tan | Edit Payment Terms | Payment Terms | 14 days | 30 days |

**CC-2026-152093010 price change history**

| Edit Effective Date | Edit Type | Edit Made | Reason | Added By |
|---|---|---|---|---|
| 1 Feb 2027 | Trips | [$120.00] Orchard hotel shuttle (AM) | Fuel cost revision | Denise Tan, 15 Dec 2026 11:18 AM |
| 1 Sep 2026 | Other Charges | [2 qty * $35.00] Bottled water cartons | Added drinks on request | Denise Tan, 20 Aug 2026 2:40 PM |
| | Surcharge | [$80.00] Fuel surcharge | (merged) | (merged) |

## 6. Negative-case fixtures (ready to use in tests)

| Id | Module | Input | Expected |
|---|---|---|---|
| FX-T1 | Trips | Create internal trip, start date 27 Dec 2026 (yesterday) | Date disabled |
| FX-T2 | Trips | TRP-0003 add assignment SG2211K (40) for capacity 45 | "Selected vehicle does not meet required capacity" |
| FX-T3 | Trips | TRP-0005 assign PD456A (43) for Jan 2027 when capacity future edit → 49 from 4 Jan | Same capacity error |
| FX-T4 | Trips | Assign John Tan to TRP-0001 (6:30–7:15) when he drives TRP-0005 6:30–7:00 same days | Clash modal |
| FX-T5 | Trips | Select Harbour Buses (suspended) | Option disabled |
| FX-T6 | Trips | Add ADR-3 to TRP-0005 while ADR-1 has no end date | Toaster "end previous active days rule" |
| FX-T7 | Trips | ADR-2 end date 1 Jan 2029 (> 2 yrs) | "Invalid date selection. Please create additional active day rule." |
| FX-T8 | Trips | Link ORC-SHT-03 (Draft) to TRP-0003 | Route not listed |
| FX-T9 | Trips | Delete TRP-0003 (sales) / TRP-0005 (started) | `Modal: unable to delete trip` |
| FX-T10 | Trips | Bulk blackout on TRP-0001 + TRP-0003 (NUSH + ORCH) | Error, different customer codes |
| FX-I1 | Incidents | Create with incident date 29 Dec 2026 | Not selectable |
| FX-I2 | Incidents | Create INC with zero timeline rows | Cannot create |
| FX-I3 | Incidents | Resolve INC-2026-0041 | Error toaster (claim 2 Unpaid) |
| FX-I4 | Incidents | Edit INC-2026-0042 (Closed) | Edit disabled |
| FX-I5 | Incidents | Reopen INC-2026-0039 (Reopened) | Reopen disabled |
| FX-I6 | Incidents | Taxi claim attachment 3.1 MB PDF | Rejected (2 MB) |
| FX-I7 | Incidents | Edit amount of claim 1 of INC-2026-0041 (Paid) | Read-only |
| FX-I8 | Incidents | Final actions Pending + Deduction | Pending exclusive |
| FX-I9 | Incidents | Performance adjustment on INC-2026-0041 (sub-con) | Not available |
| FX-C1 | Contracts | Edit price of CC-2026-330090512 (Ended) | Disabled with tooltip |
| FX-C2 | Contracts | Void CC-2026-152093010 (Active) | Void disabled |
| FX-C3 | Contracts | Group CC-2026-305101522 (NUSH) + CC-2026-152093010 (ORCH) | Different customer code toaster |
| FX-C4 | Contracts | Group CC-2026-201140000 (already in Orchid monthly) | Contract in existing group toaster |
| FX-C5 | Contracts | Group term ORCH + ad-hoc ORCH | Different invoice generation schedule toaster |
| FX-C6 | Contracts | Group including CC-2026-280113000 (Voided) | Contract voided toaster |
| FX-C7 | Contracts | New recurring group on 28 Dec 2026, effective Dec 2026, day 10 | First invoice generation date is past |
| FX-C8 | Contracts | Change customer code on CC-2026-152093010 (grouped) | Disabled |
| FX-C9 | Contracts | CC-2026-305101522 end → 3 Jan 2027 (before trips start 4 Jan) | "Unable to save edits due to invalid trip date." |
| FX-C10 | Contracts | CC-2026-305101522 end → 30 Jun 2027 | Modal update trip period: TRP-0001/0002 "4 Jan 2027 - 31 Dec 2027" → "4 Jan 2027 - 30 Jun 2027" |
| FX-C11 | Contracts | Price edit on CC-2026-305101522 with effective date 1 Jan 2027 (< contract start 4 Jan) | Not selectable (min = contract start) |
| FX-C12 | Contracts | Cancel TRP-0003 in Edit Price (already active) | Cancel action unavailable |
| FX-C13 | Contracts | Payment details invoice date on grouped CC-2026-152093010 | Disabled with tooltip |
| FX-C14 | Contracts | Join "Orchid monthly" for CC-2026-330090512 (ad-hoc, once-off) | Group not listed (different schedule) |
