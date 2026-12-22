import { drawSprite, type Palette, type SpriteRows } from '../pixel'

const KEYCAP_COLORS: Palette = {
  k: '#1a0e14',
  w: '#e8e4dc',
  g: '#9a96a0',
  o: '#ff9f40',
  O: '#c8702a',
  R: '#c8202a',
}

const PILE_A: SpriteRows = [
  '................',
  '.....R..........',
  '....kwk.....k...',
  '...kwwgk...kok..',
  '..kwwwwgk.kooOk.',
  '...kwwgk.kooooOk',
  '....kgk...kooOk.',
  '.k...k.....kOk..',
  'kwk....R....k...',
  'kwgk..kwk.....k.',
  'kwwgkkwwgk...kwk',
  'kwwggkwwwgk.kwwg',
  'kgggkkggggkkkggg',
  'kkkkkkkkkkkkkkkk',
]

const PILE_B: SpriteRows = [
  '..........R.....',
  '.........kwk....',
  '..k.....kwwgk...',
  '.kok...kwwwwgk..',
  'kooOk...kwwgk...',
  '.kOk.....kgk....',
  '..k...k...k..k..',
  '.....kwk....kwk.',
  '..R.kwwgk..kwwgk',
  '.kwkkwwwgk.kwwgk',
  'kwwgkkwwgk.kwggk',
  'kwwgk.kggkkwwgg.',
  'kgggkkkgggkkgggk',
  'kkkkkkkkkkkkkkkk',
]

const PILE_C: SpriteRows = [
  '................',
  '..k.........k...',
  '.kwk.......kRk..',
  'kwwgk.....kwwgk.',
  '.kwgk.k..kwwwwgk',
  '..kk.kok..kwwgk.',
  '....koooOk.kgk..',
  '.k...kooOk..k...',
  'kwk...kOk....k..',
  'kwgk...k....kwk.',
  'kwwgk.k.R..kwwgk',
  'kwwggkwk.kkwwwgg',
  'kgggkkgggkkkgggk',
  'kkkkkkkkkkkkkkkk',
]

const VARIANTS = [PILE_A, PILE_B, PILE_C]

export function drawKeycaps(ctx: CanvasRenderingContext2D, col: number, x: number, floorY: number): void {
  const sprite = VARIANTS[col % VARIANTS.length] ?? PILE_A
  drawSprite(ctx, sprite, KEYCAP_COLORS, x, floorY - sprite.length, col % 2 === 1)
}
