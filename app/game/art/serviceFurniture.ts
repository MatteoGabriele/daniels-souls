import { fillEllipse, fillRect } from '../pixel'
import { BENCH, BENCH_LAMP, LEAK_X, ROOM, SHELF, WALL_LAMP } from './serviceLayout'

type Ctx = CanvasRenderingContext2D

const { left: LEFT, floor: FLOOR } = ROOM
const BINS = [{ color: '#4a5a72', height: 8 }, { color: '#74583c', height: 9 }, { color: '#454b56', height: 11 }]
const SHELF_LEVELS = [SHELF.top, 115, 134, SHELF.bottom - 3]

export function drawServiceFurniture(ctx: Ctx): void {
  drawShelf(ctx)
  drawBench(ctx)
  drawWallLamp(ctx)
  drawPuddle(ctx)
  drawMop(ctx, LEFT + 20)
  drawWetFloorSign(ctx, LEFT + 104)
}

function drawShelf(ctx: Ctx): void {
  const { x, width, top, bottom } = SHELF
  fillRect(ctx, 'rgba(0,0,0,.35)', x + 4, top + 3, width, bottom - top - 7)
  for (const post of [x + 4, x + width - 5]) fillRect(ctx, '#4a505c', post, top - 2, 1, bottom - top - 2)
  SHELF_LEVELS.forEach((y, row) => {
    fillRect(ctx, '#5a606c', x + 3, y - 2, width - 6, 2)
    const bin = BINS[row - 1]
    if (bin) for (let i = 0; i < 4; i++) drawBin(ctx, x + 4 + i * 10, y, bin)
    fillRect(ctx, '#a0a6b0', x, y, width, 2)
  })
  for (const post of [x, x + width - 2]) fillRect(ctx, '#8a909a', post, top - 2, 2, bottom - top + 2)
}

function drawBin(ctx: Ctx, x: number, bottom: number, { color, height }: { color: string; height: number }): void {
  fillRect(ctx, color, x, bottom - height, 8, height)
  fillRect(ctx, 'rgba(255,255,255,.2)', x, bottom - height, 8, 1)
  fillRect(ctx, 'rgba(0,0,0,.25)', x + 7, bottom - height, 1, height)
  fillRect(ctx, '#b8b4a4', x + 2, bottom - height + 3, 4, 2)
}

function drawBench(ctx: Ctx): void {
  const { x, width, top, bottom } = BENCH
  fillRect(ctx, 'rgba(0,0,0,.4)', x + 2, bottom - 1, width - 2, 2)
  fillRect(ctx, '#241c18', x + 3, top + 3, width - 6, bottom - top - 5)
  fillRect(ctx, '#8a6242', x + 2, top - 3, width - 4, 3)
  fillRect(ctx, '#b0845a', x, top, width, 1)
  fillRect(ctx, '#6a4a32', x, top + 1, width, 3)
  for (const leg of [x + 1, x + width - 4]) fillRect(ctx, '#7a5638', leg, top + 4, 3, bottom - top - 4)
  fillRect(ctx, '#7a3a34', x + 7, bottom - 7, 14, 6)
  fillRect(ctx, '#c8ccd4', x + 11, bottom - 9, 6, 1)
  drawVise(ctx, x + 3, top)
  drawBenchLamp(ctx)
}

function drawVise(ctx: Ctx, x: number, bottom: number): void {
  fillRect(ctx, '#5a7a9a', x, bottom - 6, 3, 6)
  fillRect(ctx, '#7a9aba', x + 5, bottom - 6, 3, 4)
  fillRect(ctx, '#a0a6b0', x, bottom - 3, 9, 2)
}

function drawBenchLamp(ctx: Ctx): void {
  const { x, y } = BENCH_LAMP
  fillRect(ctx, '#5a606c', x - 2, BENCH.top - 2, 6, 2)
  fillRect(ctx, '#8a909c', x, y + 2, 1, BENCH.top - y - 3)
  fillRect(ctx, '#3f8a62', x, y, 7, 2)
  fillRect(ctx, '#ffe6a8', x + 1, y + 2, 5, 1)
}

function drawWallLamp(ctx: Ctx): void {
  const { x, y } = WALL_LAMP
  fillRect(ctx, '#3a3e48', x, 46, 1, y - 46)
  fillRect(ctx, '#6a707c', x - 5, y, 11, 2)
  fillRect(ctx, '#ffd890', x - 3, y + 2, 7, 3)
  for (const dx of [-3, 0, 3]) fillRect(ctx, '#3a3e48', x + dx, y + 2, 1, 4)
}

function drawPuddle(ctx: Ctx): void {
  fillEllipse(ctx, LEAK_X + 8, FLOOR - 3, 10, 1, '#5a7482')
  fillRect(ctx, '#a8c8d4', LEAK_X + 1, FLOOR - 4, 8, 1)
}

function drawMop(ctx: Ctx, x: number): void {
  for (let i = 0; i < 22; i++) fillRect(ctx, '#a8845a', x + i * 0.2, FLOOR - 11 - i, 1, 1)
  fillRect(ctx, '#5a7a9a', x - 6, FLOOR - 13, 13, 10)
  fillRect(ctx, '#7a9aba', x - 7, FLOOR - 13, 15, 2)
  fillRect(ctx, 'rgba(0,0,0,.35)', x - 6, FLOOR - 3, 14, 1)
}

function drawWetFloorSign(ctx: Ctx, x: number): void {
  for (let row = 0; row < 9; row++) fillRect(ctx, '#d8a81a', x - 1 - Math.floor(row / 4), FLOOR - 9 + row, 3 + Math.floor(row / 4) * 2, 1)
  fillRect(ctx, '#1a1a1e', x, FLOOR - 7, 1, 3)
  fillRect(ctx, '#1a1a1e', x, FLOOR - 3, 1, 1)
}
