import { drawSprite, type Palette, type SpriteRows } from '../pixel'

const GLASS_COLORS: Palette = {
  k: '#1a0e14',
  g: '#a8dcec',
  s: '#5a98b0',
  w: '#ffffff',
  R: '#c8202a',
}

const JAGGED_A: SpriteRows = [
  '................',
  '......k.........',
  '.....kRk.....k..',
  '.....kRk....kwk.',
  '..k..kRk....kgk.',
  '.kwkkggsk...kgk.',
  '.kgkkggsk.kkggsk',
  '.kgkkggskkwkggsk',
  'kggskggsskgkggsk',
  'kggskggsskgkggss',
  'kggskggskggskgss',
  'gggsskgskggskgss',
  'gggsskgskggskgss',
  'kkkkkkkkkkkkkkkk',
]

const JAGGED_B: SpriteRows = [
  '................',
  '..k..........k..',
  '.kRk........kwk.',
  '.kRk.....k..kgk.',
  '.kRk....kwk.kgk.',
  'kggsk...kgkkggsk',
  'kggsk...kgkkggsk',
  'kggsk.kkggskggsk',
  'gggsskwkggskggss',
  'gggsskgkggskggss',
  'gggsskgkggsskgss',
  'gggskggskgsskgss',
  'gggskggskgsskgss',
  'kkkkkkkkkkkkkkkk',
]

const JAGGED_C: SpriteRows = [
  '................',
  '........k.......',
  '.......kRk......',
  '....k..kRk....k.',
  '...kwk.kRk...kRk',
  '...kgkkggsk.kkRk',
  '.k.kgkkggskkwkRk',
  'kwkggskggskkgkgs',
  'kgkggskggsskgkgs',
  'kgkggskggskggsks',
  'ggskgsskgskggsks',
  'ggskgsskgskggsks',
  'ggskgsskgkgggssk',
  'kkkkkkkkkkkkkkkk',
]

const VARIANTS = [JAGGED_A, JAGGED_B, JAGGED_C]

export function drawBrokenGlass(ctx: CanvasRenderingContext2D, col: number, x: number, floorY: number): void {
  const sprite = VARIANTS[col % VARIANTS.length] ?? JAGGED_A
  drawSprite(ctx, sprite, GLASS_COLORS, x, floorY - sprite.length, col % 2 === 1)
}
