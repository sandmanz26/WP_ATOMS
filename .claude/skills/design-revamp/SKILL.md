---
name: design-revamp
description: "MANDATORY every time the user asks to redesign, revamp, restructure, clean up or make variations of a page, drawer, form, card or component (Indonesian triggers: redesign, revamp, rapikan, buatkan variasi/versi/opsi, bikin lebih clean, perbaiki tampilan, ide drawer/detail). Data first: understand the data and the user's problem before any layout or rendering, then agree the information map with the user."
disable-model-invocation: false
---

# Design revamp method (WP_ATOMS)

Written 22 Dec 2026 at the user's request: "buatkan skill design dalam revamping, setiap kali saya minta kamu harus melakukan ini". The user will add more rules; add them under **Rules from the user** with the date and their words.

Why this exists: several redesign rounds of the Trip details page and drawer were rejected because they started from layout (rearranging boxes, trying styles, rendering) instead of from the data and the user's problem. The user's words: "saya merasa kamu hanya merender dan do random design".

## Rules from the user

1. **Read and understand the data first** (22 Dec 2026: "membaca dan memahami data dulu itu penting dalam melakukan redesign sehingga memberikan hasil yang lebih baik dan solve user problem"). No layout, code or render before steps 1 to 4 below are written down and discussed.

2. **Every option goes through design thinking and user-centred design, with clear reasons** (22 Dec 2026: "pastikan setiap design melalui design thinking + user centered design dan harus ada dasar dasar yang jelas juga"). For each option write down: the user and their task, the problem it solves (from the audit), the principle used, and how it helps or does not help the user (trade-offs). Present this with the option.
3. **Redesigning a drawer means redesigning its detail page too, aligned** (22 Dec 2026: "ketika kamu redesign drawer pastikan juga redesign detail page nya agar align"). Same section order, same field grouping, same labels; the page only adds depth.
4. **Product team feedback on the Trip details drawer** (22 Dec 2026, shared by the user):
   - Keep the purpose of the drawer in mind: a quick view of selected details for the user.
   - Think about how a new design idea helps or does not help the user.
   - A 2-column layout for basic/additional info feels more comfortable (prefer it over label-left single column).
   - Be mindful of too much white space everywhere.
   - No tabs required.
   - Container or no container in the drawer are both OK.
   - **The drawer keeps 2 columns** (23 Dec 2026, user feedback passed on: "masih mau mempertahankan 2 column", "untuk drawer"). Every Trips drawer style pairs its short sections and fields in two columns.
   - Template/layout principles must be applicable to other modules as well (write them as a reusable drawer/detail template, not a one-off).

5. **Not bland: design with intent, as head of design** (22 Dec 2026: "terlihat kaku dan tidak bagus secara design, terlalu membosankan seperti hanya ai slop. work as head of design and deep think"). Data-first does not mean a plain list of fields: use summary chips in the header (e.g. pax/capacity), visual hierarchy, rhythm, meaningful colour and iconography, so the screen has character while staying clean.
6. **Explain the thinking in the UI** (22 Dec 2026: "setiap saya pilih varian yang baru munculkan tooltip yang tidak menganggu agar saya tahu thinking process kamu"). When a variant is picked in a switcher, show a small, unobtrusive, dismissible tooltip/popover about the design.

   **Tips must be short** (22 Dec 2026: "tooltip kurang berguna dan membuang bingung terlalu text heavy saya mau lebih sederhana dan mudah dipahami"): one plain sentence on what you see (max 12 words), one plus and one minus (max 7 words each). Everyday English: no pixel values, component names, design jargon, references to other designs or lists of moved fields. The longer reasoning (user, problem, trade-off) goes in the knowledge notes, not in the tip.

   Exception (22 Dec 2026, "saya tidak butuh tooltip untuk switcher table"): the table switcher shows no tooltip. It floats at the bottom, is draggable and has a one-click Default button.

7. **Table headers are always one line** (22 Dec 2026: "user tidak mau adanya 2 line di table header"). No stacked labels and no second header row for groups; a column with two data reads "Driver · Vehicle".

8. **A label and its value never have the same color** (28 Dec 2026): label grey, value dark, in every look. **Never bring back what was removed** (22 Dec 2026: "ingat ketika nanti saya minta kamu membuat jangan gunakan yang sudah kita hapus"). Before making new options, read this list. Do not rebuild these, rename them, or make a near copy.
   - All earlier Trip drawer and page designs (F2 to F6, Ticket, When who where, Split, Drawer A to C, D1 to D4, E1 to E4, C1 to C7, A1 to A4, O and P drawers), removed 23 Dec 2026. Only Default, the product team's own design (Product, asked back the same day to compare) and the mix stay.

   **Listing table, locked (user, 28 Dec 2026):** `LOCKED` in `trips/tables/mix.ts`, for every module: Clean columns, blue tint header, bold header text, radius 16, border, lines, compact rows, blue hover, pill status, Status and Last Updated On frozen; on Trips also highlight cards with the share of all trips and a shadow on hover, pages inside the table. New table work starts from it. Do not change it unasked.

   **Removed:**
   - Trips details page (28 Dec 2026): tabs over the whole page. Tabs stand inside the Schedule section.
   - Design panel (28 Dec 2026): the row of 17 ready-made themes. Only Default, Default 2, UAT and Product are offered.
   - Key facts in the header (28 Dec 2026). Kept only: Details section. Gone: Icon row, One line, Strip, Tiles, Columns, Big numbers, Label rows, Two columns, Value first, Labels in line, Divided, Ruled rows, Rows in a box, First one bigger, and the header layouts Facts on the edge and Floating facts.
   - Drawer and page header (28 Dec 2026). Kept only: header models Title, Two boxes, Start to end, One box, Two calendars; header colors Blue, Geek blue, Grey, Orange; title colors Blue, Geek blue; row colors White, Soft blue, Blue, Soft grey, Grey; outer padding 16, 20, 24, 32. Gone: every other header model (Sentence, Slim, When and who, Calendar tile, Initials, Three boxes, Three columns, Text lines, Rows with icons, Line above), backgrounds Two colors and Light two colors, title buttons Below the title and Below full width, outer padding 8 and 12.
   - Listing table, 28 Dec 2026: ready-made looks Soft card, Sky, Sky frozen, Inset; columns O2, O8, P1, P5, P10; radius 0, 4, 8; frame Grey plate. (Soft, Sky and Inset stay as looks of tables inside a drawer or page.)
   - Trips drawer and page, 28 Dec 2026: headlines From and to, Next run; orders Route first, Coming up first; Schedule card 6 and Text; Driver cards 2, 4 and 6; "Show more" at the end of the drawer.
   - Trip drawer options Route (Journey, Stop line, First and last, One line, Code only) and Coming up (Rows, One line), 24 Dec 2026. The drawer keeps Stop list and Columns, without a choice.
   - Trip drawer schedules (24 Dec 2026): Driver rows, Day blocks, Avatar dots, Cycle grid, This week, Next runs, Today and next, Next run 1 to 4, Day ranges, Week bar, Driver table. Removed from the drawer only; the Trip details page still has them.
   - Failed the UX audit (23 Dec 2026): Trips headlines Big time and Day bar; Trips schedules Timeline, Day list, Day letters, Coverage, Periods; problems By the schedule; key facts Icon strip and Icon cards; header Corner glow. Reasons: TRIPS_KNOWLEDGE "UX audit".
   - Table looks: Navy (dark header), Spreadsheet (grid lines), Plate (grey backplate), Ghost (no frame, dark line, dashed rows), Focus (no lines, compact), Brand (solid blue header, zebra), Floating rows (each row a card), S1 (square corners), S5 (no frame, capital-letter labels).
   - Table layouts: T1 to T5 (Figma refined, compact, attention groups, two-line, pinned + column picker), X2 split with preview, X3 board, X4 week coverage, X5 command centre, O1, O3 to O7, O9, O10, P2, P3 inbox rows, P4 card grid, P6 to P9.
   - Trip drawers and detail pages: P1 to P5, F3 two column, Checklist, Calendar, Summary, Overview, Timeline (the early page design, not A2 or E3).
   - Details pages P6 to P10 (23 Dec 2026). Their drawers stay; with one of them picked, the page shows the mix.
   - Details the user rejected: red tinted box with a thick left border, table headers on two lines, long tooltips, tooltips with a timer, a tooltip on the table switcher, changed Figma labels.

9. **Chips stay as they are** (23 Dec 2026: "chip itu tetap harus menggunakan apa yang sekarang, tidak boleh ada penggantian chip component dalam hal visualnya"). In every drawer and page style the status chip is the module's current Tag component (`TripTag`, `StatusTag`, `ContractStatusTag`). A style may never swap it for a pill, dot or solid label, and key facts are not drawn as chips.

10. **Declutter by the data, not by the look** (23 Dec 2026: "kamu harus lebih cerdas lagi dalam memilah data"). Before styling, write rules per record: what is shown now, what only when it matters, what is said once, what lives on the page. Keep them in one `view.ts` the looks read from. Examples: "12 days left" only near the end; a driver who covers every day is not repeated per day; empty weeks become one line; empty fields are named in one line.

11. **The details page has its own layout** (23 Dec 2026: "detail masih jelek"). Never the drawer stretched wide. Main area for the work, an info column or grid for look-ups.

12. **One style for drawer and page; the drawer leads** (23 Dec 2026: "drawer dan detail page tidak sync … acuannya bisa dari drawer, misal drawer calm nanti di detail ada calm v1, calm v2"). Header colour, facts, problems, section look, titles, radius and spacing are stored once and shared. The page only adds an arrangement: "Calm v1" to "Calm v6". Never give the page its own list of style names. Use `linkPage` in `src/components/detailmix/engine.ts` for every module.

13. **Design for the worst case before showing anything** (23 Dec 2026, on a two-line title whose chip floated against the Actions button: "kamu harus memikirkan worstcase juga dong, kan kamu head of design"). Every option is built and looked at with the hardest data, not only the sample on screen:
    - a title of two or three lines, and one long word without spaces; long customer, stop, vehicle and driver names;
    - all chips and all buttons at once (To Review plus Set as Reviewed); nothing filled in; many items; overnight times; no end date;
    - 1440, 1280, 1024 and 768 px wide.
    - a section button with icon and text, with text only, and with the icon only (29 Dec 2026): build it with `SecAct`;
    A chip follows the last word of the title and never floats beside it; buttons are never pushed out, overlapped or touched; a time never breaks over two lines; a layout too narrow for long text falls back to a wider one. Check that the long data really reached the screen before trusting a pass.

14. **The same styles in every module** (23 Dec 2026: "misal ada calm ya di semua itu wajib ada calm juga jadi tidak beda beda"). Names and finish come from `src/components/detailmix/styles.ts`; a module fills in its content only. Compare the modules side by side.

15. **Mix-and-match options come from the UX audit** (23 Dec 2026: "option mix and match itu harus didasarkan ux audit juga"). In this order:
    - audit the current design: the user's questions, where each answer is, what is missing, repeated, cut off or hidden;
    - each content option answers one of those problems; write the answer in the module's `audit.ts`, which the Design panel shows;
    - measure every option: is the answer there, how far down, is anything lost or said twice;
    - the UAT original (`style=uat`, called Default until 24 Dec 2026) stays the same as UAT (user, 23 Dec 2026: "Biarkan sama UAT"); audit it, do not change it;
    - remove or fix what fails. Colour, radius and spacing are look only and never count as a solution.
16. **Design for missing data and offer more than one shape** (23 Dec 2026: "ada data yang belum di input dan by default route juga tidak selalu ada"; "kamu terlalu menonjolkan bentuk calendar"). Count empty fields in the real list first; every optional section needs a variant without it; a missing value leaves no empty box, it is named once on one line. A family of options holds a card and a minimal shape, not only one idea in other clothes. The details section the product team approved stays available as style Classic.
17. **Theme for all, content per module** (23 Dec 2026: "begitu theme di apply maka akan ter apply ke semua, kalau customize itu ya specific per module"). Header model, background, layout and finish are theme (`detailmix/theme.ts`); anything that names the module's data is content (the module's `mix.ts`). Never store a look per module.

<!-- More rules from the user go here, numbered, with date and quote. -->

## Steps, in this order

1. **Data inventory.** From the code (data types, mock data, the current screen) and Figma, list every piece of information on the screen today:
   - its exact current label (labels are not renamed unless the user asks);
   - where it comes from: stored field, or derived (computed);
   - its type and possible values, empty value, edge cases (none, many, expired, removed, future-dated);
   - how it relates to other data (a trip has several schedules; a schedule has drivers; a future edit changes a field).
2. **Users and tasks.** Who opens this screen, what question they come with, what decision they make, how often. Use what the user, tickets or knowledge notes say; when unknown, **ask the user** instead of assuming. Also state the purpose of each surface (for example drawer = quick check from the listing, page = full understanding and changes).
3. **Problems in the current design, with evidence.** What is hard to find, duplicated, split from what it belongs to, hidden behind a click, or given the wrong weight. Point to the exact place.
4. **Priority map.** Group the information by the user's questions and rank it: primary (seen every time), secondary (often), reference (audit, rarely). Note what is derived and why it helps.
5. **Discuss and agree.** Present steps 1 to 4 to the user as an information map (in Bahasa Indonesia, plain words). Wait for agreement or corrections. Do not build options before this.
6. **Only then structure and layout**, one structure per agreed idea, each traceable to the map ("this section answers question X"). Variations differ in structure or emphasis for a reason, not in decoration.
7. **Build and verify** with complete, realistic data, every state from step 1, page and drawer both when the screen has both; check that no fact was lost and labels are unchanged; look at the result before reporting.

## Standing rules already learned (see LESSONS_LEARNED.md)
- Keep the existing flow (tabs, sections, where actions live) unless the user asks to change it.
- Keep Figma or production labels word for word; product-team designs keep their own labels.
- Clean means: no boxes in boxes, no big tinted banners, no duplicated data, one type scale, aligned grid.
- Never remove design options until the user names the one to keep; a vague answer is not a pick.
- Storybook is for components; whole screens live in the app.
- While the user presents, work in the staging copy (HANDOFF "Staging copy").
