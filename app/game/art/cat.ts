import {
  drawSprite,
  fillEllipse,
  fillRect,
  type Palette,
  recolor,
  type SpriteRows,
} from '#engine/pixel'
import type { Cat } from '../cat'
import { isPawing, isPlayLooking } from '../catPlay'
import { isPatting } from '../catRide'
import type { Point } from '../level'
import { drawPlushCat } from './crabPlush'
import { POSE_WIDTH, POSES, type Pose, type PoseName } from './catPoses'

type Ctx = CanvasRenderingContext2D

const WHITE = '#f2f0ea'
const SHUT = '#6a6a74'

const COLORS: Palette = {
  W: WHITE,
  w: '#c4c0b8',
  K: '#2c2c38',
  d: '#50505f',
  e: '#e0c060',
  n: '#ff9aa8',
  k: SHUT,
}

const FLASH_COLORS = recolor(COLORS, '#ffffff')
const SHUT_COLORS: Palette = { ...COLORS, e: SHUT }
const SHADOW = 'rgba(0,0,0,.35)'
const BLINK_PERIOD = 3.3
const BLINK_TIME = 0.14
const WALK_STRIDE = 4
const GALLOP_STRIDE = 7
const GALLOP_SPEED = 120
const WALK_SPEED = 8
const APEX_SPEED = 70
const WALK_CYCLE: PoseName[] = ['stepA', 'stand', 'stepB', 'stand']

const SLEEPING: SpriteRows = ['......K.K', '.WWKKWKKK', 'WWKKKWKkW', 'KKWWWWWWw']

export function drawCat(ctx: Ctx, cat: Cat, clock: number, flash = false): void {
  if (cat.mode === 'plush') {
    drawPlushCat(ctx, cat, catColors(cat, clock), clock)

    return
  }

  drawCatPose(ctx, cat, poseOf(cat, clock), clock, flash)
}

export function drawCatPose(
  ctx: Ctx,
  cat: Cat,
  name: PoseName,
  clock: number,
  flash = false,
): void {
  const pose: Pose = POSES[name]
  const palette = flash ? FLASH_COLORS : catColors(cat, clock)
  const flip = cat.facing < 0
  const middle = flip ? 6 : 8
  const left = Math.round(cat.x) - middle
  const top = Math.round(cat.y) - pose.body.length - (pose.lift ?? 0)

  if (cat.onGround && !cat.perched) {
    fillEllipse(ctx, cat.x, cat.y, 5, 0, SHADOW)
  }

  for (const layer of layersOf(pose)) {
    drawLayer(ctx, layer, palette, left, top, flip)
  }
}

export const catColors = (cat: Cat, clock: number): Palette =>
  eyesShut(cat, clock) ? SHUT_COLORS : COLORS

const layersOf = (pose: Pose) => [pose.tail, pose.legs, pose.body]

function poseOf(cat: Cat, clock: number): PoseName {
  if (cat.mode === 'rest') {
    return swish(clock, 1.2) ? 'loafFlick' : 'loaf'
  }

  if (cat.mode === 'ride') {
    return isPatting(clock) ? 'pat' : 'cling'
  }

  if (cat.mode === 'pounce' && !cat.onGround && cat.crouch <= 0) {
    return 'pounce'
  }

  if (cat.crouch > 0 || (cat.landTime > 0 && cat.onGround)) {
    return 'crouch'
  }

  if (!cat.onGround) {
    return airPose(cat.vy)
  }

  if (cat.mode === 'play') {
    return playPose(cat, clock)
  }

  const speed = Math.abs(cat.vx)

  if (speed > GALLOP_SPEED) {
    if (Math.floor(cat.stride / GALLOP_STRIDE) % 2 === 0) {
      return 'reach'
    }

    return 'gather'
  }

  if (speed > WALK_SPEED) {
    return WALK_CYCLE[Math.floor(cat.stride / WALK_STRIDE) % WALK_CYCLE.length] ?? 'stand'
  }

  if (cat.mode !== 'idle') {
    return swish(clock, 0.8) ? 'standCurl' : 'stand'
  }

  if (cat.activity === 'groom') {
    return swish(clock, 3) ? 'groomDown' : 'groomUp'
  }

  if (cat.activity === 'loaf') {
    return swish(clock, 0.6) ? 'loafFlick' : 'loaf'
  }

  if (cat.activity === 'stretch') {
    return 'stretch'
  }

  return swish(clock, 0.7) ? 'sitFlick' : 'sit'
}

function playPose(cat: Cat, clock: number): PoseName {
  if (cat.play?.isBelow || isPlayLooking(cat, false)) {
    return swish(clock, 1.4) ? 'sitFlick' : 'sit'
  }

  return isPawing(cat) ? 'pawOut' : 'pawUp'
}

function airPose(vy: number): PoseName {
  if (vy < -APEX_SPEED) {
    return 'rise'
  }

  return vy > APEX_SPEED ? 'fall' : 'tuck'
}

const swish = (clock: number, rate: number) => Math.floor(clock * rate * 2) % 2 === 1

function eyesShut(cat: Cat, clock: number): boolean {
  if (cat.mode === 'rest') {
    return true
  }

  if (cat.mode === 'idle' && cat.activity === 'loaf') {
    return Math.sin(clock * 0.5) < 0.6
  }

  return clock % BLINK_PERIOD < BLINK_TIME
}

function drawLayer(
  ctx: Ctx,
  rows: SpriteRows,
  palette: Palette,
  left: number,
  top: number,
  flip: boolean,
): void {
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const color = palette[row.charAt(x)]

      if (color) {
        let pixelX: number

        if (flip) {
          pixelX = left + POSE_WIDTH - 1 - x
        } else {
          pixelX = left + x
        }

        fillRect(ctx, color, pixelX, top + y, 1, 1)
      }
    }
  })
}

export function drawSleepingCat(ctx: Ctx, spot: Point, clock: number): void {
  const breath = Math.sin(clock * 2) > 0.6 ? 1 : 0

  drawSprite(ctx, SLEEPING, COLORS, spot.x - 5, spot.y - SLEEPING.length - breath)

  if (breath) {
    fillRect(ctx, WHITE, spot.x - 4, spot.y - 1, 8, 1)
  }
}
