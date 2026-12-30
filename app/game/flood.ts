import { clamp } from '#engine/math'
import { TILE } from './constants'
import { LOFT, LOFT_X } from './level'
import type { FlyingShoe } from './shoeRide'

export interface Flood {
  heights: Float32Array
  flows: Float32Array
  owed: number
  crest: { x: number; height: number }
}

const LENGTH = LOFT.right * TILE - LOFT_X
const STEP = 1 / 60
const PASSES = 4
const PRESSURE = 38
const DAMPING = 0.997
const SHARE = 0.24
const DRAIN = { steady: 0.45, deep: 0.42 }
const DEEPEST = 34
const CREST = { height: 14, width: 17, ahead: 3, overrun: 95, fade: 1.1, rise: 6 }

export const createFlood = (): Flood => ({
  heights: new Float32Array(LENGTH),
  flows: new Float32Array(LENGTH),
  owed: 0,
  crest: { x: 0, height: 0 },
})

export function pourWater({ heights }: Flood, x: number, amount: number, half: number): void {
  const center = Math.round(x - LOFT_X)

  const first = Math.max(0, center - half)
  const last = Math.min(LENGTH - 1, center + half)

  for (let i = first; i <= last; i++) {
    const offset = (i - center) / half
    const share = 1 - offset ** 2

    heights[i] = (heights[i] ?? 0) + amount * share
  }
}

export function stepFlood(flood: Flood, dt: number): void {
  flood.owed += dt

  while (flood.owed >= STEP) {
    flood.owed -= STEP

    for (let pass = 0; pass < PASSES; pass++) {
      flow(flood)
    }

    drain(flood)
  }
}

function flow({ heights, flows }: Flood): void {
  for (let i = 1; i < LENGTH; i++) {
    const before = heights[i - 1] ?? 0
    const after = heights[i] ?? 0
    const push = STEP * PRESSURE * (before - after)

    flows[i] = ((flows[i] ?? 0) + push) * DAMPING
  }

  for (let i = 1; i < LENGTH; i++) {
    const before = heights[i - 1] ?? 0
    const after = heights[i] ?? 0
    const moved = clamp(flows[i] ?? 0, -after * SHARE, before * SHARE)

    flows[i] = moved
    heights[i - 1] = before - moved
    heights[i] = after + moved
  }
}

function drain({ heights }: Flood): void {
  for (let i = 0; i < LENGTH; i++) {
    const height = heights[i] ?? 0

    heights[i] = Math.max(0, height - STEP * (DRAIN.steady + height * DRAIN.deep))
  }
}

export function moveCrest({ crest }: Flood, { x, from, target, seconds, ride }: FlyingShoe): void {
  if (ride === null) {
    return
  }

  const direction = Math.sign(target - from) || 1
  const after = Math.max(0, ride - seconds)

  crest.x = x + direction * (CREST.ahead + (after / CREST.fade) * CREST.overrun)

  crest.height =
    CREST.height * Math.min(1, (ride / seconds) * CREST.rise) * Math.max(0, 1 - after / CREST.fade)
}

export function waterAt({ heights, crest }: Flood, x: number): number {
  const height = heights[Math.floor(x - LOFT_X)] ?? 0

  return (
    Math.min(DEEPEST, height) + crest.height * Math.max(0, 1 - ((x - crest.x) / CREST.width) ** 2)
  )
}
