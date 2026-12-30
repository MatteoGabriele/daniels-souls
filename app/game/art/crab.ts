import { clamp } from '#engine/math'
import {
  addGlow,
  copySheetFrame,
  drawSheetFrame,
  fillEllipse,
  loadSheet,
  type Sheet,
} from '#engine/pixel'
import kingData from '~/assets/bosses/king.json'
import kingUrl from '~/assets/bosses/king.png'
import { bodyLunge, isLifting, SMASH, strikeElapsed, strikeOf, strikingClaws } from '../crabSmash'
import { isHoldingSlab, isTearing, slabPlace } from '../crabThrow'
import { SHELL_AT } from '../crabEnd'
import type { Enemy } from '../entities'
import { drawCleanBar, drawSnore } from './crabNap'
import { drawWaterCrab } from './crabWater'
import { drawHeldSlab } from './slab'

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
const SHIVER_RATE = 26
const STRUCK_TIME = 0.1
const REV_RATE = 30
const NAP_RATE = 3
const FACE = { half: 20, top: 50, bottom: 14 }
const GHOSTS = [0.12, 0.24, 0.4]
const GHOST_GAP = 17
export const CRAB_FOOT = { x: kingData.footX, y: kingData.footY }
const RISE_SHARES = [0.14, 0.34]

let sheet: Sheet<CrabClip> | undefined

export function drawCrab(
  ctx: Ctx,
  x: number,
  floor: number,
  frame: CrabFrame,
  flash = false,
): void {
  sheet ??= loadSheet(kingUrl, kingData)
  drawSheetFrame(ctx, sheet, { ...frame, x, y: floor, flash })
}

export function crabFrame(frame: CrabFrame): HTMLCanvasElement | null {
  sheet ??= loadSheet(kingUrl, kingData)

  return copySheetFrame(sheet, frame)
}

export function drawCrabBoss(ctx: Ctx, enemy: Enemy): void {
  if (enemy.onGround) {
    fillEllipse(ctx, enemy.x, enemy.y, 52, 2, 'rgba(0,0,0,.45)')
  }

  if (enemy.state === 'burst') {
    drawDyingCrab(ctx, enemy)

    return
  }

  if (enemy.state === 'nap') {
    drawNappingCrab(ctx, enemy)

    return
  }

  if (enemy.state === 'sprint') {
    drawSpeedGhosts(ctx, enemy)
  }

  drawCrab(ctx, enemy.x + bodyLunge(enemy), enemy.y, frameOf(enemy), enemy.flash > 0)

  if (!isHoldingSlab(enemy)) {
    return
  }

  const { x, y } = slabPlace(enemy)

  drawHeldSlab(ctx, x, y)
}

function drawNappingCrab(ctx: Ctx, enemy: Enemy): void {
  const { x, y, animTime, flash } = enemy
  const frame = animTime * NAP_RATE

  drawCrab(ctx, x, y, { clip: 'fightIdle', frame }, flash > 0)
  ctx.save()
  ctx.beginPath()

  ctx.rect(
    Math.round(x) - FACE.half,
    Math.round(y) - FACE.top,
    FACE.half * 2,
    FACE.top - FACE.bottom,
  )

  ctx.clip()
  drawCrab(ctx, x, y, { clip: 'happy', frame }, flash > 0)
  ctx.restore()
  drawSnore(ctx, enemy)
  drawCleanBar(ctx, enemy)
}

function drawSpeedGhosts(ctx: Ctx, enemy: Enemy): void {
  for (const [i, alpha] of GHOSTS.entries()) {
    ctx.globalAlpha = alpha
    drawCrab(ctx, enemy.x - enemy.facing * (GHOSTS.length - i) * GHOST_GAP, enemy.y, frameOf(enemy))
  }

  ctx.globalAlpha = 1
}

function drawDyingCrab(ctx: Ctx, { x, y, animTime }: Enemy): void {
  if (animTime >= SHELL_AT) {
    drawWaterCrab(ctx, x, y, animTime)

    return
  }

  const isWhite = animTime < STRUCK_TIME || animTime > SHELL_AT - STRUCK_TIME
  let shiver: number

  if (isWhite) {
    shiver = 0
  } else {
    shiver = (Math.floor(animTime * SHIVER_RATE) % 2) * 2 - 1
  }

  drawCrab(ctx, x + shiver, y, { clip: 'fightThreat', frame: 0 }, isWhite)
}

function frameOf(enemy: Enemy): CrabFrame {
  const { state, animTime, facing, smash, vx, spin } = enemy

  if (state === 'drop' || state === 'hop') {
    return { clip: 'leap', frame: 0 }
  }

  if (state === 'tossWindup' && isTearing(enemy)) {
    return { clip: facing > 0 ? 'farRight' : 'farLeft', frame: 1 }
  }

  if (state === 'tossWindup') {
    return { clip: facing > 0 ? 'holdRight' : 'holdLeft', frame: animTime * SHAKE_RATE }
  }

  if (state === 'toss') {
    return { clip: facing > 0 ? 'farRight' : 'farLeft', frame: 0 }
  }

  if (state === 'sprintWindup' || state === 'sprint') {
    return { clip: 'walk', frame: animTime * REV_RATE * facing }
  }

  if (state === 'speak') {
    return { clip: 'fightThreat', frame: animTime * IDLE_RATE }
  }

  if (state === 'chargeWindup') {
    return windupFrame(enemy)
  }

  if (state === 'charge' && smash) {
    return {
      clip: facing > 0 ? `${strikeOf(enemy)}Right` : `${strikeOf(enemy)}Left`,
      frame: strikeElapsed(enemy) < SMASH.fall / 2 ? 0 : 1,
    }
  }

  if (state === 'recover' && isLifting(enemy)) {
    return { clip: facing > 0 ? 'liftRight' : 'liftLeft', frame: 0 }
  }

  if (state === 'recover') {
    return { clip: facing > 0 ? 'bothRight' : 'bothLeft', frame: 2 }
  }

  if (Math.abs(vx) > 1) {
    return { clip: 'walk', frame: (spin * Math.sign(vx)) / STRIDE }
  }

  return { clip: 'fightIdle', frame: animTime * IDLE_RATE }
}

function windupFrame({ smash, timer, facing, animTime }: Enemy): CrabFrame {
  const isFirst = (smash?.blow ?? 1) === 1
  const windupTime = isFirst ? SMASH.windup : SMASH.again
  const share = 1 - timer / windupTime
  const [low = 0, high = 0] = RISE_SHARES

  if (isFirst && share < high) {
    return { clip: facing > 0 ? 'raiseRight' : 'raiseLeft', frame: share < low ? 0 : 1 }
  }

  return { clip: facing > 0 ? 'holdRight' : 'holdLeft', frame: animTime * SHAKE_RATE }
}

export function drawSmashShadow(ctx: Ctx, enemy: Enemy): void {
  if (enemy.state !== 'chargeWindup') {
    return
  }

  const near = clamp(1 - enemy.timer)

  for (const x of strikingClaws(enemy)) {
    fillEllipse(
      ctx,
      x,
      enemy.y,
      6 + Math.round(near * 7),
      1,
      `rgba(0,0,0,${(0.25 + near * 0.4).toFixed(2)})`,
    )
  }
}

export function drawCrabGlow(ctx: Ctx, enemy: Enemy, warning: boolean): void {
  if (warning) {
    const sides = [-1, 1]

    for (const side of sides) {
      addGlow(ctx, 'rgba(255,60,30,.4)', enemy.x + side * EYES.x, enemy.y - EYES.y, 8)
    }
  }
}
