import { fillEllipse, fillRect, noise } from '../../pixel'
import { FLOOR, SACK } from './layout'
import { cloudAt, darker, drawBall, lighter } from './shapes'

type Ctx = CanvasRenderingContext2D

const BURLAP = '#a88658'
const POTATO = '#a87c48'
const ROLL = 6
const { left: LEFT, width: WIDTH, height: HEIGHT } = SACK

export function drawPotatoSack(ctx: Ctx): void {
  fillEllipse(ctx, LEFT + WIDTH / 2, FLOOR - 1, WIDTH / 2 + 4, 2, 'rgba(8,4,12,.6)')
  for (const [dx, dy, wide, high] of [[10, -1, 6, 5], [20, -2, 6, 5], [15, -5, 6, 5]] as const) drawPotato(ctx, LEFT + dx, FLOOR - HEIGHT + dy, wide, high)
  drawBody(ctx)
  drawRoll(ctx)
  drawPotato(ctx, LEFT - 9, FLOOR - 5, 6, 4)
}

const edgeAt = (row: number) => Math.round(2.5 - Math.sin((row / HEIGHT) * Math.PI * 0.86) * 3.4 + Math.sin(row * 0.45) * 0.5)

function drawBody(ctx: Ctx): void {
  for (let row = 0; row < HEIGHT; row++) {
    const inset = edgeAt(row)
    const y = FLOOR - HEIGHT + row
    fillRect(ctx, darker(BURLAP, 0.78), LEFT + inset - 1, y, WIDTH - inset * 2 + 2, 1)
    for (let column = inset; column < WIDTH - inset; column++) {
      const round = Math.abs(column / WIDTH - 0.34) * 0.62
      const fold = Math.max(0, cloudAt(column * 1.6 + row * 0.35, row * 0.3, 5) - 0.45) * 0.8
      const weave = (column + row) % 2 ? 0.1 : (column + row * 3) % 4 === 0 ? -0.08 : 0
      const grime = Math.max(0, (row - HEIGHT + 9) / 26)
      const shade = Math.round((round + fold + weave + grime) * 14) / 14
      fillRect(ctx, shade < 0.06 ? lighter(BURLAP, 0.16) : darker(BURLAP, Math.min(0.72, shade)), LEFT + column, y, 1, 1)
    }
  }
  for (let i = 0; i < 7; i++) {
    fillRect(ctx, '#e0cca0', LEFT + 6, FLOOR - 34 + i * 4, 2, 1)
    fillRect(ctx, darker(BURLAP, 0.6), LEFT + 6, FLOOR - 33 + i * 4, 2, 1)
  }
  for (let i = 0; i < 6; i++) fillRect(ctx, lighter(BURLAP, 0.3), LEFT + noise(i) * 14, FLOOR - 4 - noise(i + 9) * 34, 1, 2)
}

function drawRoll(ctx: Ctx): void {
  const top = FLOOR - HEIGHT + 1
  for (let column = -1; column < WIDTH + 1; column++) {
    const sag = Math.round(Math.sin(column * 0.4) * 0.8)
    for (let row = 0; row < ROLL; row++) {
      const shade = Math.abs(row / ROLL - 0.3) * 0.7 + (noise(column * 5 + row) > 0.7 ? 0.12 : 0)
      fillRect(ctx, row === 1 ? lighter(BURLAP, 0.24) : darker(BURLAP, shade), LEFT + column, top + sag + row, 1, 1)
    }
    fillRect(ctx, darker(BURLAP, 0.7), LEFT + column, top + sag + ROLL, 1, 1)
  }
}

function drawPotato(ctx: Ctx, x: number, y: number, wide: number, high: number): void {
  if (y + high > FLOOR - 3) fillEllipse(ctx, x + 1, FLOOR - 1, wide + 1, 1, 'rgba(8,4,12,.55)')
  drawBall(ctx, POTATO, x, y, wide, high)
  for (let i = 0; i < 6; i++) {
    const [dx, dy] = [Math.round((noise(x + i) - 0.5) * wide * 1.3), Math.round((noise(x + i + 20) - 0.5) * high * 1.2)]
    fillRect(ctx, darker(POTATO, i % 2 ? 0.45 : 0.3), x + dx, y + dy, i % 2 ? 1 : 2, 1)
  }
}
