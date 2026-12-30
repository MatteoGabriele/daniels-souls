import { BREAKABLES, isBroken, isSealed } from './breakables'
import type { Cat } from './cat'
import { zoneAt, type Point } from './level'
import { boxAround } from './loosePackages'
import type { World } from './world'

export interface Toy extends Point {
  width: number
  height: number
  ring: number
  shaken: { joltAt: number }
  isIntact: (world: World) => boolean
}

const RANGE = 110
const HIGHEST = 72
const LOWEST = -8
const PACKAGE_RING = 190

export function isPlayable({ player }: World, { x, y }: Point): boolean {
  const above = player.y - y

  return (
    Math.abs(x - player.x) < RANGE &&
    above > LOWEST &&
    above < HIGHEST &&
    zoneAt(x) === zoneAt(player.x)
  )
}

export function findToy(world: World, cat: Cat): Toy | undefined {
  if (cat.playRest > 0) {
    return undefined
  }

  const distanceTo = (toy: Toy) => Math.abs(toy.x - cat.x)
  const toys = toysNear(world)
  const nearestFirst = toys.sort((a, b) => distanceTo(a) - distanceTo(b))

  return nearestFirst[0]
}

function toysNear(world: World): Toy[] {
  const playableThings = Object.values(BREAKABLES).filter((thing) => {
    const isGone = isSealed(world, thing.id) || isBroken(world, thing.id)

    return !isGone && isPlayable(world, thing)
  })

  const things = playableThings.map(({ id, x, y, width, height, ring }): Toy => {
    function isIntact(now: World): boolean {
      return !isBroken(now, id)
    }

    return {
      x,
      y,
      width,
      height,
      ring,
      shaken: world.cracks[id],
      isIntact,
    }
  })

  const packages = world.packages
    .filter((loose) => !loose.isThrown && isPlayable(world, loose))
    .map((loose): Toy => {
      const { left, right, top, bottom } = boxAround(loose)

      function isIntact(now: World): boolean {
        return now.packages.includes(loose) && !loose.isThrown
      }

      return {
        x: loose.x,
        y: bottom,
        width: right - left,
        height: bottom - top,
        ring: PACKAGE_RING,
        shaken: loose,
        isIntact,
      }
    })

  return [...things, ...packages]
}
