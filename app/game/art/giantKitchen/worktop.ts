import { fillEllipse, fillRect, noise } from '../../pixel'
import { COUNTER } from './layout'
import { cloudAt, darker, drawBoard, drawJar, lighter } from './shapes'

type Ctx = CanvasRenderingContext2D

const { left: LEFT, top: TOP } = COUNTER
const LEAVES = 36
export const MUG = { x: LEFT + 43, width: 13, height: 14 }

export function drawWorktopThings(ctx: Ctx): void {
  drawPlant(ctx, LEFT + 11)
  drawChoppingBoard(ctx, LEFT + 23)
  drawMug(ctx)
}

function drawPlant(ctx: Ctx, x: number): void {
  for (const lean of [-4, 0, 4]) for (let step = 0; step < 15; step++) fillRect(ctx, '#3a5430', x + Math.round((lean * step) / 14), TOP - 14 - step, 1, 1)
  for (let i = 0; i < LEAVES; i++) {
    const [turn, reach] = [noise(i * 3) * Math.PI * 2, Math.sqrt(noise(i * 5 + 1))]
    const [left, y] = [Math.round(x + Math.cos(turn) * reach * 9), Math.round(TOP - 26 + Math.sin(turn) * reach * 9)]
    const color = ['#2c5c3a', '#357046', '#438a54', '#5aa264'][Math.min(3, Math.floor(i / 9))] ?? '#357046'
    const side = left < x ? -1 : 1
    fillEllipse(ctx, left, y + 1, 3, 2, darker(color, 0.55))
    fillEllipse(ctx, left, y, 3, 2, color)
    fillRect(ctx, lighter(color, 0.3), left - 1, y - 1, 2, 1)
    fillRect(ctx, darker(color, 0.3), left - 1, y, 3, 1)
    fillRect(ctx, color, left + side * 4, y + 1, 1, 1)
  }
  drawJar(ctx, '#b0603c', x - 6, TOP, 13, 13)
  drawBoard(ctx, '#c8744a', x - 8, TOP - 15, 17, 4)
  for (let i = 0; i < 9; i++) fillRect(ctx, i % 3 ? darker('#b0603c', 0.3) : '#d8b49a', x - 5 + noise(i) * 10, TOP - 10 + noise(i + 9) * 8, i % 3 ? 1 : 2, 1)
}

function drawChoppingBoard(ctx: Ctx, x: number): void {
  const color = '#c08a54'
  drawBoard(ctx, color, x, TOP - 27, 15, 27)
  for (let y = TOP - 25; y < TOP - 1; y++) {
    for (let dx = 1; dx < 14; dx++) if (cloudAt(dx * 3 + 20, y * 0.4, 3) > 0.6) fillRect(ctx, darker(color, 0.13), x + dx, y, 1, 1)
  }
  fillRect(ctx, darker(color, 0.65), x + 6, TOP - 25, 3, 2)
  fillRect(ctx, lighter(color, 0.3), x + 6, TOP - 23, 3, 1)
  for (let i = 0; i < 9; i++) {
    const [left, y] = [x + 2 + noise(i * 7) * 5, TOP - 5 - noise(i * 3) * 14]
    for (let step = 0; step < 5; step++) fillRect(ctx, darker(color, 0.34), left + step, y - Math.floor(step * (0.2 + noise(i) * 0.5)), 1, 1)
  }
  for (const [dx, dy] of [[8, 7], [9, 8], [4, 12]] as const) fillRect(ctx, 'rgba(120,36,40,.4)', x + dx, TOP - dy, 2, 1)
}

function drawMug(ctx: Ctx): void {
  const { x, width, height } = MUG
  const color = '#d2643c'
  for (const [dx, dy, wide, high] of [[width, 11, 4, 2], [width + 3, 10, 2, 7], [width, 4, 4, 2]] as const) fillRect(ctx, darker(color, 0.25), x + dx, TOP - dy, wide, high)
  drawJar(ctx, color, x, TOP, width, height)
  fillRect(ctx, '#f0dcae', x, TOP - 8, width, 3)
  fillRect(ctx, darker('#f0dcae', 0.3), x + width - 4, TOP - 8, 4, 3)
  fillRect(ctx, '#4a2818', x + 2, TOP - height, width - 4, 1)
  fillRect(ctx, '#e8d0b0', x + 9, TOP - height, 2, 1)
  for (const [dx, long] of [[3, 5], [4, 3], [8, 4]] as const) fillRect(ctx, 'rgba(70,34,20,.55)', x + dx, TOP - height + 1, 1, long)
  fillRect(ctx, 'rgba(60,30,20,.6)', x - 1, TOP - 1, width + 4, 1)
}
