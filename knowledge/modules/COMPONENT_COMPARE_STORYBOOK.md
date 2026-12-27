# Component Compare in Storybook

Source: Figma file **Screen Compare** `EVqdri0sSnM2610T4reZYM`, page **🧩 Component Compare** `290:2`: 54 screenshots (frames `293:2` to `293:56`) of the same kind of component taken from different production modules (Employees, Customer, Fleet, Trips, Route Point Manager), gathered to spot inconsistencies. The notes on that page are not part of the brief.

User, 22 Dec 2026: "untuk yang component buatkan storybook saja … kerjakan di vibe code kita dan kerjakan secara paralel".

## Setup
- Storybook 8 (`@storybook/react-vite`), config in `.storybook/`; `npm run storybook` serves http://localhost:6006. Telemetry is off.
- The AntD theme moved to `src/theme.ts` and is used by both the app (`main.tsx`) and Storybook, so stories look like the app.
- Reference images: `docs/component-compare/*@2x.png` (2x renders of each frame), served in Storybook at `/compare/<file>`. Each story shows its reference under Docs.
- Each story wraps its output in `[data-compare-root]` at the CSS size of the screenshot (half the image size).

## Groups (built in parallel, one folder each under `src/stories/`)
| Folder | Screenshots |
|---|---|
| `01-pickers-dropdowns` | 01, 01b, 02, 03 (date, month, time pickers; six dropdowns) |
| `02-inputs-uploads` | 04 to 09 (radio, text inputs, textareas, add rows, add more, uploads) |
| `03-states-buttons-tabs` | 10, 11, 20, 23 (errors, toasts, disabled hint, buttons, tabs) |
| `04-listing` | 12 to 15, 21, 22 (highlight cards, tables, toolbars, search, actions menu, tags, hover card) |
| `05-drawers-modals` | 16 to 19 (details drawer, form drawer, confirmation modal, route point page with map) |

Each module's own look is kept, since the differences are what the page is for.

## Result (22 Dec 2026)
55 stories (one per image; group 01 holds 11), all render without errors, `tsc` clean. Side-by-side checks (reference, render, overlay) are within about 1 to 2 CSS px.

Findings that shaped the build:
- **Font:** groups 01, 03, 04 and 05 match Helvetica Neue / Helvetica and pin it per story; group 02 matches the theme's system font (switching it to Helvetica made it worse). The app theme is unchanged.
- **Shown at 100% (user, 22 Dec 2026: "Ukuran asli 100%").** Many screenshots were captured with the browser zoomed out (about 83% to 98%). Every story now renders at real AntD size (14px text, 32px controls, no CSS zoom); positions measured on the screenshot are divided by its capture scale, and the story root is the image size divided by that scale. Each rescaled story says "Shown at 100%; the reference was captured at about NN%" in Docs.
- **Per-module differences kept as found:** e.g. Fleet header background #f0f1f3 vs Employees #f2f2f2, header weight 700, borderless tags at about 13.5 px in Fleet, button text 12 to 13 px in Employees / Customer / Trips, labels 12 px above the control in Fleet error forms.
- `src/index.css` adds a header divider and `nowrap` on sorters; the listing stories switch both off inside their own root.
- **Guessed content** where a screenshot crops a neighbouring field (only a sliver visible): "Residency Status", "Race", "Registration", "Road Tax Expiry Date", "WP Transport", "Customer", "Cancel". Mouse pointers and text carets are not drawn.
- The Route Point map (19) is a static drawing that imitates the Google map; it is not live.
- Reference image links use `encodeURI` (the `@` must stay unencoded for Storybook's static server). Story titles must be string literals or the shared index breaks.
- Real module differences kept at 100% (measured after correcting for scale): Fleet and Employees fixed table row heights and 700-weight headers; borderless status tags about 13.6px; Employees table text 13px; toolbar control text about 13.3px; 12–13px button text in Trips, Employees drawer and Fleet header; form label 12px above the control in Fleet, Customer and Employees; pill tab items 29–30px (the app's PillTabs gives 26px); Employees drawer values 13.5px.

## Whole components, not crops (22 Dec 2026)
User: "kenapa pada terpotong gitu di storybook nya". Stories first copied each screenshot crop (fixed size, overflow hidden, slivers of neighbouring fields, half-open panels, page bits behind drawers, guessed labels). All 55 stories now show the component whole: root sized to content with 20 px padding, no overflow hidden, open panels and menus complete, drawers and modals full height on a neutral canvas, crop leftovers and invented labels removed. 100% size and module differences unchanged. Docs keep the reference with a note that the screenshot is a crop. Checked: no element outside its root (the time picker's own scrolling list aside), no horizontal scroll at 1440, no page errors.
Open for the user: Fleet table pagination is borrowed from the Employees screenshot (no Fleet screenshot shows it); the required star on Employees "Date of Birth" and "Gender" is assumed.

## One entry per component (22 Dec 2026)
User: "kalau memang component function nya sama jadikan satu saja". The 55 per-screenshot stories are now 20 entries under "Components/" (src/stories/components/*.stories.tsx, helpers in parts/), each with one variant per module (named "Module (state)") and an "All variants" story where there is more than one. Every variant renders pixel-identical to its old story (checked by the three agents that merged them). Entries: About, Actions menu, Confirmation modal, Date picker (incl. month), Disabled field with hint, Drawer, Error toast, Field error, Form with map, Highlight card (incl. hover), Listing table, Listing toolbar, Page header buttons, Page tabs, Radio group, Repeatable rows, Select, Text input, Textarea with count, Time picker, Upload. Sidebar sorted alphabetically with About first. The old folders 01- to 05- are gone.
