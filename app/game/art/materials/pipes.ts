import { drawFlange, drawPipe } from '../loft/props'
import { scaleTone } from './tone'

type Ctx = CanvasRenderingContext2D

export interface Run {
  x: number
  y: number
  length: number
  size: number
  color: string
  upright?: boolean
}

const PIPE_TONES = [0.5, 0.85, 1.25, 0.95, 0.55]
const COLLAR_TONES = [0.55, 0.95, 1.4, 1.05, 0.6]
const rampOf = (color: string, tones: number[]) => tones.map((tone) => scaleTone(color, tone))

export function drawRun(ctx: Ctx, { x, y, length, size, color, upright = false }: Run, collarGap = 0): void {
  drawPipe(ctx, x, y, length, size, rampOf(color, PIPE_TONES), upright)
  if (!collarGap) return
  const collar = rampOf(color, COLLAR_TONES)
  for (let at = collarGap / 2; at < length - 4; at += collarGap) {
    if (upright) drawFlange(ctx, x, y + at, size, collar, true)
    else drawFlange(ctx, x + at, y, size, collar)
  }
}
