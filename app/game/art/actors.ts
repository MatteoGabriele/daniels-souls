import type { Enemy, Player, Smoke } from '../entities'
import { drawBoss, drawBossGlow } from './boss'
import { drawHeldSword, swordLean } from './sword'
import { addGlow, drawText, fillEllipse, fillRect, recolor } from '../pixel'
import type { Stash } from '../state'
import { drawDaniel, LOOK_COLORS, type ArmPose, type LegPose, type Look } from '../sprites'
import { isOrchestrator, standsAtPost } from '../agentModels'
import { BOOT_TIME } from '../agent'
import { SMOKE_TIME } from '../effects'
import { agentEyeGlow, drawAgent, type AgentPose } from './agent'
import { drawOrchestrator, orchestratorEyeGlow } from './orchestrator'

type Ctx = CanvasRenderingContext2D

const GHOST_COLORS = recolor(LOOK_COLORS.nuxt, '#8a7aff')
const FLASH_COLORS = recolor(LOOK_COLORS.nuxt, '#ffffff')
const WARNING_STATES = new Set<Enemy['state']>(['windup', 'tossWindup', 'slamWindup', 'chargeWindup'])

const isWarning = (enemy: Enemy) => WARNING_STATES.has(enemy.state)

export const lookOf = (armed: boolean): Look => (armed ? 'nuxt' : 'stripes')

export function drawPlayer(ctx: Ctx, player: Player, clock: number, armed: boolean, aiming = false): void {
  const look = lookOf(armed)
  if (player.dead) {
    drawFallenDaniel(ctx, player, look)
    return
  }
  if (player.onGround) fillEllipse(ctx, player.x, player.y, armed ? 7 : 5, 1, 'rgba(0,0,0,.35)')
  player.trail.forEach((spot, i) => {
    ctx.globalAlpha = 0.12 + i * 0.08
    drawDaniel(ctx, { x: spot.x, y: spot.y, facing: player.facing, legs: 'air', arm: 'rest', reach: 0, palette: GHOST_COLORS })
  })
  ctx.globalAlpha = 1
  if (player.invulnerable > 0 && player.dashTime <= 0 && Math.floor(clock * 16) % 2) return

  const walking = player.onGround && Math.abs(player.vx) > 10
  const step = Math.floor(player.walkTime * 9) % 2
  const bob = walking && step ? -1 : 0
  const [arm, reach] = aiming ? (['jab', 1] as const) : armPose(player)
  const palette = player.stunned > 0 ? FLASH_COLORS : LOOK_COLORS[look]
  const lean = armed ? swordLean(player) * player.facing : 0
  drawDaniel(ctx, {
    x: player.x + lean, y: player.y + bob, facing: player.facing, legs: legPose(player, walking, step, armed),
    arm: armed ? 'grip' : arm, reach, palette,
  })
  if (armed) drawHeldSword(ctx, player, palette, bob, clock)
  if (player.healTime > 0) drawHealingHotfix(ctx, player, clock)
}

function legPose(player: Player, walking: boolean, step: number, armed: boolean): LegPose {
  if (!player.onGround) return 'air'
  if (!walking) return armed ? 'stance' : 'stand'
  return step ? 'stepA' : 'stepB'
}

function armPose(player: Player): [ArmPose, number] {
  const attack = player.attack
  if (!attack) return ['rest', 0]
  const elapsed = attack.duration - attack.timeLeft
  const reach = Math.min(1, elapsed / 0.06, attack.timeLeft / 0.06)
  return [attack.combo === 2 ? 'hook' : 'jab', reach]
}

function drawFallenDaniel(ctx: Ctx, player: Player, look: Look): void {
  ctx.save()
  ctx.translate(Math.round(player.x), Math.round(player.y))
  ctx.rotate(-Math.PI / 2)
  drawDaniel(ctx, { x: 4, y: 6, facing: 1, legs: 'stand', arm: 'rest', reach: 0, palette: LOOK_COLORS[look] })
  ctx.restore()
}

function drawHealingHotfix(ctx: Ctx, player: Player, clock: number): void {
  const x = Math.round(player.x)
  const y = Math.round(player.y - 32 - Math.sin(clock * 6))
  addGlow(ctx, 'rgba(0,220,130,.45)', x, y + 3, 12)
  addGlow(ctx, 'rgba(200,255,230,.2)', x, player.y - 10, 16)
  for (let row = 0; row < 5; row++) fillRect(ctx, '#00dc82', x - row, y + row, row * 2 + 1, 1)
  fillRect(ctx, '#0a5a3a', x - 4, y + 5, 9, 1)
  fillRect(ctx, '#c8ffe6', x, y + 1, 1, 2)
  for (let i = 0; i < 3; i++) {
    const rise = (clock * 0.8 + i / 3) % 1
    fillRect(ctx, '#a8ffd8', x - 6 + i * 6, player.y - 4 - rise * 18, 1, 2)
  }
}

export function drawEnemy(ctx: Ctx, enemy: Enemy, clock: number): void {
  const warning = isWarning(enemy)
  if (enemy.kind === 'boss') {
    drawBoss(ctx, enemy, warning)
    if (enemy.state === 'stunned') drawDizzyStars(ctx, enemy, clock)
    return
  }
  const atPost = standsAtPost(enemy.model)
  const awake = atPost || enemy.state !== 'dormant'
  if (awake && enemy.onGround) fillEllipse(ctx, enemy.x, enemy.y, 5, 1, 'rgba(0,0,0,.35)')
  const moving = Math.abs(enemy.vx) > 1
  const look = {
    x: enemy.x,
    y: enemy.y,
    facing: enemy.facing,
    stepping: moving && Math.floor(enemy.animTime * (enemy.state === 'charge' ? 14 : 5)) % 2 === 1,
    pose: agentPose(enemy),
    angry: warning,
    flash: enemy.flash > 0,
    rise: atPost ? 1 : enemy.state === 'dormant' ? 0 : enemy.state === 'rise' ? Math.min(1, 1 - enemy.timer / BOOT_TIME) : 1,
    strikeT: enemy.state === 'charge' ? Math.min(1, (0.28 - enemy.timer) / 0.18) : 1,
    time: enemy.animTime,
  }
  if (enemy.model === 'orchestrator') drawOrchestrator(ctx, look)
  else drawAgent(ctx, { ...look, model: enemy.model })
}

function agentPose(enemy: Enemy): AgentPose {
  if (enemy.state === 'windup') return 'raise'
  if (enemy.state === 'charge') return 'strike'
  if (enemy.state === 'recover' || enemy.state === 'hurt') return 'low'
  if (enemy.state === 'walk' || enemy.state === 'dormant') return 'calm'
  return 'guard'
}

function drawDizzyStars(ctx: Ctx, enemy: Enemy, clock: number): void {
  for (let i = 0; i < 3; i++) {
    const angle = clock * 6 + i * 2.1
    fillRect(ctx, '#ffe27a', enemy.x + Math.cos(angle) * 9, enemy.y - enemy.height - 4 + Math.sin(angle) * 3, 2, 2)
  }
}

export function drawWarningGlow(ctx: Ctx, enemy: Enemy): void {
  if (enemy.kind === 'boss') drawBossGlow(ctx, enemy, isWarning(enemy))
  else if (isWarning(enemy)) (isOrchestrator(enemy.model) ? orchestratorEyeGlow : agentEyeGlow)(ctx, enemy)
}

const SMOKE_RISE = SMOKE_TIME * 0.6

export function drawSmoke(ctx: Ctx, smoke: Smoke): void {
  const rise = Math.min(1, smoke.time / SMOKE_RISE)
  smoke.puffs.forEach((puff, i) => {
    const spin = smoke.time * 4 + puff.angle
    let x = smoke.x + Math.cos(spin) * puff.radius * rise
    let y = smoke.y - 6 - rise * 14 + Math.sin(spin) * puff.radius * rise * 0.5
    let color = i % 2 ? '#b6a6d6' : '#8a7aa8'
    let size = puff.size
    if (smoke.time > SMOKE_RISE) {
      const settle = ((smoke.time - SMOKE_RISE) / (SMOKE_TIME - SMOKE_RISE)) ** 2
      x += (smoke.x - x) * settle
      y += (smoke.y - 12 - y) * settle
      color = settle > 0.5 ? '#f2d070' : '#d6b8c8'
      size *= 1 - settle * 0.6
    }
    ctx.globalAlpha = 0.75
    fillEllipse(ctx, x, y, size, size, color)
  })
  ctx.globalAlpha = 1
}

export function drawStash(ctx: Ctx, stash: Stash, clock: number): void {
  const pulse = 0.5 + Math.sin(clock * 3) * 0.5
  fillEllipse(ctx, stash.x, stash.y, 6, 2, '#3a1a2a')
  ctx.globalAlpha = 0.35 + pulse * 0.35
  drawDaniel(ctx, { x: stash.x, y: stash.y - pulse * 2, facing: 1, legs: 'stand', arm: 'rest', reach: 0, palette: GHOST_COLORS })
  ctx.globalAlpha = 1
  const label = String(stash.amount)
  drawText(ctx, label, stash.x - label.length * 2, stash.y - 30, '#ffe27a')
}
