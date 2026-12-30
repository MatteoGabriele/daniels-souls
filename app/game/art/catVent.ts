import { fillRect } from '#engine/pixel'
import { createCanvas } from './backdrop'
import { DUCT_HEIGHT, DUCT_LIP, drawDuctShell } from './ductShell'
import type { Block, Space } from './spaceLight'
import { drawWeb, type Web } from './webs'

type Ctx = CanvasRenderingContext2D

const MARGIN = { top: 7, bottom: 5 }
const FLOOR = MARGIN.top + DUCT_HEIGHT
const BOX: Block = { x: 47, y: FLOOR - 8, width: 11, height: 8 }

const WEBS: Web[] = [
  { x: 18, y: MARGIN.top + 2, side: 1, down: 1, size: 13 },
  { x: 64, y: MARGIN.top + 2, side: -1, down: 1, size: 12 },
  { x: 85, y: FLOOR - 1, side: -1, down: -1, size: 8 },
]

export const VENT: Space = { width: 88, height: FLOOR + DUCT_LIP + MARGIN.bottom, blocks: [BOX] }

export function bakeCatVent(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(VENT.width, VENT.height)

  drawDuctShell(ctx, 0, MARGIN.top, VENT.width)

  for (const web of WEBS) {
    drawWeb(ctx, web)
  }

  drawBlanket(ctx)
  drawBox(ctx, BOX)

  return canvas
}

function drawBlanket(ctx: Ctx): void {
  fillRect(ctx, '#a8636c', 63, FLOOR - 2, 13, 1)
  fillRect(ctx, '#7a4650', 62, FLOOR - 1, 16, 1)
}

function drawBox(ctx: Ctx, { x, y, width, height }: Block): void {
  fillRect(ctx, '#a07c54', x, y, width, height)
  fillRect(ctx, '#c49c6c', x, y, width, 1)
  fillRect(ctx, '#cdb48c', x + 4, y, 3, 3)
}
