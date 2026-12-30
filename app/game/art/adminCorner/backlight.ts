import { addGlow, fillRect } from '#engine/pixel'
import { FLOOR } from './layout'

type Ctx = CanvasRenderingContext2D

export interface Box {
  x: number
  y: number
  width: number
  height: number
}

const SOURCE = { x: 160, y: 141, reach: 50 }
const VIEW = { left: 142, top: 124, width: 60, height: 36 }
const RAMP = ['#4a2412', '#7e4220', '#b8682c', '#e08e3c', '#f8b860', '#ffe2a4']
const FLOOR_ROWS = 5

const isOpen = new Uint8Array(VIEW.width * VIEW.height)

function mark({ x, y, width, height }: Box, value: number): void {
  const top = Math.max(0, y - VIEW.top)
  const bottom = Math.min(VIEW.height, y + height - VIEW.top)
  const left = Math.max(0, x - VIEW.left)
  const right = Math.min(VIEW.width, x + width - VIEW.left)

  for (let row = top; row < bottom; row++) {
    for (let column = left; column < right; column++) {
      isOpen[row * VIEW.width + column] = value
    }
  }
}

const openAt = (column: number, row: number) => {
  if (column < 0 || row < 0 || column >= VIEW.width || row >= VIEW.height) {
    return 0
  }

  return isOpen[row * VIEW.width + column] ?? 0
}

function powerAt(x: number, y: number, time: number): number {
  const far = Math.hypot(x - SOURCE.x, (y - SOURCE.y) * 1.2) / SOURCE.reach

  const brightness = Math.max(0.06, 0.86 - far * 0.8)
  const shimmer = Math.sin(time * 1.4 + x * 0.35 + y * 0.2) * 0.05

  return brightness + shimmer
}

export function drawBacklight(
  ctx: Ctx,
  time: number,
  strength: number,
  openings: Box[],
  things: Box[],
): void {
  isOpen.fill(0)

  for (const box of openings) {
    mark(box, 1)
  }

  for (const box of things) {
    mark(box, 0)
  }

  ctx.save()
  ctx.globalAlpha = strength * 0.5

  for (const { x, y, width, height } of things) {
    fillRect(ctx, '#0c070c', x, y, width, height)
  }

  for (let row = 0; row < VIEW.height; row++) {
    for (let column = 0; column < VIEW.width; column++) {
      const x = VIEW.left + column
      const y = VIEW.top + row
      const power = powerAt(x, y, time)

      if (openAt(column, row)) {
        const dither = (x + y) % 2 ? 0.25 : -0.25

        const level = Math.max(
          0,
          Math.min(RAMP.length - 1, Math.round(power * (RAMP.length - 0.6) + dither)),
        )

        ctx.globalAlpha = strength
        fillRect(ctx, RAMP[level] ?? '#ffc878', x, y, 1, 1)

        continue
      }

      const near = Math.max(
        openAt(column - 1, row),
        openAt(column + 1, row),
        openAt(column, row - 1),
        openAt(column, row + 1),
      )

      let wide: number

      if (near) {
        wide = 0
      } else {
        wide = Math.max(
          openAt(column - 2, row),
          openAt(column + 2, row),
          openAt(column, row - 2),
          openAt(column, row + 2),
        )
      }

      if (!near && !wide) {
        continue
      }

      const glow = near ? 0.5 : 0.2

      ctx.globalAlpha = strength * power * glow
      fillRect(ctx, '#ff9a3c', x, y, 1, 1)
    }
  }

  drawFloorLight(ctx, strength)
  ctx.restore()
  addGlow(ctx, 'rgba(255,160,70,.4)', SOURCE.x, SOURCE.y, 50, strength * 0.16)
}

function drawFloorLight(ctx: Ctx, strength: number): void {
  for (let row = 0; row < FLOOR_ROWS; row++) {
    for (let x = VIEW.left - 6; x < VIEW.left + VIEW.width + 6; x++) {
      const column = Math.round(SOURCE.x + (x - SOURCE.x) / (1.04 + row * 0.04)) - VIEW.left
      let count = 0

      for (let y = 0; y < VIEW.height; y++) {
        count += openAt(column, y)
      }

      ctx.globalAlpha =
        strength *
        Math.min(0.5, count * 0.03) *
        (1 - row / (FLOOR_ROWS + 1)) *
        powerAt(x, SOURCE.y, 0)

      if (count) {
        fillRect(ctx, '#ffb458', x, FLOOR + row, 1, 1)
      }
    }
  }
}
