import type { Cat } from './cat'
import { SKID_SPEED } from './catGait'
import { TILE } from './constants'
import { isFloor, isSolid, type Blocked, type Body } from './physics'

const ACCELERATION = 950
const BRAKING = 1300

export function isWayClear(body: Body, direction: number, blocked: Blocked): boolean {
  const col = Math.floor((body.x + direction * (body.width / 2 + 2)) / TILE)
  const row = Math.floor((body.y - 1) / TILE)
  return !isSolid(col, row, blocked) && isFloor(col, row + 1, blocked)
}

export function steer(body: Body, speed: number, dt: number, acceleration = ACCELERATION): void {
  const slowing = Math.abs(speed) < Math.abs(body.vx) || speed * body.vx < 0
  const rate = (slowing ? BRAKING : acceleration) * dt
  body.vx += Math.max(-rate, Math.min(rate, speed - body.vx))
}

export function turnTo(cat: Cat, direction: number, heavy: boolean): void {
  cat.skidding = heavy && direction !== cat.facing && cat.vx * cat.facing > SKID_SPEED
  if (!cat.skidding) cat.facing = direction
}

export const brake = (body: Body, dt: number) => steer(body, 0, dt)

export function walkCatTo(cat: Cat, x: number, facing: number, speed: number, dt: number): boolean {
  const gap = x - cat.x
  const step = speed * dt
  if (Math.abs(gap) <= step) {
    Object.assign(cat, { x, vx: 0, facing })
    return true
  }
  const direction = Math.sign(gap)
  cat.facing = direction
  cat.vx = direction * speed
  cat.x += direction * step
  cat.stride += step
  return false
}
