import type { NitroBlast, Player } from '../entities'
import { AFTER_TIME, blastRadius, HIT_TIME } from '../nitro'
import { addGlow, drawRing, drawText, fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

const GREEN = '#00dc82'
const MINT = '#b8ffd9'
const COLUMNS = 17
const COLUMN_GAP = 7
const RAIN_HEIGHT = 110
const TRAIL = 5
const DONE = 'BUILD COMPLETE!'
const WINDOW_WIDTH = DONE.length * 4 + 5
const WINDOW_HEIGHT = 13
const RAIN_FADE = 0.9
const DONE_FADE = 0.3

function hash(seed: number): number {
  const value = Math.sin(seed * 12.9898) * 43758.5453
  return value - Math.floor(value)
}

const strength = (blast: NitroBlast) => Math.max(0, 1 - blast.time / RAIN_FADE)

export function drawNitroRain(ctx: Ctx, blast: NitroBlast): void {
  const alpha = strength(blast)
  const bottom = blast.y + 10
  const top = bottom - RAIN_HEIGHT
  for (let column = 0; column < COLUMNS; column++) {
    const offset = column - (COLUMNS - 1) / 2
    const edge = 1 - Math.abs(offset) / ((COLUMNS + 1) / 2)
    const speed = 110 + hash(column) * 90
    const head = top + ((hash(column + 50) * RAIN_HEIGHT + blast.time * speed) % RAIN_HEIGHT)
    const x = blast.x + offset * COLUMN_GAP - 1
    for (let k = 0; k < TRAIL; k++) {
      const y = head - k * 6
      if (y < top || y > bottom - 5) continue
      ctx.globalAlpha = alpha * edge * (1 - k / TRAIL)
      const bit = hash(column * 31 + k + Math.floor(blast.time * 12)) < 0.5 ? '0' : '1'
      drawText(ctx, bit, x, y, k === 0 ? MINT : GREEN)
    }
  }
  ctx.globalAlpha = 1
  addGlow(ctx, 'rgba(0,220,130,.45)', blast.x, bottom, 26, alpha)
}

export function drawNitroBuild(ctx: Ctx, blast: NitroBlast, player: Player): void {
  addGlow(ctx, 'rgba(0,220,130,.55)', player.x, player.y - 10, 16, strength(blast))
  drawImpact(ctx, blast)
  drawWindow(ctx, blast, player)
}

function drawImpact(ctx: Ctx, blast: NitroBlast): void {
  const since = blast.time
  if (since >= HIT_TIME) return
  const radius = blastRadius(blast)
  const left = 1 - since / HIT_TIME
  ctx.globalAlpha = left
  drawRing(ctx, blast.x, blast.y, radius, GREEN)
  drawRing(ctx, blast.x, blast.y, radius * 0.85, '#ffffff')
  fillRect(ctx, MINT, blast.x - radius, blast.y, radius * 2, 1)
  drawText(ctx, '{', blast.x - radius - 6, blast.y - 7, GREEN, 3)
  drawText(ctx, '}', blast.x + radius - 3, blast.y - 7, GREEN, 3)
  ctx.globalAlpha = 1
  addGlow(ctx, 'rgba(200,255,230,.4)', blast.x, blast.y, Math.max(2, radius * 0.5), Math.max(0, 1 - since * 2))
}

function drawWindow(ctx: Ctx, blast: NitroBlast, player: Player): void {
  const since = blast.time
  const left = Math.round(player.x - WINDOW_WIDTH / 2)
  const top = Math.round(player.y - 52)
  ctx.globalAlpha = Math.min(1, (AFTER_TIME - since) / DONE_FADE)
  fillRect(ctx, since < 0.08 ? '#ffffff' : GREEN, left - 1, top - 1, WINDOW_WIDTH + 2, WINDOW_HEIGHT + 2)
  fillRect(ctx, '#04140c', left, top + 2, WINDOW_WIDTH, WINDOW_HEIGHT - 2)
  for (let dot = 0; dot < 3; dot++) fillRect(ctx, '#04140c', left + 2 + dot * 3, top, 2, 1)
  drawText(ctx, DONE, left + 3, top + 5, '#ffffff')
  ctx.globalAlpha = 1
}
