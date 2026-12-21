import type { FaithBlast, Player } from '../entities'
import { BLAST_TIME, blastRadius, HIT_TIME } from '../faith'
import { addGlow, drawRing, fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

const RAYS = 12

function fade(blast: FaithBlast): number {
  if (blast.time < 0.1) return blast.time / 0.1
  return Math.max(0, 1 - (blast.time - 0.1) / (BLAST_TIME - 0.1))
}

export function drawFaithBeam(ctx: Ctx, blast: FaithBlast): void {
  const strength = fade(blast)
  const half = Math.round(9 + 3 * Math.sin(blast.time * 30))
  const bottom = blast.y + 10
  for (let dx = -half; dx <= half; dx++) {
    const edge = 1 - Math.abs(dx) / (half + 1)
    ctx.globalAlpha = strength * edge * 0.85
    fillRect(ctx, Math.abs(dx) < 2 ? '#ffffff' : '#ffe9a8', blast.x + dx, 0, 1, bottom)
  }
  ctx.globalAlpha = 1
  addGlow(ctx, 'rgba(255,240,190,.45)', blast.x, bottom, 22, strength)
}

export function drawFaithAura(ctx: Ctx, blast: FaithBlast, player: Player): void {
  const strength = fade(blast)
  drawRays(ctx, blast, strength)
  const radius = blastRadius(blast.time)
  if (blast.time < HIT_TIME) {
    ctx.globalAlpha = 1 - blast.time / HIT_TIME
    drawRing(ctx, blast.x, blast.y, radius, '#ffe27a')
    drawRing(ctx, blast.x, blast.y, radius * 0.85, '#ffffff')
    ctx.globalAlpha = 1
  }
  drawRing(ctx, player.x, player.y - 23, 5, '#ffe27a', 0.35)
  addGlow(ctx, 'rgba(255,226,122,.6)', player.x, player.y - 23, 10, strength)
  addGlow(ctx, 'rgba(255,250,220,.3)', blast.x, blast.y, Math.max(2, radius * 0.5), Math.max(0, 1 - blast.time * 2))
}

function drawRays(ctx: Ctx, blast: FaithBlast, strength: number): void {
  const length = 10 + 50 * Math.min(1, blast.time / 0.3)
  ctx.globalAlpha = strength * 0.6
  for (let k = 0; k < RAYS; k++) {
    const angle = (k / RAYS) * Math.PI * 2 + blast.time * 0.8
    for (let distance = 8; distance < length; distance += 3) {
      fillRect(ctx, '#fff6d8', blast.x + Math.cos(angle) * distance, blast.y + Math.sin(angle) * distance, 1, 1)
    }
  }
  ctx.globalAlpha = 1
}
