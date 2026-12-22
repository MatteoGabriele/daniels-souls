import { fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

export function drawSignpost(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#5a3a20', x - 1, floor - 14, 2, 14)
  fillRect(ctx, '#8a5a30', x - 6, floor - 17, 12, 7)
  fillRect(ctx, '#6a4420', x - 6, floor - 11, 12, 1)
  fillRect(ctx, '#3a2410', x - 4, floor - 15, 8, 1)
}
