import type { Player } from '../entities'
import { fillRect } from '../pixel'
import type { Point } from './agent'

type Ctx = CanvasRenderingContext2D

export const BEAM = '#3aff7a'
const ALARM = '#ff3030'

export const scannerTip = (player: Player) => ({ x: Math.round(player.x + player.facing * 9), y: Math.round(player.y - 11) })

export function drawScanner(ctx: Ctx, player: Player, clock: number): void {
  drawDevice(ctx, scannerTip(player), player.facing, clock)
}

export function drawDevice(ctx: Ctx, tip: Point, facing: number, clock: number): void {
  const back = tip.x - (facing > 0 ? 1 : 2)
  fillRect(ctx, '#140c10', back - 1, tip.y - 1, 5, 5)
  fillRect(ctx, '#3a3f4a', back, tip.y, 3, 3)
  fillRect(ctx, BEAM, back + 1, tip.y + 1, 1, 1)
  fillRect(ctx, Math.floor(clock * 8) % 2 ? ALARM : '#6a1010', facing > 0 ? back + 2 : back, tip.y, 1, 1)
}
