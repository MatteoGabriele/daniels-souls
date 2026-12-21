import type { Shot } from '../entities'
import { addGlow, drawSprite, fillEllipse, fillRect, recolor, type Palette, type SpriteRows } from '../pixel'

type Ctx = CanvasRenderingContext2D

interface Point {
  x: number
  y: number
}

const BODY: SpriteRows = [
  '...bbbb...',
  '..bbbbbbb.',
  '..bbbEbEb.',
  '..bbbbbbb.',
  '...bbTbT..',
  '....bb....',
  '..bbbbbb..',
  '..b.bb.b..',
  '..bbbbbb..',
  '..b.bb.b..',
  '...bbbb...',
  '....bb....',
  '..cccccc..',
  '..cc.c.c..',
]

const LEGS = {
  stand: ['..b....b..', '..b....b..', '..b....b..', '.bb...bb..'],
  step: ['..b.....b.', '.b......b.', '.b......b.', 'bb......bb'],
} satisfies Record<string, SpriteRows>

const SKELETON_COLORS: Palette = { b: '#e0d8c0', E: '#1a1014', T: '#3a2a2a', c: '#5a1a1a' }
const ANGRY_COLORS: Palette = { ...SKELETON_COLORS, E: '#ff3030' }
const OUTLINE_COLORS = recolor(SKELETON_COLORS, '#140c10')
const FLASH_COLORS = recolor(SKELETON_COLORS, '#ffffff')
const BONE = '#e0d8c0'
const RUST = { edge: '#e0d4c0', blade: '#a89a88', hilt: '#4a3020', guard: '#6a5a4a' }
const SHIELD = { wood: '#6a4a2a', plank: '#4a3018', rim: '#5a5a62', boss: '#a8a8b0' }

export type SkeletonPose = 'guard' | 'raise' | 'slash' | 'low' | 'throw'

export interface SkeletonLook {
  x: number
  y: number
  facing: number
  stepping: boolean
  pose: SkeletonPose
  angry: boolean
  flash: boolean
  rise: number
  slashT: number
}

interface Hold {
  arm: number
  blade: number
}

export const SKELETON_HEIGHT = BODY.length + LEGS.stand.length
const HEIGHT = SKELETON_HEIGHT
const WIDTH = BODY[0]?.length ?? 0
const ARM = 6
const BLADE = 11
const SWORD_HOLDS: Record<SkeletonPose, Hold> = {
  guard: { arm: 0.8, blade: -1.05 },
  raise: { arm: -2.3, blade: -2.1 },
  slash: { arm: 0.25, blade: 0.5 },
  low: { arm: 1.3, blade: 1.15 },
  throw: { arm: 1.3, blade: 1.15 },
}

const direction = (facing: number, angle: number): Point => ({ x: facing * Math.cos(angle), y: Math.sin(angle) })
const plot = (ctx: Ctx, color: string, x: number, y: number) => fillRect(ctx, color, x, y, 1, 1)

function line(ctx: Ctx, from: Point, to: Point, color: string): void {
  const length = Math.hypot(to.x - from.x, to.y - from.y)
  for (let s = 0; s <= length; s += 0.5) {
    const t = length ? s / length : 0
    plot(ctx, color, from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t)
  }
}

export function drawSkeleton(ctx: Ctx, look: SkeletonLook): void {
  if (look.rise < 1) drawBonePile(ctx, look.x, look.y)
  if (look.rise <= 0) return
  const shake = look.rise < 1 ? (Math.floor(look.rise * 30) % 2 ? 1 : -1) : 0
  const y = look.y + Math.round((1 - look.rise) * HEIGHT)
  ctx.save()
  ctx.beginPath()
  ctx.rect(look.x - 30, 0, 60, look.y)
  ctx.clip()
  drawStandingSkeleton(ctx, { ...look, x: look.x + shake, y })
  ctx.restore()
}

export function drawStandingSkeleton(ctx: Ctx, look: SkeletonLook): void {
  const flip = look.facing < 0
  const left = Math.round(look.x - WIDTH / 2)
  const top = look.y - HEIGHT
  const legs = look.stepping ? LEGS.step : LEGS.stand
  const palette = look.flash ? FLASH_COLORS : look.angry ? ANGRY_COLORS : SKELETON_COLORS
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
    drawSprite(ctx, BODY, OUTLINE_COLORS, left + dx, top + dy, flip)
    drawSprite(ctx, legs, OUTLINE_COLORS, left + dx, top + BODY.length + dy, flip)
  }
  const swordShoulder: Point = { x: look.x - look.facing * 2.5, y: top + 6.5 }
  const shieldShoulder: Point = { x: look.x + look.facing * 2.5, y: top + 6.5 }
  const swordFirst = look.pose !== 'slash'
  if (swordFirst) drawSwordArm(ctx, swordShoulder, look)
  drawSprite(ctx, BODY, palette, left, top, flip)
  drawSprite(ctx, legs, palette, left, top + BODY.length, flip)
  drawShieldArm(ctx, shieldShoulder, look)
  if (!swordFirst) drawSwordArm(ctx, swordShoulder, look)
}

function drawSwordArm(ctx: Ctx, shoulder: Point, look: SkeletonLook): void {
  const hold = SWORD_HOLDS[look.pose]
  const arm = direction(look.facing, hold.arm)
  const blade = direction(look.facing, hold.blade)
  const hand: Point = { x: shoulder.x + arm.x * ARM, y: shoulder.y + arm.y * ARM }
  if (look.pose === 'slash' && look.slashT < 1) drawSlashArc(ctx, hand, look.facing, SWORD_HOLDS.raise.blade, hold.blade, 1 - look.slashT)
  line(ctx, shoulder, hand, BONE)
  for (let s = -1; s <= 1; s += 0.5) plot(ctx, RUST.hilt, hand.x - blade.x * s, hand.y - blade.y * s)
  const side: Point = { x: -blade.y, y: blade.x }
  for (let w = -1.5; w <= 1.5; w += 0.5) plot(ctx, RUST.guard, hand.x + blade.x * 1.5 + side.x * w, hand.y + blade.y * 1.5 + side.y * w)
  for (let s = 2; s <= BLADE; s += 0.5) {
    plot(ctx, s > BLADE - 1.5 ? RUST.edge : RUST.blade, hand.x + blade.x * s, hand.y + blade.y * s)
    if (Math.floor(s) % 3 === 0) plot(ctx, RUST.edge, hand.x + blade.x * s + side.x * 0.6, hand.y + blade.y * s + side.y * 0.6)
  }
}

function drawSlashArc(ctx: Ctx, hand: Point, facing: number, from: number, to: number, strength: number): void {
  ctx.globalCompositeOperation = 'lighter'
  const samples = Math.ceil(Math.abs(to - from) * 14)
  for (let k = 0; k <= samples; k++) {
    const t = k / samples
    const ray = direction(facing, from + (to - from) * t)
    ctx.globalAlpha = strength * t * t * 0.8
    for (let r = 6; r <= BLADE + 1; r++) plot(ctx, r >= BLADE ? '#ffd0c0' : '#a04a40', hand.x + ray.x * r, hand.y + ray.y * r)
  }
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
}

function drawShieldArm(ctx: Ctx, shoulder: Point, look: SkeletonLook): void {
  const raised = look.pose === 'guard'
  if (look.pose === 'throw') {
    const hand: Point = { x: shoulder.x - look.facing * 2, y: shoulder.y - ARM }
    line(ctx, shoulder, hand, BONE)
    drawShield(ctx, { x: shoulder.x, y: shoulder.y - 2 })
    drawBone(ctx, hand.x, hand.y - 2, true)
    return
  }
  const hand: Point = raised ? { x: shoulder.x + look.facing * 3, y: shoulder.y + 2 } : { x: shoulder.x + look.facing * 1, y: shoulder.y + 5 }
  line(ctx, shoulder, hand, BONE)
  drawShield(ctx, { x: hand.x + look.facing, y: hand.y + 1 })
}

function drawShield(ctx: Ctx, center: Point): void {
  fillEllipse(ctx, center.x, center.y, 3, 4, SHIELD.rim)
  fillEllipse(ctx, center.x, center.y, 2, 3, SHIELD.wood)
  fillRect(ctx, SHIELD.plank, center.x - 2, center.y, 5, 1)
  fillRect(ctx, SHIELD.boss, center.x, center.y - 1, 1, 2)
}

export function drawBone(ctx: Ctx, x: number, y: number, upright: boolean): void {
  if (upright) {
    fillRect(ctx, BONE, x, y - 2, 1, 5)
    fillRect(ctx, BONE, x - 1, y - 3, 3, 1)
    fillRect(ctx, BONE, x - 1, y + 3, 3, 1)
    return
  }
  fillRect(ctx, BONE, x - 2, y, 5, 1)
  fillRect(ctx, BONE, x - 3, y - 1, 1, 3)
  fillRect(ctx, BONE, x + 3, y - 1, 1, 3)
}

function drawBonePile(ctx: Ctx, x: number, floor: number): void {
  fillEllipse(ctx, x, floor, 8, 1, 'rgba(0,0,0,.4)')
  fillRect(ctx, RUST.blade, x - 9, floor - 1, 9, 1)
  fillRect(ctx, RUST.hilt, x - 11, floor - 1, 2, 1)
  drawBone(ctx, x + 3, floor - 1, false)
  drawBone(ctx, x - 3, floor - 2, false)
  fillEllipse(ctx, x + 5, floor - 2, 2, 1, SHIELD.wood)
  fillRect(ctx, '#140c10', x - 1, floor - 5, 5, 4)
  fillRect(ctx, BONE, x, floor - 5, 3, 3)
  fillRect(ctx, BONE, x - 1, floor - 4, 5, 1)
  fillRect(ctx, '#1a1014', x + 1, floor - 4, 1, 1)
}

export function skeletonEyeGlow(ctx: Ctx, look: { x: number; y: number; facing: number }): void {
  addGlow(ctx, 'rgba(255,40,40,.7)', look.x + look.facing * 1.5, look.y - HEIGHT + 2, 6)
}

export function drawShot(ctx: Ctx, shot: Shot): void {
  drawBone(ctx, shot.x, shot.y - 3, Math.floor(shot.time * 12) % 2 === 0)
}
