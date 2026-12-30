import { addGlow, fillRect } from '#engine/pixel'
import type { Point } from '../level'

type Ctx = CanvasRenderingContext2D

const HEIGHT = 26
const LAMP_HEIGHT = 33
const WHEEL = { y: 15, radius: 4, points: 24 }

export function drawHatch(ctx: Ctx, { x, y }: Point): void {
  const top = y - HEIGHT

  fillRect(ctx, '#4a4648', x - 13, top - 4, 27, 30)
  fillRect(ctx, '#6e686a', x - 13, top - 4, 27, 1)
  fillRect(ctx, '#2a2628', x - 11, top - 2, 23, 28)
  fillRect(ctx, '#6b7466', x - 9, top, 19, HEIGHT)
  fillRect(ctx, '#98a390', x - 9, top, 19, 1)
  fillRect(ctx, '#8a9582', x - 9, top, 1, HEIGHT)
  fillRect(ctx, '#464d43', x + 9, top, 1, HEIGHT)

  const cornerColumns = [-9, 9]

  for (const dx of cornerColumns) {
    const cornerRows = [0, HEIGHT - 1]

    for (const dy of cornerRows) {
      fillRect(ctx, '#2a2628', x + dx, top + dy, 1, 1)
    }
  }

  fillRect(ctx, '#c8962e', x - 9, top + 5, 19, 2)

  const rivetRows = [2, 9, 23]

  for (const dy of rivetRows) {
    const rivetColumns = [-7, 7]

    for (const dx of rivetColumns) {
      fillRect(ctx, '#a8b2a0', x + dx, top + dy, 1, 1)
    }
  }

  const hingeRows = [4, 18]

  for (const dy of hingeRows) {
    fillRect(ctx, '#33382f', x - 11, top + dy, 3, 4)
  }

  drawWheel(ctx, x, top + WHEEL.y)
  fillRect(ctx, '#33382f', x - 3, top - 8, 7, 3)
}

function drawWheel(ctx: Ctx, x: number, y: number): void {
  const { radius, points } = WHEEL

  for (let i = 0; i < points; i++) {
    const angle = (i / points) * Math.PI * 2

    fillRect(
      ctx,
      '#b04a34',
      x + Math.round(Math.cos(angle) * radius),
      y + Math.round(Math.sin(angle) * radius),
      1,
      1,
    )
  }

  fillRect(ctx, '#8a3828', x - 3, y, 7, 1)
  fillRect(ctx, '#8a3828', x, y - 3, 1, 7)
  fillRect(ctx, '#d8dcc8', x, y, 1, 1)
}

export function drawHatchLamp(ctx: Ctx, { x, y }: Point): void {
  fillRect(ctx, '#ff8a4a', x - 2, y - LAMP_HEIGHT, 5, 2)
  fillRect(ctx, '#ffe0b0', x, y - LAMP_HEIGHT, 1, 1)
  addGlow(ctx, 'rgba(255,120,60,.5)', x, y - LAMP_HEIGHT + 1, 12, 0.8)
}
