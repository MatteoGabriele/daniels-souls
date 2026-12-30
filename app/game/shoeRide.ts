import { waterAt, type Flood } from './flood'
import { loftHatch, type Point } from './level'

export interface FlyingShoe extends Point {
  vx: number
  vy: number
  airTime: number
  from: number
  target: number
  seconds: number
  ride: number | null
}

const RISE = 215
const GRAVITY = 520
const SPLASH = { least: 10, most: 54, before: 24 }
const RIDE = { least: 1.15, speed: 150 }
const DRAUGHT = 3
const FLOOR = loftHatch.y

const clamp = (value: number, least: number, most: number) => Math.max(least, Math.min(most, value))

export function throwShoe({ x, y }: Point, target: number, crabX: number): FlyingShoe {
  const side = Math.sign(target - crabX) || 1

  const splashX =
    crabX + side * clamp(Math.abs(target - crabX) - SPLASH.before, SPLASH.least, SPLASH.most)

  const flight = (RISE + Math.sqrt(RISE ** 2 + 2 * GRAVITY * (FLOOR - y))) / GRAVITY
  const seconds = Math.max(RIDE.least, Math.abs(target - splashX) / RIDE.speed)

  return {
    x,
    y,
    vx: (splashX - x) / flight,
    vy: -RISE,
    airTime: 0,
    from: splashX,
    target,
    seconds,
    ride: null,
  }
}

export const isShoeDown = ({ ride, seconds }: FlyingShoe) => ride !== null && ride >= seconds

export function flyShoe(shoe: FlyingShoe, flood: Flood, dt: number): void {
  if (shoe.ride !== null) {
    shoe.ride += dt
    shoe.x = shoe.from + (shoe.target - shoe.from) * Math.min(1, shoe.ride / shoe.seconds)
    shoe.y = isShoeDown(shoe) ? FLOOR : FLOOR - Math.max(0, waterAt(flood, shoe.x) - DRAUGHT)

    return
  }

  shoe.airTime += dt
  shoe.x += shoe.vx * dt
  shoe.vy += GRAVITY * dt
  shoe.y += shoe.vy * dt

  if (shoe.vy > 0 && shoe.y >= FLOOR - waterAt(flood, shoe.x)) {
    Object.assign(shoe, { ride: 0, from: shoe.x })
  }
}
