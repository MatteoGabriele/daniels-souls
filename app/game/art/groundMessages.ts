import { addGlow, drawSprite, fillRect, mixColor, type SpriteRows } from '#engine/pixel'
import { groundMessages, type Point } from '../level'

type Ctx = CanvasRenderingContext2D

const SCRAWLS: SpriteRows[] = [
  ['bb.a..ab.a..bb.a', '.b.aba..aab.b.a.', 'a.b..a.b..a..bb.'],
  ['a.bb.a..b.aa..b.', 'ab..aab.b..a.bba', '.a.b..a.bb.a..b.'],
]

const WIDTH = 16
const DEPTH = 1
const SHADES = 8

const COLORS = Array.from({ length: SHADES + 1 }, (_, i) => ({
  a: mixColor('#5ab0ff', '#e8faff', i / SHADES),
  b: mixColor('#2a62e0', '#7cd0ff', i / SHADES),
}))

const SMOKE = ['#d8f6ff', '#b0e2ff', '#8accff', '#6aa8f0']
const WISPS = 14

export function drawGroundMessages(ctx: Ctx, glows: number[], clock: number): void {
  groundMessages.forEach((message, i) => {
    const glow = glows[i] ?? 0
    const pulse = 0.5 + 0.5 * Math.sin(clock * 2 + i)
    const shade = Math.round(Math.min(1, glow * 0.8 + pulse * 0.2) * SHADES)

    addGlow(
      ctx,
      'rgba(60,130,255,.7)',
      message.x,
      message.y + DEPTH + 1,
      16,
      0.35 + pulse * 0.12 + glow * 0.4,
    )

    drawSprite(
      ctx,
      SCRAWLS[i % SCRAWLS.length] ?? [],
      COLORS[shade] ?? {},
      message.x - WIDTH / 2,
      message.y + DEPTH,
    )

    drawSmokeWisps(ctx, message, glow, clock)
  })
}

function drawSmokeWisps(ctx: Ctx, { x, y }: Point, glow: number, clock: number): void {
  for (let i = 0; i < WISPS; i++) {
    const rise = (clock * 0.3 + i / WISPS) % 1
    const start = ((i * 7) % (WIDTH + 3)) - WIDTH / 2 - 1
    const drift = Math.sin(rise * 5 + i * 2) * (1 + rise * 2)
    const isPuff = rise > 0.25

    ctx.globalAlpha = Math.min(1, rise * 8) * (1 - rise) * (0.8 + glow * 0.2)

    const puffWidth = isPuff ? 2 : 1
    const isTall = isPuff && rise < 0.75
    const puffHeight = isTall ? 2 : 1

    fillRect(
      ctx,
      SMOKE[Math.floor(rise * SMOKE.length)] ?? '#8accff',
      x + start + drift,
      y - rise * (15 + glow * 9),
      puffWidth,
      puffHeight,
    )
  }

  ctx.globalAlpha = 1
}
