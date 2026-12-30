import { drawSprite, fillRect, type Palette, type SpriteRows } from '#engine/pixel'
import type { Cat } from '../cat'
import { beatOf, isKickFrame, type CrabPlush } from '../crabPlush'
import { plushSpot } from '../level'
import { FISH_TIMES } from '../plushBeats'
import { POSES } from './catPoses'

type Ctx = CanvasRenderingContext2D

const PLUSH_COLORS: Palette = {
  R: '#e0683c',
  L: '#ff9c70',
  D: '#a84428',
  K: '#1a1418',
  W: '#f4f4ee',
  B: '#f4d0a4',
}

const PLUSH: SpriteRows = [
  'L.L...L.L',
  'RR.W.W.RR',
  '.RRKRKRR.',
  '.RLLLRRR.',
  '..RRRRRD.',
  '..DBBBD..',
  '.D.D.D.D.',
]

const PLUSH_UPSIDE_DOWN = PLUSH.toReversed()
const HUG_PAWS = { rows: 3, cols: 11 }
const HIDDEN = { back: '#7a3a24', belly: '#5a2a1a' }
const SHADOW = 'rgba(0,0,0,.35)'
const PAW_TIME = 0.13
const BITE_RATE = 5
const WIGGLE = { from: 0.6, rate: 13 }

const PEEK: SpriteRows = [
  '...WKKW.........',
  '..WWKKKWW.......',
  '..WWWWWWWWK..K..',
  '..Ww..wWWWKKKK..',
  '..Ww....WWKeWe..',
  '..Ww.....WWWnW..',
  '..Ww....wWWWWW..',
]

const FISH: SpriteRows = [
  '...WKKW.........',
  '..WWKKKWW.......',
  '..WWWWWWWWK..K..',
  '..Ww..wWWWKKKK..',
  '..Ww....WWKeWe..',
  '..Ww....WWWWnW..',
  '..Ww....wW..WWWW',
]

const PIN: SpriteRows = [
  '...WKKWW........',
  '..WWKKKWWWK..K..',
  '..WWWKKWWWKKKK..',
  '...wWWWWWWKeWe..',
  '...wW.wW.WWWnW..',
  '...wW.wW..WW.WW.',
]

const BITE: SpriteRows = [
  '...WKKWW........',
  '..WWKKKWWW......',
  '..WWWKKWWWK..K..',
  '...wWWWWWWKKKK..',
  '...wW.wW.WKkWk..',
  '...wW.wW.WWWnWW.',
]

const KICK_OUT: SpriteRows = [
  '....W....WW.....',
  '...Ww...wW..K..K',
  '..WwW...WWW.KKKK',
  'KKWWWWWWWWWWKeWe',
  '.KWKKKKKKWWWWWnW',
  '..wKKKKKKwwWWWw.',
]

const KICK_IN: SpriteRows = [
  '..........WW....',
  '.....WW..wW.K..K',
  '..WWWw..WWW.KKKK',
  'KKWWWWWWWWWWKkWk',
  '.KWKKKKKKWWWWWnW',
  '..wKKKKKKwwWWWw.',
]

export const isHuggingPlush = (cat: Cat | null) => cat !== null && beatOf(cat)?.move === 'kick'

export function drawCrabPlush(ctx: Ctx, { x, y, flip }: CrabPlush, isFound: boolean): void {
  if (!isFound) {
    fillRect(ctx, HIDDEN.back, x - 1, y - 2, 2, 1)
    fillRect(ctx, HIDDEN.belly, x, y - 1, 3, 1)

    return
  }

  const left = Math.round(x) - 4
  const bottom = Math.round(y)

  if (y >= plushSpot.y) {
    fillRect(ctx, SHADOW, left, bottom - 1, 9, 1)
  }

  const rows = flip ? PLUSH_UPSIDE_DOWN : PLUSH

  drawSprite(ctx, rows, PLUSH_COLORS, left, bottom - PLUSH.length)
}

export function drawHugPaws(ctx: Ctx, cat: Cat, colors: Palette): void {
  const pose = ownPose(cat)

  if (!pose) {
    return
  }

  const paws = pose.slice(0, HUG_PAWS.rows).map((row) => row.slice(0, HUG_PAWS.cols))

  drawSprite(ctx, paws, colors, Math.round(cat.x) - 8, Math.round(cat.y) - pose.length)
}

export function drawPlushCat(ctx: Ctx, cat: Cat, colors: Palette, clock: number): void {
  const left = Math.round(cat.x) - 8
  const bottom = Math.round(cat.y)

  if (cat.onGround) {
    fillRect(ctx, SHADOW, left + 2, bottom - 1, 12, 1)
  }

  const rows = ownPose(cat)

  if (rows) {
    drawSprite(ctx, rows, colors, left, bottom - rows.length)

    if (!isHuggingPlush(cat)) {
      drawTail(ctx, left, bottom - rows.length, clock)
    }

    return
  }

  const pose = POSES[sharedPose(cat, clock)]
  const lift = 'lift' in pose ? pose.lift : 0
  const top = bottom - pose.body.length - lift

  drawSprite(ctx, pose.tail, colors, left, top)
  drawSprite(ctx, pose.legs, colors, left, top)
  drawSprite(ctx, pose.body, colors, left + wiggle(cat), top)
}

function ownPose(cat: Cat): SpriteRows | null {
  const move = beatOf(cat)?.move
  const time = cat.plushPlay?.time ?? 0

  if (move === 'peek') {
    return PEEK
  }

  if (move === 'fish') {
    const isPawIn = FISH_TIMES.some((at) => time >= at && time < at + PAW_TIME)

    if (isPawIn) {
      return FISH
    }

    return PEEK
  }

  if (move === 'bite') {
    return Math.floor(time * BITE_RATE) % 2 ? BITE : PIN
  }

  if (move === 'kick') {
    return isKickFrame(cat) ? KICK_IN : KICK_OUT
  }

  return null
}

function sharedPose(cat: Cat, clock: number) {
  const move = beatOf(cat)?.move

  if (move === 'stalk') {
    return 'crouch'
  }

  if (move === 'pounce') {
    return 'pounce'
  }

  if (move === 'rest') {
    if (Math.floor(clock * 1.1) % 3 === 1) {
      return 'loafFlick'
    }

    return 'loaf'
  }

  return Math.floor(clock * 3) % 2 ? 'sitFlick' : 'sit'
}

function wiggle(cat: Cat): number {
  const beat = beatOf(cat)
  const time = cat.plushPlay?.time ?? 0

  if (beat?.move !== 'stalk' || time < beat.seconds * WIGGLE.from) {
    return 0
  }

  return Math.floor(time * WIGGLE.rate) % 2 ? -1 : 0
}

function drawTail(ctx: Ctx, left: number, top: number, clock: number): void {
  for (let i = 0; i < 5; i++) {
    fillRect(ctx, '#2c2c38', left + 2 - Math.round(i / 2), top + 1 - i, 1, 1)
  }

  fillRect(ctx, '#2c2c38', left - 1 + Math.round(Math.sin(clock * 7)), top - 4, 1, 1)
}
