// The parts a mix is made of and that every module shares. Which of them are theme is decided in ./theme.

export type Parts = Record<string, { label: string; options: Record<string, string> }>
export type MixOf<P extends Parts> = { [K in keyof P]: `${keyof P[K]['options'] & (string | number)}` }

/** Colour of the header background (user, 23 Dec 2026: "tambahkan lebih banyak untuk header untuk warna"). Light tones
 *  only: text, links and status chips keep their own colours on it. No red, which reads as an error; no dark header, a
 *  look the user removed from the tables. Values: detailmix.css, `data-tone`. */
export const TONE = { label: 'Color', options: { blue: 'Blue', geekblue: 'Geek blue', purple: 'Purple', magenta: 'Magenta', cyan: 'Cyan', green: 'Green', lime: 'Lime', gold: 'Gold', orange: 'Orange', volcano: 'Volcano', grey: 'Grey' } } as const
/** Names from before they were Ant Design's palettes (24 Dec 2026), for older links. */
export const OLD_TONES: Record<string, string> = { sky: 'cyan', teal: 'cyan', sand: 'gold', peach: 'orange', lilac: 'purple', indigo: 'geekblue', stone: 'grey' }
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
  surface: { label: 'Sections', options: { cards: 'Cards', outline: 'Outline', soft: 'Soft grey', lines: 'Lines', space: 'Space only', wide: 'Wide space', rule: 'Edge to edge line', gap: 'Grey gap', trail: 'Line beside title' } },
  titles: { label: 'Titles', options: { bold: 'Bold', quiet: 'Quiet', icon: 'With icon' } },
  radius: { label: 'Radius', options: { 0: '0', 8: '8', 12: '12', 16: '16' } },
  density: { label: 'Spacing', options: { compact: 'Compact', medium: 'Medium', roomy: 'Roomy' } },
  /** Space between the content and the edge of the drawer or page (23 Dec 2026: 32 px was "terlalu besar"). */
  gutter: { label: 'Outer padding', options: { 8: '8', 12: '12', 16: '16', 24: '24', 32: '32' } },
  tone: TONE,
  /** Colour of the title (user, 23 Dec 2026: "tambahkan juga variasi title color"). "As the header" is the dark version of
   *  the header's colour. All of them are 4.5:1 or better on every header colour. */
  ink: { label: 'Title color', options: { black: 'Black', match: 'As the header', blue: 'Blue', navy: 'Geek blue', teal: 'Cyan', green: 'Green', purple: 'Purple', plum: 'Magenta', brown: 'Orange', slate: 'Grey' } },
  inkat: { label: 'Color on', options: { head: 'Main title', all: 'Section titles too' } },
  ...LOOK_MORE,
} as const
export const BAND = { label: 'Background', options: { white: 'White', tint: 'Light', deep: 'Deeper', fade: 'Fade down', side: 'Fade right', duo: 'Two colors',
  // Light gradients, from step 1 of the palette (user, 24 Dec 2026: "light gradient ditambahkan").
  lfade: 'Light fade down', lside: 'Light fade right', lduo: 'Light two colors', lcorner: 'Light from the corner', card: 'Inset card' } } as const
export const FACTS = { label: 'Key facts', options: { icons: 'Icon row', line: 'One line', strip: 'Strip', tiles: 'Tiles', columns: 'Columns', big: 'Big numbers', table: 'Label rows', two: 'Two columns', under: 'Value first', inline: 'Labels in line', divided: 'Divided', ruled: 'Ruled rows', box: 'Rows in a box', lead: 'First one bigger', details: 'Details section' } } as const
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
export const ROW_HUE = { label: 'Row color', options: { same: 'As the header', white: 'White', ...TONE.options } } as const
export const ROW_TONE = { label: 'Row fill', options: { light: 'Light', deep: 'Deeper', strong: 'Strong', second: 'Second color', fade: 'Fade right', down: 'Fade down', blend: 'Two colors', alt: 'Every other box', each: 'Each box another', values: 'Colored values', labels: 'Colored labels', first: 'First box colored' } } as const
/** The row's attributes; detailmix.css reads them. White, and light grey, leave the text and small icons as they are. */
export const rowAttrs = ({ rowhue, rowtone }: { rowhue: string; rowtone: string }) => rowhue === 'white' ? { 'data-row': 'white' } : rowhue === 'grey' && rowtone === 'light' ? { 'data-row': 'grey' } : { 'data-row': rowtone, 'data-tone': rowhue === 'same' ? undefined : rowhue }
/** The row shows the header's colour: by itself, or in its small icons. */
export const rowTakesTone = (m: { rowhue: string; rowtone: string; under: string }) => m.rowhue === 'same' || (m.under === 'icons' && !rowAttrs(m)['data-tone'])
/** Where the header's buttons stand and how they look, and where the status chips stand (user, 24 Dec 2026: "terutama
 *  untuk action nya ... long name action nya terhambat"). See ./acts.tsx. */
export const ACTS_AT = { label: 'Buttons', options: { beside: 'Beside the title', bar: 'In the top bar', below: 'Below the title', wide: 'Below, full width', foot: 'Bottom of the drawer' } } as const
export const ACTS_AS = { label: 'Buttons as', options: { all: 'All buttons', menu: 'Edit and menu', join: 'Joined', one: 'One button', icons: 'Icons', small: 'Small' } } as const
export const CHIPS_AT = { label: 'Status chips', options: { after: 'After the title', own: 'Below the title', above: 'Above the title' } } as const
/** Details page: the way back and the breadcrumb. Drawn by ../layout/PageNav; a drawer has its own link row. */
export const NAV = { label: 'Breadcrumb and back', options: { bar: 'In the top bar', head: 'Above the title', arrow: 'Arrow beside the title', row: 'Row of its own, as UAT' } } as const
/** Drawer and page: what stays in view after the header has scrolled away, see ./pin. */
export const KEEP = { label: 'Header stays', options: { none: 'Nothing', title: 'Title and buttons', facts: 'Title and key facts', links: 'Title and section links', tabs: 'Section links only', full: 'Whole header' } } as const
/** Header models that already show those facts: they do not go with a row below the header. */
export const TELLS_ALL: string[] = ['sentence', 'slim', 'duo', 'three', 'trio', 'rows', 'text', 'above']
/** Tables inside a drawer or details page, see tableLook.ts. Shows only where a section is a table. */
export const TABLE = { label: 'Tables inside', options: { lines: 'Lines', main: 'Same as main table', sky: 'Sky', soft: 'Soft card', inset: 'Inset', tone: 'Header color', bar: 'Color bar', grey: 'Grey header', box: 'Outline', key: 'First column bold' } } as const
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
/** The models drawn by blocks `Model`, the same way in every module (user, 23 Dec 2026: "variasi header tambah lebih banyak lagi"). */
export const MODELS = { three: 'Three boxes', trio: 'Three columns', banner: 'One box', text: 'Text lines', tiles: 'Two calendar tiles', rows: 'Rows with icons', above: 'Line above' } as const
/** The model of the header. "Title" leaves the line under the title to the module (its own Headline). */
export const HEAD = { label: 'Header model', options: { title: 'Title', sentence: 'Sentence', slim: 'Slim', duo: 'When and who', pair: 'Two boxes', track: 'Start to end', leaf: 'Calendar tile', initials: 'Initials', ...MODELS } } as const
/** How title and key facts sit in the page header (23 Dec 2026: "perlu lebih banyak variasi lagi"). */
/** Where sections stand side by side, see ./stick. */
export const PAGE_STICK = { label: 'Side stays', options: { none: 'Nothing', left: 'Left side', right: 'Right side', both: 'Both sides' } } as const
/** Input fields of every create and edit form and dialog in the theme (28 Dec 2026), see ../formmix. */
export const FIELD = { label: 'Input fields', options: { outline: 'Outline', filled: 'Filled', underlined: 'Underline' } } as const
export const FIELD_SIZE = { label: 'Input size', options: { small: 'Small', middle: 'Medium', large: 'Large' } } as const
export const PAGE_TOP = { label: 'Header layout', options: { below: 'Facts below', docked: 'Facts on the edge', beside: 'Facts beside', overlap: 'Floating facts', cards: 'Two cards', slim: 'One line' } } as const
export const EXTRAS = { label: 'Extra details', options: { page: 'On the page', expand: 'Show more' } } as const
