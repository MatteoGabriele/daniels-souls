import { fillRect } from '../../pixel'
import { scaleTone } from '../materials/tone'

type Ctx = CanvasRenderingContext2D

export const STEEL_RAMP = ['#0e1318', '#26303a', '#46545f', '#6a7c88', '#3e4b56', '#1c242c']

export function drawPlate(ctx: Ctx, x: number, y: number, width: number, height: number, color: string): void {
  fillRect(ctx, scaleTone(color, 0.55), x, y, width, height)
  fillRect(ctx, color, x, y, width - 1, height - 1)
  fillRect(ctx, scaleTone(color, 1.35), x, y, width, 1)
  fillRect(ctx, scaleTone(color, 1.15), x, y + 1, 1, height - 2)
}
