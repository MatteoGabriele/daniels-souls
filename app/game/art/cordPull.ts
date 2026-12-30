import { fillEllipse } from '#engine/pixel'
import { pullPhase } from '../cordPull'
import type { Point } from '../level'
import { drawDaniel, LOOK_COLORS, type Look } from '../sprites'

export function drawCordPull(
  ctx: CanvasRenderingContext2D,
  { x, y }: Point,
  time: number,
  look: Look,
): void {
  const strike = pullPhase(time)

  fillEllipse(ctx, x, y, 5, 1, 'rgba(0,0,0,.35)')

  drawDaniel(ctx, {
    x,
    y,
    facing: -1,
    legs: strike === 'recover' ? 'stance' : 'stand',
    arm: 'pull',
    strike,
    look,
    palette: LOOK_COLORS[look],
  })
}
