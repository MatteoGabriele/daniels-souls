import { fillRect } from '#engine/pixel'
import { FORGE } from '../forge'

type Ctx = CanvasRenderingContext2D

const IRON = { body: '#3a3e48', light: '#6a7080', dark: '#24262e' }
const BRICK = { body: '#5a2a20', mortar: '#3a1a14', light: '#6e3a2a' }
const WOOD = { body: '#6a4424', dark: '#4a2e18' }

export const HEARTH = { left: FORGE.hearthX - 12, right: FORGE.hearthX + 12, top: FORGE.floor - 15 }
export const ANVIL_TOP = FORGE.floor - 14

export const BELLOWS = {
  left: HEARTH.right + 2,
  right: FORGE.bellowsX - 2,
  bottom: FORGE.floor - 6,
}

export function drawForgeShop(ctx: Ctx): void {
  drawChimney(ctx)
  drawHearth(ctx)
  drawAnvil(ctx, FORGE.anvilX, FORGE.floor)
  drawBarrel(ctx, FORGE.hammerX - 14, FORGE.floor)
  drawBellowsStand(ctx)
}

function drawChimney(ctx: Ctx): void {
  const x = FORGE.hearthX
  const floor = FORGE.floor

  fillRect(ctx, IRON.dark, x - 4, floor - 92, 8, 50)
  fillRect(ctx, IRON.body, x - 3, floor - 92, 2, 50)

  for (let y = floor - 88; y < floor - 44; y += 10) {
    fillRect(ctx, IRON.light, x - 4, y, 8, 1)
  }

  fillRect(ctx, IRON.body, x - 6, floor - 95, 12, 3)

  for (let row = 0; row < 14; row++) {
    const half = 6 + row

    const bandColor = row % 5 ? IRON.dark : IRON.body

    fillRect(ctx, bandColor, x - half, floor - 44 + row, half * 2, 1)
  }

  fillRect(ctx, IRON.light, x - 20, floor - 31, 40, 1)
}

function drawHearth(ctx: Ctx): void {
  const { left, right, top } = HEARTH

  fillRect(ctx, BRICK.body, left, top, right - left, FORGE.floor - top)

  for (let y = top + 3; y < FORGE.floor; y += 4) {
    fillRect(ctx, BRICK.mortar, left, y, right - left, 1)

    const brickShift = (y / 4) % 2 ? 2 : 6

    for (let x = left + brickShift; x < right; x += 8) {
      fillRect(ctx, BRICK.mortar, x, y - 3, 1, 3)
    }
  }

  fillRect(ctx, '#6a5a5a', left - 1, top - 1, right - left + 2, 2)
  fillRect(ctx, '#1a0e0e', left + 1, top - 2, right - left - 2, 1)
  fillRect(ctx, BRICK.light, left, top + 1, 1, FORGE.floor - top - 1)
}

function drawAnvil(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, WOOD.body, x - 5, floor - 5, 10, 5)
  fillRect(ctx, WOOD.dark, x - 5, floor - 5, 10, 1)
  fillRect(ctx, IRON.dark, x - 5, floor - 7, 10, 2)
  fillRect(ctx, IRON.body, x - 3, floor - 11, 6, 4)
  fillRect(ctx, IRON.body, x - 7, floor - 14, 14, 3)
  fillRect(ctx, IRON.light, x - 7, floor - 14, 14, 1)
  fillRect(ctx, IRON.body, x - 11, floor - 14, 4, 2)
  fillRect(ctx, IRON.body, x - 13, floor - 14, 2, 1)
  fillRect(ctx, IRON.dark, x - 7, floor - 12, 14, 1)
}

function drawBarrel(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, WOOD.body, x - 4, floor - 11, 9, 11)
  fillRect(ctx, WOOD.dark, x - 4, floor - 11, 1, 11)

  const hoopRows = [floor - 9, floor - 3]

  for (const y of hoopRows) {
    fillRect(ctx, IRON.dark, x - 4, y, 9, 1)
  }

  fillRect(ctx, '#1e3a4a', x - 3, floor - 11, 7, 1)
}

function drawBellowsStand(ctx: Ctx): void {
  const { left, right, bottom } = BELLOWS

  fillRect(ctx, IRON.dark, HEARTH.right, bottom - 3, left - HEARTH.right + 1, 2)

  const postColumns = [left + 2, right - 3]

  for (const x of postColumns) {
    fillRect(ctx, WOOD.dark, x, bottom, 1, FORGE.floor - bottom)
  }

  fillRect(ctx, WOOD.body, left, bottom, right - left, 1)
}
