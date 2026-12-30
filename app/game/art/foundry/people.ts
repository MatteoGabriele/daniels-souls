import type { Palette, SpriteRows } from '#engine/pixel'
import type { Size } from './layout'

export const WORKERS: Record<Size, SpriteRows> = {
  near: [
    '..HHHH..',
    '.HHHHHH.',
    '.HHGgG..',
    '.HHsss..',
    '..sss...',
    '.ccccc..',
    '.ccAAc..',
    '.ccAAc..',
    '.cAAAA..',
    '..AAAA..',
    '..AAAA..',
    '..p..p..',
    '..p..p..',
    '..b..bb.',
  ],
  mid: [
    '.HHHH.',
    'HHGgG.',
    '.Hss..',
    '.ccc..',
    'cccA..',
    'ccAA..',
    '.cAA..',
    '.AAA..',
    '.p.p..',
    '.p.p..',
    '.b.bb.',
  ],
  far: ['.HH.', '.Hg.', 'ccc.', 'cAA.', '.AA.', '.AA.', 'p.p.', 'p.p.'],
  tiny: ['.H.', 'cAc', 'cAc', 'p.p', 'p.p'],
}

const NEAR_BODY: SpriteRows = [
  '..hhh...',
  '.hhhhh..',
  '.hsGGg..',
  '..sss...',
  '.jjwtj..',
  '.jjwtj..',
  '.jjjtj..',
  '.jjjjj..',
  '.jjjjj..',
  '..jjjj..',
  '..pppp..',
]

const MID_BODY: SpriteRows = [
  '.hhh..',
  'hhGg..',
  '.ss...',
  'jjwj..',
  'jjtj..',
  'jjjj..',
  'jjjj..',
  '.ppp..',
]

const FAR_BODY: SpriteRows = ['.hh.', '.Gg.', 'jjj.', 'jjj.', 'jjj.', '.pp.']
const TINY_BODY: SpriteRows = ['.g.', 'jjj', 'jjj']

export const AGENTS: Record<Size, [SpriteRows, SpriteRows]> = {
  near: [
    [...NEAR_BODY, '..p..p..', '.p...p..', '.b...bb.'],
    [...NEAR_BODY, '...pp...', '...pp...', '...bbb..'],
  ],
  mid: [
    [...MID_BODY, '.p.p..', 'p..p..', 'b..bb.'],
    [...MID_BODY, '.pp...', '.pp...', '.bbb..'],
  ],
  far: [
    [...FAR_BODY, 'p.p.', 'p..p'],
    [...FAR_BODY, '.pp.', '.pp.'],
  ],
  tiny: [
    [...TINY_BODY, 'p.p', 'p.p'],
    [...TINY_BODY, '.p.', '.p.'],
  ],
}

export const WORKER_LOOKS: Palette[] = [
  {
    H: '#5a3a24',
    G: '#22222a',
    g: '#ffc870',
    s: '#e0a880',
    c: '#3a7a8a',
    A: '#a8683a',
    p: '#3a3a48',
    b: '#221a1e',
  },
  {
    H: '#d0a868',
    G: '#22222a',
    g: '#ffc870',
    s: '#d8a07a',
    c: '#8a3a4a',
    A: '#94583a',
    p: '#34343e',
    b: '#221a1e',
  },
  {
    H: '#3a3a4a',
    G: '#22222a',
    g: '#ffc870',
    s: '#a87050',
    c: '#5a6a3a',
    A: '#a8683a',
    p: '#3a3a48',
    b: '#221a1e',
  },
]

const oneColor = (color: string, eye: string): Palette => ({
  h: color,
  s: color,
  G: color,
  g: eye,
  j: color,
  w: color,
  t: color,
  p: color,
  b: color,
})

export const AGENT_LOOKS = {
  bare: oneColor('#8a9aa0', '#c8d4d8'),
  half: {
    ...oneColor('#8a9aa0', '#c8d4d8'),
    j: '#4a5060',
    w: '#e6edf5',
    t: '#4a5060',
    p: '#30343e',
    b: '#14161c',
  },
  suited: {
    h: '#24202a',
    s: '#d8a888',
    G: '#0a0a0e',
    g: '#7fffa8',
    j: '#4a5060',
    w: '#e6edf5',
    t: '#2a9a5a',
    p: '#5a6274',
    b: '#363c48',
  },
} satisfies Record<string, Palette>
