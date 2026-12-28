import { fillEllipse, fillRect, mixColor, noise } from '../../pixel'
import { CEILING, CLOCK, COLORS, COUNTER, FLOOR, HOME, STOVE } from './layout'
import { darker, drawBoard, drawGrain, lighter } from './shapes'

type Ctx = CanvasRenderingContext2D

const { plaster, wood, cream, iron, brass } = COLORS
const TILES = { top: COUNTER.top - 25, size: 8 }

export function drawHomeWall(ctx: Ctx): void {
  const { left, right } = HOME
  for (let y = CEILING; y < FLOOR; y++) fillRect(ctx, mixColor('#6e5c50', plaster, (y - CEILING) / (FLOOR - CEILING)), left, y, right - left, 1)
  for (let i = 0; i < 90; i++) fillRect(ctx, noise(i) > 0.5 ? 'rgba(255,230,190,.08)' : 'rgba(20,10,20,.12)', left + noise(i + 3) * (right - left - 6), CEILING + noise(i + 40) * 110, 2 + Math.floor(noise(i + 8) * 5), 1)
  drawTiles(ctx)
  drawBeams(ctx)
  drawHood(ctx)
  drawWallClock(ctx)
}

function drawTiles(ctx: Ctx): void {
  const { left, top } = COUNTER
  const { right } = HOME
  const { top: from, size } = TILES
  fillRect(ctx, darker(cream, 0.45), left, from, right - left, top - from)
  for (let y = from; y < top; y += size) {
    for (let x = left; x < right; x += size) {
      const pick = noise(x * 3 + y * 7)
      const color = pick > 0.86 ? '#a8543c' : pick > 0.76 ? '#5f8078' : darker(cream, 0.08 + noise(x + y * 5) * 0.12)
      fillRect(ctx, color, x, y, size - 1, Math.min(size - 1, top - y))
      fillRect(ctx, lighter(color, 0.25), x, y, size - 1, 1)
      if (pick > 0.86) fillRect(ctx, lighter(color, 0.45), x + 3, y + 2, 1, 3)
    }
  }
}

function drawBeams(ctx: Ctx): void {
  const { left, right } = HOME
  const beam = darker(wood, 0.3)
  drawBoard(ctx, beam, left, CEILING, right - left, 6)
  drawGrain(ctx, beam, left, CEILING, right - left, 6)
  drawBoard(ctx, beam, left, CEILING, 6, FLOOR - CEILING)
  for (let y = CEILING + 12; y < FLOOR - 4; y += 5) fillRect(ctx, darker(beam, 0.2), left + 2 + (y % 3), y, 1, 4)
  for (const y of [CEILING + 10, FLOOR - 12]) fillRect(ctx, darker(iron, 0.1), left + 2, y, 2, 2)
}

function drawHood(ctx: Ctx): void {
  const middle = (STOVE.left + STOVE.right) / 2
  const copper = '#a8623a'
  for (let row = 0; row < 13; row++) {
    const half = 11 + Math.round(row ** 1.35 * 0.62)
    for (let dx = -half; dx < half; dx++) {
      const share = (dx + half) / (half * 2)
      fillRect(ctx, share > 0.2 && share < 0.32 ? lighter(copper, 0.3) : share > 0.72 ? darker(copper, 0.3) : copper, middle + dx, CEILING + 6 + row, 1, 1)
    }
  }
  fillRect(ctx, darker(copper, 0.35), middle - 31, CEILING + 19, 62, 4)
  fillRect(ctx, lighter(copper, 0.35), middle - 31, CEILING + 19, 62, 1)
  for (let x = middle - 28; x < middle + 30; x += 8) fillRect(ctx, brass, x, CEILING + 21, 1, 1)
}

function drawWallClock(ctx: Ctx): void {
  const { x, y } = CLOCK
  fillEllipse(ctx, x + 1, y + 1, 10, 10, 'rgba(10,6,14,.4)')
  fillEllipse(ctx, x, y, 10, 10, darker(wood, 0.2))
  fillEllipse(ctx, x, y, 8, 8, cream)
  for (let i = 0; i < 12; i++) fillRect(ctx, i % 3 ? '#a8967a' : iron, x + Math.round(Math.sin((i / 12) * Math.PI * 2) * 7), y - Math.round(Math.cos((i / 12) * Math.PI * 2) * 7), 1, 1)
}
