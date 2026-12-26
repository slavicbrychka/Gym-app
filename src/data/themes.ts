/** One look: a color in its light or dark version. Each key becomes a CSS variable of the same name. */
export interface Palette {
  bg: string
  /** The map lines behind everything. */
  line: string
  ink: string
  soft: string
  tile: string
  /** Buttons and tracks inside a tile. */
  fill: string
  rule: string
  /** A finished tile, what is written on it, and the buttons inside it. */
  done: string
  on: string
  'done-fill': string
  /** The one bright button, and its text. */
  acc: string
  at: string
  nav: string
}

export const THEMES = {
  forest: {
    name: 'Forest',
    dark: { bg: '#14231C', line: '#34513F', ink: '#EEE8DA', soft: '#A9BDAE', tile: '#22382D', fill: '#35503F', rule: '#3A5445', done: '#EEE8DA', on: '#14231C', 'done-fill': '#DCD4C2', acc: '#CC4F22', at: '#FFFFFF', nav: '#0F1B15' },
    light: { bg: '#CDDBC7', line: '#A9BFA4', ink: '#14291E', soft: '#43594B', tile: '#F3F7EF', fill: '#D8E3D2', rule: '#CBD8C5', done: '#1F4A34', on: '#F3F7EF', 'done-fill': '#356149', acc: '#BF461C', at: '#FFFFFF', nav: '#E4ECDF' },
  },
  midnight: {
    name: 'Midnight',
    dark: { bg: '#0F1B33', line: '#2A416C', ink: '#E6EDF7', soft: '#A3B5D3', tile: '#1B2C4D', fill: '#2D4470', rule: '#314873', done: '#DCE7F5', on: '#0F1B33', 'done-fill': '#C3D2E6', acc: '#CF4132', at: '#FFFFFF', nav: '#0A1428' },
    light: { bg: '#CBD8EA', line: '#A6BAD6', ink: '#0F1F3D', soft: '#435572', tile: '#F4F7FC', fill: '#D6E0EF', rule: '#C9D5E7', done: '#17305E', on: '#F4F7FC', 'done-fill': '#2F4A7D', acc: '#C73A2B', at: '#FFFFFF', nav: '#E2EAF5' },
  },
  clay: {
    name: 'Clay',
    dark: { bg: '#6B2A1A', line: '#8F4732', ink: '#FBEBDD', soft: '#EDC0A8', tile: '#823A27', fill: '#9C4F39', rule: '#A35A44', done: '#F6E3D0', on: '#4A1B10', 'done-fill': '#E8CDB4', acc: '#9FD4CC', at: '#12302F', nav: '#541F12' },
    light: { bg: '#EBC9B2', line: '#D5A88C', ink: '#3E170D', soft: '#74432F', tile: '#FCF2E9', fill: '#F1DAC8', rule: '#EACFBB', done: '#8A3620', on: '#FCF2E9', 'done-fill': '#A2503A', acc: '#17494F', at: '#FFFFFF', nav: '#F6E1D1' },
  },
  basalt: {
    name: 'Basalt',
    dark: { bg: '#1C1D20', line: '#3C3F46', ink: '#F1F2F4', soft: '#B2B6BE', tile: '#2B2D32', fill: '#41444B', rule: '#464951', done: '#EDEFF2', on: '#1C1D20', 'done-fill': '#D5D8DE', acc: '#2C5CE0', at: '#FFFFFF', nav: '#141517' },
    light: { bg: '#E3E4E8', line: '#C2C5CC', ink: '#1C1D20', soft: '#51555E', tile: '#FFFFFF', fill: '#E3E4E8', rule: '#DCDEE3', done: '#26282D', on: '#FFFFFF', 'done-fill': '#44474F', acc: '#2450CF', at: '#FFFFFF', nav: '#F4F5F7' },
  },
  limestone: {
    name: 'Limestone',
    dark: { bg: '#30332F', line: '#525750', ink: '#F0F1EB', soft: '#C0C5BC', tile: '#40443E', fill: '#575C54', rule: '#5C6159', done: '#A9D6D1', on: '#15302F', 'done-fill': '#8FC2BD', acc: '#BC4520', at: '#FFFFFF', nav: '#252824' },
    light: { bg: '#D3D6D1', line: '#B3BAB4', ink: '#1D2B2E', soft: '#4E5F61', tile: '#EFF0EC', fill: '#D3D8D2', rule: '#C6CBC5', done: '#1F4347', on: '#F3F5F1', 'done-fill': '#33595D', acc: '#BC4520', at: '#FFFFFF', nav: '#E6E8E3' },
  },
} satisfies Record<string, { name: string; dark: Palette; light: Palette }>

export type ThemeId = keyof typeof THEMES
