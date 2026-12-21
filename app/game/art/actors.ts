import type { Enemy, Essence, Player, Smoke } from '../entities'
import { drawSaxBoss, drawSaxWarningGlow, drawWornSax } from './sax'
import { addGlow, drawRing, drawText, fillEllipse, fillRect, recolor } from '../pixel'
import type { Stash } from '../state'
import { BONE_COLORS, BONE_WARNING_COLORS, drawGeorge, drawSkeleton, GEORGE_COLORS, type ArmPose, type LegPose } from '../sprites'

type Ctx = CanvasRenderingContext2D

const GHOST_COLORS = recolor(GEORGE_COLORS, '#8a7aff')
const FLASH_COLORS = recolor(GEORGE_COLORS, '#ffffff')
const BONE_FLASH_COLORS = recolor(BONE_COLORS, '#ffffff')
const WARNING_STATES = new Set<Enemy['state']>(['windup', 'slamWindup', 'chargeWindup', 'blowWindup'])

const isWarning = (enemy: Enemy) => WARNING_STATES.has(enemy.state)

export function drawPlayer(ctx: Ctx, player: Player, clock: number, wearsSax: boolean): void {
  if (player.dead) {
    drawFallenGeorge(ctx, player)
    return
  }
  if (player.onGround) fillEllipse(ctx, player.x, player.y, 5, 1, 'rgba(0,0,0,.35)')
  player.trail.forEach((spot, i) => {
    ctx.globalAlpha = 0.12 + i * 0.08
    drawGeorge(ctx, { x: spot.x, y: spot.y, facing: player.facing, legs: 'air', arm: 'rest', reach: 0, palette: GHOST_COLORS })
  })
  ctx.globalAlpha = 1
  if (player.invulnerable > 0 && player.dashTime <= 0 && Math.floor(clock * 16) % 2) return

  const walking = player.onGround && Math.abs(player.vx) > 10
  const step = Math.floor(player.walkTime * 9) % 2
  const bob = walking && step ? -1 : 0
  const [arm, reach] = armPose(player)
  if (wearsSax) drawWornSax(ctx, player.x, player.y + bob, player.facing)
  drawGeorge(ctx, {
    x: player.x, y: player.y + bob, facing: player.facing, legs: legPose(player, walking, step), arm, reach,
    palette: player.stunned > 0 ? FLASH_COLORS : GEORGE_COLORS,
  })
  if (player.healTime > 0) drawCassette(ctx, player.x, player.y - 28)
}

function legPose(player: Player, walking: boolean, step: number): LegPose {
  if (!player.onGround) return 'air'
  if (!walking) return 'stand'
  return step ? 'stepA' : 'stepB'
}

function armPose(player: Player): [ArmPose, number] {
  const attack = player.attack
  if (!attack) return ['rest', 0]
  const elapsed = attack.duration - attack.timeLeft
  const reach = Math.min(1, elapsed / 0.06, attack.timeLeft / 0.06)
  return [attack.combo === 2 ? 'hook' : 'jab', reach]
}

function drawFallenGeorge(ctx: Ctx, player: Player): void {
  ctx.save()
  ctx.translate(Math.round(player.x), Math.round(player.y))
  ctx.rotate(-Math.PI / 2)
  drawGeorge(ctx, { x: 4, y: 6, facing: 1, legs: 'stand', arm: 'rest', reach: 0, palette: GEORGE_COLORS })
  ctx.restore()
}

function drawCassette(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, '#2a2a32', x - 4, y, 9, 6)
  fillRect(ctx, '#e8e0cc', x - 3, y + 1, 7, 3)
  fillRect(ctx, '#e0303c', x - 3, y + 4, 7, 1)
}

export function drawEnemy(ctx: Ctx, enemy: Enemy, clock: number): void {
  const warning = isWarning(enemy)
  if (enemy.kind === 'sax') {
    drawSaxBoss(ctx, enemy, warning)
    if (enemy.state === 'stunned') drawDizzyStars(ctx, enemy, clock)
    return
  }
  if (enemy.onGround) fillEllipse(ctx, enemy.x, enemy.y, 5, 1, 'rgba(0,0,0,.35)')
  const moving = ['walk', 'chase', 'charge'].includes(enemy.state) && Math.abs(enemy.vx) > 1
  const wobble = warning ? (Math.floor(enemy.animTime * 30) % 2 ? 1 : -1) : 0
  drawSkeleton(ctx, {
    x: enemy.x + wobble,
    y: enemy.y + (enemy.state === 'stunned' ? 2 : 0),
    facing: enemy.facing,
    stepping: moving && Math.floor(enemy.animTime * (enemy.state === 'charge' ? 14 : 6)) % 2 === 1,
    arm: warning ? 'raised' : enemy.state === 'lunge' || enemy.state === 'charge' ? 'lunge' : 'rest',
    palette: enemy.flash > 0 ? BONE_FLASH_COLORS : warning ? BONE_WARNING_COLORS : BONE_COLORS,
    scale: 1,
  })
  if (enemy.state === 'stunned') drawDizzyStars(ctx, enemy, clock)
  if (enemy.state === 'lunge') fillRect(ctx, '#ffffff88', enemy.x - enemy.facing * 8, enemy.y - 8, 3, 1)
}

function drawDizzyStars(ctx: Ctx, enemy: Enemy, clock: number): void {
  for (let i = 0; i < 3; i++) {
    const angle = clock * 6 + i * 2.1
    fillRect(ctx, '#ffe27a', enemy.x + Math.cos(angle) * 9, enemy.y - enemy.height - 4 + Math.sin(angle) * 3, 2, 2)
  }
}

export function drawWarningGlow(ctx: Ctx, enemy: Enemy): void {
  if (!isWarning(enemy)) return
  if (enemy.kind === 'sax') drawSaxWarningGlow(ctx, enemy)
  else addGlow(ctx, 'rgba(255,40,40,.7)', enemy.x, enemy.y - 11, 6)
}

export function drawSmoke(ctx: Ctx, smoke: Smoke): void {
  const rise = Math.min(1, smoke.time / 0.7)
  smoke.puffs.forEach((puff, i) => {
    const spin = smoke.time * 4 + puff.angle
    let x = smoke.x + Math.cos(spin) * puff.radius * rise
    let y = smoke.y - 6 - rise * 14 + Math.sin(spin) * puff.radius * rise * 0.5
    let color = i % 2 ? '#b6a6d6' : '#8a7aa8'
    let size = puff.size
    if (smoke.time > 0.7) {
      const settle = ((smoke.time - 0.7) / 0.5) ** 2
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

export function drawEssence(ctx: Ctx, essence: Essence): void {
  const bob = essence.onGround ? Math.sin(essence.age * 4) * 1.5 : 0
  const landing = essence.onGround ? Math.max(0, 1 - essence.age / 0.35) : 0
  const y = essence.y - 5 + bob
  if (landing > 0) {
    ctx.globalAlpha = 0.35
    drawRing(ctx, essence.x, essence.y, 3 + landing * 8, '#f2d070')
    ctx.globalAlpha = 1
  }
  if (essence.onGround) fillEllipse(ctx, essence.x, essence.y, 4, 1, 'rgba(0,0,0,.35)')
  fillEllipse(ctx, essence.x, y, 3, 3, '#f2b632')
  fillEllipse(ctx, essence.x, y, 2, 2, '#fff6c8')
  fillRect(ctx, '#7a4a10', essence.x + 1, y - 3, 1, 3)
  fillRect(ctx, '#7a4a10', essence.x - 1, y - 1, 2, 2)
  if (Math.floor((essence.age + essence.x) * 6) % 5 === 0) {
    fillRect(ctx, '#ffffff', essence.x + 3, y - 5, 1, 3)
    fillRect(ctx, '#ffffff', essence.x + 2, y - 4, 3, 1)
  }
}

export function drawStash(ctx: Ctx, stash: Stash, clock: number): void {
  const pulse = 0.5 + Math.sin(clock * 3) * 0.5
  fillEllipse(ctx, stash.x, stash.y, 6, 2, '#3a1a2a')
  ctx.globalAlpha = 0.35 + pulse * 0.35
  drawGeorge(ctx, { x: stash.x, y: stash.y - pulse * 2, facing: 1, legs: 'stand', arm: 'rest', reach: 0, palette: GHOST_COLORS })
  ctx.globalAlpha = 1
  const label = String(stash.amount)
  drawText(ctx, label, stash.x - label.length * 2, stash.y - 30, '#ffe27a')
}
