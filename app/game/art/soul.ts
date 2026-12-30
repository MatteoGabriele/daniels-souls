import {
  addGlow,
  context2d,
  drawRing,
  drawSprite,
  fillRect,
  type Palette,
  type SpriteRows,
} from '#engine/pixel'
import type { Essence } from '../entities'

type Ctx = CanvasRenderingContext2D

const BLUE = '#3a7cff'
const EMBERS = ['#d8f6ff', '#8fd8ff', '#4a9cff', '#2a5ce0']
const FLAME_COLORS: Palette = { d: '#2448c8', b: BLUE, c: '#7cd0ff', p: '#c8f2ff', w: '#ffffff' }

const FLAMES: SpriteRows[] = [
  ['..b..', '..b..', '.bcb.', '.bcb.', 'bcpcb', 'bcwcb', 'dbcbd', '.ddd.'],
  ['...b.', '..bb.', '.bcb.', '.bcbb', 'bcpcb', 'bcwcb', 'dbcbd', '.ddd.'],
  ['.b...', '.bb..', '.bcb.', 'bbcb.', 'bcpcb', 'bcwcb', 'dbcbd', '.ddd.'],
]

const EMBER_COUNT = 4

const ICON: SpriteRows = [
  '...b...',
  '..bb...',
  '..bcb..',
  '.bccb..',
  '.bcpcb.',
  'bcpwpcb',
  'bcpwpcb',
  'dbcpcbd',
  '.ddddd.',
]

function drawFlame(ctx: Ctx, x: number, y: number, age: number): void {
  for (let k = 0; k < EMBER_COUNT; k++) {
    const rise = (age * 1.2 + k / EMBER_COUNT) % 1
    const drift = Math.sin(rise * 6 + age * 3 + k * 2) * (0.5 + rise * 1.5)

    ctx.globalAlpha = (1 - rise) * 0.9

    fillRect(
      ctx,
      EMBERS[Math.floor(rise * EMBERS.length)] ?? BLUE,
      x + drift,
      y - 6 - rise * 8,
      1,
      1,
    )
  }

  ctx.globalAlpha = 1

  const frame = FLAMES[Math.floor(age * 10) % FLAMES.length]

  if (frame) {
    drawSprite(ctx, frame, FLAME_COLORS, x - 2, y - 6)
  }
}

export function drawEssence(ctx: Ctx, essence: Essence): void {
  const bob = essence.onGround ? 2 + Math.sin(essence.age * 3) : 0
  const landing = essence.onGround ? Math.max(0, 1 - essence.age / 0.35) : 0
  const y = essence.y - 2 - bob
  const age = essence.age + essence.x

  if (landing > 0) {
    ctx.globalAlpha = 0.35
    drawRing(ctx, essence.x, essence.y, 3 + landing * 8, '#7cd0ff')
    ctx.globalAlpha = 1
  }

  if (essence.onGround) {
    fillRect(ctx, 'rgba(0,0,0,.3)', essence.x - 2, essence.y - 1, 5, 1)
  }

  addGlow(ctx, BLUE, essence.x, y - 3, 10, 0.45 + Math.sin(age * 9) * 0.08)
  drawFlame(ctx, essence.x, y, age)
}

export function drawSoulIcon(canvas: HTMLCanvasElement): void {
  canvas.width = ICON[0]?.length ?? 0
  canvas.height = ICON.length
  drawSprite(context2d(canvas), ICON, FLAME_COLORS, 0, 0)
}
