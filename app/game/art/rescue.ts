import { easeOut } from '#engine/math'
import { addGlow, drawRing } from '#engine/pixel'
import type { Player } from '../entities'
import { RESCUE_TIME } from '../secondChance'
import { bakeRelic } from './relics'

type Ctx = CanvasRenderingContext2D

const RING_TIME = 0.5
const HEAD_HEIGHT = 30
const RISE_HEIGHT = 12
let duck: HTMLCanvasElement | undefined

export function drawRescue(ctx: Ctx, time: number, player: Player): void {
  duck ??= bakeRelic('backupDuck')

  const progress = time / RESCUE_TIME
  const y = player.y - HEAD_HEIGHT - RISE_HEIGHT * easeOut(progress)
  const fade = Math.min(1, (1 - progress) * 3)

  addGlow(ctx, 'rgba(255,210,100,.5)', player.x, y, 22, fade)

  if (time < RING_TIME) {
    drawRing(ctx, player.x, player.y - 10, 6 + (time / RING_TIME) * 34, '#ffe9a8')
  }

  ctx.globalAlpha = fade
  ctx.drawImage(duck, Math.round(player.x - duck.width / 2), Math.round(y - duck.height / 2))
  ctx.globalAlpha = 1
}
