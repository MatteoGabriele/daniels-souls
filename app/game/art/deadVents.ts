import { fillRect } from '#engine/pixel'
import { createCanvas } from './backdrop'
import { drawBricks } from './bricks'
import type { Block, Space } from './spaceLight'

type Ctx = CanvasRenderingContext2D

const HOLE = '#000000'
const RUN: Block = { x: 116, y: 13, width: 110, height: 15 }
const OPEN_VENT: Block = { x: 48, y: 15, width: 17, height: 14 }
const SLATTED_VENT: Block = { x: 84, y: 33, width: 17, height: 13 }
const PANEL = 32

export const WALL: Space = { width: 226, height: 64, blocks: [] }

export function bakeDeadVents(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(WALL.width, WALL.height)

  drawBricks(ctx, WALL.width, WALL.height)
  drawFrame(ctx, OPEN_VENT)
  drawFrame(ctx, SLATTED_VENT)
  drawSlats(ctx, SLATTED_VENT)
  drawRun(ctx, RUN)

  return canvas
}

function drawFrame(ctx: Ctx, { x, y, width, height }: Block): void {
  fillRect(ctx, '#3a3440', x, y + height, width + 1, 1)
  fillRect(ctx, '#a4acb8', x, y, width, height)
  fillRect(ctx, '#e0e6f0', x, y, width, 1)
  fillRect(ctx, HOLE, x + 2, y + 2, width - 4, height - 4)
  fillRect(ctx, '#5c626c', x + 2, y + height - 3, width - 4, 1)
}

function drawSlats(ctx: Ctx, { x, y, width, height }: Block): void {
  for (let line = 3; line < height - 3; line += 3) {
    fillRect(ctx, '#b4bcc8', x + 2, y + line, width - 4, 1)
  }

  fillRect(ctx, HOLE, x + 9, y + 6, width - 11, 1)
}

function drawRun(ctx: Ctx, { x, y, width, height }: Block): void {
  fillRect(ctx, '#98a0ac', x, y, width, height)
  fillRect(ctx, '#e0e6f0', x, y, width, 1)
  fillRect(ctx, '#4c525c', x, y + height - 2, width, 2)

  for (let seam = x + PANEL; seam < x + width; seam += PANEL) {
    fillRect(ctx, '#3c4048', seam, y, 1, height)
  }

  fillRect(ctx, '#c4ccd8', x, y - 1, 3, height + 2)
  fillRect(ctx, HOLE, x + 3, y + 2, 5, height - 4)
}
