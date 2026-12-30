import { clamp } from '#engine/math'
import { fillEllipse } from '#engine/pixel'
import type { Cat } from '../../cat'
import { beatOf } from '../../crabPlush'
import { buttProgress, isPlayLooking, isRoaringAtToy } from '../../catPlay'
import { isOnHindLegs, isPawBack } from '../../catTap'
import type { TapScene } from '../../crabTank'
import { SKID_SPEED } from '../../catGait'
import type { WarcatFrames } from './frames'
import { GROUND, WALK_REACH, type MotionName } from './poses'
import { HEADROOM, SCALE, SHEET } from './raster'

type Ctx = CanvasRenderingContext2D

interface Moment {
  motion: MotionName
  progress: number
}

const CENTER_X = 25
const FEET_Y = Math.round(GROUND * SCALE) + HEADROOM
const PROWL_STRIDE = (WALK_REACH * 2 * SCALE) / 0.62
const GALLOP_STRIDE = 66
const GALLOP_FROM = 58
const WALK_FROM = 6
const LEAP_SPEED = 260
const STRETCH_TIME = 0.7
const SHADOW = 'rgba(0,0,0,.4)'

export function drawTappingWarcat(
  ctx: Ctx,
  frames: WarcatFrames,
  cat: Cat,
  scene: TapScene,
  clock: number,
): void {
  fillEllipse(ctx, cat.x, cat.y, 19, 1, SHADOW)

  if (isOnHindLegs(scene)) {
    const share = isPawBack(scene) ? 0.5 : 0

    drawFrame(ctx, frames.color.rear, cat, share)
  } else {
    drawFrame(ctx, frames.color.sit, cat, clock * 0.28)
  }
}

export function drawWarcat(ctx: Ctx, frames: WarcatFrames, cat: Cat, clock: number): void {
  if (cat.onGround) {
    fillEllipse(ctx, cat.x, cat.y, 19, 1, SHADOW)
  }

  const { motion, progress } = momentOf(cat, clock)

  drawFrame(ctx, frames.color[motion], cat, progress)
}

export function drawRoaringWarcat(ctx: Ctx, frames: WarcatFrames, cat: Cat, clock: number): void {
  fillEllipse(ctx, cat.x, cat.y, 19, 1, SHADOW)
  drawFrame(ctx, frames.color.roar, cat, clock * 5)
}

export function drawWarcatSilhouette(
  ctx: Ctx,
  frames: WarcatFrames,
  cat: Cat,
  clock: number,
): void {
  drawFrame(ctx, frames.silhouette, cat, clock * 0.4)
}

function drawFrame(ctx: Ctx, images: HTMLCanvasElement[], cat: Cat, progress: number): void {
  const turn = progress - Math.floor(progress)
  const image = images[Math.min(images.length - 1, Math.floor(turn * images.length))]

  if (!image) {
    return
  }

  ctx.save()
  ctx.translate(Math.round(cat.x), Math.round(cat.y) - FEET_Y)

  if (cat.facing < 0) {
    ctx.scale(-1, 1)
  }

  ctx.drawImage(image, 0, 0, SHEET.width, SHEET.height, -CENTER_X, 0, SHEET.width, SHEET.height)
  ctx.restore()
}

const LAST = 0.999

function momentOf(cat: Cat, clock: number): Moment {
  if (cat.mode === 'rest') {
    return { motion: 'sleep', progress: clock * 0.3 }
  }

  if (cat.crouch > 0) {
    return { motion: 'crouch', progress: clock * 3 }
  }

  if (!cat.onGround) {
    if (cat.mode === 'pounce') {
      return { motion: 'pounce', progress: cat.struck ? LAST : 0 }
    }

    return leapMoment(cat.vy)
  }

  if (cat.landTime > 0) {
    return { motion: 'land', progress: 0 }
  }

  if (cat.mode === 'play') {
    return playMoment(cat, clock)
  }

  if (cat.mode === 'plush') {
    return plushMoment(cat, clock)
  }

  if (cat.vx * cat.facing < -SKID_SPEED || cat.skidding) {
    return { motion: 'skid', progress: 0 }
  }

  const speed = Math.abs(cat.vx)

  if (speed > GALLOP_FROM) {
    return { motion: 'gallop', progress: cat.stride / GALLOP_STRIDE }
  }

  if (speed > WALK_FROM) {
    return { motion: 'prowl', progress: cat.stride / PROWL_STRIDE }
  }

  return cat.mode === 'idle' ? idleMoment(cat, clock) : { motion: 'stand', progress: clock * 0.4 }
}

function playMoment(cat: Cat, clock: number): Moment {
  if (isRoaringAtToy(cat)) {
    return { motion: 'roar', progress: clock * 5 }
  }

  const butt = buttProgress(cat)

  if (butt !== null && !isPlayLooking(cat, true)) {
    return { motion: 'butt', progress: Math.min(LAST, butt) }
  }

  return { motion: 'stand', progress: clock * 0.4 }
}

function plushMoment(cat: Cat, clock: number): Moment {
  const beat = beatOf(cat)

  if (beat?.move === 'nudge') {
    return { motion: 'butt', progress: Math.min(LAST, (cat.plushPlay?.time ?? 0) / beat.seconds) }
  }

  if (beat?.move === 'rest') {
    return { motion: 'lie', progress: clock * 0.22 }
  }

  return { motion: 'sit', progress: clock * 0.28 }
}

const leapMoment = (vy: number): Moment => ({
  motion: 'leap',
  progress: clamp((vy / LEAP_SPEED + 1) / 2, 0, LAST),
})

function idleMoment(cat: Cat, clock: number): Moment {
  if (cat.activity === 'groom') {
    return { motion: 'groom', progress: clock * 1.4 }
  }

  if (cat.activity === 'loaf') {
    return { motion: 'lie', progress: clock * 0.22 }
  }

  if (cat.activity === 'stretch') {
    return {
      motion: 'stretch',
      progress: clamp(1 - cat.activityTime / STRETCH_TIME, 0, LAST),
    }
  }

  if (cat.activity === 'stroll') {
    return { motion: 'stand', progress: clock * 0.4 }
  }

  return { motion: 'sit', progress: clock * 0.28 }
}
