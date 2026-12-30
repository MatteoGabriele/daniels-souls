import { clamp } from '#engine/math'
import type { Blocked } from '#engine/physics'
import type { Cat } from './cat'
import { SKID_SPEED } from './catGait'
import { TILE } from './constants'
import { isFloor, isSolid } from './physics'

const ACCELERATION = 950
const BRAKING = 1300

export function isWayClear(cat: Cat, direction: number, blocked: Blocked): boolean {
  const col = Math.floor((cat.x + direction * (cat.width / 2 + 2)) / TILE)
  const row = Math.floor((cat.y - 1) / TILE)

  return !isSolid(col, row, blocked) && isFloor(col, row + 1, blocked)
}

export function steer(cat: Cat, speed: number, dt: number, acceleration = ACCELERATION): void {
  const slowing = Math.abs(speed) < Math.abs(cat.vx) || speed * cat.vx < 0
  const force = slowing ? BRAKING : acceleration
  const rate = force * dt

  cat.vx += clamp(speed - cat.vx, -rate, rate)
}

export function turnTo(cat: Cat, direction: number, heavy: boolean): void {
  cat.skidding = heavy && direction !== cat.facing && cat.vx * cat.facing > SKID_SPEED

  if (!cat.skidding) {
    cat.facing = direction
  }
}

export const brake = (cat: Cat, dt: number) => steer(cat, 0, dt)
