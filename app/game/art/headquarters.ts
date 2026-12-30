import { drawStreaks } from '#engine/materials'
import { fillRect } from '#engine/pixel'
import { TILE } from '../constants'
import { HQ_DOOR_COL, UNDERGROUND_X } from '../level'
import { drawFacade } from './campus/facade'

type Ctx = CanvasRenderingContext2D

const ROOF_Y = 32
export const CEILING_Y = 46
const CONCRETE = { wall: '#c4c8d2', shade: '#a4a8b4', line: '#8c909c' }

const ABOVE = {
  wall: '#1a1d26',
  pillar: '#2a2e3a',
  skirting: '#0e1016',
  door: '#12141b',
  light: '#e8b060',
}

const DOOR_X = HQ_DOOR_COL * TILE

export function drawHeadquarters(ctx: Ctx): void {
  drawFacade(ctx)
  drawShell(ctx)
}

function drawFloorAbove(ctx: Ctx, left: number, width: number): void {
  fillRect(ctx, ABOVE.wall, left, 0, width, ROOF_Y)

  for (let x = left + 26, i = 0; x < left + width - 30; x += 74, i++) {
    fillRect(ctx, ABOVE.pillar, x, 0, 7, ROOF_Y)

    if (i % 3 === 1) {
      drawDoorAbove(ctx, x + 34)
    } else {
      drawCabinetsAbove(ctx, x + 20, 2 + (i % 2))
    }
  }

  fillRect(ctx, ABOVE.skirting, left, ROOF_Y - 3, width, 3)
}

function drawDoorAbove(ctx: Ctx, x: number): void {
  fillRect(ctx, ABOVE.pillar, x - 2, 4, 20, ROOF_Y - 4)
  fillRect(ctx, ABOVE.door, x, 6, 16, ROOF_Y - 6)
  fillRect(ctx, ABOVE.light, x, ROOF_Y - 1, 16, 1)
}

function drawCabinetsAbove(ctx: Ctx, x: number, count: number): void {
  for (let i = 0; i < count; i++) {
    fillRect(ctx, ABOVE.pillar, x + i * 13, 12, 12, ROOF_Y - 12)

    const handleRows = [15, 22]

    for (const y of handleRows) {
      fillRect(ctx, ABOVE.skirting, x + i * 13 + 4, y, 4, 1)
    }
  }
}

function drawShell(ctx: Ctx): void {
  const width = UNDERGROUND_X - DOOR_X

  fillRect(ctx, CONCRETE.wall, DOOR_X, ROOF_Y, width, CEILING_Y - ROOF_Y - 4)
  fillRect(ctx, CONCRETE.shade, DOOR_X, ROOF_Y, width, 2)

  for (let x = DOOR_X + 12; x < DOOR_X + width; x += 34) {
    fillRect(ctx, '#82868f', x, ROOF_Y + 2, 1, CEILING_Y - ROOF_Y - 7)
  }

  drawStreaks(ctx, { left: DOOR_X, top: ROOF_Y + 2, width, height: 7 }, 150, 7, 0.4)
  fillRect(ctx, CONCRETE.line, DOOR_X, CEILING_Y - 5, width, 1)
  fillRect(ctx, '#14161e', DOOR_X, CEILING_Y - 4, width, 4)
  drawFloorAbove(ctx, DOOR_X, width)
}
