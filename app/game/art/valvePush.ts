import { fillEllipse } from '#engine/pixel'
import type { Point } from '../level'
import { drawDaniel, LOOK_COLORS, type Look } from '../sprites'
import { heavePhase } from '../valveWheel'

export function drawValvePush(
  ctx: CanvasRenderingContext2D,
  { x, y }: Point,
  time: number,
  look: Look,
): void {
  const strike = heavePhase(time)

  fillEllipse(ctx, x, y, 5, 1, 'rgba(0,0,0,.35)')

  drawDaniel(ctx, {
    x,
    y,
    facing: 1,
    legs: 'stance',
    arm: 'pull',
    strike,
    look,
    palette: LOOK_COLORS[look],
  })
}
