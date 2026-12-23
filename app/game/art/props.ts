import { addGlow, fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

export function drawSignpost(ctx: Ctx, x: number, floor: number, indoor: boolean): void {
  if (indoor) drawInfoStand(ctx, x, floor)
  else drawWoodenPost(ctx, x, floor)
}

function drawWoodenPost(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#5a3a20', x - 1, floor - 14, 2, 14)
  fillRect(ctx, '#8a5a30', x - 6, floor - 17, 12, 7)
  fillRect(ctx, '#6a4420', x - 6, floor - 11, 12, 1)
  fillRect(ctx, '#3a2410', x - 4, floor - 15, 8, 1)
}

function drawInfoStand(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#2a2e3a', x - 4, floor - 1, 8, 1)
  fillRect(ctx, '#4a5064', x - 3, floor - 2, 6, 1)
  fillRect(ctx, '#3a4050', x - 1, floor - 11, 2, 9)
  fillRect(ctx, '#6a7288', x - 1, floor - 11, 1, 9)
  fillRect(ctx, '#1a1d26', x - 7, floor - 19, 14, 9)
  fillRect(ctx, '#4a5064', x - 7, floor - 19, 14, 1)
  fillRect(ctx, '#0e1838', x - 6, floor - 18, 12, 7)
  fillRect(ctx, '#7aa8ff', x - 4, floor - 17, 1, 1)
  fillRect(ctx, '#7aa8ff', x - 4, floor - 15, 1, 3)
  fillRect(ctx, '#3a5a9a', x - 2, floor - 16, 6, 1)
  fillRect(ctx, '#3a5a9a', x - 2, floor - 14, 5, 1)
  fillRect(ctx, '#2a3e6e', x - 2, floor - 12, 4, 1)
}

export function drawInfoStandGlow(ctx: Ctx, x: number, floor: number): void {
  addGlow(ctx, 'rgba(90,140,255,.45)', x, floor - 15, 12, 0.7)
}
