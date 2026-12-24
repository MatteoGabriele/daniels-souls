import type { Player } from '../entities'
import { LIGHT_FX, type TerminalFx } from '../terminal'
import { fillEllipse } from '../pixel'
import { drawDaniel, LOOK_COLORS, type ArmPose } from '../sprites'

export function drawTerminalPunch(ctx: CanvasRenderingContext2D, player: Player, fx: TerminalFx): void {
  const { time } = fx
  const windUp = time >= LIGHT_FX.step && time < LIGHT_FX.hit
  const striking = time >= LIGHT_FX.hit && time < LIGHT_FX.hit + 0.22
  const arm: ArmPose = striking ? 'jab' : 'rest'
  const lean = windUp ? -fx.side : striking ? fx.side : 0
  fillEllipse(ctx, player.x, player.y, 5, 1, 'rgba(0,0,0,.35)')
  drawDaniel(ctx, {
    x: player.x + lean, y: player.y, facing: fx.side, legs: time < LIGHT_FX.step ? 'stepA' : 'stance',
    arm, look: 'stripes', palette: LOOK_COLORS.stripes,
  })
}
