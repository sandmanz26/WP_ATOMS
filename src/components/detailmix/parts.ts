// The parts a mix is made of and that every module shares. Which of them are theme is decided in ./theme.

import type { CSSProperties } from 'react'
import { ANT_LIGHT_NAMES, ANT_NAMES, shadesOf } from '@/antPalette'

export type Parts = Record<string, { label: string; options: Record<string, string>; /** Ticks instead of one choice; an option is the letters of what is ticked. */ checks?: Record<string, string> }>
export type MixOf<P extends Parts> = { [K in keyof P]: `${keyof P[K]['options'] & (string | number)}` }

/** Colour of the header background: any light step of Ant Design's palettes (user, 31 Dec 2026: "warna ini juga sama, ambil
 *  dari ant design system"). Light only: text, links and status chips keep their own colours on it, and a dark header is a
 *  look the user removed. The other shades follow from it, `shadesOf`. */
export const TONE = { label: 'Color', options: ANT_LIGHT_NAMES } as const
/** Until 31 Dec 2026 these colours had short names; links and saved designs keep opening them. */
export const NAMED: Record<string, Record<string, string>> = {
  tone: { blue: 'blue-1', geekblue: 'geekblue-1', orange: 'orange-1', grey: 'gray-4' },
  ink: { blue: 'blue-8', navy: 'geekblue-9' },
  rowhue: { white: 'gray-1', softblue: 'geekblue-1', softgrey: 'gray-2', blue: 'blue-1', grey: 'gray-4' },
}
const PAIR: Record<string, string> = { grey: 'gray-8', blue: 'blue-8', navy: 'geekblue-8', black: 'colorText', dark: 'gray-9' }
/** "Label and value" was one list of pairs, `grey-blue`; now two choices. */
export const pairOf = (v: string) => { const [l, o] = v.split('-'); return { labInk: PAIR[l] ?? 'auto', valInk: PAIR[o] ?? 'auto' } }
/** Names from before they were Ant Design's palettes (24 Dec 2026), for older links. */
/** Colours the user took out (28 Dec 2026) and older names: links and saved designs get the nearest one that is left. */
export const OLD_TONES: Record<string, string> = { sky: 'blue', teal: 'blue', cyan: 'blue', green: 'blue', lime: 'blue', lilac: 'geekblue', indigo: 'geekblue', purple: 'geekblue', magenta: 'geekblue', sand: 'orange', gold: 'orange', peach: 'orange', volcano: 'orange', stone: 'grey' }
/** Colour below the header, and the type (user, 23 Dec 2026: "variasi color harusnya kamu pertimbangkan juga, variasi
 *  typografi juga harusnya ada"). The colour is the header's, or its second colour. Status chips, links, warnings and
 *  buttons never follow: their colour means something. Styled in look.css. */
export const LOOK_MORE = {
  paint: { label: 'Content color', options: { plain: 'Neutral', accent: 'Schedule and icons', fills: 'Soft fills', heads: 'Title bars', labels: 'Labels', values: 'Values', sheet: 'Whole background', duo: 'Two colors', all: 'All together' } },
  type: { label: 'Typography', options: { standard: 'Standard', small: 'Smaller', large: 'Larger', light: 'Light', strong: 'Strong', titles: 'Big titles', values: 'Big values', labels: 'Bold labels', caps: 'Capital labels' } },
  /** Fonts that come with the computer, so nothing is loaded. */
  font: { label: 'Font', options: { helvetica: 'Helvetica', system: 'System', humanist: 'Humanist', verdana: 'Verdana', trebuchet: 'Trebuchet', serif: 'Serif titles' } },
} as const
/** The style parts every drawer and page shares, so they look the same in each module. */
export const STYLE = {
  surface: { label: 'Sections', options: { cards: 'Cards', outline: 'Outline', soft: 'gray-3 fill', lines: 'Lines', space: 'Space only', wide: 'Wide space', rule: 'Edge to edge line', gap: 'gray-4 gap', trail: 'Line beside title' } },
  titles: { label: 'Titles', options: { bold: 'Bold', quiet: 'Quiet', icon: 'With icon' } },
  radius: { label: 'Section radius', options: { 0: '0', 8: '8', 12: '12', 16: '16' } },
  density: { label: 'Spacing', options: { compact: 'Compact', medium: 'Medium', roomy: 'Roomy' } },
  /** Space between the content and the edge of the drawer or page (23 Dec 2026: 32 px was "terlalu besar"). */
  gutter: { label: 'Outer padding', options: { 16: '16', 20: '20', 24: '24', 32: '32' } },
  tone: TONE,
  ink: { label: 'Title color', options: ANT_NAMES },
  inkat: { label: 'Color on', options: { head: 'Main title', all: 'Section titles too' } },
  ...LOOK_MORE,
} as const
export const BAND = { label: 'Background', options: { white: 'White', tint: 'Light', deep: 'Deeper', fade: 'Fade down', side: 'Fade right',
  // Light gradients, from step 1 of the palette (user, 24 Dec 2026: "light gradient ditambahkan").
  lfade: 'Light fade down', lside: 'Light fade right', lcorner: 'Light from the corner', card: 'Inset card' } } as const
/** Always the details section (user, 28 Dec 2026: "biarkan hanya ada detail section saja"). It keeps its place in the address. */
export const FACTS = { label: 'Key facts', options: { details: 'Details section' } } as const
export const PROBLEMS = { label: 'Problems', options: { list: 'List on top', line: 'One line', close: 'Can be closed', none: 'Off' } } as const
/** "List on top", with or without a close button. */
export const onTop = (problems: string) => problems === 'list' || problems === 'close'
/** Details page: sections in tabs (user, 23 Dec 2026: "di detail trip dulu ada tab ... harusnya itu masuk di customize"). */
export const TABS = { label: 'Tabs', options: { none: 'No tabs', line: 'Underline', pills: 'Pills', card: 'Folders', bar: 'Full width', side: 'On the left' } } as const
/** How the details section (key facts "Details section") sets out its label and value pairs. Two columns in a drawer
 *  (user, 23 Dec 2026: "konsep detail 2 column itu ada di banyak, tolong berikan beberapa varian"). Lines is the original. */
export const DETAIL = { label: 'Detail look', options: { lines: 'Lines', clean: 'No lines', side: 'Label on the left', middle: 'Line in the middle', cells: 'Soft cells', boxed: 'Table cells', value: 'Value first', three: 'Three columns' } } as const
/** Below the header: a row of its own with the three facts that matter most (user, 23 Dec 2026, from the product team's
 *  Trip drawer). Each module says which three, `takeUnder` in blocks.tsx takes them out of the header and the details. */
export const UNDER = { label: 'Below header', options: { none: 'None', strip: 'Strip', cards: 'Cards', float: 'Floating card', icons: 'With icons', center: 'Centered', value: 'Value first', line: 'One line', lead: 'First one bigger' } } as const
/** Colour of that row, for the row alone (user, 24 Dec 2026: "secara global dibawah header itu juga butuh variasi color",
 *  then "saya pilih white strip tapi tidak bisa pilih color pun juga white tidak ada"). The shape above never carries a
 *  colour: this is the only place that decides it, and the fill below says how it is used. */
/* White first: grey beside the grey sheet runs into it (user, 24 Dec 2026). */
export const ROW_HUE = { label: 'Row color', options: ANT_LIGHT_NAMES } as const
/** Lines between the items of the strip (user, 28 Dec 2026: with full lines people think the row scrolls sideways). */
/** The small text of an item in the row below the header: "Ends in 4 months", "3 hr 6 min", "Per Trip" (user, 29 Dec 2026:
 *  "view option juga show keterangan", "bisa jadi 1 line"). */
export const ROW_NOTE = { label: 'Row small text', options: { label: 'Beside the label', value: 'Beside the value', below: 'Below the value', now: 'Only when urgent', hide: 'Hidden' } } as const
export const ROW_LINES = { label: 'Row lines', options: { full: 'Full height', short: 'Short', dash: 'Short, dashed', dots: 'Dots', none: 'No lines', box: 'Closed box', split: 'Closed box, full lines' } } as const
/** One flat colour each, so "Row fill" does not count. */
export const ROW_TONE = { label: 'Row fill', options: { light: 'Light', deep: 'Deeper', strong: 'Strong', second: 'Second color', fade: 'Fade right', down: 'Fade down', blend: 'Two colors', alt: 'Every other box', each: 'Each box another', values: 'Colored values', labels: 'Colored labels', first: 'First box colored' } } as const
/** The row's attributes; detailmix.css reads them. "Light" is the colour itself and leaves the text and small icons as they are. */
const rowPaint = ({ rowhue, rowtone }: { rowhue: string; rowtone: string }) => (rowtone === 'light'
  ? { 'data-row': 'flat', 'data-edge': ['gray-1', 'gray-2', 'geekblue-1'].includes(rowhue) ? undefined : '', 'data-white': rowhue === 'gray-1' ? '' : undefined }
  : { 'data-row': rowtone, 'data-tone': rowhue.startsWith('gray') ? 'grey' : 'color' })
/** Goes on the element of `rowAttrs`, as style. A flat row has no shades of its own: its icons take the header's. */
export const rowVars = ({ rowhue, rowtone }: { rowhue: string; rowtone: string }): CSSProperties => { const v = shadesOf(rowhue); return rowtone === 'light' ? { '--rb': v['--t1'], '--re': v['--t2'] } as CSSProperties : v as CSSProperties }
export const rowAttrs = (m: { rowhue: string; rowtone: string; rowline: string }) => ({ ...rowPaint(m), 'data-lines': m.rowline })
/** The row shows the header's colour, in its small icons. */
export const rowTakesTone = (m: { rowhue: string; rowtone: string; under: string }) => m.under === 'icons' && m.rowtone === 'light'
/** Where the header's buttons stand and how they look, and where the status chips stand (user, 24 Dec 2026: "terutama
 *  untuk action nya ... long name action nya terhambat"). See ./acts.tsx. */
export const ACTS_AT = { label: 'Buttons', options: { beside: 'Beside the title', bar: 'In the top bar', foot: 'Bottom of the drawer' } } as const
export const ACTS_AS = { label: 'Buttons as', options: { all: 'All buttons', menu: 'Edit and menu', join: 'Joined', one: 'One button', icons: 'Icons', small: 'Small' } } as const
export const CHIPS_AT = { label: 'Status chips', options: { after: 'After the title', own: 'Below the title', above: 'Above the title' } } as const
/** The way back and the breadcrumb of every page, chosen in ../layout/globalMix. Drawn by ../layout/PageNav; a drawer has its own link row. */
export const NAV = { label: 'Breadcrumb and back', options: { bar: 'In the navbar', chev: 'Navbar, with home', path: 'Navbar, with menu group', name: 'Navbar, with the name', button: 'Navbar, back button only', title: 'In front of the title', acts: 'Back beside the buttons', arrow: 'Arrow beside the title', head: 'Above the title', row: 'Row of its own, as UAT' } } as const
/** Drawn by the page's own header; the others stand in the top bar. */
export const NAV_IN_HEAD: string[] = ['title', 'acts', 'arrow', 'head']
/** Colour names are Ant Design's own, here and in every other part (user, 31 Dec 2026: "kan di ant design system sudah ada
 *  color naming nya"): palette and step, `colorText` for its main text, only the palette where a choice uses several steps. */
/** Colours of a field: label, then value (user, 28 Dec 2026). One choice for both, so the two are never the same colour. */
/** Only for older links; `labInk` and `valInk` took its place. */
export const FIELD_INK = { label: 'Label and value', options: { auto: 'As content color', 'grey-blue': 'gray-8, blue-8', 'grey-navy': 'gray-8, geekblue-8', 'blue-black': 'blue-8, colorText', 'blue-dark': 'blue-8, gray-9', 'navy-black': 'geekblue-8, colorText', 'navy-dark': 'geekblue-8, gray-9', 'blue-grey': 'blue-8, gray-8', 'navy-grey': 'geekblue-8, gray-8', 'black-dark': 'colorText, gray-9', 'black-grey': 'colorText, gray-8', 'black-blue': 'colorText, blue-8', 'black-navy': 'colorText, geekblue-8' } } as const
/** Drawer and page: what stays in view after the header has scrolled away, see ./pin. */
export const KEEP = { label: 'Header stays', options: { none: 'Nothing', title: 'Title and buttons', facts: 'Title and key facts', links: 'Title and section links', tabs: 'Section links only', full: 'Whole header' } } as const
/** Drawer: "See full details" and the close cross, see ./ways. They stay in reach while scrolling, whatever `KEEP` says. */
export const WAYS = { label: 'Full details and close', options: { link: 'Link left, cross right', icons: 'Icons on the right', title: 'Icons in the title row', text: 'Text with arrow', outline: 'Outlined buttons', bottom: 'Button at the bottom',
  // User, 28 Dec 2026: "berikan lebih banyak lagi variasi terkait see full detail ini".
  left: 'Icon left, cross right', tint: 'blue-2 button', strip: 'Bar across the top', name: 'Click the title', under: 'Link below the title', end: 'Link after the last section', menu: 'In the actions menu',
  joined: 'One group with the action buttons', beside: 'Full details beside the actions', same: 'Same buttons as the actions' } } as const
/** One of the two alone (user, 29 Dec 2026: "variant hanya salah satu saja yang mau di show"). */
export const WAYS_SHOW = { label: 'Full details and close, show', options: { both: 'Both', full: 'Only full details', close: 'Only close' } } as const
/** Tables inside a drawer or details page, see tableLook.ts. Shows only where a section is a table. */
export const TABLE = { label: 'Table style', options: { lines: 'Lines', main: 'Same as main table', sky: 'Sky', soft: 'Soft card', inset: 'Inset', tone: 'Header color', bar: 'Color bar', grey: 'gray-2 header', box: 'Outline', key: 'First column bold' } } as const
/** The corners of those tables, apart from the sections around them and from the main table (user, 29 Dec 2026: with the same
 *  radius inside and outside "akan sedikit membingungkan"). */
export const TABLE_RADIUS = { label: 'Table radius, inside', options: { style: 'As the table style', half: 'Half of the section', r0: '0', r4: '4', r8: '8', r12: '12', r16: '16' } } as const
/** A table without room for its columns, see ./AllCols.tsx. */
/** Columns that stay while a table scrolls sideways (user, 30 Dec 2026), see ./allcols.css. The listings have the same in their panel. */
export const TABLE_FIX = { label: 'Fixed columns in tables', options: { none: 'None', first: 'First column', last: 'Last column', ends: 'First and last column' } } as const
/** The line below the title: contract title, driver, category (user, 30 Dec 2026: "harus ada varian apakah mau menampilkan
 *  subtitle tidak dibawah status"). Hidden, the module says the same fact in a section; reasons under a status are not part of it. */
export const SUBTITLE = { label: 'Subtitle in header', options: { show: 'Shown', hide: 'Hidden' } } as const
/** The line at the bottom of a drawer that names what only the details page has (user, 30 Dec 2026: "ini harusnya ada variant hide juga"). */
export const ALSO = { label: 'Also on the details page', options: { show: 'Text', hide: 'Hidden', links: 'Links to the page', chips: 'Tags', list: 'List', cols: 'List in two columns', card: 'In a card', count: 'Number, names on click', button: 'Button to the page' } } as const
export const TABLE_COLS = { label: 'Columns in tables', options: { fit: 'Combined to fit', all: 'All columns, scroll sideways' } } as const
/** Space per element in px, on every drawer and page (user, 24 Dec 2026: "tambahkan option spacing per element berlaku
 *  global"). Not set, "Spacing" decides. See ./spacing.css. The keys start with x: a browser
 *  puts keys that are numbers first, before `auto`. */
export const SPACE = {
  sec: { label: 'Between sections', options: { auto: 'As Spacing', x8: '8', x12: '12', x16: '16', x24: '24', x32: '32' } },
  pad: { label: 'Inside a section', options: { auto: 'As Spacing', x12: '12', x16: '16', x20: '20', x24: '24', x32: '32' } },
  head: { label: 'Below a title', options: { auto: 'As Spacing', x4: '4', x8: '8', x12: '12', x16: '16', x24: '24' } },
  rows: { label: 'Between items', options: { auto: 'As Spacing', x8: '8', x12: '12', x16: '16', x20: '20', x24: '24', x32: '32' } },
  label: { label: 'Label to value', options: { auto: 'As Spacing', x0: '0', x2: '2', x4: '4', x8: '8' } },
} as const
/** The short sections at the end of a drawer (coming up, route, notes, additional information), apart from the layout above them (user, 24 Dec 2026:
 *  "saya mau bisa membuat terpisah untuk bottom area"). */
/** Sections without a box and with clear room between them (user, 24 Dec 2026: "saya mau format begini tapi ada semacam
 *  spacing antar section"). Drawn as "Space only" plus `data-split`, see spacing.css. */
export const SPLITS: readonly string[] = ['wide', 'rule', 'gap', 'trail']
/** Sections without a box: a radius of 0 suits them. */
export const flat = (surface: string) => surface === 'lines' || surface === 'space' || SPLITS.includes(surface)

export const BOTTOM = { label: 'Bottom sections', options: { auto: 'As the layout', two: '2 columns', one: '1 column' } } as const
export const DRAWER_LAYOUT = { label: 'Layout', options: { stack: 'Stacked', rail: 'Titles on left', bento: 'Side by side', group: 'Grouped list' } } as const
export const PAGE_LAYOUT = { label: 'Page layout', options: { side: 'Info on right', left: 'Info on left', bento: 'Bento grid', halves: 'Two halves', sheet: 'Titles on left' } } as const
/** The models drawn by blocks `Model`, the same way in every module. */
export const MODELS = { banner: 'One box', tiles: 'Two calendars' } as const
/** The model of the header. "Title" leaves the line under the title to the module (its own Headline). The user kept these
 *  five (28 Dec 2026). */
export const HEAD = { label: 'Header model', options: { title: 'Title', pair: 'Two boxes', track: 'Start to end', ...MODELS } } as const
/** The models taken out, and what a link or saved design that names one shows now. */
export const OLD_HEADS: Record<string, keyof typeof HEAD.options> = { sentence: 'title', slim: 'title', initials: 'title', text: 'title', rows: 'title', above: 'title', duo: 'pair', leaf: 'tiles', three: 'banner', trio: 'banner' }
/** The same as headlines of a module, for `removed` in defineMix. */
export const OLD_HEADLINES: string[] = [...Object.keys(OLD_HEADS), 'customer', 'party']
/** How title and key facts sit in the page header (23 Dec 2026: "perlu lebih banyak variasi lagi"). */
/** Every section as a tab that stays in view; a click scrolls to it, as in UAT (user, 28 Dec 2026: "incident harusnya punya yang
 *  scrolling juga", then for every details page: "kenapa fitur scroll tidak muncul"). Drawn by ./blocks `Shell`. */
export const PAGE_JUMP = { label: 'Tabs that scroll', options: { none: 'None', line: 'Underline', pills: 'Pills', card: 'Folders', bar: 'Full width' } } as const
/** Where sections stand side by side, see ./stick. */
export const PAGE_STICK = { label: 'Side stays', options: { none: 'Nothing', left: 'Left side', right: 'Right side', both: 'Both sides' } } as const
/** "Additional Information": who created and last changed the record, see ./Record.tsx. */
export const REC = { label: 'Additional Information', options: { fields: 'Four fields', name: 'Name, then date', date: 'Date, then name', person: 'With initials', rows: 'One row each', line: 'One line of text',
  table: 'Table', latest: 'Latest first', dots: 'Dots on a line', sentence: 'Sentence', boxes: 'Soft boxes', ago: 'Time ago first', avatars: 'Initials on one line', people: 'By person',
  side: 'Two columns, as Basic Information', duo: 'Updated beside created', pair: 'Updated beside created, name first', four: 'Four in a row' } } as const
/** "17 days ago" beside the dates of Additional Information (user, 29 Dec 2026: "tidak perlu ada count day nya"). */
export const REC_AGO = { label: 'Time ago in Additional Information', options: { show: 'Shown', hide: 'Hidden' } } as const
/** Looks that say it; the others never do. */
export const REC_WITH_AGO: string[] = ['fields', 'name', 'pair', 'latest', 'dots', 'sentence', 'ago', 'people']
/** The title row of a section, on every drawer and page (28 Dec 2026), see ./secacts.tsx. As now: a button beside the title, or
 *  at the end of the content where a section has it there. */
export const SEC_AT = { label: 'Section button', options: { now: 'As now', right: 'Right of the title row', after: 'Right after the title', below: 'Below the title', foot: 'Bottom left', full: 'Bottom, full width' } } as const
export const SEC_AS = { label: 'Section button as', options: { now: 'As now', primary: 'Primary', outline: 'Outlined', soft: 'Soft fill', text: 'Text link', small: 'Small', icon: 'Icon only' } } as const
/** The icon of a section button (user, 29 Dec 2026: "bagaimana kalau button di section itu hanya ada text saja tanpa ada icon"). */
export const SEC_ICON = { label: 'Section button icon', options: { now: 'As now', none: 'Text only', all: 'Icon and text' } } as const
export const SEC_INFO = { label: 'Status and text', options: { right: 'On the right', after: 'After the title', split: 'Status after title, text right', below: 'Below the title', foot: 'Text below the content' } } as const
/** A tinted row is "Content color: Title bars", a line beside the title is "Sections: Line beside title". */
export const SEC_HEAD = { label: 'Section title row', options: { plain: 'As now', line: 'Line below', out: 'Above the box' } } as const
/** Input fields of every create and edit form and dialog in the theme (28 Dec 2026), see ../formmix. */
export const FIELD = { label: 'Input fields', options: { outline: 'Outline', filled: 'Filled', underlined: 'Underline' } } as const
export const FIELD_SIZE = { label: 'Input size', options: { small: 'Small', middle: 'Medium', large: 'Large' } } as const
/** Where the bar that stays while scrolling starts and ends (user, 30 Dec 2026: "title nampak tidak se garis dengan container
 *  yang tertutup"). "As now" is the outer edge of the boxes. Drawn in ./pin. */
export const KEEP_PAD = { label: 'Side space while scrolling', options: { now: 'As the boxes', text: 'As the text in the boxes', head: 'As the header', card: 'Card, as wide as the boxes', x24: '24', x32: '32', x40: '40' } } as const
export const PAGE_TOP = { label: 'Header layout', options: { below: 'Below the title', beside: 'Beside the title', cards: 'Two cards', slim: 'One line' } } as const
export const EXTRAS = { label: 'Extra details', options: { page: 'On the page', expand: 'Show more' } } as const
/** Font size of the titles, in px (user, 30 Dec 2026: "tambahkan variant header font size ya berlaku global"), see ./titlesize.css. */
export const TITLE_SIZE = { label: 'Header font size', options: { now: 'As now', 16: '16', 18: '18', 20: '20', 24: '24', 28: '28', 32: '32' } } as const
export const SEC_SIZE = { label: 'Section title font size', options: { now: 'As now', 12: '12', 14: '14', 16: '16', 18: '18', 20: '20', 24: '24' } } as const
/** Long tables in a drawer or page, see ./rows.tsx. */
export const TABLE_PAGE = { label: 'Pages in tables', options: { more: 'Show more button', load: 'Load more', all: 'All rows', inside: 'Inside the table', right: 'On the right', center: 'Centered', simple: 'Previous and next', pick: 'Page and size picker', jump: 'With go to page' } } as const
/** Per section, each module's own content; see ./PerRow. */
export const PER_ROW = { label: 'Fields per row', options: { auto: 'Automatic', '1': '1', '2': '2', '3': '3', '4': '4' } } as const
/** Colour of the labels and of the values, each from the whole palette. */
export const LABEL_INK = { label: 'Label color', options: { auto: 'As content color', ...ANT_NAMES } } as const
export const VALUE_INK = { label: 'Value color', options: { auto: 'As content color', ...ANT_NAMES } } as const
