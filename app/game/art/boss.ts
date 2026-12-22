import type { Enemy } from '../entities'
import { addGlow, fillEllipse, fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

const BOSS_RADIUS = 22

const RAYS = [1, 0.78, 0.94, 0.72, 1, 0.83, 0.94, 0.67, 1, 0.78, 0.89, 0.72].map((share) => share * BOSS_RADIUS)
const TWIST = [0, 0.05, -0.04, 0.06, -0.02, 0.04, -0.05, 0.03, 0.01, -0.06, 0.04, -0.03]
const COLORS = { ray: '#e2683e', light: '#ff9a6a', outline: '#2a0e08', hot: '#ff3030', core: '#f2b632', coreLight: '#ffe27a' }
const WINDUPS = new Set<Enemy['state']>(['slamWindup', 'tossWindup', 'chargeWindup'])
const STEP = 0.7

function drawRay(ctx: Ctx, cx: number, cy: number, angle: number, length: number, extra: number, color: (s: number, w: number) => string): void {
  const dx = Math.cos(angle)
  const dy = Math.sin(angle)
  for (let s = 2; s <= length; s += STEP) {
    const half = (1 - s / length) * 3 + 0.4 + extra
    for (let w = -half; w <= half; w += STEP) fillRect(ctx, color(s / length, w / half), cx + dx * s - dy * w, cy + dy * s + dx * w, 1, 1)
  }
}

export function drawBoss(ctx: Ctx, enemy: Enemy, warning: boolean): void {
  if (enemy.onGround) fillEllipse(ctx, enemy.x, enemy.y, 16, 2, 'rgba(0,0,0,.35)')
  const flash = enemy.flash > 0
  const windup = WINDUPS.has(enemy.state)
  const shudder = windup ? (Math.floor(enemy.animTime * 30) % 2 ? 1 : -1) : 0
  const reach = windup ? 0.86 + Math.sin(enemy.animTime * 40) * 0.06 : 1
  const cx = Math.round(enemy.x) + shudder
  const cy = Math.round(enemy.y - BOSS_RADIUS)
  const burning = enemy.stompGuard > 0 && Math.floor(enemy.animTime * 12) % 2 === 0
  const fill = (along: number, across: number) => {
    if (flash) return '#ffffff'
    if (warning && along > 0.72) return COLORS.hot
    if (burning && along > 0.5) return COLORS.hot
    return across < -0.55 ? COLORS.light : COLORS.ray
  }
  RAYS.forEach((length, i) => {
    const angle = enemy.spin + (i / RAYS.length) * Math.PI * 2 + (TWIST[i] ?? 0)
    drawRay(ctx, cx, cy, angle, length * reach + 1, 1, () => COLORS.outline)
  })
  RAYS.forEach((length, i) => {
    const angle = enemy.spin + (i / RAYS.length) * Math.PI * 2 + (TWIST[i] ?? 0)
    drawRay(ctx, cx, cy, angle, length * reach, 0, fill)
  })
  fillEllipse(ctx, cx, cy, 6, 6, flash ? '#ffffff' : COLORS.ray)
  drawCore(ctx, cx, cy, enemy.facing, warning, flash)
}

function drawCore(ctx: Ctx, cx: number, cy: number, facing: number, warning: boolean, flash: boolean): void {
  fillEllipse(ctx, cx, cy, 3, 3, flash ? '#ffffff' : COLORS.outline)
  fillEllipse(ctx, cx, cy, 2, 2, flash ? '#ffffff' : COLORS.core)
  fillRect(ctx, flash ? '#ffffff' : COLORS.coreLight, cx - 1, cy - 1, 1, 1)
  if (warning) fillRect(ctx, COLORS.hot, cx + facing, cy - 1, 1, 3)
}

export function drawBossGlow(ctx: Ctx, enemy: Enemy, warning: boolean): void {
  const cy = enemy.y - BOSS_RADIUS
  addGlow(ctx, 'rgba(255,200,80,.45)', enemy.x, cy, 12)
  addGlow(ctx, 'rgba(226,104,62,.25)', enemy.x, cy, 32, 0.6)
  if (warning) addGlow(ctx, 'rgba(255,40,40,.7)', enemy.x + enemy.facing * 2, cy, 14)
}
