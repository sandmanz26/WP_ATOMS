// One list of styles for every drawer, details page and dialog (user, 23 Dec 2026: "misal ada calm, di semua itu wajib
// ada calm juga jadi tidak beda beda"). A style fixes the look; each module only says what it shows in it.
// The look is theme (./theme): one choice for all modules. What a module shows is its own (`suggested` in defineMix);
// that record asks for every name, so TypeScript fails on a missing or unknown style.
export const LOOKS = {
  Calm: { layout: 'stack', head: 'title', band: 'white', facts: 'details', problems: 'list', surface: 'lines', titles: 'bold', radius: '12', density: 'medium' },
  'Sky cards': { layout: 'stack', head: 'title', band: 'fade', facts: 'details', problems: 'list', surface: 'cards', titles: 'bold', radius: '12', density: 'medium' },
  Airy: { layout: 'stack', head: 'track', band: 'white', facts: 'details', problems: 'line', surface: 'space', titles: 'quiet', radius: '8', density: 'medium' },
  Blue: { layout: 'stack', head: 'title', band: 'tint', facts: 'details', problems: 'list', surface: 'lines', titles: 'icon', radius: '12', density: 'medium' },
  Numbers: { layout: 'stack', head: 'title', band: 'white', facts: 'details', problems: 'line', surface: 'outline', titles: 'quiet', radius: '12', density: 'compact' },
  'Grey top': { layout: 'stack', head: 'title', band: 'tint', tone: 'gray-4', facts: 'details', problems: 'list', surface: 'lines', titles: 'bold', radius: '8', density: 'medium' },
  Soft: { layout: 'stack', head: 'banner', band: 'white', facts: 'details', problems: 'list', surface: 'soft', titles: 'icon', radius: '12', density: 'compact' },
  Story: { layout: 'stack', head: 'title', band: 'white', facts: 'details', problems: 'line', surface: 'space', titles: 'bold', radius: '12', density: 'medium' },
  Inset: { layout: 'stack', head: 'tiles', band: 'card', facts: 'details', problems: 'list', surface: 'lines', titles: 'bold', radius: '12', density: 'medium' },
  'Side titles': { layout: 'rail', head: 'title', band: 'white', facts: 'details', problems: 'list', surface: 'lines', titles: 'bold', radius: '8', density: 'medium' },
  Tiles: { layout: 'bento', head: 'title', band: 'white', facts: 'details', problems: 'list', surface: 'cards', titles: 'icon', radius: '16', density: 'medium' },
  Grouped: { layout: 'group', head: 'title', band: 'white', facts: 'details', problems: 'list', surface: 'cards', titles: 'quiet', radius: '12', density: 'compact' },
  Ticket: { layout: 'group', head: 'title', band: 'card', facts: 'details', problems: 'line', surface: 'outline', titles: 'bold', radius: '16', density: 'medium' },
  Outline: { layout: 'stack', head: 'title', band: 'tint', facts: 'details', problems: 'list', surface: 'outline', titles: 'icon', radius: '8', density: 'medium' },
  Lean: { layout: 'stack', head: 'title', band: 'white', facts: 'details', problems: 'line', surface: 'space', titles: 'quiet', radius: '8', density: 'medium' },
  'Two up': { layout: 'bento', head: 'pair', band: 'fade', facts: 'details', problems: 'list', surface: 'space', titles: 'bold', radius: '12', density: 'roomy' },
  // The details section the product team is happy with (user, 23 Dec 2026): label above value, two columns, lines between.
  Classic: { layout: 'stack', head: 'title', band: 'white', facts: 'details', problems: 'list', surface: 'cards', titles: 'bold', radius: '12', density: 'medium' },
} as const
export type StyleName = keyof typeof LOOKS

export const STYLE_NAMES = Object.keys(LOOKS) as StyleName[]

/** Names used before 23 Dec 2026: addresses the user already shared keep opening the closest style. */
export const OLD_NAMES: Record<string, string> = {
  'on-time': 'airy', journey: 'blue', planner: 'grey-top', roster: 'soft', 'call-notes': 'story', 'next-up': 'inset', boarding: 'ticket', 'crew-board': 'outline',
  // Customer Contract
  plain: 'calm', 'money-first': 'blue', 'side-by-side': 'tiles', ledger: 'side-titles', 'by-type': 'grouped', 'in-words': 'story', 'client-card': 'inset',
  // Incident
  headline: 'sky-cards', index: 'side-titles', report: 'story', 'trip-first': 'soft', 'claims-desk': 'two-up',
}
