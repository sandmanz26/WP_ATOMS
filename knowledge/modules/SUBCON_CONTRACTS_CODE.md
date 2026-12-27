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
