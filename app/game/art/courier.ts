import type { Palette, SpriteRows } from '#engine/pixel'

const BODY: SpriteRows = [
  '...hhhh...',
  '..hhhhhh..',
  '..hhsGGG..',
  '..hessss..',
  '...ssss...',
  '...jwtj...',
  '..jjwtjwww',
  '..jjjtjwww',
  '..jjjjjwww',
  '..jjjjaa..',
  '..jjjjj...',
  '..jjjjj...',
  '...pppp...',
]

export const COURIER_FRAMES: SpriteRows[] = [
  [
    ...BODY,
    '...pppp...',
    '...pp.p...',
    '...pp.p...',
    '...pp.p...',
    '...pp.p...',
    '...pp.pp..',
    '...bb.bb..',
  ],
  [
    ...BODY,
    '...pppp...',
    '..pp..p...',
    '..pp..pp..',
    '.pp....p..',
    '.pp....p..',
    '.p.....pp.',
    'bb......bb',
  ],
]

export const COURIER_PALETTE: Palette = {
  h: '#24202a',
  s: '#d8a888',
  G: '#0a0a0e',
  e: '#c8d4dc',
  j: '#2a2e38',
  a: '#3a3f4a',
  w: '#e6edf5',
  t: '#3a4250',
  p: '#16181e',
  b: '#060608',
}
