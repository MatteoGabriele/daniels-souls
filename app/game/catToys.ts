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
  return Math.abs(x - player.x) < RANGE && above > LOWEST && above < HIGHEST && zoneAt(x) === zoneAt(player.x)
}

export function findToy(world: World, cat: Cat): Toy | undefined {
  if (cat.playRest > 0) return undefined
  return toysNear(world).sort((a, b) => Math.abs(a.x - cat.x) - Math.abs(b.x - cat.x))[0]
}

function toysNear(world: World): Toy[] {
  const things = Object.values(BREAKABLES)
    .filter((thing) => !isSealed(world, thing.id) && !isBroken(world, thing.id) && isPlayable(world, thing))
    .map(({ id, x, y, width, height, ring }): Toy => ({ x, y, width, height, ring, shaken: world.cracks[id], isIntact: (now) => !isBroken(now, id) }))
  const packages = world.packages
    .filter((loose) => !loose.isThrown && isPlayable(world, loose))
    .map((loose): Toy => {
      const { left, right, top, bottom } = boxAround(loose)
      return { x: loose.x, y: bottom, width: right - left, height: bottom - top, ring: PACKAGE_RING, shaken: loose, isIntact: (now) => now.packages.includes(loose) && !loose.isThrown }
    })
  return [...things, ...packages]
}
