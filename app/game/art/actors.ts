import { drawText, fillEllipse, fillRect, type Palette, recolor } from '#engine/pixel'
import type { Wind } from '../blownHair'
import type { Enemy, Player, Smoke } from '../entities'
import { drawBoss, drawBossGlow } from './boss'
import { drawBundleBoss, drawBundleGlow } from './bundle'
import { drawCrabBoss, drawCrabGlow, drawSmashShadow } from './crab'
import { isLeavingTank } from '../crabTank'
import { drawHeldSword, swordLean } from './sword'
import type { SaveState, Stash } from '../state'
import {
  drawDaniel,
  FLASH_COLORS,
  LOOK_COLORS,
  soulPalette,
  type ArmPose,
  type LegPose,
  type Look,
  type StrikePhase,
} from '../sprites'
import { attackProgress, PUNCH } from '../attacks'
import { drawRawModel } from './rawModel'
import { drawScraper, scraperEyeGlow } from './scraper'
import { isOrchestrator, isRaw, isScraper, standsAtPost } from '../agentModels'
import { BOOT_TIME } from '../agent'
import { SOUL_GLOW_TIME } from '../soulGuide'
import { SMOKE_TIME } from '../effects'
import { agentEyeGlow, drawAgent, type AgentPose } from './agent'
import { drawOrchestrator, orchestratorEyeGlow } from './orchestrator'
import { drawDrink } from './drink'
import { healElapsed } from '../drink'

type Ctx = CanvasRenderingContext2D

const GHOST_COLORS = recolor(LOOK_COLORS.nuxt, '#8a7aff')

const CHARGED_COLORS = {
  ...LOOK_COLORS.nuxt,
  K: '#ffffff',
  k: '#00a862',
  Y: '#d8ffe9',
  s: '#f4e0c8',
  d: '#dcc0a4',
  r: '#d0e8dc',
}

const STRUCK_TIME = 0.08
const NO_SIGNAL = 'NO SIGNAL'
const RAISE_TIME = 0.6

const WARNING_STATES = new Set<Enemy['state']>([
  'windup',
  'tossWindup',
  'slamWindup',
  'chargeWindup',
  'sprintWindup',
])

const isWarning = (enemy: Enemy) => WARNING_STATES.has(enemy.state)

export function lookOf(save: SaveState): Look {
  if (save.heroForm) {
    return 'hero'
  }

  return save.hasSword ? 'nuxt' : 'stripes'
}

export function drawPlayer(
  ctx: Ctx,
  player: Player,
  clock: number,
  look: Look,
  aiming: boolean,
  nitroTime: number | null,
  wind: Wind | null,
): void {
  const armed = look !== 'stripes'

  if (player.dead) {
    drawFallenDaniel(ctx, player, look)

    return
  }

  if (player.onGround) {
    const shadowWidth = armed ? 7 : 5

    fillEllipse(ctx, player.x, player.y, shadowWidth, 1, 'rgba(0,0,0,.35)')
  }

  player.trail.forEach((spot, i) => {
    ctx.globalAlpha = 0.12 + i * 0.08

    drawDaniel(ctx, {
      x: spot.x,
      y: spot.y,
      facing: player.facing,
      legs: 'air',
      arm: 'rest',
      look,
      palette: GHOST_COLORS,
    })
  })

  ctx.globalAlpha = 1

  const blinking = player.invulnerable > 0 && player.dashTime <= 0 && nitroTime === null

  if (blinking && Math.floor(clock * 16) % 2) {
    return
  }

  const walking = player.onGround && Math.abs(player.vx) > 10
  const step = Math.floor(player.walkTime * 9) % 2
  const raising = nitroTime !== null && nitroTime < RAISE_TIME && !player.attack && !walking
  const isMidStep = walking && step === 1
  const walkBob = isMidStep ? -1 : 0
  const isLifting = raising && player.onGround
  const bob = isLifting ? -nitroLift(nitroTime) : walkBob
  const raisedArm = raising ? (['raise', 'hit'] as const) : armPose(player)
  const [arm, strike] = aiming ? (['jab', 'hit'] as const) : raisedArm

  let palette: Palette

  if (player.stunned > 0) {
    palette = FLASH_COLORS
  } else {
    palette = nitroPalette(nitroTime) ?? glowPalette(player) ?? LOOK_COLORS[look]
  }

  const healing = player.healTime > 0
  const isHoldingSword = armed && !healing
  const lean = isHoldingSword ? swordLean(player) * player.facing : 0
  const heldArm = armed ? 'grip' : arm

  const legs = isLifting ? 'stance' : legPose(player, walking, step, armed)

  drawDaniel(ctx, {
    x: player.x + lean,
    y: player.y + bob,
    facing: player.facing,
    legs,
    arm: healing ? 'drink' : heldArm,
    strike,
    look,
    palette,
    wind,
  })

  if (healing) {
    drawDrink(ctx, {
      x: player.x,
      y: player.y + bob,
      facing: player.facing,
      elapsed: healElapsed(player),
      palette,
    })
  } else if (armed) {
    drawHeldSword(ctx, player, palette, bob, clock)
  }
}

function nitroLift(time: number): number {
  return Math.round(2 * Math.sin(Math.min(1, time / RAISE_TIME) * Math.PI))
}

function glowPalette({ soulGlow }: Player): Palette | null {
  return soulGlow > 0 ? soulPalette(soulGlow / SOUL_GLOW_TIME) : null
}

function nitroPalette(time: number | null): Palette | null {
  if (time === null) {
    return null
  }

  if (time < STRUCK_TIME) {
    return FLASH_COLORS
  }

  if (time < RAISE_TIME) {
    return {
      ...CHARGED_COLORS,
      o: LOOK_COLORS.nuxt.o ?? '#8a5430',
      O: LOOK_COLORS.nuxt.O ?? '#6a3e22',
    }
  }

  return null
}

function legPose(player: Player, walking: boolean, step: number, armed: boolean): LegPose {
  if (!player.onGround) {
    return 'air'
  }

  if (player.attack) {
    return 'stance'
  }

  if (!walking) {
    return armed ? 'stance' : 'stand'
  }

  return step ? 'stepA' : 'stepB'
}

const COMBO_ARMS: ArmPose[] = ['jab', 'cross', 'hook']

function armPose(player: Player): [ArmPose, StrikePhase] {
  const attack = player.attack

  if (!attack) {
    return ['rest', 'hit']
  }

  return [COMBO_ARMS[attack.combo] ?? 'jab', strikePhase(attackProgress(attack))]
}

function strikePhase(progress: number): StrikePhase {
  if (progress < PUNCH.strikeFrom) {
    return 'load'
  }

  return progress < PUNCH.strikeTo ? 'hit' : 'recover'
}

function drawFallenDaniel(ctx: Ctx, player: Player, look: Look): void {
  ctx.save()
  ctx.translate(Math.round(player.x), Math.round(player.y))
  ctx.rotate(-Math.PI / 2)

  drawDaniel(ctx, {
    x: 4,
    y: 6,
    facing: 1,
    legs: 'stand',
    arm: 'rest',
    look,
    palette: LOOK_COLORS[look],
  })

  ctx.restore()
}

/** Returns how far the agent stands up, from 0 to 1. */
function riseOf(enemy: Enemy): number {
  if (enemy.state === 'dormant') {
    return 0
  }

  if (enemy.state === 'rise') {
    return Math.min(1, 1 - enemy.timer / BOOT_TIME)
  }

  return 1
}

export function drawEnemy(ctx: Ctx, enemy: Enemy, clock: number): void {
  if (isLeavingTank(enemy)) {
    return
  }

  const warning = isWarning(enemy)

  if (isScraper(enemy.model)) {
    drawScraper(ctx, enemy)

    return
  }

  if (enemy.kind === 'boss') {
    if (enemy.boss === 'crab') {
      drawSmashShadow(ctx, enemy)
      drawCrabBoss(ctx, enemy)
    } else if (enemy.boss === 'bundle') {
      drawBundleBoss(ctx, enemy)
    } else {
      drawBoss(ctx, enemy, warning)
    }

    if (enemy.state === 'stunned') {
      drawDizzyStars(ctx, enemy, clock)
    }

    return
  }

  const atPost = standsAtPost(enemy.model)
  const awake = atPost || enemy.state !== 'dormant'

  if (awake && enemy.onGround) {
    fillEllipse(ctx, enemy.x, enemy.y, 5, 1, 'rgba(0,0,0,.35)')
  }

  const moving = Math.abs(enemy.vx) > 1

  const stepRate = enemy.state === 'charge' ? 14 : 5

  let strikeT: number

  if (enemy.state === 'charge') {
    strikeT = Math.min(1, (0.28 - enemy.timer) / 0.18)
  } else {
    strikeT = 1
  }

  const look = {
    x: enemy.x,
    y: enemy.y,
    facing: enemy.facing,
    stepping: moving && Math.floor(enemy.animTime * stepRate) % 2 === 1,
    pose: agentPose(enemy),
    angry: warning || (enemy.state === 'offline' && Math.floor(enemy.animTime * 4) % 2 === 0),
    flash: enemy.flash > 0,
    rise: atPost ? 1 : riseOf(enemy),
    strikeT,
    time: enemy.animTime,
  }

  if (enemy.model === 'orchestrator') {
    drawOrchestrator(ctx, look)
  } else if (enemy.model === 'raw') {
    drawRawModel(ctx, look)
  } else {
    drawAgent(ctx, { ...look, model: enemy.model })
  }

  if (enemy.state === 'offline') {
    drawNoSignal(ctx, enemy)
  }
}

function drawNoSignal(ctx: Ctx, { x, y, height }: Enemy): void {
  const left = Math.round(x) - NO_SIGNAL.length * 2
  const top = Math.round(y - height) - 14

  fillRect(ctx, '#000000', left - 2, top - 2, NO_SIGNAL.length * 4 + 3, 9)
  drawText(ctx, NO_SIGNAL, left, top, '#ff6a5a')
}

function agentPose(enemy: Enemy): AgentPose {
  if (enemy.state === 'blind') {
    return 'flail'
  }

  if (enemy.state === 'windup') {
    return 'raise'
  }

  if (enemy.state === 'charge') {
    return 'strike'
  }

  if (enemy.state === 'recover' || enemy.state === 'hurt' || enemy.state === 'search') {
    return 'low'
  }

  if (
    enemy.state === 'walk' ||
    enemy.state === 'return' ||
    enemy.state === 'dormant' ||
    enemy.state === 'offline'
  ) {
    return 'calm'
  }

  return 'guard'
}

function drawDizzyStars(ctx: Ctx, enemy: Enemy, clock: number): void {
  for (let i = 0; i < 3; i++) {
    const angle = clock * 6 + i * 2.1

    fillRect(
      ctx,
      '#ffe27a',
      enemy.x + Math.cos(angle) * 9,
      enemy.y - enemy.height - 4 + Math.sin(angle) * 3,
      2,
      2,
    )
  }
}

export function drawWarningGlow(ctx: Ctx, enemy: Enemy): void {
  if (enemy.boss === 'crab') {
    drawCrabGlow(ctx, enemy, isWarning(enemy))
  } else if (enemy.boss === 'bundle') {
    drawBundleGlow(ctx, enemy)
  } else if (enemy.kind === 'boss') {
    drawBossGlow(ctx, enemy, isWarning(enemy))
  } else if (isWarning(enemy) && isScraper(enemy.model)) {
    scraperEyeGlow(ctx, enemy)
  } else if (isWarning(enemy) && !isRaw(enemy.model)) {
    const drawEyeGlow = isOrchestrator(enemy.model) ? orchestratorEyeGlow : agentEyeGlow

    drawEyeGlow(ctx, enemy)
  }
}

const SMOKE_RISE = SMOKE_TIME * 0.6

export function drawSmoke(ctx: Ctx, smoke: Smoke): void {
  const rise = Math.min(1, smoke.time / SMOKE_RISE)

  smoke.puffs.forEach((puff, i) => {
    const spin = smoke.time * 4 + puff.angle
    const lift = 6 + rise * 14
    let x = smoke.x + Math.cos(spin) * puff.radius * rise
    let y = smoke.y - lift + Math.sin(spin) * puff.radius * rise * 0.5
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

  drawDaniel(ctx, {
    x: stash.x,
    y: stash.y - pulse * 2,
    facing: 1,
    legs: 'stand',
    arm: 'rest',
    look: 'nuxt',
    palette: GHOST_COLORS,
  })

  ctx.globalAlpha = 1

  const label = String(stash.amount)

  drawText(ctx, label, stash.x - label.length * 2, stash.y - 30, '#ffe27a')
}
