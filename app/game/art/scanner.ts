import { fillRect } from '#engine/pixel'
import type { Player } from '../entities'
import type { Point } from './agent'

type Ctx = CanvasRenderingContext2D

export const BEAM = '#3aff7a'
const ALARM = '#ff3030'

export const scannerTip = (player: Player) => ({
  x: Math.round(player.x + player.facing * 9),
  y: Math.round(player.y - 11),
})

export function drawScanner(ctx: Ctx, player: Player, clock: number): void {
  drawDevice(ctx, scannerTip(player), player.facing, clock)
}

function drawDevice(ctx: Ctx, tip: Point, facing: number, clock: number): void {
  const grip = facing > 0 ? 1 : 2
  const back = tip.x - grip

  fillRect(ctx, '#140c10', back - 1, tip.y - 1, 5, 5)
  fillRect(ctx, '#3a3f4a', back, tip.y, 3, 3)
  fillRect(ctx, BEAM, back + 1, tip.y + 1, 1, 1)

  const isBlinking = Boolean(Math.floor(clock * 8) % 2)
  const lampColor = isBlinking ? ALARM : '#6a1010'
  const lampX = facing > 0 ? back + 2 : back

  fillRect(ctx, lampColor, lampX, tip.y, 1, 1)
}
