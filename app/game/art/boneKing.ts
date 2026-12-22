import { KING_CHARGE_TIME } from '../constants'
import type { Enemy } from '../entities'
import { addGlow, fillEllipse, fillRect } from '../pixel'
import { drawStandingSkeleton, SKELETON_HEIGHT, type SkeletonPose } from './skeleton'

type Ctx = CanvasRenderingContext2D

const SCALE = 2
const CROWN = { gold: '#f2b632', light: '#ffe27a', shade: '#8a5a10', gem: '#c02030' }

export function drawBoneKing(ctx: Ctx, enemy: Enemy, warning: boolean): void {
  if (enemy.onGround) fillEllipse(ctx, enemy.x, enemy.y, 12, 2, 'rgba(0,0,0,.35)')
  const moving = Math.abs(enemy.vx) > 1 && enemy.onGround
  const squat = enemy.state === 'slamWindup' || enemy.state === 'chargeWindup' ? 1 : 0
  const flash = enemy.flash > 0
  ctx.save()
  ctx.translate(Math.round(enemy.x), Math.round(enemy.y))
  ctx.scale(SCALE, SCALE)
  drawStandingSkeleton(ctx, {
    x: 0,
    y: squat,
    facing: enemy.facing,
    stepping: moving && Math.floor(enemy.animTime * (enemy.state === 'charge' ? 12 : 4)) % 2 === 1,
    pose: kingPose(enemy),
    angry: warning,
    flash,
    rise: 1,
    slashT: enemy.state === 'charge' ? Math.min(1, (KING_CHARGE_TIME - enemy.timer) / 0.25) : 1,
    outfit: enemy.outfit,
  })
  drawCrown(ctx, squat - SKELETON_HEIGHT, flash)
  ctx.restore()
}

function kingPose(enemy: Enemy): SkeletonPose {
  if (enemy.state === 'slamWindup' || enemy.state === 'hop' || enemy.state === 'chargeWindup') return 'raise'
  if (enemy.state === 'charge') return 'slash'
  if (enemy.state === 'tossWindup') return 'throw'
  if (enemy.state === 'recover' || enemy.state === 'stunned') return 'low'
  return 'guard'
}

function drawCrown(ctx: Ctx, top: number, flash: boolean): void {
  const gold = flash ? '#ffffff' : CROWN.gold
  fillRect(ctx, flash ? '#ffffff' : CROWN.shade, -2, top - 1, 4, 1)
  fillRect(ctx, gold, -2, top - 2, 4, 1)
  fillRect(ctx, gold, -2, top - 3, 1, 1)
  fillRect(ctx, gold, 1, top - 3, 1, 1)
  fillRect(ctx, flash ? '#ffffff' : CROWN.light, -1, top - 3, 1, 1)
  fillRect(ctx, flash ? '#ffffff' : CROWN.gem, 0, top - 2, 1, 1)
}

export function drawBoneKingGlow(ctx: Ctx, enemy: Enemy, warning: boolean): void {
  const head = enemy.y - SKELETON_HEIGHT * SCALE
  addGlow(ctx, 'rgba(255,200,80,.4)', enemy.x, head - 4, 10)
  if (warning) addGlow(ctx, 'rgba(255,40,40,.7)', enemy.x + enemy.facing * 3, head + 4, 12)
}
