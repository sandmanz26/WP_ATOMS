# Sub-contractor Contracts module (Operations): code build

Built 22 Dec 2026 from Figma Screen Compare (`EVqdri0sSnM2610T4reZYM`, page `144:145`, frame `144:158`) and its exported production screenshot `docs/screens/SCC-01.png` (1440x921, 100%). Only the listing exists in the reference.
Code: `src/components/subconcontracts/` (`index.tsx` ModuleRoot with the whole listing, `contractsData.ts`). It reuses `HighlightCards`, `FilterBody` and `payments.css` from `src/components/subconpayments/ui.tsx`. Menu: Operations > Sub-contractor Contracts (module key `subcon-contracts`).

## Screens and states
| Page | State | Screenshot | Figma node | How to reach |
|---|---|---|---|---|
| Listing | cards 22 Pending Price / 2 Ending, toolbar, table empty ("No data") | SCC-01 | 144:162 | open the menu item |

## Behaviour
- Production shows non-zero cards but an empty table; the default reproduces that: the contract list (`SEED_CONTRACTS`) is empty and the card counts are static.
- Toolbar: "Last Updated On :" range picker (Start date / End date), "Search Customers" input, filter button, Merge Contract (primary). Range, search and filter apply to the (empty) list.
- Columns: Sub-contractor, Contract ID (sortable), Contract Type, Start Date, End Date, Customer Code (sortable), Trip; table scrolls sideways (x = 1259px) as in production.

## Assumptions (not visible in the screenshots)
- The seventh column is cut off at "Tri"; named "Trip" after the payments listing. Further columns are unknown.
- Filter popover (Sub-contractor, Contract Type, Customer Code + Clear All Filters) copies the payments filter pattern (SPY-10); not shown for contracts.
- Cards are not clickable filters (no data to filter).
- Merge Contract does nothing (no screen).

## Differences left
- Shell: our AppLayout (sidebar, no top bar, 28px title) vs production's top bar and 36px title; content sits ~45px higher and is wider.
- Search placeholder reads "Search Customers" on a contracts page (production wording kept).

## Open questions
- Why is the table empty while the cards show 22 / 2 (default filter, permissions, bug)?
- Full column list after "Tri…", the row-click drawer / detail, the filter fields, and what Merge Contract opens.
- Do the cards filter the table?

## Price dialogs, mix and match (28 Dec 2026)
There is no create or edit page: contracts come from the trips. What a user fills in is one dialog: Add Price, Edit Price, Merge Contract.
- Files: `usePrice.ts` (rules, errors, save; shared), `PriceModal.tsx` (UAT dialog, `style=uat`, or the styled one), `PriceStyled.tsx` + `price.css` (themed dialog and `PriceSwitch`, the design panel), `priceMix.ts` (`PRICE`, address key `form`, and `priceAudit`), `contractsData.ts` (`mergeProblem`, `mergeOf`, `priceText`).
- Address: `price=add|edit&open=<id>`, `price=merge&ids=<id>,<id>`. A merge that is not allowed opens nothing.
- Audit of the UAT dialog: it does not name the contract; the amount has no unit while typing; the old price is gone once you type; merge shows neither the contracts nor the result; Save and Confirm are not explained. Each own part answers one line.
- Rules kept: Price Type has no default (MOVE-2570), price above 0. Confirming creates the monthly payment voucher (MOVE-2570), which is what the explanation says. Saving a new price on a confirmed contract sets it back to Saved; the dialog says so.
- "As a choice" starts on Save Price, the one that is easy to correct.
- Of the shared form parts only Labels, Required fields (star, count) and Errors (field, list) are used: two fields, one section.
- Default = `Sky cards`: the UAT dialog plus contract line, unit, current price, merge list and explanation. Default 2 = `Tiles`.
- Typed values survive a change of design; another dialog starts empty.
