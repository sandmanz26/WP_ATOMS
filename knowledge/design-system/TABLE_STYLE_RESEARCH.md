# Table style research and the mix-and-match parts (22 Dec 2026)

User: "sekarang ini kan kita menggunakan selector untuk table saya mau lebih ke ada beberapa variasi gt yang bisa di mix and match misal dari style header table, radius dll ... tambahkan beberapa style baru lagi, cek berbagai reference dan lakukan deep research."

Code: `src/components/trips/tables/mix.ts` (parts, presets), `mix.css` (one data attribute per part), `TableSwitch.tsx` (the floating panel). Trips listing only; other listings are unchanged.

## What the sources say
| Source | Facts used |
|---|---|
| [Carbon, style](https://carbondesignsystem.com/components/data-table/style/) and [usage](https://carbondesignsystem.com/components/data-table/usage/) | Rows 24 / 32 / 40 (default) / 48 / 64 px; header row matches the row size; header 14 px weight 600 on a tinted layer; row hover should always be on; only the sorted column shows its sort icon, the others on hover |
| [Ant Design Table tokens](https://ant.design/components/table) | headerBg #fafafa, headerBorderRadius 8, cell padding 16 / 12 / 8 px, rowHoverBg #fafafa, `bordered` for all lines |
| [Radix Themes](https://www.radix-ui.com/themes/docs/components/table) | `ghost` (no frame, default) and `surface` (enclosed backplate) |
| [Mantine](https://mantine.dev/core/table/) | Separate switches for table border, column borders, row borders, striped, hover: the model for mixing parts |
| [AG Grid theming](https://www.ag-grid.com/javascript-data-grid/theming-parameters/) | Header background, row border, column border, wrapper radius and odd-row colour are independent parameters |
| [Primer guidelines](https://primer.style/product/components/data-table/guidelines) | Tabular numbers; no "x" or "-" in empty cells because screen readers read them out |
| [NN/g, data tables](https://www.nngroup.com/articles/data-tables/) | Borders, zebra and hover all help people keep their place; freeze the header and first column; hover-only actions are hard to find |
| A List Apart, zebra studies [1](https://alistapart.com/article/zebrastripingdoesithelp/) and [2](https://alistapart.com/article/zebrastripingmoredataforthecase/) | Study 1 (244 people): no significant accuracy gain. Study 2 (2,276 sessions): stripes more accurate on 3 of 8 questions, never worse. Single-colour stripes were rated best most often |

Not found: Atlassian's page came back empty and Polaris redirected, so nothing is taken from them. No page documents a status style for table cells; our five are our own.

## Parts
Columns · Header (White, Grey, Blue tint, Blue, Navy, Dark line, Inset bar, On page) · Header text · Sort icon · Radius (0 to 16) · Frame (Border, Shadow, Grey plate, None) · Rows (Lines, Dotted, Grid, Zebra, No lines, Cards) · Row height · Row hover · Status (Tag, Pill, Dot, Solid, Text). A part left on "Original" keeps the look of the chosen columns.

**Ready-made looks kept by the user (22 Dec 2026): Soft card, Inset, Sky.** The rest were removed; do not suggest them again (design-revamp skill rule 8). The single parts are still in the panel for mixing.

## Rules kept
One-line headers in every combination; header 12 px; text contrast at least 4.5:1; the sorted column always shows its icon; row hover is always there. A preset is only a starting point.

## Open
- Our empty cells show "-" (Figma label); Primer advises against it. Ask before changing.
- Whether the chosen style becomes the default of `common/DataTable` for every listing needs the user's yes.
