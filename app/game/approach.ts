import type { Body } from '#engine/physics'
import type { Action, HeldActions } from './input'

const TOLERANCE = 2
const WALK_LEFT: HeldActions = new Set<Action>(['left'])
const WALK_RIGHT: HeldActions = new Set<Action>(['right'])

export const STAND_STILL: HeldActions = new Set<Action>()

export const hasArrived = (body: Body, x: number) =>
  body.onGround && Math.abs(x - body.x) <= TOLERANCE

export function walkTowards(body: Body, x: number): HeldActions {
  if (!body.onGround || hasArrived(body, x)) {
    return STAND_STILL
  }

  return x < body.x ? WALK_LEFT : WALK_RIGHT
}
