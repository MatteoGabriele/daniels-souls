import { TILE } from '../constants'
import { CAVE_MOUTH_COL, floorY } from '../level'
import { fillEllipse, fillRect } from '../pixel'
import { POLES } from './cableRoute'

type Ctx = CanvasRenderingContext2D

const MOUTH = CAVE_MOUTH_COL * TILE
const WOOD = { body: '#4a3424', dark: '#2e2016', light: '#6a4a30' }
const ROCK = { body: '#2a2026', light: '#4a3a40', dark: '#18121a' }


export function drawPeaks(ctx: Ctx): void {
  drawBoulder(ctx, MOUTH + 22, floorY(CAVE_MOUTH_COL + 1), 10)
  drawBoulder(ctx, 3000, floorY(187), 7)
  drawDeadTree(ctx, 2940, floorY(183))
  drawDeadTree(ctx, 3216, floorY(201))
  for (const { x, y } of POLES) drawPole(ctx, x, y)
}

function drawPole(ctx: Ctx, x: number, top: number): void {
  const floor = floorY(Math.floor(x / TILE))
  fillRect(ctx, WOOD.body, x - 1, top, 3, floor - top)
  fillRect(ctx, WOOD.light, x - 1, top, 1, floor - top)
  fillRect(ctx, WOOD.dark, x - 7, top + 3, 15, 2)
  for (const dx of [-6, 6]) fillRect(ctx, '#c8ccd4', x + dx, top + 1, 1, 2)
}

function drawBoulder(ctx: Ctx, x: number, floor: number, size: number): void {
  fillEllipse(ctx, x, floor - size * 0.6, size, size * 0.7, ROCK.body)
  fillEllipse(ctx, x - size * 0.3, floor - size, size * 0.5, size * 0.3, ROCK.light)
  fillRect(ctx, ROCK.dark, x - size, floor - 1, size * 2, 1)
}

function drawDeadTree(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#1a1214', x, floor - 34, 2, 34)
  for (const [dx, dy, length, lean] of [[2, -26, 9, -1], [-1, -20, 7, -1], [2, -14, 6, 1]] as const) {
    for (let i = 0; i < length; i++) fillRect(ctx, '#1a1214', x + dx + (dx > 0 ? i : -i), floor + dy + Math.round(i * lean * 0.6), 1, 1)
  }
}
