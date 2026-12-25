import type { Matteo } from '../matteo'
import { drawSprite, fillEllipse, fillRect, recolor, type Palette, type SpriteRows } from '../pixel'

type Ctx = CanvasRenderingContext2D

const TOP: SpriteRows = [
  '....CCCC....',
  '..CCCCCCC...',
  '..cCCCCVVVV.',
  '..HHHssgs...',
  '..HsHsssNN..',
  '..HHsmmmNNm.',
  '...ssmmmmm..',
  '....sssss...',
  '..kKKwKK....',
  '.kKKKwKKK...',
  '.kKKKwKKK...',
  '.kKKKKKKK...',
  '..kkkkkkk...',
]

const LEGS = {
  stand: ['..jjjjjj....', '..jjj.jj....', '..jj..jj....', '..ooo.ooo...'],
  stepA: ['..jjjjjj....', '.jjj..jjj...', '.jj....jj...', '.oo....ooo..'],
  stepB: ['..jjjjjj....', '...jjjj.....', '...jjjj.....', '...oooo.....'],
  air: ['..jjjjjjj...', '.jjj..jjjj..', '.oo....ooo..', '............'],
} satisfies Record<string, SpriteRows>

const TUCK: SpriteRows = [
  '...CCCC...',
  '.CCCCCCVV.',
  '.HHssgsVV.',
  'kHsssNNmm.',
  'kKKsmmmmjj',
  'kKKKKKKjjj',
  'kKKKKjjjjj',
  '.kKKKjjjo.',
  '.kkkkjjoo.',
  '...kkooo..',
]

const COLORS: Palette = {
  C: '#cd1b00', c: '#A71E0B', V: '#A62E2F', H: '#5a3a24', s: '#ecb896', g: '#1a1420', N: '#f4a88c', m: '#3a2216',
  K: '#913B20', k: '#5c2716', w: '#d8ffe9', j: '#2d4365', o: '#8a5430',
}
const OUTLINE = recolor(COLORS, '#140c10')
const TABLET = { frame: '#1a1e28', screen: '#7dffc0' }
const TOP_HEIGHT = TOP.length
const HEIGHT = TOP_HEIGHT + LEGS.stand.length
const WIDTH = 12
const STEP_RATE = 9
const SPIN_RATE = 14

export const tabletOf = (matteo: Matteo) => ({ x: matteo.x + matteo.facing * 5, y: matteo.y - 8 })

export function drawMatteo(ctx: Ctx, matteo: Matteo, clock: number): void {
  if (matteo.mode === 'dodge' && !matteo.onGround) {
    drawSomersault(ctx, matteo)
    return
  }
  const walking = matteo.onGround && Math.abs(matteo.vx) > 8
  const step = Math.floor(matteo.walkTime * STEP_RATE) % 2
  const legs = !matteo.onGround ? LEGS.air : walking ? (step ? LEGS.stepA : LEGS.stepB) : LEGS.stand
  const flip = matteo.facing < 0
  const left = Math.round(matteo.x) - WIDTH / 2
  const top = Math.round(matteo.y) - HEIGHT - (walking && step ? 1 : 0)
  if (matteo.onGround) fillEllipse(ctx, matteo.x, matteo.y, 5, 1, 'rgba(0,0,0,.35)')
  const legTop = Math.round(matteo.y) - LEGS.stand.length
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1]] as const) {
    drawSprite(ctx, TOP, OUTLINE, left + dx, top + dy, flip)
    drawSprite(ctx, legs, OUTLINE, left + dx, legTop, flip)
  }
  drawSprite(ctx, legs, COLORS, left, legTop, flip)
  drawSprite(ctx, TOP, COLORS, left, top, flip)
  drawTablet(ctx, left, top, flip, clock)
}

function drawTablet(ctx: Ctx, left: number, top: number, flip: boolean, clock: number): void {
  const put = (color: string, col: number, row: number, width: number, height: number) =>
    fillRect(ctx, color, flip ? left + WIDTH - col - width : left + col, top + row, width, height)
  put(TABLET.frame, 9, 7, 3, 5)
  put(TABLET.screen, 9, 8, 2, 3)
  put('#ffffff', 9, 8 + (Math.floor(clock * 6) % 3), 2, 1)
  put(COLORS.K ?? '#5a5470', 6, 10, 2, 1)
  put(COLORS.s ?? '#ecb896', 8, 10, 1, 2)
}

function drawSomersault(ctx: Ctx, matteo: Matteo): void {
  const size = TUCK.length
  ctx.save()
  ctx.translate(Math.round(matteo.x), Math.round(matteo.y) - size / 2 - 2)
  if (matteo.facing < 0) ctx.scale(-1, 1)
  ctx.rotate((Math.floor(matteo.airTime * SPIN_RATE) % 4) * (Math.PI / 2))
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) drawSprite(ctx, TUCK, OUTLINE, dx - size / 2, dy - size / 2)
  drawSprite(ctx, TUCK, COLORS, -size / 2, -size / 2)
  ctx.restore()
}
