import { fillRect } from '#engine/pixel'

type Ctx = CanvasRenderingContext2D

const PANEL = 32
export const DUCT_HEIGHT = 21
export const DUCT_LIP = 4

export function drawDuctShell(ctx: Ctx, left: number, top: number, width: number): void {
  const floor = top + DUCT_HEIGHT

  fillRect(ctx, '#59616e', left, top, width, DUCT_HEIGHT)
  fillRect(ctx, '#7a8492', left, top + 7, width, 5)
  fillRect(ctx, '#454c58', left, floor - 5, width, 5)

  for (let x = left; x < left + width; x += PANEL) {
    drawPanelSeam(ctx, x, top)
  }

  fillRect(ctx, '#a8b2c0', left, top, width, 1)
  fillRect(ctx, '#2a3038', left, top + 1, width, 1)
  fillRect(ctx, '#b4becc', left, floor, width, 1)
  fillRect(ctx, '#3a414c', left, floor + 1, width, DUCT_LIP - 1)
}

function drawPanelSeam(ctx: Ctx, x: number, top: number): void {
  fillRect(ctx, '#2a3038', x, top, 1, DUCT_HEIGHT)
  fillRect(ctx, '#98a2b0', x + 1, top, 1, DUCT_HEIGHT)

  const screwRows = [top + 4, top + DUCT_HEIGHT - 4]

  for (const y of screwRows) {
    fillRect(ctx, '#c0cad8', x + 3, y, 1, 1)
    fillRect(ctx, '#c0cad8', x - 3, y, 1, 1)
  }
}
