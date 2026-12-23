import type { Cat } from './cat'
import { TILE } from './constants'
import { isFloor, isSolid, type Blocked } from './physics'

const ACCELERATION = 950
const BRAKING = 1300

export function isWayClear(cat: Cat, direction: number, blocked: Blocked): boolean {
  const col = Math.floor((cat.x + direction * (cat.width / 2 + 2)) / TILE)
  const row = Math.floor((cat.y - 1) / TILE)
  return !isSolid(col, row, blocked) && isFloor(col, row + 1, blocked)
}

export function steer(cat: Cat, speed: number, dt: number): void {
  const slowing = Math.abs(speed) < Math.abs(cat.vx) || speed * cat.vx < 0
  const rate = (slowing ? BRAKING : ACCELERATION) * dt
  cat.vx += Math.max(-rate, Math.min(rate, speed - cat.vx))
}

export const brake = (cat: Cat, dt: number) => steer(cat, 0, dt)
