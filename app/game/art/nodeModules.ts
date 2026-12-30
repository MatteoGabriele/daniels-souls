import { addGlow, drawText, fillEllipse, fillRect } from '#engine/pixel'
import { CRATE } from '../belts'
import type { Point } from '../level'

type Ctx = CanvasRenderingContext2D

export const HOLE = { x: 23, y: 4 }
const RINGS = 3
const SPECKS = 14
const WOOD = { fill: '#6e5434', light: '#94754a', dark: '#463420' }

export function drawCrate(ctx: Ctx, { x, y }: Point): void {
  const left = x - CRATE.width / 2
  const top = y - CRATE.height

  for (let row = 0; row < CRATE.height; row++) {
    const bulge = Math.round(Math.sin((row / CRATE.height) * Math.PI) * 3)

    const plankColor = row % 8 === 7 ? WOOD.dark : WOOD.fill

    fillRect(ctx, plankColor, left - bulge, top + row, CRATE.width + bulge * 2, 1)
  }

  fillRect(ctx, WOOD.light, left, top, CRATE.width, 1)

  const bandOffsets = [5, CRATE.width - 8]

  for (const band of bandOffsets) {
    fillRect(ctx, '#5a606c', left + band, top, 3, CRATE.height)
  }

  fillRect(ctx, '#e0d8c0', left + 2, top + 11, CRATE.width - 4, 9)
  drawText(ctx, 'NODE MODULES', left + 5, top + 13, '#a02430')

  for (const [dx, length] of [
    [-34, 7],
    [-20, 5],
    [14, 6],
    [27, 8],
  ] as const) {
    for (let i = 0; i < length; i++) {
      fillRect(ctx, '#1c181c', x + dx + i, y + 1 + (i % 3), 1, 1)
    }
  }
}

export function drawCrateLife(ctx: Ctx, { x, y }: Point, clock: number): void {
  const top = y - CRATE.height

  addGlow(ctx, 'rgba(140,90,255,.4)', x, top - 4, 30, 0.7 + Math.sin(clock * 1.3) * 0.15)
  fillEllipse(ctx, x, top, HOLE.x + 2, HOLE.y + 1, '#5a3aa0')
  fillEllipse(ctx, x, top, HOLE.x, HOLE.y, '#08050e')

  for (let ring = 0; ring < RINGS; ring++) {
    const inward = 1 - ((clock * 0.35 + ring / RINGS) % 1)

    drawArc(ctx, { x, y: top }, inward, clock * 3 + ring * 2)
  }

  for (let i = 0; i < SPECKS; i++) {
    const fall = (clock * 0.3 + i / SPECKS) % 1
    const angle = i * 2.4 + fall * 7
    const reach = 1 - fall

    ctx.globalAlpha = fall

    const dustColor = i % 3 ? '#b090ff' : '#c8a878'

    fillRect(
      ctx,
      dustColor,
      x + Math.cos(angle) * reach * 34,
      top - reach * 22 + Math.sin(angle) * reach * 6,
      1,
      1,
    )
  }

  ctx.globalAlpha = 1
}

function drawArc(ctx: Ctx, { x, y }: Point, size: number, turn: number): void {
  for (let i = 0; i < 16; i++) {
    const angle = turn + i * 0.14

    fillRect(
      ctx,
      '#7a5ad0',
      x + Math.cos(angle) * HOLE.x * size,
      y + Math.sin(angle) * HOLE.y * size,
      1,
      1,
    )
  }
}
