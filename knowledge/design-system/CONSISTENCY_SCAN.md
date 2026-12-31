# Consistency scan of the saved Defaults (31 Dec 2026)

Trips, Incidents, Customer Contract, Fleet, drawer and details page, `style=default`. Header, cards, section titles, labels, values and table headers are equal. Marked images, local only: `docs/screens/consistency/`. **User approved rows 2, 5 to 10 and 12 ("Samakan", 31 Dec 2026): done in the app and Figma, UAT look unchanged. Rows 1, 3, 4 and 11 wait for a decision.** See `FIGMA_APP_SYNC.md`.

| # | Difference | Proposal | Status |
|---|---|---|---|
| 1 | Contract price: drawer "Price" (stored `c.price`) and page "Total" (computed) show other amounts | product: which amount | Open |
| 2 | Date and time: "6:45am", "3:45 pm", "4:41 PM"; periods with "-" and "–" | "14 Dec 2026, 6:45 AM", "–" | Done, app and Figma |
| 3 | Amounts: "$ 200.00", "$21.40"; no thousands comma in Incidents; left or right, bold or regular | "$1,200.00", right, regular | Open |
| 4 | Incidents names, drawer and page: Final Actions / Action(s) Taken, Customer / Customer Code, Category names | one name each, check UAT | Open |
| 5 | Empty field on the Incidents page is hidden and named below | "-" in its place | Done, app and Figma |
| 6 | Section without data: five wordings | "Not filled in" for fields, "No …" for lists | Done, app and Figma |
| 7 | Date in Additional Information is dark on the Trips page | grey | Done, app and Figma |
| 8 | Links: sizes 13 and 14, file name black in Taxi Claims | 13, blue | Done, app and Figma |
| 9 | Text at the right of a section title: size, weight, number with or without a word | 12, grey, with a word | Done, app and Figma |
| 10 | Discount reasons: label 13, text bold | label 12, text regular | Done, app and Figma |
| 11 | Change tables: bold or regular date, "Created By" and "Added By" | regular, one name | Open |
| 12 | Button text 13 and 14 | 13 | Done, app and Figma |

Left from row 2: Contract Period still uses "-", other periods "–". From row 8: the route code in contract Trips stays black, it opens nothing.

Small: breadcrumb "Incidents Details". Chosen on purpose, leave: Fleet equipment table and three columns, Trips notes with the label left, soft route card, total beside contract Trips, Incidents schedule as columns and category table, two columns in drawers, arrow on the contract Edit.
Default 2 has 1 to 4 too, and "Show 2 more" against "12 more". Not checked: UAT itself, dialogs, forms, listing pages, narrow screens.
