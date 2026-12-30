import { darker, drawGrain, lighter } from '#engine/materials'
import { noise } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { COLORS, COUNTER, CUPBOARD, FLOOR } from './layout'
import { cloudAt, drawBoard } from './shapes'

type Ctx = CanvasRenderingContext2D

const { sage, wood, brass } = COLORS
const { left: LEFT, right: RIGHT, top: TOP, shelf: SHELF } = CUPBOARD
const PLANK = 7

export function drawCupboard(ctx: Ctx): void {
  drawBackBoards(ctx)
  drawShelfBoard(ctx)

  const stiles = [LEFT - 2, RIGHT - 3]

  for (const x of stiles) {
    drawStile(ctx, x)
  }

  drawHinges(ctx)
  drawWorktop(ctx)
}

function drawBackBoards(ctx: Ctx): void {
  for (let x = LEFT; x < RIGHT; x++) {
    const plank = Math.floor((x - LEFT) / PLANK)
    const board = darker(wood, 0.3 + noise(plank * 5) * 0.12)

    for (let y = TOP; y < FLOOR; y++) {
      const grain = cloudAt(x * 3, y * 0.5 + plank * 40, 3)
      const damp = Math.max(0, (y - FLOOR + 16) / 40)

      fillRect(ctx, darker(board, Math.round((grain * 0.24 + damp) * 10) / 10), x, y, 1, 1)
    }

    if ((x - LEFT) % PLANK === 0) {
      fillRect(ctx, darker(wood, 0.72), x, TOP, 1, FLOOR - TOP)
    }

    if ((x - LEFT) % PLANK === 1) {
      fillRect(ctx, darker(wood, 0.24), x, TOP, 1, FLOOR - TOP)
    }
  }

  for (const [dx, dy] of [
    [11, 44],
    [46, 30],
    [25, 26],
  ] as const) {
    fillRect(ctx, darker(wood, 0.62), LEFT + dx, TOP + dy, 3, 2)
    fillRect(ctx, darker(wood, 0.75), LEFT + dx + 1, TOP + dy, 1, 2)
  }
}

function drawShelfBoard(ctx: Ctx): void {
  fillRect(ctx, 'rgba(8,4,12,.5)', LEFT, SHELF + 3, RIGHT - LEFT, 3)
  drawBoard(ctx, darker(wood, 0.08), LEFT, SHELF, RIGHT - LEFT, 3)

  const bracketColumns = [LEFT + 3, RIGHT - 6]

  for (const x of bracketColumns) {
    fillRect(ctx, darker(brass, 0.4), x, SHELF + 3, 3, 4)
    fillRect(ctx, brass, x, SHELF + 3, 1, 4)
  }
}

function drawStile(ctx: Ctx, x: number): void {
  drawBoard(ctx, sage, x, TOP, 5, FLOOR - TOP)

  for (let i = 0; i < 9; i++) {
    const y = TOP + 3 + Math.floor(noise(x + i * 3) * (FLOOR - TOP - 8))
    const isEdge = noise(x + i) > 0.5

    const grainX = isEdge ? x : x + 4

    const grainHeight = 1 + Math.floor(noise(i + x * 2) * 3)

    fillRect(ctx, darker(wood, 0.2), grainX, y, 1, grainHeight)
    fillRect(ctx, darker(sage, 0.16), x + 2, y + 4, 1, 4)
  }

  for (let y = FLOOR - 9; y < FLOOR; y++) {
    fillRect(ctx, `rgba(30,18,16,${0.06 * (y - FLOOR + 10)})`, x, y, 5, 1)
  }
}

function drawHinges(ctx: Ctx): void {
  const hingeRows = [TOP + 8, FLOOR - 18]

  for (const y of hingeRows) {
    fillRect(ctx, darker(brass, 0.45), LEFT - 1, y, 3, 9)
    fillRect(ctx, brass, LEFT - 1, y, 2, 8)
    fillRect(ctx, lighter(brass, 0.6), LEFT - 1, y, 1, 7)

    const screwRows = [1, 6]

    for (const dy of screwRows) {
      fillRect(ctx, darker(brass, 0.6), LEFT, y + dy, 1, 1)
    }
  }
}

function drawWorktop(ctx: Ctx): void {
  const { left, right, top, thick } = COUNTER

  fillRect(ctx, 'rgba(8,4,12,.5)', left, top + thick, right - left, 3)
  drawBoard(ctx, wood, left, top, right - left, thick)
  drawGrain(ctx, wood, left, top, right - left, thick)
  fillRect(ctx, lighter(wood, 0.4), left, top, right - left, 1)

  for (const [dx, wide] of [
    [17, 3],
    [38, 2],
    [52, 4],
  ] as const) {
    fillRect(ctx, darker(wood, 0.45), left + dx, top, wide, 1)
  }

  const dentOffsets = [9, 33, 47]

  for (const dx of dentOffsets) {
    fillRect(ctx, darker(wood, 0.4), left + dx, top + 1, 1, 2)
  }
}
