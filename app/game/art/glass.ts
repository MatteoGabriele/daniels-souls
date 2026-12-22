import { drawSprite, type Palette, type SpriteRows } from '../pixel'

const GLASS_COLORS: Palette = {
  k: '#1a0e14',
  g: '#a8dcec',
  s: '#5a98b0',
  w: '#ffffff',
  o: '#7a9a2a',
  r: '#d8362a',
  l: '#8ad040',
  p: '#ff5aa8',
  y: '#ffe27a',
  d: '#c8487a',
}

const BROKEN_MARTINI: SpriteRows = [
  '..k..k..........',
  '.kwkkwk.........',
  '.kgggsgk........',
  '..kgggk.........',
  '...kgk......k...',
  '...kgk.....kwk..',
  '...kgk.....kgk..',
  '...kgk....kgsk..',
  '.kkkgkkk..kggsk.',
  '.kgggggk.kgggsk.',
  '.kkkkkkk.kkkkkk.',
]

const TIPPED_COCKTAIL: SpriteRows = [
  '......y.........',
  '.....yyy........',
  '....ppppp.......',
  '......k.........',
  '......k...k.....',
  '.....k...kwk....',
  '..kkkkkk.kgk....',
  '.kwgggggkkgsk...',
  'kgsggggggkggsk..',
  '.kgggggk.kgggk..',
  '..kkkkk.dddddddd',
]

const SHARDS_AND_GARNISH: SpriteRows = [
  '................',
  '....k...........',
  '...kwk......k...',
  '...kgk.....kwk..',
  '..kgsk.....kgk..',
  '..kggsk...kgsk..',
  '.kgggsk...kggsk.',
  '.kggggsk.kgggsk.',
  'kkkkkkkk.kkkkkkk',
  '...kok..kllk....',
  '..korok..kllk...',
]

const VARIANTS = [BROKEN_MARTINI, TIPPED_COCKTAIL, SHARDS_AND_GARNISH]

export function drawBrokenGlass(ctx: CanvasRenderingContext2D, col: number, x: number, floorY: number): void {
  const sprite = VARIANTS[col % VARIANTS.length] ?? BROKEN_MARTINI
  drawSprite(ctx, sprite, GLASS_COLORS, x, floorY - sprite.length, col % 2 === 1)
}
