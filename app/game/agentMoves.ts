import type { Blocked, Body } from '#engine/physics'
import { TILE } from './constants'
import { hasFloorAhead, isFloor, isSolid } from './physics'

export type Move = 'walk' | 'stop' | 'jump'

const MAX_CLIMB = 2
const MAX_LEAP = 4
const MAX_DROP = 5

const footRow = (body: Body) => Math.floor((body.y - 1) / TILE)

export function pathClear(body: Body, direction: number, blocked: Blocked): boolean {
  const front = Math.floor((body.x + direction * (body.width / 2 + 4)) / TILE)
  const wall = isSolid(front, Math.floor((body.y - 4) / TILE), blocked)

  return !wall && hasFloorAhead(body, direction, blocked)
}

export function planMove(
  body: Body,
  direction: number,
  targetBelow: boolean,
  blocked: Blocked,
): Move {
  const col = Math.floor((body.x + direction * (body.width / 2 + 4)) / TILE)
  const row = footRow(body)

  if (isSolid(col, row, blocked)) {
    return canClimb(col, row, blocked) ? 'jump' : 'stop'
  }

  if (isFloor(col, row + 1, blocked)) {
    return 'walk'
  }

  if (hasLanding(col, row, direction, blocked)) {
    return 'jump'
  }

  if (targetBelow && hasDrop(col, row, blocked)) {
    return 'walk'
  }

  return 'stop'
}

function canClimb(col: number, row: number, blocked: Blocked): boolean {
  for (let step = 1; step <= MAX_CLIMB; step++) {
    if (!isSolid(col, row - step, blocked)) {
      return !isSolid(col, row - step - 1, blocked)
    }
  }

  return false
}

function hasLanding(col: number, row: number, direction: number, blocked: Blocked): boolean {
  for (let reach = 1; reach <= MAX_LEAP; reach++) {
    const landing = col + direction * reach

    if (isSolid(landing, row, blocked)) {
      return !isSolid(landing, row - 1, blocked) && !isSolid(landing, row - 2, blocked)
    }

    if (isFloor(landing, row + 1, blocked) || isFloor(landing, row + 2, blocked)) {
      return true
    }
  }

  return false
}

function hasDrop(col: number, row: number, blocked: Blocked): boolean {
  for (let depth = 2; depth <= MAX_DROP; depth++) {
    if (isFloor(col, row + depth, blocked)) {
      return true
    }
  }

  return false
}
