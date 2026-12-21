import { attackProgress, SWORD } from '../attacks'
import type { Attack, Player } from '../entities'
import { addGlow, drawSprite, fillEllipse, fillRect, type Palette, type SpriteRows } from '../pixel'
import type { SwordDrop } from '../state'

type Ctx = CanvasRenderingContext2D

interface Point {
  x: number
  y: number
}

interface Hold {
  arm: number
  blade: number
}

const GRIP = 4
const BLADE = 22
const GUARD_WIDTH = 3
const ARM_LENGTH = 5
const BURIED = 6

const STEEL = { edge: '#aeb6ca', fuller: '#fff0b8', tip: '#ffffff', guard: '#f2b632', guardShade: '#8a5a14', grip: '#4a2a18', pommel: '#ffd84a' }

const GUARD: Hold = { arm: 0.9, blade: -1.35 }
const SWINGS: [wind: Hold, strike: Hold][] = [
  [{ arm: -1.2, blade: -2.1 }, { arm: 0.6, blade: 0.3 }],
  [{ arm: 1, blade: 0.45 }, { arm: -0.9, blade: -1.7 }],
  [{ arm: -1.5, blade: -2.7 }, { arm: 0.7, blade: 0.35 }],
]

const lerp = (from: number, to: number, t: number) => from + (to - from) * t
const mix = (from: Hold, to: Hold, t: number): Hold => ({ arm: lerp(from.arm, to.arm, t), blade: lerp(from.blade, to.blade, t) })
const direction = (facing: number, angle: number): Point => ({ x: facing * Math.cos(angle), y: Math.sin(angle) })
const plot = (ctx: Ctx, color: string, x: number, y: number) => fillRect(ctx, color, x, y, 1, 1)

function currentHold(attack: Attack | null): { hold: Hold; sweepFrom: number | null } {
  const swing = attack ? SWINGS[attack.combo] : undefined
  if (!attack || !swing) return { hold: GUARD, sweepFrom: null }
  const [wind, strike] = swing
  const t = attackProgress(attack)
  if (t < SWORD.strikeFrom) return { hold: mix(GUARD, wind, t / SWORD.strikeFrom), sweepFrom: null }
  if (t < SWORD.strikeTo) {
    const swingT = (t - SWORD.strikeFrom) / (SWORD.strikeTo - SWORD.strikeFrom)
    return { hold: mix(wind, strike, 1 - (1 - swingT) ** 2), sweepFrom: wind.blade }
  }
  return { hold: mix(strike, GUARD, (t - SWORD.strikeTo) / (1 - SWORD.strikeTo)), sweepFrom: null }
}

export function drawHeldSword(ctx: Ctx, player: Player, palette: Palette, bob: number): void {
  const facing = player.facing
  const shoulderY = player.y + bob - 8.5
  const front: Point = { x: player.x + facing * 2.5, y: shoulderY }
  const back: Point = { x: player.x - facing * 1.5, y: shoulderY }
  const { hold, sweepFrom } = currentHold(player.attack)
  const arm = direction(facing, hold.arm)
  const blade = direction(facing, hold.blade)
  const hands: Point = { x: front.x + arm.x * ARM_LENGTH, y: front.y + arm.y * ARM_LENGTH }
  const lowHand: Point = { x: hands.x - blade.x * 2, y: hands.y - blade.y * 2 }
  const sleeve = palette.k ?? '#000'
  const skin = palette.s ?? '#fff'

  if (sweepFrom !== null) drawSmear(ctx, hands, facing, sweepFrom, hold.blade)
  drawLimb(ctx, back, lowHand, sleeve)
  drawSword(ctx, hands, blade, 0)
  drawLimb(ctx, front, hands, palette.K ?? sleeve)
  plot(ctx, skin, lowHand.x, lowHand.y)
  plot(ctx, skin, hands.x, hands.y)
}

function drawLimb(ctx: Ctx, from: Point, to: Point, color: string): void {
  const length = Math.hypot(to.x - from.x, to.y - from.y)
  for (let s = 0; s <= length; s += 0.5) {
    const t = length ? s / length : 0
    plot(ctx, color, lerp(from.x, to.x, t), lerp(from.y, to.y, t))
  }
}

function drawSword(ctx: Ctx, hilt: Point, blade: Point, buried: number): void {
  const side: Point = { x: -blade.y, y: blade.x }
  const at = (along: number, across: number) => [hilt.x + blade.x * along + side.x * across, hilt.y + blade.y * along + side.y * across] as const
  const dot = (color: string, along: number, across: number) => {
    const [x, y] = at(along, across)
    plot(ctx, color, x, y)
  }
  for (let s = -GRIP - 1; s <= -GRIP; s += 0.5) dot(STEEL.pommel, s, 0)
  for (let s = -GRIP + 1; s <= 1; s += 0.5) dot(STEEL.grip, s, 0)
  for (let w = -GUARD_WIDTH; w <= GUARD_WIDTH; w += 0.5) {
    dot(STEEL.guard, 2, w)
    dot(STEEL.guardShade, 2.5, w)
  }
  const end = 3 + BLADE - buried
  for (let s = 3; s <= end; s += 0.5) {
    const tip = 3 + BLADE - s < 3
    if (tip) {
      dot(STEEL.tip, s, 0)
      continue
    }
    dot(STEEL.edge, s, -1)
    dot(STEEL.fuller, s, 0)
    dot(STEEL.edge, s, 1)
  }
  const [glowX, glowY] = at(3 + (BLADE - buried) / 2, 0)
  addGlow(ctx, 'rgba(255,233,168,.22)', glowX, glowY, 12)
}

function drawSmear(ctx: Ctx, hands: Point, facing: number, from: number, to: number): void {
  const samples = Math.ceil(Math.abs(to - from) * 8)
  for (let k = 0; k < samples; k++) {
    const t = k / samples
    const ray = direction(facing, lerp(from, to, t))
    ctx.globalAlpha = 0.06 + 0.3 * t
    for (let r = 14; r <= 3 + BLADE; r++) plot(ctx, r > BLADE - 1 ? '#ffffff' : '#fff0b8', hands.x + ray.x * r, hands.y + ray.y * r)
  }
  ctx.globalAlpha = 1
}

const ARROW: SpriteRows = ['#######', '.#####.', '..###..', '...#...']
const ARROW_COLORS: Palette = { '#': '#ffffff' }

export function drawDroppedSword(ctx: Ctx, drop: SwordDrop, clock: number): void {
  if (!drop.landed) {
    const blade = direction(1, drop.spin)
    const hilt: Point = { x: drop.x - blade.x * 12, y: drop.y - 12 - blade.y * 12 }
    addGlow(ctx, 'rgba(255,220,120,.6)', drop.x, drop.y - 12, 24)
    drawSword(ctx, hilt, blade, 0)
    return
  }
  const hilt: Point = { x: drop.x, y: drop.floor - (3 + BLADE - BURIED) }
  ctx.globalAlpha = 0.2
  fillRect(ctx, '#ffe9a8', drop.x - 3, 0, 7, drop.floor)
  ctx.globalAlpha = 1
  fillEllipse(ctx, drop.x, drop.floor, 7, 1, 'rgba(0,0,0,.5)')
  for (const dx of [-5, -3, 3, 4]) fillRect(ctx, '#15121a', drop.x + dx, drop.floor + (dx % 2 ? 1 : 0), 2, 1)
  addGlow(ctx, 'rgba(255,210,90,.7)', drop.x, hilt.y + 6, 24 + Math.round(Math.sin(clock * 4) * 2) * 2)
  drawSword(ctx, hilt, { x: 0, y: 1 }, BURIED)
  drawSparkles(ctx, drop.x, hilt.y + 8, clock)
  drawSprite(ctx, ARROW, ARROW_COLORS, drop.x - 3, hilt.y - 14 - Math.round(Math.abs(Math.sin(clock * 5)) * 3))
}

function drawSparkles(ctx: Ctx, x: number, y: number, clock: number): void {
  for (let i = 0; i < 4; i++) {
    const angle = clock * 2 + i * 1.57
    const sparkleX = x + Math.cos(angle) * 12
    const sparkleY = y + Math.sin(angle) * 10
    if (Math.floor(clock * 8 + i * 3) % 4 === 0) {
      fillRect(ctx, '#ffffff', sparkleX - 1, sparkleY, 3, 1)
      fillRect(ctx, '#ffffff', sparkleX, sparkleY - 1, 1, 3)
    } else fillRect(ctx, '#ffe27a', sparkleX, sparkleY, 1, 1)
  }
}
