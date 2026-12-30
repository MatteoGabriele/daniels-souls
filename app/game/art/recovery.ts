import { addGlow, drawRing, fillRect } from '#engine/pixel'
import type { Player } from '../entities'
import { moteProgress, RECOVERY, type Recovery } from '../recovery'

type Ctx = CanvasRenderingContext2D

function beamStrength(time: number): number {
  if (time < 0.15) {
    return time / 0.15
  }

  if (time < RECOVERY.absorb) {
    return 1
  }

  return Math.max(0, 1 - (time - RECOVERY.absorb) / (RECOVERY.done - RECOVERY.absorb))
}

export function drawRecovery(ctx: Ctx, recovery: Recovery, player: Player): void {
  const strength = beamStrength(recovery.time)
  const bottom = player.y + 2

  for (let dx = -6; dx <= 6; dx++) {
    ctx.globalAlpha = strength * (1 - Math.abs(dx) / 7) * 0.7

    const beamColor = Math.abs(dx) < 2 ? '#ffffff' : '#ffe9a8'

    fillRect(ctx, beamColor, player.x + dx, 0, 1, bottom)
  }

  ctx.globalAlpha = 1
  addGlow(ctx, 'rgba(255,226,122,.5)', player.x, player.y - 10, 18, strength)

  if (!recovery.absorbed) {
    drawMotes(ctx, recovery, player)
  } else {
    drawFlash(ctx, recovery, player)
  }
}

function drawMotes(ctx: Ctx, recovery: Recovery, player: Player): void {
  const targetY = player.y - 10

  for (const mote of recovery.motes) {
    const progress = moteProgress(recovery, mote)
    const pull = progress * progress
    const angle = mote.angle + recovery.time * mote.spin
    const radius = mote.radius * (1 - pull)
    const centerX = recovery.x + (player.x - recovery.x) * pull
    const centerY = recovery.y + (targetY - recovery.y) * pull
    const x = centerX + Math.cos(angle) * radius
    const y = centerY + Math.sin(angle) * radius * 0.6

    fillRect(ctx, '#ffe27a', x, y, 2, 2)
    fillRect(ctx, '#ffffff', x, y, 1, 1)
  }

  addGlow(ctx, 'rgba(255,226,122,.4)', recovery.x, recovery.y, 14, Math.max(0, 1 - recovery.time))
}

function drawFlash(ctx: Ctx, recovery: Recovery, player: Player): void {
  const since = recovery.time - RECOVERY.absorb
  const fade = Math.max(0, 1 - since / 0.5)

  if (fade <= 0) {
    return
  }

  ctx.globalAlpha = fade
  drawRing(ctx, player.x, player.y - 10, 6 + since * 70, '#ffe27a')
  drawRing(ctx, player.x, player.y - 10, 4 + since * 50, '#ffffff')
  ctx.globalAlpha = 1
  addGlow(ctx, 'rgba(255,250,220,.7)', player.x, player.y - 10, 24, fade)
}
