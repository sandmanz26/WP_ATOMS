# Subcontractor Payments module (Accounts): code build

Built 22 Dec 2026 from Figma Screen Compare (`EVqdri0sSnM2610T4reZYM`): listing ACC-01 (page `144:145`, frame `144:172`) and the detail round SPY-01 … SPY-10 (page `164:2`, frame `164:217`), exported as `docs/screens/ACC-01.png` and `SPY-01.png` … `SPY-10.png` (1440x921). ACC-01 is captured at 100%; all SPY screens at ~93% browser zoom (sidebar 256 vs 273px), so their comparisons were taken at a 1548x990 viewport and scaled down to 1440x921.
Code: `src/components/subconpayments/` (`index.tsx` ModuleRoot + page state, `PaymentListPage.tsx` cards + toolbar + table + CSV export, `PaymentDrawer.tsx`, `AdjustmentModal.tsx`, `LogPaymentPage.tsx`, `ui.tsx` highlight cards / voucher columns / filter body, also used by Sub-contractor Contracts, `paymentsData.ts`, `payments.css`). Menu: Accounts > Subcontractor Payments (module key `subcon-payments`).

## Screens and states
| Page | State | Screenshot | Figma node | How to reach |
|---|---|---|---|---|
| Listing | Unpaid 1116 / Partially Paid 3 cards, Created On November 2026, table (100% zoom, Amount Due cut off by horizontal scroll) | ACC-01 | 144:176 | open the menu item |
| Listing | same at 93% zoom | SPY-01 | 164:221 | open the menu item |
| Voucher drawer | [SC2604848] Digital Tester, Unpaid | SPY-02 | 164:224 | click the Digital Tester row |
| Voucher drawer | Actions menu: Log Payment, Edit Billing Company, Add Adjustment, Download, Attach Invoice | SPY-03 | 164:227 | Actions |
| Voucher drawer | error toast "Unable to log payment for sub-contractor payment vouchers with no billing company. Please select a billing company first." | SPY-04 | 164:230 | Digital Tester row > Actions > Log Payment |
| Voucher drawer | error toast "Unable to log payment for sub-contractor that have not been approved, or have drivers and/or vehicles under them that have not been approved." | SPY-05 | 164:233 | Kaya Travel / Westpoint Transit row (SC2600465) > Actions > Log Payment |
| Add Adjustment modal | Deduct Payment tab, empty, amount "- $ 0.00" (value red) | SPY-06 | 164:236 | drawer Actions > Add Adjustment |
| Add Adjustment modal | Save on empty: "Please enter Reason for Adjustment", "Amount must be greater than 0" | SPY-07 | 164:239 | Save |
| Add Adjustment modal | Additional Payment tab, errors kept, addon "+" | SPY-08 | 164:242 | click Additional Payment |
| Log Payment page | "Log Payment" / "November 2026", Cancel + Proceed (disabled), checkbox table | SPY-09 | 164:245 | Log Payment button on the listing |
| Listing | Filter popover: Sub-contractor, Billing Company, Customer Code, Contract Type, Status, Clear All Filters | SPY-10 | 164:248 | filter (funnel) button |

## Behaviour
- Columns: Sub-contractor, Billing Company, Contract ID (all three sortable), Contract Type, Customer Code, Trip ("08 Oct 2026 - (2:05 AM)"), Amount Due. The table scrolls sideways at 100% zoom (x = 1231px), as in ACC-01.
- Created On: `<` / `>` step months; the calendar button opens a month picker. Listing shows vouchers created in that month. Search matches sub-contractor, billing company, contract ID, customer code.
- Filter popover (no arrow, bottom-right, 814px): single selects with clear; dot on the funnel while any is set. Clicking a highlight card toggles the Status filter.
- Export (download icon) downloads the month's filtered rows as CSV; drawer Actions > Download downloads that voucher.
- Drawer (50% width): See full details, title link, status tag, Basic Information (Billing Company, Contract Type, Customer Code, Contract Price "$ x / Trip", Amount Due, Adjustments, Amount Paid, Amount Owed; zero prints "$ 0"), Trip Details table (Trip, Details link icon), Additional Information (Last Updated On + relative time, Last Updated By).
- Drawer Log Payment: no billing company -> SPY-04 toast; sub-contractor in `UNAPPROVED_SUBCONS` (Kaya Travel) -> SPY-05 toast; otherwise opens the Log Payment page with that voucher ticked.
- Add Adjustment: Reason required (max 120, counter), Incident Report optional, Amount > 0. Errors persist across tab switches. Save adds the adjustment (Adjustments and Amount Owed update) and toasts "Adjustment added".
- Log Payment page: the month's vouchers that are not Paid; ticking a row or its checkbox selects; Proceed runs the same two checks (toasts SPY-04 / SPY-05 texts), else marks the vouchers Paid, toasts "Payment logged for N voucher(s)" and returns to the listing. Cancel returns.
- Toasts use `message.useMessage()`; a new error toast replaces the previous one.

## Assumptions (not visible in the screenshots)
- Rows 10+ of the mock data, other months, Partially Paid / Paid rows, incident report options and billing company names other than Westpoint Transit are mock values.
- Highlight counts 1116 / 3 are static production totals, not counts of the mock rows.
- Search placeholder full text "Search for Sub Con Payments" (production shows it truncated "Search for Sub Con Pa…").
- Status tag colours for Partially Paid (warning) and Paid (success); Unpaid red is from SPY-02.
- Pagination below the table ("You are now viewing 1-10 of N records") is not in any screenshot.
- Log Payment from the drawer opening the Log Payment page with the row preselected; what Proceed does (marks Paid, toast text); the checks on Proceed.
- Success toast texts ("Adjustment added", "Payment logged for …").
- Trip time format copies production's "(0:45 PM)" for 12:45 PM (production typo / format bug kept).

## Differences left
- Shell: our AppLayout (sidebar, no top bar, 28px title) vs production's top bar and 36px title; content sits ~45px higher and the content column is wider.
- Drawer Actions menu items render slightly smaller than production's.
- Font rendering differs slightly (production text is a touch heavier).

## Open questions
- What do See full details, the title link and the trip Details link open? (no screen)
- Edit Billing Company and Attach Invoice: no screen; the menu items do nothing yet.
- What does Proceed on the Log Payment page show (a payment form, confirm modal)? Are non-payable rows (no billing company / unapproved) disabled in that table instead of blocked on Proceed?
- Is the calendar button a month picker or "jump to current month" (it looks disabled in production)?
- Are there columns after Amount Due (e.g. Status)? ACC-01 / SPY-01 show none.
