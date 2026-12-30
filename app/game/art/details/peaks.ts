import { fillRect } from '#engine/pixel'
import { floorY } from '../../level'
import { TILE } from '../../constants'

type Ctx = CanvasRenderingContext2D

const CAIRNS = [4396]
const GRASS = [4376, 4410, 4444, 4532, 4600, 4710]
const WARNING_X = 4615
const floorAt = (x: number) => floorY(Math.floor(x / TILE))

export function drawPeaksDetails(ctx: Ctx): void {
  for (const x of CAIRNS) {
    drawCairn(ctx, x, floorAt(x))
  }

  drawHeatSign(ctx, WARNING_X, floorAt(WARNING_X))
}

function drawCairn(ctx: Ctx, x: number, floor: number): void {
  for (const [dy, half, color] of [
    [3, 6, '#7a6a72'],
    [6, 4, '#9a8890'],
    [8, 3, '#7a6a72'],
    [10, 1, '#b0a0a8'],
  ] as const) {
    const isBigStone = dy === 3 || dy === 6
    const stoneHeight = isBigStone ? 3 : 2

    fillRect(ctx, color, x - half + (dy % 2), floor - dy, half * 2, stoneHeight)
  }
}

function drawHeatSign(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#8a7a72', x, floor - 12, 1, 12)

  for (let row = 0; row < 9; row++) {
    const half = Math.floor(row / 2) + 1

    fillRect(ctx, '#e8b82a', x - half, floor - 21 + row, half * 2 + 1, 1)
  }

  const lineOffsets = [-2, 0, 2]

  for (const dx of lineOffsets) {
    fillRect(ctx, '#20140c', x + dx, floor - 16, 1, 3)
  }
}

export function drawPeaksLife(ctx: Ctx, clock: number): void {
  for (const x of GRASS) {
    const floor = floorAt(x)
    const bend = Math.round(Math.sin(clock * 1.8 + x * 0.05) * 1.2)

    for (const [dx, height] of [
      [0, 5],
      [2, 7],
      [4, 4],
    ] as const) {
      fillRect(ctx, '#5a4634', x + dx, floor - 2, 1, 2)
      fillRect(ctx, '#7a6044', x + dx + bend, floor - height, 1, height - 2)
    }
  }
}
