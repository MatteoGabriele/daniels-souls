import type { Enemy, Essence, Player, Smoke } from '../entities'
import { drawSaxBoss, drawSaxWarningGlow } from './sax'
import { drawHeldSword } from './sword'
import { addGlow, drawRing, drawText, fillEllipse, fillRect, recolor } from '../pixel'
import type { Stash } from '../state'
import { drawGeorge, GEORGE_COLORS, LOOK_COLORS, type ArmPose, type LegPose, type Look } from '../sprites'
import { cameraLens, drawFlash, drawPaparazzo, PAPARAZZO_COLORS, PAPARAZZO_WARNING_COLORS, type CameraArm } from './paparazzo'

type Ctx = CanvasRenderingContext2D

const GHOST_COLORS = recolor(GEORGE_COLORS, '#8a7aff')
const FLASH_COLORS = recolor(GEORGE_COLORS, '#ffffff')
const PAPARAZZO_FLASH_COLORS = recolor(PAPARAZZO_COLORS, '#ffffff')
const WARNING_STATES = new Set<Enemy['state']>(['windup', 'slamWindup', 'chargeWindup', 'blowWindup'])

const isWarning = (enemy: Enemy) => WARNING_STATES.has(enemy.state)

export const lookOf = (armed: boolean): Look => (armed ? 'late' : 'faith')

export function drawPlayer(ctx: Ctx, player: Player, clock: number, armed: boolean): void {
  const look = lookOf(armed)
  if (player.dead) {
    drawFallenGeorge(ctx, player, look)
    return
  }
  if (player.onGround) fillEllipse(ctx, player.x, player.y, armed ? 7 : 5, 1, 'rgba(0,0,0,.35)')
  player.trail.forEach((spot, i) => {
    ctx.globalAlpha = 0.12 + i * 0.08
    drawGeorge(ctx, { x: spot.x, y: spot.y, facing: player.facing, legs: 'air', arm: 'rest', reach: 0, palette: GHOST_COLORS, look })
  })
  ctx.globalAlpha = 1
  if (player.invulnerable > 0 && player.dashTime <= 0 && Math.floor(clock * 16) % 2) return

  const walking = player.onGround && Math.abs(player.vx) > 10
  const step = Math.floor(player.walkTime * 9) % 2
  const bob = walking && step ? -1 : 0
  const [arm, reach] = armPose(player)
  const palette = player.stunned > 0 ? FLASH_COLORS : LOOK_COLORS[look]
  drawGeorge(ctx, {
    x: player.x, y: player.y + bob, facing: player.facing, legs: legPose(player, walking, step, armed),
    arm: armed ? 'grip' : arm, reach, palette, look,
  })
  if (armed) drawHeldSword(ctx, player, palette, bob)
  if (player.healTime > 0) drawHealingCross(ctx, player, clock)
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

function drawFallenGeorge(ctx: Ctx, player: Player, look: Look): void {
  ctx.save()
  ctx.translate(Math.round(player.x), Math.round(player.y))
  ctx.rotate(-Math.PI / 2)
  drawGeorge(ctx, { x: 4, y: 6, facing: 1, legs: 'stand', arm: 'rest', reach: 0, palette: LOOK_COLORS[look], look })
  ctx.restore()
}

function drawHealingCross(ctx: Ctx, player: Player, clock: number): void {
  const x = Math.round(player.x)
  const y = Math.round(player.y - 32 - Math.sin(clock * 6))
  addGlow(ctx, 'rgba(255,220,120,.7)', x, y + 4, 14)
  addGlow(ctx, 'rgba(255,240,200,.35)', x, player.y - 10, 18)
  fillRect(ctx, '#7a5a1a', x - 1, y - 2, 3, 1)
  fillRect(ctx, '#f2b632', x, y, 1, 9)
  fillRect(ctx, '#f2b632', x - 2, y + 2, 5, 1)
  fillRect(ctx, '#fff6c8', x, y + 1, 1, 3)
  for (let i = 0; i < 3; i++) {
    const rise = (clock * 0.8 + i / 3) % 1
    fillRect(ctx, '#fff0a8', x - 6 + i * 6, player.y - 4 - rise * 18, 1, 2)
  }
}

export function drawEnemy(ctx: Ctx, enemy: Enemy, clock: number, beat: number): void {
  const warning = isWarning(enemy)
  if (enemy.kind === 'sax') {
    drawSaxBoss(ctx, enemy, warning)
    if (enemy.state === 'stunned') drawDizzyStars(ctx, enemy, clock)
    return
  }
  if (enemy.onGround) fillEllipse(ctx, enemy.x, enemy.y, 5, 1, 'rgba(0,0,0,.35)')
  if (enemy.state === 'dance') {
    drawDancingPaparazzo(ctx, enemy, beat)
    return
  }
  const moving = ['walk', 'chase'].includes(enemy.state) && Math.abs(enemy.vx) > 1
  const blink = warning && Math.floor(enemy.animTime * 12) % 2 === 0
  drawPaparazzo(ctx, {
    x: enemy.x,
    y: enemy.y,
    facing: enemy.facing,
    stepping: moving && Math.floor(enemy.animTime * 6) % 2 === 1,
    arm: cameraArm(enemy),
    palette: enemy.flash > 0 ? PAPARAZZO_FLASH_COLORS : blink ? PAPARAZZO_WARNING_COLORS : PAPARAZZO_COLORS,
  })
  if (enemy.state === 'snap') drawFlash(ctx, enemy, Math.min(1, enemy.timer / 0.15))
}

function cameraArm(enemy: Enemy): CameraArm {
  if (enemy.state === 'snap') return 'snap'
  if (['chase', 'windup', 'recover'].includes(enemy.state)) return 'raised'
  return 'rest'
}

function drawDancingPaparazzo(ctx: Ctx, enemy: Enemy, beat: number): void {
  const count = Math.floor(beat)
  const onBeat = beat - count < 0.2
  drawPaparazzo(ctx, {
    x: enemy.x,
    y: enemy.y - (onBeat ? 1 : 0),
    facing: Math.floor(count / 2) % 2 ? 1 : -1,
    stepping: count % 2 === 1,
    arm: count % 2 ? 'raised' : 'rest',
    palette: enemy.flash > 0 ? PAPARAZZO_FLASH_COLORS : PAPARAZZO_COLORS,
  })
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
  else {
    const lens = cameraLens(enemy)
    addGlow(ctx, 'rgba(255,40,40,.7)', lens.x - enemy.facing * 3, lens.y - 2, 6)
  }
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

export function drawStash(ctx: Ctx, stash: Stash, clock: number, look: Look): void {
  const pulse = 0.5 + Math.sin(clock * 3) * 0.5
  fillEllipse(ctx, stash.x, stash.y, 6, 2, '#3a1a2a')
  ctx.globalAlpha = 0.35 + pulse * 0.35
  drawGeorge(ctx, { x: stash.x, y: stash.y - pulse * 2, facing: 1, legs: 'stand', arm: 'rest', reach: 0, palette: GHOST_COLORS, look })
  ctx.globalAlpha = 1
  const label = String(stash.amount)
  drawText(ctx, label, stash.x - label.length * 2, stash.y - 30, '#ffe27a')
}
