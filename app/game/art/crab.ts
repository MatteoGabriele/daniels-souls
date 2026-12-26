import kingData from '~/assets/bosses/king.json'
import kingUrl from '~/assets/bosses/king.png'
import { bodyLunge, isLifting, SMASH, strikeElapsed, strikeOf, strikingClaws } from '../crabSmash'
import type { Enemy } from '../entities'
import { addGlow, fillEllipse } from '../pixel'
import { drawSheetFrame, loadSheet, type BossSheet } from './bossSheet'

type Ctx = CanvasRenderingContext2D
type CrabClip = keyof typeof kingData.clips

interface CrabFrame {
  clip: CrabClip
  frame: number
}

const EYES = { x: 4, y: 27 }
const STRIDE = 3
const IDLE_RATE = 7
const SHAKE_RATE = 24
const RISE_SHARES = [0.14, 0.34]

let sheet: BossSheet<CrabClip> | undefined

export function drawCrab(ctx: Ctx, x: number, floor: number, frame: CrabFrame, flash = false): void {
  sheet ??= loadSheet(kingUrl, kingData)
  drawSheetFrame(ctx, sheet, { ...frame, x, y: floor, flash })
}

export function drawCrabBoss(ctx: Ctx, enemy: Enemy): void {
  if (enemy.onGround) fillEllipse(ctx, enemy.x, enemy.y, 52, 2, 'rgba(0,0,0,.45)')
  drawCrab(ctx, enemy.x + bodyLunge(enemy), enemy.y, frameOf(enemy), enemy.flash > 0)
}

function frameOf(enemy: Enemy): CrabFrame {
  const { state, animTime, facing, smash, vx, spin } = enemy
  if (state === 'drop') return { clip: 'leap', frame: 0 }
  if (state === 'speak') return { clip: 'threat', frame: animTime * IDLE_RATE }
  if (state === 'chargeWindup') return windupFrame(enemy)
  if (state === 'charge' && smash) return { clip: facing > 0 ? `${strikeOf(enemy)}Right` : `${strikeOf(enemy)}Left`, frame: strikeElapsed(enemy) < SMASH.fall / 2 ? 0 : 1 }
  if (state === 'recover' && isLifting(enemy)) return { clip: facing > 0 ? 'liftRight' : 'liftLeft', frame: 0 }
  if (state === 'recover') return { clip: facing > 0 ? 'bothRight' : 'bothLeft', frame: 2 }
  return Math.abs(vx) > 1 ? { clip: 'walk', frame: (spin * Math.sign(vx)) / STRIDE } : { clip: 'idle', frame: animTime * IDLE_RATE }
}

function windupFrame({ smash, timer, facing, animTime }: Enemy): CrabFrame {
  const isFirst = (smash?.blow ?? 1) === 1
  const share = 1 - timer / (isFirst ? SMASH.windup : SMASH.again)
  const [low = 0, high = 0] = RISE_SHARES
  if (isFirst && share < high) return { clip: facing > 0 ? 'raiseRight' : 'raiseLeft', frame: share < low ? 0 : 1 }
  return { clip: facing > 0 ? 'holdRight' : 'holdLeft', frame: animTime * SHAKE_RATE }
}

export function drawSmashShadow(ctx: Ctx, enemy: Enemy): void {
  if (enemy.state !== 'chargeWindup') return
  const near = Math.max(0, Math.min(1, 1 - enemy.timer))
  for (const x of strikingClaws(enemy)) fillEllipse(ctx, x, enemy.y, 6 + Math.round(near * 7), 1, `rgba(0,0,0,${(0.25 + near * 0.4).toFixed(2)})`)
}

export function drawCrabGlow(ctx: Ctx, enemy: Enemy, warning: boolean): void {
  if (warning) for (const side of [-1, 1]) addGlow(ctx, 'rgba(255,60,30,.4)', enemy.x + side * EYES.x, enemy.y - EYES.y, 8)
}
