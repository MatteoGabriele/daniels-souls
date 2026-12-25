import type { Point } from '../level'
import { fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

export interface Web extends Point {
  side: number
  down: number
  size: number
}

const STRANDS = 4
export const THREAD = 'rgba(190,200,212,.55)'
export const FAINT = 'rgba(190,200,212,.3)'

export function drawThread(ctx: Ctx, from: Point, to: Point, color: string): void {
  const steps = Math.max(1, Math.round(Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y))))
  for (let i = 0; i <= steps; i++) fillRect(ctx, color, from.x + ((to.x - from.x) * i) / steps, from.y + ((to.y - from.y) * i) / steps, 1, 1)
}

export function drawWeb(ctx: Ctx, { x, y, side, down, size }: Web): void {
  const tip = (strand: number, reach: number): Point => {
    const angle = (strand / (STRANDS - 1)) * (Math.PI / 2)
    return { x: x + side * Math.cos(angle) * reach, y: y + down * Math.sin(angle) * reach }
  }
  for (let strand = 0; strand < STRANDS; strand++) drawThread(ctx, { x, y }, tip(strand, size), THREAD)
  for (let reach = size * 0.35; reach < size; reach += size * 0.28) {
    for (let strand = 1; strand < STRANDS; strand++) drawThread(ctx, tip(strand - 1, reach), tip(strand, reach), FAINT)
  }
}
