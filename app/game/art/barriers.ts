import { ROWS, TILE } from '../constants'
import { WALL_HEALTH, type Wall } from '../entities'
import { drawText, fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const CRACKS = 5

export function drawCrackedWall(ctx: Ctx, wall: Wall, clock: number): void {
  const x = wall.col * TILE
  fillRect(ctx, '#4a2e2c', x, 0, TILE, FLOOR)
  for (let y = 0; y < FLOOR; y += 6) {
    fillRect(ctx, '#2e1c1c', x, y + 5, TILE, 1)
    fillRect(ctx, '#2e1c1c', x + ((y / 6) % 2 ? 4 : 11), y, 1, 5)
    fillRect(ctx, '#6a4440', x, y, TILE, 1)
  }
  fillRect(ctx, '#1e1212', x, 0, 1, FLOOR)
  fillRect(ctx, '#1e1212', x + TILE - 1, 0, 1, FLOOR)
  const cracks = 1 + Math.ceil((1 - wall.health / WALL_HEALTH) * (CRACKS - 1))
  for (let k = 0; k < cracks; k++) drawCrack(ctx, x, FLOOR - 10 - k * 13, k)
  if (clock - wall.hitAt < 0.08) {
    ctx.globalAlpha = 0.5
    fillRect(ctx, '#ffffff', x, 0, TILE, FLOOR)
    ctx.globalAlpha = 1
  }
}

function drawCrack(ctx: Ctx, x: number, y: number, seed: number): void {
  for (let i = 0; i < 9; i++) {
    const offset = ((i * 5 + seed * 7) % 9) - 4
    fillRect(ctx, '#140a0a', x + 7 + offset, y - i, 1, 1)
    if (i % 3 === 0) fillRect(ctx, '#140a0a', x + 8 + offset, y - i, 1, 1)
  }
}

export function drawVipCurtain(ctx: Ctx, col: number, open: boolean): void {
  const x = col * TILE
  fillRect(ctx, '#c9a040', x - 2, 0, TILE + 4, 3)
  if (open) {
    fillRect(ctx, '#7a0e22', x + TILE - 5, 3, 5, FLOOR - 3)
    fillRect(ctx, '#5a0818', x + TILE - 3, 3, 1, FLOOR - 3)
    fillRect(ctx, '#e8c050', x + TILE - 6, 90, 7, 2)
    return
  }
  fillRect(ctx, '#7a0e22', x, 3, TILE, FLOOR - 3)
  for (let fold = 2; fold < TILE; fold += 4) fillRect(ctx, '#5a0818', x + fold, 3, 1, FLOOR - 3)
  fillRect(ctx, '#e8c050', x + 1, FLOOR - 52, TILE - 2, 9)
  drawText(ctx, 'VIP', x + 2, FLOOR - 50, '#5a0818')
}
