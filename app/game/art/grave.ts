import { drawText, fillEllipse, fillRect } from '#engine/pixel'
import type { Point } from '../level'
import { riseTime, TOMB, type Rise } from '../rise'
import { drawDaniel, LOOK_COLORS, type Look } from '../sprites'

type Ctx = CanvasRenderingContext2D

const STONE = {
  body: '#8a8a96',
  shade: '#62626e',
  light: '#b4b4c0',
  edge: '#24222a',
  crack: '#1a1820',
}

const DIRT = { mound: '#3a2618', top: '#5a3a22', hole: '#140c08' }
const WIDTH = 12
const HEIGHT = 16

export function drawGrave(ctx: Ctx, rise: Rise | null): void {
  if (!rise || rise.story) {
    return
  }

  const time = riseTime(rise)

  if (time >= TOMB.shatter) {
    drawBrokenGrave(ctx, rise)

    return
  }

  const shaking = time >= 0
  const strength = shaking ? 0.5 + time / TOMB.shatter : 0
  const jitter = shaking ? Math.round(Math.sin(rise.time * 60) * strength) : 0

  drawMound(ctx, rise, false)
  drawHeadstone(ctx, rise.x + jitter, rise.y, time)

  if (shaking) {
    drawDust(ctx, rise, rise.time, strength)
  }
}

function drawMound(ctx: Ctx, spot: Point, open: boolean): void {
  fillEllipse(ctx, spot.x, spot.y - 1, 10, 2, DIRT.mound)
  fillRect(ctx, DIRT.top, spot.x - 8, spot.y - 3, 16, 1)

  if (open) {
    fillEllipse(ctx, spot.x, spot.y - 1, 6, 1, DIRT.hole)
  }
}

function drawHeadstone(ctx: Ctx, x: number, floor: number, time: number): void {
  const left = Math.round(x - WIDTH / 2)
  const top = floor - 2 - HEIGHT

  fillRect(ctx, STONE.edge, left - 1, top + 3, WIDTH + 2, HEIGHT - 2)
  fillEllipse(ctx, left + WIDTH / 2 - 0.5, top + 4, WIDTH / 2 + 0.5, 4, STONE.edge)
  fillRect(ctx, STONE.body, left, top + 4, WIDTH, HEIGHT - 4)
  fillEllipse(ctx, left + WIDTH / 2 - 0.5, top + 4, WIDTH / 2 - 0.5, 3, STONE.body)
  fillRect(ctx, STONE.shade, left + WIDTH - 2, top + 4, 2, HEIGHT - 4)
  fillRect(ctx, STONE.light, left + 1, top + 3, 2, HEIGHT - 6)
  drawText(ctx, 'RIP', left + 1, top + 5, STONE.edge)
  fillRect(ctx, STONE.shade, left + 2, top + 12, WIDTH - 4, 1)

  if (time >= TOMB.crackA) {
    drawCrack(ctx, left, top, [
      [3, 2],
      [4, 5],
      [3, 8],
      [5, 11],
    ])
  }

  if (time >= TOMB.crackB) {
    drawCrack(ctx, left, top, [
      [9, 3],
      [8, 7],
      [9, 10],
      [7, 14],
      [8, 15],
    ])
  }
}

function drawCrack(ctx: Ctx, left: number, top: number, points: [number, number][]): void {
  for (let i = 1; i < points.length; i++) {
    const [fromX = 0, fromY = 0] = points[i - 1] ?? []
    const [toX = 0, toY = 0] = points[i] ?? []
    const steps = Math.max(Math.abs(toX - fromX), Math.abs(toY - fromY))

    for (let s = 0; s <= steps; s++) {
      const t = steps ? s / steps : 0

      fillRect(
        ctx,
        STONE.crack,
        left + Math.round(fromX + (toX - fromX) * t),
        top + Math.round(fromY + (toY - fromY) * t),
        1,
        1,
      )
    }
  }
}

function drawBrokenGrave(ctx: Ctx, spot: Point): void {
  drawMound(ctx, spot, true)

  const left = Math.round(spot.x - WIDTH / 2)
  const base = spot.y - 2
  const stump = [5, 4, 6, 3, 2, 4, 5, 3, 2, 3, 4, 5]

  stump.forEach((height, i) => {
    fillRect(ctx, STONE.edge, left + i, base - height - 1, 1, height + 1)

    const stoneColor = i > WIDTH - 3 ? STONE.shade : STONE.body

    fillRect(ctx, stoneColor, left + i, base - height, 1, height)
  })

  for (const [dx, size] of [
    [-9, 2],
    [8, 3],
    [12, 2],
  ] as const) {
    fillRect(ctx, STONE.shade, spot.x + dx, spot.y - size, size, size)
  }
}

function drawDust(ctx: Ctx, spot: Point, clock: number, strength: number): void {
  for (let i = 0; i < 4; i++) {
    const rise = (clock * 1.5 + i / 4) % 1

    ctx.globalAlpha = (1 - rise) * 0.5 * strength

    fillRect(
      ctx,
      '#8a7a6a',
      spot.x - 8 + i * 5 + Math.sin(clock * 7 + i) * 2,
      spot.y - 2 - rise * 6,
      2,
      1,
    )
  }

  ctx.globalAlpha = 1
}

export function drawRisingDaniel(ctx: Ctx, rise: Rise, look: Look): void {
  const time = riseTime(rise)

  if (time < TOMB.shatter) {
    return
  }

  const progress = Math.min(1, (time - TOMB.shatter) / (TOMB.stand - TOMB.shatter))
  const climb = 1 - (1 - progress) ** 2

  ctx.save()
  ctx.beginPath()
  ctx.rect(rise.x - 20, 0, 40, rise.y)
  ctx.clip()

  drawDaniel(ctx, {
    x: rise.x,
    y: rise.y + Math.round((1 - climb) * 20),
    facing: 1,
    legs: progress < 1 ? 'air' : 'stand',
    arm: progress < 0.6 ? 'hook' : 'rest',
    look,
    palette: LOOK_COLORS[look],
  })

  ctx.restore()
}
