import { type Palette, recolor, type SpriteRows } from '#engine/pixel'

export interface OrchestratorForm {
  body: SpriteRows
  legs: { stand: SpriteRows; step: SpriteRows }
  calm: Palette
  angry: Palette
  outline: Palette
  flash: Palette
  sleeve: string
  forearm: string
  cuff: string
}

function form(
  body: SpriteRows,
  legs: OrchestratorForm['legs'],
  calm: Palette,
  angry: Palette,
  arm: Pick<OrchestratorForm, 'sleeve' | 'forearm' | 'cuff'>,
): OrchestratorForm {
  return {
    body,
    legs,
    calm,
    angry: { ...calm, ...angry },
    outline: recolor(calm, '#140c10'),
    flash: recolor(calm, '#ffffff'),
    ...arm,
  }
}

export const SKIN = '#e8c0a0'

const NERD_COLORS: Palette = {
  h: '#3a2a1e',
  s: SKIN,
  e: '#d0a080',
  f: '#2a2a30',
  k: '#bfe8ff',
  w: '#f0f0f0',
  q: '#9aa0b0',
  T: '#3070d0',
  c: '#d8e0ec',
  d: '#7aa0d0',
  B: '#ffe27a',
  P: '#e6edf5',
  L: '#5a3a20',
  a: '#c8a870',
  A: '#a88a58',
  g: '#c03040',
}

export const NERD = form(
  [
    '...hh.h...',
    '..hhhhhh..',
    '.hhhhhhhh.',
    '.hhfffffff',
    '.ehfkkfkkf',
    '.esfffffs.',
    '..sswqws..',
    '...ssss...',
    '..TwwwwT..',
    '.cdTdcTcd.',
    'cdcdTTdcdc',
    'dcdcdBBPcd',
    'cdcdcBBPdc',
    '.dcdcdcdc.',
    '.LLLLLLLL.',
    '.aaa..aaa.',
  ],
  {
    stand: ['.aaa..aaa.', '.aaa..aaa.', '.aAa..aAa.', '.www..www.', '.ggg..ggg.'],
    step: ['.aaa..aaa.', '.aa....aa.', 'aa......aa', 'ww......ww', 'gg......gg'],
  },
  NERD_COLORS,
  { k: '#ff3030' },
  { sleeve: '#d8e0ec', forearm: SKIN, cuff: SKIN },
)

const AGENT_COLORS: Palette = {
  z: '#22222a',
  r: '#2a1c1c',
  n: '#4a1c1c',
  s: '#c09078',
  e: '#3a3e48',
  m: '#b48cff',
  k: '#0a0a0e',
  g: '#d0a8ff',
  c: '#0e0f14',
  C: '#6a1020',
  j: '#2a2d36',
  w: '#e6edf5',
  t: '#9a4ae0',
  l: '#5a6070',
  p: '#121418',
  b: '#050507',
}

export const AGENT = form(
  [
    '..zzzzzz..',
    '.zzzzzzzz.',
    '.zzssrrrrr',
    '.eekkkkkgk',
    '.esssssss.',
    '.emmmsnnn.',
    '..ssssss..',
    '.Cc.ss.cC.',
    'cccjwtwjcc',
    'cccjwtwjcc',
    'cccjjtjjcc',
    '.ccjjljjcc',
    '.ccjjjjjcc',
    '.cccccccc.',
    '.cccc.ccc.',
    '.ccc...cc.',
  ],
  {
    stand: ['..pp..pp..', '..pp..pp..', '..pp..pp..', '.ppp..ppp.', '.bbbb.bbbb'],
    step: ['..pp..pp..', '.pp....pp.', '.pp....pp.', 'pp......pp', 'bb......bb'],
  },
  AGENT_COLORS,
  { k: '#ff3030', g: '#ffd0d0', m: '#ff6a6a' },
  { sleeve: '#2a2e3a', forearm: '#2a2e3a', cuff: '#e6edf5' },
)
