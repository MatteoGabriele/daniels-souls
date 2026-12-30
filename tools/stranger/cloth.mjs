import { BODY, bodyParts } from './body.mjs'
import { makePose } from './rig.mjs'
import { cross, mix, subtract, unit } from '../vector.mjs'

export const GRID = { columns: 17, rows: 15 }
export const LOOP = { frames: 16, seconds: 1.4 }

const CAPE = { wrap: 2.1, span: 1.24, rise: 1, length: 17, flare: 0.8, weight: 85 }
const WIND = { speed: 34, gust: 0.25, flutter: 17, side: 0.9, lift: 0.22 }
const RATE = 60
const SETTLE_LOOPS = 5
const BLEND_FRAMES = 6
const PASSES = 14
const GAP = 0.45
const LOWEST = 0.3

const PARTS = Object.entries(bodyParts(makePose()))
const PARTS_IN_CAPE = PARTS.filter(([part]) => part !== 'shoes')
const SKIN = PARTS_IN_CAPE.map(([, distance]) => distance)

const at = (column, row) => row * GRID.columns + column

function distanceTo(point) {
  const distances = SKIN.map((distance) => distance(point))

  return Math.min(...distances)
}

const isPinned = (index) => index < GRID.columns

function pushOut(point, gap) {
  const distance = distanceTo(point)

  if (distance >= gap) {
    return false
  }

  const slope = point.map((_, axis) => {
    const moved = [...point]

    moved[axis] += 0.08

    return distanceTo(moved) - distance
  })

  const way = unit(slope)

  way.forEach((value, axis) => (point[axis] += value * (gap - distance)))

  return true
}

function hangCape() {
  const points = []

  for (let row = 0; row < GRID.rows; row++) {
    for (let column = 0; column < GRID.columns; column++) {
      const down = row / (GRID.rows - 1)
      const angle = ((column / (GRID.columns - 1)) * 2 - 1) * CAPE.wrap
      const fold = (1 + down * 0.5) * (1 + down * 0.12 * Math.sin(column * 1.57 + 0.6))
      const { half, y } = BODY.shoulder

      const point = [
        Math.sin(angle) * half * CAPE.span * fold,
        y + CAPE.rise - down * CAPE.length * 0.75,
        -Math.cos(angle) * 3.1 * fold - 0.3 - down * CAPE.length * 0.45,
      ]

      if (row === 0) {
        for (let i = 0; i < 6; i++) {
          pushOut(point, 0.35)
        }
      }

      points.push(point)
    }
  }

  return points
}

function sewThreads(points) {
  const threads = []
  const drop = CAPE.length / (GRID.rows - 1)

  const gaps = Array.from({ length: GRID.columns - 1 }, (_, i) =>
    Math.hypot(...subtract(points[i], points[i + 1])),
  )

  const sew = (from, to, length, pull) => threads.push({ from, to, length, pull })

  for (let row = 0; row < GRID.rows; row++) {
    const flare = 1 + CAPE.flare * Math.sqrt(row / (GRID.rows - 1))

    for (let column = 0; column < GRID.columns; column++) {
      const here = at(column, row)
      const width = Math.max(gaps[column] ?? 0, 0.35) * flare
      const isInside = column < GRID.columns - 1
      const isAbove = row < GRID.rows - 1

      if (isInside) {
        sew(here, at(column + 1, row), width, 1)
      }

      if (isAbove) {
        sew(here, at(column, row + 1), drop, 1)
      }

      if (isInside && isAbove) {
        sew(here, at(column + 1, row + 1), Math.hypot(width, drop), 0.35)
        sew(at(column + 1, row), at(column, row + 1), Math.hypot(width, drop), 0.35)
      }

      if (row < GRID.rows - 2) {
        sew(here, at(column, row + 2), drop * 2, 0.06)
      }

      if (column < GRID.columns - 2) {
        sew(here, at(column + 2, row), (gaps[column] + gaps[column + 1]) * flare, 0.06)
      }
    }
  }

  return threads
}

export function clothNormal(points, index) {
  const column = index % GRID.columns
  const row = Math.floor(index / GRID.columns)

  const across = subtract(
    points[at(Math.min(column + 1, GRID.columns - 1), row)],
    points[at(Math.max(column - 1, 0), row)],
  )

  const down = subtract(
    points[at(column, Math.min(row + 1, GRID.rows - 1))],
    points[at(column, Math.max(row - 1, 0))],
  )

  return unit(cross(across, down))
}

function blow(points, before, time) {
  const turn = (2 * Math.PI) / LOOP.seconds

  const slowGust = WIND.gust * Math.sin(turn * time)
  const fastGust = WIND.gust * 0.4 * Math.sin(2 * turn * time + 1)
  const gust = WIND.speed * (1 + slowGust + fastGust)

  for (let index = GRID.columns; index < points.length; index++) {
    const column = index % GRID.columns
    const row = Math.floor(index / GRID.columns)
    const point = points[index]
    const old = before[index]
    const normal = clothNormal(points, index)

    const wave =
      WIND.flutter *
      (Math.sin(turn * 2 * time - row * 0.62 + column * 0.45) +
        0.5 * Math.sin(turn * 3 * time - row * 0.9 - column * 0.7))

    const wind = [WIND.side * gust + wave * 0.7, WIND.lift * gust + wave * 0.35, wave * 0.5 - gust]

    const press = normal.reduce(
      (sum, value, axis) => sum + value * (wind[axis] - (point[axis] - old[axis]) * RATE * 0.55),
      0,
    )

    for (let axis = 0; axis < 3; axis++) {
      const weight = axis === 1 ? CAPE.weight : 0
      const pull = normal[axis] * press * 3.2 + wind[axis] * 0.6 - weight
      const next = point[axis] + (point[axis] - old[axis]) * 0.975 + pull / RATE ** 2

      old[axis] = point[axis]
      point[axis] = next
    }
  }
}

function tighten(points, threads) {
  for (const { from, to, length, pull } of threads) {
    const start = points[from]
    const end = points[to]
    const gap = subtract(end, start)
    const distance = Math.hypot(...gap) || 1e-6
    const startShare = isPinned(from) ? 0 : 1
    const endShare = isPinned(to) ? 0 : 1
    const shares = startShare + endShare

    if (!shares) {
      continue
    }

    const step = (((distance - length) / distance) * pull) / shares

    for (let axis = 0; axis < 3; axis++) {
      start[axis] += gap[axis] * step * startShare
      end[axis] -= gap[axis] * step * endShare
    }
  }
}

function restOnBody(points, before) {
  for (let index = GRID.columns; index < points.length; index++) {
    if (pushOut(points[index], GAP)) {
      before[index] = mix(before[index], points[index], 0.35)
    }

    points[index][1] = Math.max(points[index][1], LOWEST)
  }
}

function closeLoop(frames) {
  const loopFrames = frames.slice(LOOP.frames).map((frame, i) => {
    const amount = Math.max(0, (i - (LOOP.frames - BLEND_FRAMES) + 1) / (BLEND_FRAMES + 1))

    return frame.map((point, index) => mix(point, frames[i][index], amount))
  })

  return loopFrames
}

export function simulateCape() {
  const points = hangCape()
  const before = points.map((point) => [...point])
  const threads = sewThreads(points)
  const steps = Math.round(LOOP.seconds * RATE)
  const frames = []

  for (let step = 0; frames.length < LOOP.frames * 2; step++) {
    blow(points, before, step / RATE)

    for (let pass = 0; pass < PASSES; pass++) {
      tighten(points, threads)
    }

    restOnBody(points, before)

    const frame = Math.floor(((step - steps * SETTLE_LOOPS) * LOOP.frames) / steps + 1e-6)

    if (frame === frames.length) {
      frames.push(points.map((point) => [...point]))
    }
  }

  return closeLoop(frames)
}

export const wearCape = (points, { toWorld }) => {
  const worldPoints = points.map((point) => {
    const [side, up, front] = toWorld(point)

    return [side, Math.max(LOWEST, up), front]
  })

  return worldPoints
}
