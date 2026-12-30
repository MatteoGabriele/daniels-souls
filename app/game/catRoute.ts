import type { Blocked } from '#engine/physics'
import { leapTo, landingsNear } from './catLeap'
import { TILE } from './constants'
import type { Point } from './level'
import { isFloor, isSolid } from './physics'

export interface Route {
  goal: Point
  takeoff: Point
  landing: Point | null
}

interface Step extends Point {
  leg: Omit<Route, 'goal'> | null
}

const REACH = 6
const RANGE = 12 * TILE
const PAW = 3

const tileKey = ({ x, y }: Point) => `${Math.floor(x / TILE)}:${Math.floor(y / TILE)}`

function isStandable({ x, y }: Point, blocked: Blocked): boolean {
  const col = Math.floor(x / TILE)
  const row = Math.floor(y / TILE)

  return isFloor(col, row, blocked) && !isSolid(col, row - 1, blocked)
}

export function findRoute(from: Point, goal: Point, blocked: Blocked): Route | undefined {
  const start = standingTile(from, blocked)

  if (!start) {
    return undefined
  }

  const target = tileKey(goal)
  const seen = new Set([tileKey(start)])

  const isNew = (spot: Point) => {
    const isInRange = Math.abs(spot.x - goal.x) <= RANGE

    return isInRange && !seen.has(tileKey(spot))
  }

  let ledges: Step[] = [{ ...start, leg: null }]

  while (ledges.length > 0) {
    const landings: Step[] = []

    for (const step of ledges) {
      if (tileKey(step) === target) {
        return { goal, ...(step.leg ?? { takeoff: goal, landing: null }) }
      }

      const beside = tilesBeside(step, blocked)

      for (const spot of beside.filter(isNew)) {
        seen.add(tileKey(spot))
        ledges.push({ ...spot, leg: step.leg })
      }

      for (const spot of landingsNear(step, REACH, blocked)) {
        if (!isNew(spot) || isOnFoot(step, spot, beside) || !leapTo(step, spot, blocked)) {
          continue
        }

        seen.add(tileKey(spot))

        landings.push({
          ...spot,
          leg: step.leg ?? { takeoff: { x: step.x, y: step.y }, landing: spot },
        })
      }
    }

    ledges = landings
  }

  return undefined
}

function standingTile({ x, y }: Point, blocked: Blocked): Point | undefined {
  const pawSpots = [x, x - PAW, x + PAW]
  const paw = pawSpots.find((spot) => isStandable({ x: spot, y }, blocked))

  if (paw === undefined) {
    return undefined
  }

  return { x: Math.floor(paw / TILE) * TILE + TILE / 2, y }
}

const tilesBeside = ({ x, y }: Point, blocked: Blocked): Point[] => {
  const sides = [-1, 1]

  return sides
    .map((side) => ({ x: x + side * TILE, y }))
    .filter((spot) => isStandable(spot, blocked))
}

function isOnFoot(step: Point, spot: Point, beside: Point[]): boolean {
  const direction = Math.sign(spot.x - step.x)
  const hasTileThatWay = beside.some(({ x }) => Math.sign(x - step.x) === direction)

  return spot.y === step.y && hasTileThatWay
}
