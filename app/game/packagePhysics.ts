import type { Point } from '#engine/math'
import {
  type Blocked,
  boxBody,
  type Contact,
  corners,
  move,
  resolve,
  type RigidBody,
  toLocal,
} from '#engine/physics'
import { TILE } from './constants'
import { isFloor, isSolid } from './physics'

export interface PackageBody extends RigidBody {
  width: number
  height: number
  restTime: number
}

const GRAVITY = 420
const STEP = 1 / 240
const PASSES = 8
const FLOOR_DEPTH = 6
const TOUCH = 0.3
const GRIP = { friction: 0.6, bounce: 0.12 }
const REST = { speed: 4, spin: 0.35, time: 0.35, square: 0.06 }
const WAKE_SPEED = 25
const SPIN_LOSS = 0.997

export const packageBody = (x: number, y: number, width: number, height: number): PackageBody => ({
  ...boxBody(x, y, width, height, (width * height) / 60),
  width,
  height,
  restTime: 0,
})

export const isAsleep = ({ restTime }: PackageBody) => restTime >= REST.time

export function stepPackages(bodies: PackageBody[], seconds: number, blocked: Blocked): number {
  let hardest = 0

  for (let time = 0; time < seconds; time += STEP) {
    const isAllAsleep = bodies.every(isAsleep)

    if (isAllAsleep) {
      break
    }

    hardest = Math.max(hardest, stepOnce(bodies, blocked))
  }

  return hardest
}

function stepOnce(bodies: PackageBody[], blocked: Blocked): number {
  const awake = bodies.filter((body) => !isAsleep(body))

  for (const body of awake) {
    body.vy += GRAVITY * STEP
  }

  const before = awake.map(({ vx, vy }) => ({ vx, vy }))

  const contacts = [
    ...awake.flatMap((body) => tileContacts(body, blocked)),
    ...pairContacts(bodies),
  ]

  for (let pass = 0; pass < PASSES; pass++) {
    for (const contact of contacts) {
      resolve(contact, STEP)
    }
  }

  for (const body of awake) {
    body.spin *= SPIN_LOSS
    move(body, STEP)
    rest(body)
  }

  const hits = awake.map((body, i) =>
    Math.hypot(body.vx - (before[i]?.vx ?? 0), body.vy - (before[i]?.vy ?? 0)),
  )

  return Math.max(0, ...hits)
}

function rest(body: PackageBody): void {
  const isCalm = Math.hypot(body.vx, body.vy) < REST.speed && Math.abs(body.spin) < REST.spin

  body.restTime = isCalm ? body.restTime + STEP : 0

  if (!isAsleep(body)) {
    return
  }

  Object.assign(body, { vx: 0, vy: 0, spin: 0 })

  const square = Math.round(body.angle / (Math.PI / 2)) * (Math.PI / 2)

  if (Math.abs(body.angle - square) < REST.square) {
    body.angle = square
  }
}

function tileContacts(body: PackageBody, blocked: Blocked): Contact[] {
  const contacts: Contact[] = corners(body, body.width, body.height).flatMap((at) => {
    const col = Math.floor(at.x / TILE)
    const row = Math.floor(at.y / TILE)
    const sunk = at.y - row * TILE

    if (sunk < FLOOR_DEPTH && isFloor(col, row, blocked) && !isSolid(col, row - 1, blocked)) {
      return [{ body, other: null, at, normal: { x: 0, y: -1 }, depth: sunk, ...GRIP }]
    }

    if (!isSolid(col, row, blocked)) {
      return []
    }

    const side = Math.sign(body.x - at.x) || 1
    const left = col * TILE
    const right = (col + 1) * TILE

    let depth: number

    if (side > 0) {
      depth = right - at.x
    } else {
      depth = at.x - left
    }

    return [
      {
        body,
        other: null,
        at,
        normal: { x: side, y: 0 },
        depth,
        ...GRIP,
      },
    ]
  })

  return contacts
}

function pairContacts(bodies: PackageBody[]): Contact[] {
  const contacts = bodies.flatMap((body, i) => {
    const bodyContacts = bodies.slice(i + 1).flatMap((other) => {
      if (isAsleep(body) && isAsleep(other)) {
        return []
      }

      return touch(body, other)
    })

    return bodyContacts
  })

  return contacts
}

function touch(a: PackageBody, b: PackageBody): Contact[] {
  if (Math.hypot(a.x - b.x, a.y - b.y) > (a.width + a.height + b.width + b.height) / 2) {
    return []
  }

  const normal = pushDirection(a, b)

  if (!normal) {
    return []
  }

  if (Math.hypot(a.vx - b.vx, a.vy - b.vy) > WAKE_SPEED) {
    a.restTime = b.restTime = 0
  }

  const [body, other, away] = isAsleep(a) ? [b, a, { x: -normal.x, y: -normal.y }] : [a, b, normal]
  const top = along(other, away) + reach(other, away)
  const bottom = along(body, away) - reach(body, away)

  const contact = (at: Point, depth: number): Contact => ({
    body,
    other: isAsleep(other) ? null : other,
    at,
    normal: away,
    depth,
    ...GRIP,
  })

  const bodyCorners = corners(body, body.width, body.height)
  const bodyHits = bodyCorners.filter((at) => isInside(other, at))
  const otherCorners = corners(other, other.width, other.height)
  const otherHits = otherCorners.filter((at) => isInside(body, at))

  return [
    ...bodyHits.map((at) => contact(at, top - along(at, away))),
    ...otherHits.map((at) => contact(at, along(at, away) - bottom)),
  ]
}

const along = ({ x, y }: Point, axis: Point) => x * axis.x + y * axis.y

const axesOf = ({ angle }: PackageBody): [Point, Point] => [
  { x: Math.cos(angle), y: Math.sin(angle) },
  { x: -Math.sin(angle), y: Math.cos(angle) },
]

function reach(body: PackageBody, axis: Point): number {
  const [across, up] = axesOf(body)

  const widthReach = Math.abs(along(across, axis)) * body.width
  const heightReach = Math.abs(along(up, axis)) * body.height

  return (widthReach + heightReach) / 2
}

function isInside(body: PackageBody, at: Point): boolean {
  const local = toLocal(body, at)

  return Math.abs(local.x) <= body.width / 2 + TOUCH && Math.abs(local.y) <= body.height / 2 + TOUCH
}

function pushDirection(a: PackageBody, b: PackageBody): Point | null {
  let least = Infinity
  let direction: Point | null = null

  const axes = [...axesOf(a), ...axesOf(b)]

  for (const axis of axes) {
    const gap = along(a, axis) - along(b, axis)
    const overlap = reach(a, axis) + reach(b, axis) - Math.abs(gap)

    if (overlap <= 0) {
      return null
    }

    if (overlap >= least) {
      continue
    }

    least = overlap

    const side = gap < 0 ? -1 : 1

    direction = { x: axis.x * side, y: axis.y * side }
  }

  return direction
}
