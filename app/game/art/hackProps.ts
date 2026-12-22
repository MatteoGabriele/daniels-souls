import { drawText, fillEllipse, fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

const STICKY_NOTES = ['#ffd84a', '#ff7ab0', '#7ae8ff', '#7ae87a']
const BUNTING = ['#ff5370', '#ffd84a', '#00dc82', '#7ab0ff', '#b48cff', '#ff9f40']

export function drawBeanBag(ctx: Ctx, x: number, floor: number, color: string): void {
  fillEllipse(ctx, x, floor - 5, 8, 5, color)
  fillEllipse(ctx, x + 2, floor - 9, 5, 3, color)
  fillEllipse(ctx, x - 2, floor - 7, 3, 2, '#ffffff33')
  fillRect(ctx, '#00000044', x - 9, floor - 1, 18, 1)
}

export function drawWhiteboard(ctx: Ctx, x: number, floor: number): void {
  for (const dx of [2, 27]) fillRect(ctx, '#6a6e7a', x + dx, floor - 34, 1, 34)
  fillRect(ctx, '#6a6e7a', x, floor - 36, 30, 22)
  fillRect(ctx, '#e8ecf0', x + 1, floor - 35, 28, 20)
  fillRect(ctx, '#3a6ac0', x + 4, floor - 31, 6, 4)
  fillRect(ctx, '#3a6ac0', x + 18, floor - 31, 6, 4)
  fillRect(ctx, '#c0263a', x + 10, floor - 29, 8, 1)
  fillRect(ctx, '#2a2e38', x + 11, floor - 25, 6, 4)
  fillRect(ctx, '#2a2e38', x + 14, floor - 27, 1, 2)
  STICKY_NOTES.forEach((color, i) => fillRect(ctx, color, x + 4 + i * 6, floor - 20, 3, 3))
}

export function drawPingPongTable(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#1e5a78', x, floor - 12, 30, 3)
  fillRect(ctx, '#ffffff', x, floor - 12, 30, 1)
  fillRect(ctx, '#ffffff', x + 14, floor - 12, 1, 3)
  fillRect(ctx, '#e8ecf0', x + 14, floor - 16, 1, 4)
  fillRect(ctx, '#c8d0d8', x + 13, floor - 16, 3, 1)
  for (const dx of [2, 27]) fillRect(ctx, '#3a3e4a', x + dx, floor - 9, 1, 9)
  fillRect(ctx, '#c0263a', x + 22, floor - 14, 3, 1)
  fillRect(ctx, '#ff9f40', x + 6, floor - 14, 1, 1)
}

export function drawHackBanner(ctx: Ctx, x: number, floor: number): void {
  for (const dx of [0, 44]) fillRect(ctx, '#3a3e4a', x + dx, floor - 52, 2, 52)
  fillRect(ctx, '#0d1117', x + 2, floor - 50, 42, 11)
  fillRect(ctx, '#ff9f40', x + 2, floor - 50, 42, 1)
  fillRect(ctx, '#ff9f40', x + 2, floor - 40, 42, 1)
  drawText(ctx, 'HACK WEEK', x + 5, floor - 47, '#ffd84a')
}

export function drawBunting(ctx: Ctx, from: number, to: number, y: number): void {
  for (let x = from; x < to; x++) {
    const sag = Math.abs(Math.sin(((x - from) / 80) * Math.PI * 2) * 6 + 8)
    fillRect(ctx, '#3a2a2a', x, y + sag, 1, 1)
    if ((x - from) % 10 !== 0) continue
    const color = BUNTING[((x - from) / 10) % BUNTING.length] ?? '#fff'
    fillRect(ctx, color, x - 1, y + sag + 1, 4, 1)
    fillRect(ctx, color, x, y + sag + 2, 2, 1)
    fillRect(ctx, color, x, y + sag + 3, 1, 1)
  }
}

export function drawToyDuck(ctx: Ctx, x: number, floor: number): void {
  fillEllipse(ctx, x, floor - 3, 6, 3, '#ffd84a')
  fillEllipse(ctx, x + 4, floor - 8, 3, 3, '#ffd84a')
  fillRect(ctx, '#1b1214', x + 5, floor - 9, 1, 1)
  fillRect(ctx, '#ff9f40', x + 7, floor - 8, 3, 2)
  fillRect(ctx, '#e0a82a', x - 4, floor - 3, 6, 1)
}

export function drawScooterRack(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#3a3e4a', x - 2, floor - 3, 2, 3)
  for (const dx of [0, 9]) {
    fillRect(ctx, '#1a1418', x + dx, floor - 3, 3, 3)
    fillRect(ctx, '#1a1418', x + dx + 7, floor - 3, 3, 3)
    fillRect(ctx, '#00dc82', x + dx + 1, floor - 4, 8, 1)
    fillRect(ctx, '#8a8e9a', x + dx + 8, floor - 16, 1, 12)
    fillRect(ctx, '#8a8e9a', x + dx + 6, floor - 16, 4, 1)
  }
}
