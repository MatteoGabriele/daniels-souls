import type { Cat } from '../cat'
import { isOnHindLegs, isPawBack } from '../catTap'
import type { TapScene } from '../crabTank'
import { drawSprite, fillEllipse, fillRect, recolor, type Palette, type SpriteRows } from '../pixel'

type Ctx = CanvasRenderingContext2D

const TAIL = '#2c2c38'
const COLORS: Palette = { W: '#f2f0ea', w: '#c4c0b8', K: TAIL }
const WATER_LIGHT = recolor(COLORS, '#6ac4cc')

const LOOKING_UP: SpriteRows = [
  '...K....K...',
  '...KK..KK...',
  '...KKKKKK...',
  '...KKKKKK...',
  '...WKKKKW...',
  '...WWWWWW...',
  '..WWKKKKWW..',
  '..WKKKKKKW..',
  '..WWKKKKWW..',
  '..WWWWWWWW..',
  '..wWWWWWWw..',
]

const PAWS_ON_GLASS: SpriteRows = [
  '...K....K...',
  '...KK..KK...',
  'WW.KKKKKK.WW',
  'WW.KKKKKK.WW',
  '.wWKKKKKKWw.',
  '..wWKKKKWw..',
  '...WWWWWW...',
  '...WKKKKW...',
  '..WWKKKKWW..',
  '..WWKKKKWW..',
  '..WWWKKWWW..',
  '..WWWWWWWW..',
  '..WWWWWWWW..',
  '..wWW..WWw..',
  '..wW....Ww..',
  '.WWW....WWW.',
]

const PAW_BACK: SpriteRows = [
  '...K....K...',
  '...KK..KK...',
  'WW.KKKKKK...',
  'WW.KKKKKK...',
  '.wWKKKKKK...',
  '..wWKKKKW.WW',
  '...WWWWWWWWW',
  '...WKKKKWWw.',
  ...PAWS_ON_GLASS.slice(8),
]

export function drawTappingCat(ctx: Ctx, cat: Cat, scene: TapScene, clock: number): void {
  fillEllipse(ctx, cat.x, cat.y, 5, 0, 'rgba(0,0,0,.35)')
  const rows = !isOnHindLegs(scene) ? LOOKING_UP : isPawBack(scene) ? PAW_BACK : PAWS_ON_GLASS
  const x = Math.round(cat.x)
  const y = Math.round(cat.y)
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1]] as const) drawSprite(ctx, rows, WATER_LIGHT, x - 6 + dx, y - rows.length + dy)
  drawSprite(ctx, rows, COLORS, x - 6, y - rows.length)
  for (let i = 0; i < 7; i++) fillRect(ctx, TAIL, x + Math.round(Math.sin(clock * 5) * i * 0.7), y - 4 + Math.floor(i / 2), 1, 2)
}
