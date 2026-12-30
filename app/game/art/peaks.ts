import { rockTone } from '#engine/materials'
import { noise } from '#engine/math'
import { fillRect, scaleColor } from '#engine/pixel'
import { TILE } from '../constants'
import { CAVE_MOUTH_COL, floorY } from '../level'
import { POLES } from './cableRoute'

type Ctx = CanvasRenderingContext2D

const MOUTH = CAVE_MOUTH_COL * TILE
const WOOD = { body: '#4a3424', dark: '#2e2016', light: '#6a4a30' }
const ROCK = { body: '#30262c', dark: '#18121a' }

export function drawPeaks(ctx: Ctx): void {
  drawBoulder(ctx, MOUTH + 22, floorY(CAVE_MOUTH_COL + 1), 10)
  drawBoulder(ctx, 4520, floorY(282), 7)
  drawDeadTree(ctx, 4460, floorY(278))
  drawDeadTree(ctx, 4620, floorY(288))

  for (const { x, y } of POLES) {
    drawPole(ctx, x, y)
  }
}

function drawPole(ctx: Ctx, x: number, top: number): void {
  const floor = floorY(Math.floor(x / TILE))

  fillRect(ctx, WOOD.body, x - 1, top, 3, floor - top)
  fillRect(ctx, WOOD.light, x - 1, top, 1, floor - top)

  for (let y = top + 7; y < floor; y += 5) {
    fillRect(ctx, WOOD.dark, x + (y % 2), y, 1, 2 + (y % 3))
  }

  fillRect(ctx, WOOD.dark, x - 7, top + 3, 15, 2)

  const lampOffsets = [-6, 6]

  for (const dx of lampOffsets) {
    fillRect(ctx, '#c8ccd4', x + dx, top + 1, 1, 2)
  }
}

function drawBoulder(ctx: Ctx, x: number, floor: number, size: number): void {
  const high = Math.round(size * 1.3)

  for (let dy = 0; dy < high; dy++) {
    const rise = (high - dy) / high
    const roundness = Math.sqrt(1 - rise ** 2.6)
    const roughness = noise(Math.floor(dy / 3) + x)
    const half = Math.round(size * roundness + roughness - 0.5)

    for (let dx = -half; dx <= half; dx++) {
      const light = 1.3 - dy / high / 2 - (dx / size) * 0.22

      fillRect(
        ctx,
        scaleColor(rockTone(x + dx, floor - high + dy, ROCK.body), light),
        x + dx,
        floor - high + dy,
        1,
        1,
      )
    }
  }

  fillRect(ctx, ROCK.dark, x - size, floor - 1, size * 2, 1)
}

function drawDeadTree(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#1a1214', x, floor - 34, 2, 34)
  fillRect(ctx, '#1a1214', x - 1, floor - 12, 4, 12)
  fillRect(ctx, '#1a1214', x - 3, floor - 2, 8, 2)

  for (let y = floor - 32; y < floor - 2; y += 4) {
    fillRect(ctx, '#2c2024', x, y, 1, 2)
  }

  for (const [dx, dy, length, lean] of [
    [2, -26, 9, -1],
    [-1, -20, 7, -1],
    [2, -14, 6, 1],
  ] as const) {
    for (let i = 0; i < length; i++) {
      const branchShift = dx > 0 ? i : -i

      fillRect(ctx, '#1a1214', x + dx + branchShift, floor + dy + Math.round(i * lean * 0.6), 1, 1)
    }
  }
}
