import type { AgentModel } from '../agentModels'
import type { Matteo } from '../matteo'
import { addGlow, drawText, fillRect } from '../pixel'
import { isSweeping, SPOT_TIME, SWEEP, sweepRadius } from '../agentScan'
import { tabletOf } from './matteo'

type Ctx = CanvasRenderingContext2D

const LIGHT = '#7dffc0'
const BEAM_HEIGHT = 34
const TRAIL = 5
const FADE = 0.6
const TAGS: Record<AgentModel, { text: string; color: string; height: number }> = {
  autocompleter: { text: 'AUTO', color: '#3ae89a', height: 20 },
  spammer: { text: 'SPAM', color: '#ff7ac0', height: 20 },
  refactorer: { text: 'REFAC', color: '#ff9f40', height: 20 },
  orchestrator: { text: 'ORCH', color: '#c08aff', height: 23 },
}

export function drawAgentScanLight(ctx: Ctx, matteo: Matteo): void {
  const tablet = tabletOf(matteo)
  addGlow(ctx, 'rgba(125,255,192,.4)', tablet.x, tablet.y, 12, 0.7)
  if (isSweeping(matteo.sweep)) drawSweep(ctx, matteo)
  for (const [enemy, left] of matteo.spotted) {
    const tag = TAGS[enemy.model]
    ctx.globalAlpha = Math.min(1, left / FADE, (SPOT_TIME - left) / 0.1 + 0.4)
    drawBrackets(ctx, enemy.x, enemy.y, tag.height, tag.color)
    drawText(ctx, tag.text, enemy.x - tag.text.length * 2, enemy.y - tag.height - 9, tag.color)
    ctx.globalAlpha = 1
  }
}

function drawSweep(ctx: Ctx, matteo: Matteo): void {
  const radius = sweepRadius(matteo.sweep)
  const strength = 1 - radius / SWEEP.range
  ctx.globalCompositeOperation = 'lighter'
  for (const side of [-1, 1]) {
    for (let i = 0; i < TRAIL; i++) {
      ctx.globalAlpha = strength * 0.5 * (1 - i / TRAIL)
      fillRect(ctx, LIGHT, matteo.x + side * (radius - i * 2), matteo.y - BEAM_HEIGHT, 1, BEAM_HEIGHT)
    }
  }
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
}

function drawBrackets(ctx: Ctx, x: number, y: number, height: number, color: string): void {
  const left = Math.round(x) - 8
  const top = Math.round(y) - height - 1
  for (const [dx, sx] of [[0, 0], [15, 13]] as const) {
    fillRect(ctx, color, left + dx, top, 1, 4)
    fillRect(ctx, color, left + sx, top, 3, 1)
    fillRect(ctx, color, left + dx, top + height - 3, 1, 4)
    fillRect(ctx, color, left + sx, top + height, 3, 1)
  }
}
