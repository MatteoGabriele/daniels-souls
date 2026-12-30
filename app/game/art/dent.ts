import { fillRect } from '#engine/pixel'
import type { Dent } from '../entities'

type Ctx = CanvasRenderingContext2D

const HOLE = '#140c10'
const RIM = '#6a5068'
const HOT = ['#ffffff', '#ff9ad0', '#c04070']
const COOL_TIME = 1.2
const FADE_TIME = 1

export function drawDent(ctx: Ctx, dent: Dent): void {
  ctx.globalAlpha = Math.min(1, (dent.life - dent.time) / FADE_TIME)

  const depthMax = Math.max(2, Math.round(dent.radius / 3))
  const heat = Math.max(0, 1 - dent.time / COOL_TIME)
  const glow = HOT[Math.min(HOT.length - 1, Math.floor((1 - heat) * HOT.length))] ?? HOT[2]

  for (let dx = -dent.radius; dx <= dent.radius; dx++) {
    const depth = Math.max(1, Math.round(depthMax * Math.sqrt(1 - (dx / (dent.radius + 1)) ** 2)))

    fillRect(ctx, HOLE, dent.x + dx, dent.y, 1, depth)

    if (heat > 0 && glow) {
      fillRect(ctx, glow, dent.x + dx, dent.y + depth - 1, 1, 1)
    }
  }

  const sides = [-1, 1]

  for (const side of sides) {
    fillRect(ctx, RIM, dent.x + side * (dent.radius + 1), dent.y - 1, 2, 1)
    drawCrack(ctx, dent.x + side * (dent.radius + 1), dent.y, side, dent.radius)
  }

  ctx.globalAlpha = 1
}

function drawCrack(ctx: Ctx, x: number, y: number, side: number, radius: number): void {
  const length = Math.round(radius * 0.8)

  for (let s = 0; s < length; s++) {
    const drop = (Math.floor(s / 3) % 2) + Math.floor(s / 5)

    fillRect(ctx, HOLE, x + side * s, y + drop, 1, 1)
  }
}
