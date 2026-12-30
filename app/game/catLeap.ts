import type { Blocked } from '#engine/physics'
import { GRAVITY, MAX_FALL_SPEED, ROWS, TILE } from './constants'
import type { Point } from './level'
import { isFloor, isPlatform, isSolid } from './physics'

export interface Leap extends Point {
  vx: number
  vy: number
}

interface Spot extends Point {
  score: number
}

const MAX_RISE = 4 * TILE
const MAX_DROP = 7 * TILE
const RISE_CLEARANCE = 7
const DROP_CLEARANCE = 5
const MAX_SPEED = 240
const EXTRA_LIFT = [0, 12, 24, 40]
const MIN_GAIN = 8
const SAMPLES = 16
const HALF_WIDTH = 4
const HEIGHT = 7

export function findLeap(
  from: Point,
  goal: Point,
  reach: number,
  blocked: Blocked,
): Leap | undefined {
  const here = scoreOf(from, goal)
  const spots = spotsNear(from, goal, reach, blocked).sort((a, b) => a.score - b.score)

  return directLeap(from, spots, here, blocked) ?? firstHop(from, goal, spots, here, reach, blocked)
}

function directLeap(from: Point, spots: Spot[], here: number, blocked: Blocked): Leap | undefined {
  for (const spot of spots) {
    if (spot.score >= here - MIN_GAIN) {
      break
    }

    const leap = leapTo(from, spot, blocked)

    if (leap) {
      return leap
    }
  }

  return undefined
}

function firstHop(
  from: Point,
  goal: Point,
  spots: Spot[],
  here: number,
  reach: number,
  blocked: Blocked,
): Leap | undefined {
  for (const spot of spots) {
    const leap = leapTo(from, spot, blocked)

    if (!leap) {
      continue
    }

    const next = spotsNear(spot, goal, reach, blocked).sort((a, b) => a.score - b.score)

    if (directLeap(spot, next, here, blocked)) {
      return leap
    }
  }

  return undefined
}

function scoreOf(point: Point, goal: Point): number {
  return Math.abs(goal.x - point.x) + Math.abs(goal.y - point.y) * 0.5
}

function spotsNear(from: Point, goal: Point, reach: number, blocked: Blocked): Spot[] {
  return landingsNear(from, reach, blocked).map((spot) => ({ ...spot, score: scoreOf(spot, goal) }))
}

export function landingsNear(from: Point, reach: number, blocked: Blocked): Point[] {
  const spots: Point[] = []
  const home = Math.floor(from.x / TILE)

  for (let col = home - reach; col <= home + reach; col++) {
    for (let row = 1; row < ROWS; row++) {
      if (!isFloor(col, row, blocked) || isFloor(col, row - 1, blocked)) {
        continue
      }

      const spot = { x: col * TILE + TILE / 2, y: row * TILE }
      const rise = from.y - spot.y

      if (rise > MAX_RISE || -rise > MAX_DROP) {
        continue
      }

      if (Math.abs(spot.x - from.x) < TILE / 2 && Math.abs(rise) < 1) {
        continue
      }

      spots.push(spot)
    }
  }

  return spots
}

const CAP_TIME = MAX_FALL_SPEED / GRAVITY
const CAP_DROP = (MAX_FALL_SPEED * CAP_TIME) / 2

const fallDistance = (time: number) => {
  if (time < CAP_TIME) {
    return (GRAVITY * time * time) / 2
  }

  return CAP_DROP + MAX_FALL_SPEED * (time - CAP_TIME)
}

const fallTime = (distance: number) => {
  if (distance < CAP_DROP) {
    return Math.sqrt((2 * distance) / GRAVITY)
  }

  return CAP_TIME + (distance - CAP_DROP) / MAX_FALL_SPEED
}

const apexOf = (leap: Leap) => (leap.vy * leap.vy) / (2 * GRAVITY)

export function leapTo(from: Point, spot: Point, blocked: Blocked): Leap | undefined {
  if (canDropTo(from, spot, blocked)) {
    return { ...spot, vx: 0, vy: 0 }
  }

  const drop = spot.y - from.y
  const clearance = drop > 0 ? DROP_CLEARANCE : RISE_CLEARANCE
  const base = Math.max(0, -drop) + clearance

  for (const lift of EXTRA_LIFT) {
    const apex = base + lift
    const vx = (spot.x - from.x) / (fallTime(apex) + fallTime(apex + drop))

    if (Math.abs(vx) > MAX_SPEED) {
      continue
    }

    const leap = { x: spot.x, y: spot.y, vx, vy: -Math.sqrt(2 * GRAVITY * apex) }

    if (isClear(from, leap, blocked)) {
      return leap
    }
  }

  return undefined
}

function canDropTo(from: Point, spot: Point, blocked: Blocked): boolean {
  if (spot.y <= from.y || Math.abs(spot.x - from.x) > TILE / 2) {
    return false
  }

  const row = Math.floor(from.y / TILE)
  const cols = [Math.floor((from.x - HALF_WIDTH) / TILE), Math.floor((from.x + HALF_WIDTH) / TILE)]

  const startCol = Math.floor(from.x / TILE)
  const isWayBlocked = cols.some((col) => isSolid(col, row, blocked))

  if (!isPlatform(startCol, row) || isWayBlocked) {
    return false
  }

  for (let below = row + 1; below < spot.y / TILE; below++) {
    const hitsFloor = cols.some((col) => isFloor(col, below, blocked))

    if (hitsFloor) {
      return false
    }
  }

  return true
}

function isClear(from: Point, leap: Leap, blocked: Blocked): boolean {
  const apex = apexOf(leap)
  const rise = fallTime(apex)
  const time = rise + fallTime(apex + leap.y - from.y)
  let lastY = from.y

  for (let step = 1; step <= SAMPLES; step++) {
    const t = (time * step) / SAMPLES
    const x = from.x + leap.vx * t
    const y = from.y - apex + fallDistance(Math.abs(t - rise))

    if (hitsWall(x, Math.min(y, leap.y), blocked)) {
      return false
    }

    if (t > rise && landsEarly(x, lastY, y, leap.y, blocked)) {
      return false
    }

    lastY = y
  }

  return true
}

function hitsWall(x: number, y: number, blocked: Blocked): boolean {
  const cols = [Math.floor((x - HALF_WIDTH) / TILE), Math.floor((x + HALF_WIDTH) / TILE)]
  const rows = [Math.floor((y - 1) / TILE), Math.floor((y - HEIGHT) / TILE)]

  const touchesWall = cols.some((col) => {
    return rows.some((row) => isSolid(col, row, blocked))
  })

  return touchesWall
}

function landsEarly(
  x: number,
  fromY: number,
  toY: number,
  landingY: number,
  blocked: Blocked,
): boolean {
  const row = Math.floor(toY / TILE)

  if (row * TILE >= landingY - 1 || row * TILE < fromY) {
    return false
  }

  const cols = [Math.floor((x - HALF_WIDTH) / TILE), Math.floor((x + HALF_WIDTH) / TILE)]

  return cols.some((col) => isFloor(col, row, blocked))
}
