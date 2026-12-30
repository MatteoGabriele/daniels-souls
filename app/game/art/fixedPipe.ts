import { noise } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { AIR_PIPE, RIDE_TIME, rideAt, RISE_TIME } from '../airPipe'
import { ARCHIVE_BELT, BELT_SPEED, beltPath } from '../belts'
import { drawFixedPackage, glowFixed } from './fixedPackage'

type Ctx = CanvasRenderingContext2D

const HALF = 5
const { riser: RISER, top: TOP, mouth: MOUTH, floor: FLOOR } = AIR_PIPE
const AIR = { wisps: 7, length: 9, speed: 260, trail: 0.09 }
const GLASS = { rim: '#4e6274', shine: '#71899c', inside: '#0e1520', edge: '#2a3644' }
const BRASS = { light: '#a88c54', fill: '#7c6238', dark: '#463620' }

function drawPipe(ctx: Ctx): void {
  drawGlass(ctx, RISER - HALF, TOP - HALF, HALF * 2, FLOOR - TOP + HALF, true)
  drawGlass(ctx, MOUTH.x - HALF, TOP - HALF, HALF * 2, MOUTH.y - TOP + HALF, true)
  drawGlass(ctx, MOUTH.x - HALF, TOP - HALF, RISER - MOUTH.x + HALF * 2, HALF * 2, false)

  const pipeColumns = [MOUTH.x - HALF, RISER - HALF]

  for (const x of pipeColumns) {
    fillRect(ctx, GLASS.inside, x + 1, TOP - HALF + 2, HALF * 2 - 2, HALF * 2 - 2)
  }

  const flatRings = [MOUTH.x + HALF + 1, RISER - HALF - 3]

  for (const x of flatRings) {
    drawRing(ctx, x, TOP - HALF - 1, 3, HALF * 2 + 2)
  }

  const riserRings = [TOP + HALF + 1, 98, FLOOR - 4]

  for (const y of riserRings) {
    drawRing(ctx, RISER - HALF - 1, y, HALF * 2 + 2, 3)
  }

  drawRing(ctx, MOUTH.x - HALF - 1, MOUTH.y - 2, HALF * 2 + 2, 3)
}

function drawGlass(
  ctx: Ctx,
  x: number,
  y: number,
  width: number,
  height: number,
  isUpright: boolean,
): void {
  fillRect(ctx, GLASS.edge, x, y, width, height)
  fillRect(ctx, GLASS.inside, x + 1, y + 1, width - 2, height - 1)

  if (isUpright) {
    fillRect(ctx, GLASS.rim, x, y, 1, height)
    fillRect(ctx, GLASS.shine, x + 2, y + 2, 1, height - 2)
  } else {
    fillRect(ctx, GLASS.rim, x, y, width, 1)
    fillRect(ctx, GLASS.shine, x + 2, y + 2, width - 4, 1)
  }
}

function drawRing(ctx: Ctx, x: number, y: number, width: number, height: number): void {
  fillRect(ctx, BRASS.dark, x, y, width, height)
  fillRect(ctx, BRASS.fill, x, y, width - 1, height - 1)

  const lightWidth = width > height ? width : 1
  const lightHeight = width > height ? 1 : height

  fillRect(ctx, BRASS.light, x, y, lightWidth, lightHeight)
}

export function drawFixedPipe(ctx: Ctx, clock: number): void {
  drawPipe(ctx)

  const { path, count } = beltPath(ARCHIVE_BELT)

  for (let i = 0; i < count; i++) {
    const along = (clock * BELT_SPEED + (i * path) / count) % path
    const time = RIDE_TIME - (path - along) / BELT_SPEED

    if (time < 0) {
      continue
    }

    if (time < RISE_TIME) {
      drawBlast(ctx, time)
    }

    drawRider(ctx, time)
  }
}

function drawRider(ctx: Ctx, time: number): void {
  const { x, y } = rideAt(time)
  const before = rideAt(time - AIR.trail)

  if (y > FLOOR - 3) {
    return
  }

  ctx.globalAlpha = 0.4

  const streakSides = [-2, 0, 2]

  for (const side of streakSides) {
    if (time < RISE_TIME) {
      fillRect(ctx, '#c8f4e4', x + side, y + 3, 1, Math.min(before.y, FLOOR - 1) - y)
    } else if (y === TOP) {
      fillRect(ctx, '#c8f4e4', x + 3, y + side, Math.min(before.x, RISER) - x, 1)
    }
  }

  ctx.globalAlpha = 1
  glowFixed(ctx, x, y)
  drawFixedPackage(ctx, x, y)
}

function drawBlast(ctx: Ctx, time: number): void {
  const fade = 1 - time / RISE_TIME

  for (let i = 0; i < AIR.wisps; i++) {
    const speed = 0.7 + noise(i) * 0.6
    const y = FLOOR - time * AIR.speed * speed + noise(i + 9) * 30

    if (y < TOP || y + AIR.length > FLOOR) {
      continue
    }

    ctx.globalAlpha = 0.45 * fade
    fillRect(ctx, '#e8fbff', RISER - 3 + Math.floor(noise(i + 4) * 6), y, 1, AIR.length)
  }

  ctx.globalAlpha = 1
}
