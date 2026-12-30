import { noise } from '#engine/math'
import { addGlow, drawText, fillEllipse, fillRect } from '#engine/pixel'
import { TAPS, tapSpot } from '../../catTap'
import { crabOf, isLeavingTank, isTankEmpty } from '../../crabTank'
import type { Enemy } from '../../entities'
import { crabPerch, type Point } from '../../level'
import { LOW_WATER, swellAt, waterLevel } from '../../tankWater'
import type { World } from '../../world'
import { drawCrab, drawCrabBoss } from '../crab'
import { drawTankShoe } from '../relics'
import { TANK } from './layout'
import { drawTankNote } from './tankNote'
import { drawTankScape } from './tankScape'

type Ctx = CanvasRenderingContext2D

const { left: LEFT, right: RIGHT, top: TOP, water: WATER, sand: SAND, bottom: BOTTOM } = TANK
const WIDTH = RIGHT - LEFT
const JOLT_TIME = 0.35
const BREATH_RATE = 1.2
const SNORE_EVERY = 3.4
const CALM_RATE = 5

const PLANTS = [
  [10, 44, 'grass'],
  [14, 52, 'grass'],
  [18, 38, 'grass'],
  [23, 47, 'grass'],
  [40, 17, 'fern'],
  [47, 12, 'fern'],
  [116, 15, 'fern'],
  [128, 26, 'red'],
  [134, 33, 'red'],
  [140, 24, 'red'],
  [148, 41, 'grass'],
  [152, 34, 'grass'],
] as const

const LEAVES = {
  grass: ['#8ad068', '#4a9c56', '#2a6c4c'],
  fern: ['#a4d878', '#5cac5c', '#2f7450'],
  red: ['#f08a7a', '#c04a5a', '#74304c'],
}

const SHOAL = 7

export function drawTankLife(ctx: Ctx, world: World): void {
  const { clock, tankGlass } = world
  const isEmpty = isTankEmpty(world)
  const anger = isEmpty ? 0 : tankGlass.taps / TAPS
  const surface = waterLevel(world)

  drawTankScape(ctx)

  if (isEmpty) {
    drawDryWall(ctx, surface)
  } else {
    drawRays(ctx, clock)
  }

  drawShoal(ctx, clock, anger, surface)

  for (const [i, [x, height, kind]] of PLANTS.entries()) {
    drawPlant(
      ctx,
      x,
      Math.min(height, SAND - surface - 2),
      LEAVES[kind],
      kind !== 'grass',
      clock + i,
    )
  }

  if (!isEmpty) {
    drawResident(ctx, world, anger)
  } else {
    drawTankShoe(ctx, world)
  }

  drawWater(ctx, clock, anger, surface)

  if (isEmpty) {
    drawBrokenGlass(ctx)
    drawLeap(ctx, crabOf(world))

    return
  }

  drawGlass(ctx)
  drawCracks(ctx, tankGlass.taps, tapSpot(world))
  drawTankNote(ctx)
}

function drawLeap(ctx: Ctx, crab: Enemy | undefined): void {
  if (crab && isLeavingTank(crab)) {
    drawCrabBoss(ctx, crab)
  }
}

function moodOf(anger: number) {
  if (anger > 0.6) {
    return 'threat'
  }

  if (anger > 0.3) {
    return 'grumpy'
  }

  return anger > 0 ? 'idle' : 'happy'
}

function residentFrame(anger: number, clock: number): number {
  if (anger > 0.6) {
    return clock * (CALM_RATE * 2)
  }

  if (anger > 0) {
    return clock * CALM_RATE
  }

  return (clock * BREATH_RATE) % 2
}

function drawResident(ctx: Ctx, { clock, tankGlass }: World, anger: number): void {
  const isJolted = clock - tankGlass.joltAt < JOLT_TIME || anger === 1
  let shake: number

  if (isJolted) {
    shake = (Math.floor(clock * 30) % 2) * 2 - 1
  } else {
    shake = 0
  }

  fillEllipse(ctx, crabPerch.x, SAND, 52, 2, 'rgba(20,24,34,.4)')
  ctx.save()
  ctx.beginPath()
  ctx.rect(LEFT, TOP, WIDTH, BOTTOM - TOP)
  ctx.clip()

  drawCrab(ctx, crabPerch.x + shake, crabPerch.y, {
    clip: moodOf(anger),
    frame: residentFrame(anger, clock),
  })

  ctx.restore()

  if (anger === 0) {
    drawSnore(ctx, clock)
  }
}

function drawSnore(ctx: Ctx, clock: number): void {
  const lags = [0, 0.5]

  for (const lag of lags) {
    const share = (clock / SNORE_EVERY + lag) % 1

    drawText(
      ctx,
      'Z',
      crabPerch.x + 6 + share * 9 + Math.sin(share * 9) * 2,
      SAND - 38 - share * 20,
      `rgba(224,250,255,${(Math.sin(share * Math.PI) * 0.85).toFixed(2)})`,
    )
  }
}

function drawRays(ctx: Ctx, clock: number): void {
  ctx.globalCompositeOperation = 'lighter'

  for (let ray = 0; ray < 6; ray++) {
    const from = LEFT + 14 + ray * 25 + Math.sin(clock * 0.3 + ray * 2) * 6
    const alpha = 0.05 + Math.sin(clock * 0.7 + ray * 1.7) * 0.03

    for (let y = WATER; y < SAND; y += 2) {
      const width = 4 + (y - WATER) * 0.12
      const x = Math.max(LEFT, from - (y - WATER) * 0.28)

      fillRect(
        ctx,
        `rgba(150,235,240,${(alpha * (1 - ((y - WATER) / (SAND - WATER)) * 0.7)).toFixed(3)})`,
        x,
        y,
        Math.min(width, RIGHT - x),
        2,
      )
    }
  }

  for (let x = LEFT; x < RIGHT; x += 3) {
    const shine = Math.sin(x * 0.21 + clock * 1.3) * Math.sin(x * 0.13 - clock * 0.9)

    if (shine > 0.35) {
      fillRect(ctx, `rgba(190,245,230,${(shine * 0.4).toFixed(2)})`, x, SAND - 1, 3, 1)
    }
  }

  ctx.globalCompositeOperation = 'source-over'
}

function drawPlant(
  ctx: Ctx,
  dx: number,
  height: number,
  [tip = '', leaf = '', shade = '']: string[],
  bushy: boolean,
  clock: number,
): void {
  for (let i = 0; i < height; i++) {
    const share = i / height
    const x = LEFT + dx + Math.sin(clock * 0.9 + share * 3) * share * 4
    const lowerColor = share > 0.35 ? leaf : shade
    const color = share > 0.75 ? tip : lowerColor
    const leafWidth = bushy ? 1 : 2

    fillRect(ctx, color, x, SAND - i, leafWidth, 1)

    if (!bushy || i % 3 || i < 3) {
      continue
    }

    const spread = Math.round((1 - share) * 4) + 2

    fillRect(ctx, color, x - spread, SAND - i - 1, spread, 1)
    fillRect(ctx, color, x + 1, SAND - i - 1, spread, 1)
    fillRect(ctx, tip, x - spread, SAND - i - 2, 1, 1)
    fillRect(ctx, tip, x + spread, SAND - i - 2, 1, 1)
  }
}

function drawShoal(ctx: Ctx, clock: number, anger: number, surface: number): void {
  const hurry = anger > 0 ? 0.2 : 0
  const pace = 0.28 + hurry

  for (let i = 0; i < SHOAL; i++) {
    const turn = clock * pace + i * 0.13

    const swim = Math.cos(turn) * (WIDTH * 0.4)
    const center = (LEFT + RIGHT) / 2 + swim + noise(i) * 9
    const x = Math.max(LEFT + 6, Math.min(RIGHT - 8, center))
    const depth = 13 + Math.sin(turn * 2) * 6 + noise(i + 20) * 10
    const y = surface + depth * Math.min(1, (SAND - surface) / 44)
    const heading = Math.sin(turn) > 0 ? -1 : 1

    fillRect(ctx, '#58e0f0', x, y, 4, 1)

    const bodyShift = heading > 0 ? 0 : 1

    fillRect(ctx, '#e85a50', x + bodyShift, y + 1, 3, 1)

    const headShift = heading > 0 ? 3 : 0

    fillRect(ctx, '#a8f4ff', x + headShift, y, 1, 1)

    const tailShift = heading > 0 ? -1 : 4

    fillRect(ctx, 'rgba(180,240,250,.6)', x + tailShift, y, 1, 2)
  }
}

function drawWater(ctx: Ctx, clock: number, anger: number, surface: number): void {
  if (anger > 0) {
    fillRect(
      ctx,
      `rgba(170,30,36,${(anger * 0.26).toFixed(2)})`,
      LEFT,
      surface,
      WIDTH,
      BOTTOM - surface,
    )
  }

  fillRect(ctx, 'rgba(40,130,150,.16)', LEFT, surface, WIDTH, SAND - surface)

  for (let i = 0; i < 14 + anger * 46; i++) {
    const isAngry = i > 13
    const boost = isAngry ? 0.7 : 0
    const speed = 0.22 + noise(i) * 0.14 + boost
    const rise = (clock * speed + noise(i + 9)) % 1
    const spot = noise(i + 3)
    const anywhere = LEFT + 10 + spot * 136
    const nearPump = RIGHT - 23 + spot * 5
    const from = isAngry ? anywhere : nearPump
    const extraSize = i % 3 === 0 ? 1 : 0
    const size = 1 + extraSize

    fillRect(
      ctx,
      'rgba(210,250,255,.65)',
      from + Math.sin(clock * 3 + i) * (1 + rise * 2),
      SAND - 3 - rise * (SAND - surface - 5),
      size,
      size,
    )
  }

  for (let x = LEFT; x < RIGHT; x += 3) {
    const wave = swellAt(x, clock)

    fillRect(ctx, '#2c7c90', x, surface - 3 + wave, 3, 3)

    const isFoam = noise(x + Math.floor(clock * 3)) > 0.7
    const waveColor = isFoam ? '#e0ffff' : '#8ae0e6'

    fillRect(ctx, waveColor, x, surface + wave, 3, 1)
  }

  const waterGlow = anger > 0.6 ? 'rgba(255,60,40,.3)' : 'rgba(60,200,215,.28)'

  addGlow(ctx, waterGlow, (LEFT + RIGHT) / 2, surface + 26, 76, 0.7)
}

function drawDryWall(ctx: Ctx, surface: number): void {
  fillRect(ctx, 'rgba(8,16,26,.82)', LEFT, TOP, WIDTH, surface - TOP)

  for (let i = 0; i < 9; i++) {
    fillRect(
      ctx,
      'rgba(130,190,200,.18)',
      LEFT + 8 + noise(i + 60) * (WIDTH - 16),
      TOP + 4,
      1,
      Math.max(0, (surface - TOP - 6) * noise(i + 80)),
    )
  }
}

function drawBrokenGlass(ctx: Ctx): void {
  for (let x = LEFT; x < RIGHT; x += 2) {
    const spike = Math.abs(((x * 7) % 26) - 13) * 0.6
    const chip = noise(x) * 3
    const edge = LOW_WATER - 3 - spike - chip

    fillRect(ctx, 'rgba(200,240,248,.14)', x, edge, 2, BOTTOM - edge)
    fillRect(ctx, 'rgba(232,255,255,.75)', x, edge, 2, 1)
  }

  for (const [side, x] of [
    [1, LEFT],
    [-1, RIGHT - 1],
  ] as const) {
    for (let y = TOP; y < LOW_WATER; y++) {
      const jag = ((y * 5) % 7) / 2
      let left: number

      if (side > 0) {
        left = x
      } else {
        left = x - 1 - jag
      }

      fillRect(ctx, 'rgba(200,240,248,.3)', left, y, 1 + jag, 1)
    }
  }

  fillRect(ctx, '#0a1016', LEFT - 1, BOTTOM - 1, WIDTH + 2, 1)
}

function drawCracks(ctx: Ctx, taps: number, from: Point): void {
  for (let branch = 0; branch < taps; branch++) {
    let { x, y } = from
    const turn = Math.PI * (1.05 + ((branch * 0.37) % 0.9))

    for (let step = 0; step < taps * 4; step++) {
      const bend = Math.floor(step / 4)
      const bendX = (noise(branch * 31 + bend) - 0.5) * 1.8
      const bendY = (noise(branch * 17 + bend) - 0.5) * 1.8

      x += Math.cos(turn + bendX)
      y += Math.sin(turn + bendY)

      if (x > LEFT && x < RIGHT && y > TOP && y < BOTTOM) {
        fillRect(ctx, 'rgba(236,255,255,.8)', x, y, 1, 1)
      }
    }
  }
}

function drawGlass(ctx: Ctx): void {
  for (const [dx, width, alpha] of [
    [10, 5, 0.09],
    [18, 2, 0.12],
    [104, 8, 0.06],
  ] as const) {
    for (let y = TOP + 1; y < BOTTOM; y++) {
      fillRect(ctx, `rgba(225,250,255,${alpha})`, LEFT + dx + (BOTTOM - y) * 0.3, y, width, 1)
    }
  }

  const glassEdges = [LEFT - 1, RIGHT]

  for (const x of glassEdges) {
    fillRect(ctx, '#5a8a98', x, TOP, 1, BOTTOM - TOP)
  }

  fillRect(ctx, 'rgba(210,250,255,.6)', LEFT + 1, TOP, 1, BOTTOM - TOP)
  fillRect(ctx, '#a8dce4', LEFT - 1, TOP, WIDTH + 2, 1)
  fillRect(ctx, '#0a1016', LEFT - 1, BOTTOM - 1, WIDTH + 2, 1)
}
