import { ARCHIVE_BELT, PARCEL } from './belts'
import { archiveLift, type Point } from './level'

interface Leg {
  from: Point
  to: Point
  time: number
  ease: (share: number) => number
}

const RISER = archiveLift.x + 32
const TOP = 41

export const AIR_PIPE = {
  riser: RISER,
  top: TOP,
  mouth: { x: ARCHIVE_BELT.right + PARCEL.width / 2, y: TOP + 8 },
  floor: archiveLift.y,
}

const BLAST = 3.2
const blast = (share: number) => 1 - (1 - share) ** BLAST
const push = (share: number) => share ** 1.7 * (2.7 - 1.7 * share)
const drop = (share: number) => share ** 2

const START = { x: RISER, y: AIR_PIPE.floor + 10 }
const CORNER = { x: RISER, y: TOP }
const BEND = { x: AIR_PIPE.mouth.x, y: TOP }
const LANDING = { x: AIR_PIPE.mouth.x, y: ARCHIVE_BELT.y - PARCEL.height / 2 }

const LEGS: Leg[] = [
  { from: START, to: CORNER, time: 0.95, ease: blast },
  { from: CORNER, to: BEND, time: 0.85, ease: push },
  { from: BEND, to: LANDING, time: 0.22, ease: drop },
]

export const RISE_TIME = LEGS[0]?.time ?? 0
export const RIDE_TIME = LEGS.reduce((sum, { time }) => sum + time, 0)

export function rideAt(time: number): Point {
  let rest = Math.max(0, time)

  for (const { from, to, time: length, ease } of LEGS) {
    if (rest <= length) {
      const share = ease(rest / length)

      return { x: from.x + (to.x - from.x) * share, y: from.y + (to.y - from.y) * share }
    }

    rest -= length
  }

  return LANDING
}
