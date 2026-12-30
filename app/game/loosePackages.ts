import type { Box } from '#engine/math'
import { overlaps } from '#engine/physics'
import { isAwake } from './agent'
import { hitBoxOf } from './bundleBody'
import { sounds } from './audio/sounds'
import { damageEnemy } from './combat'
import { TILE, WORLD_HEIGHT } from './constants'
import type { Attack } from './entities'
import { burstPackage } from './packageBurst'
import { isAsleep, packageBody, stepPackages, type PackageBody } from './packagePhysics'
import { PACKAGE_SIZES, PACKAGE_SPOTS } from './packagePiles'
import { isFloor, isSolid } from './physics'
import type { SaveState } from './state'
import type { World } from './world'

export interface LoosePackage extends PackageBody {
  id: number
  size: number
  isThrown: boolean
  joltAt: number
}

const SETTLE_TIME = 4
const THROW = { speed: 250, rise: 110, spin: 11, gravity: 420, damage: 2, knockback: 160 }
const SHOVE = { reach: 24, speed: 55, rise: 45, spin: 5 }
const WAKE_REACH = 60
const KNOCK_SPEED = 70

export function createLoosePackages(save: SaveState): LoosePackage[] {
  const packages = PACKAGE_SPOTS.filter(({ id }) => !save.brokenPackages.includes(id)).map(
    ({ id, x, y, size }) => {
      const { width, height } = PACKAGE_SIZES[size] ?? { width: 8, height: 6 }

      return { ...packageBody(x, y, width, height), id, size, isThrown: false, joltAt: -Infinity }
    },
  )

  stepPackages(packages, SETTLE_TIME, () => false)

  return packages
}

export function boxAround({ x, y, width, height, angle }: LoosePackage): Box {
  const sin = Math.abs(Math.sin(angle))
  const cos = Math.abs(Math.cos(angle))
  const halfX = (width * cos + height * sin) / 2
  const halfY = (width * sin + height * cos) / 2

  return { left: x - halfX, top: y - halfY, right: x + halfX, bottom: y + halfY }
}

export function strikePackages(world: World, attack: Attack, hitbox: Box): void {
  if (attack.threwPackage) {
    return
  }

  const { player, packages, save } = world

  const nearest = packages
    .filter((loose) => !loose.isThrown && overlaps(hitbox, boxAround(loose)))
    .sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0]

  if (!nearest) {
    return
  }

  attack.threwPackage = true
  shoveNeighbours(packages, nearest, player.facing)

  Object.assign(nearest, {
    isThrown: true,
    restTime: 0,
    vx: player.facing * THROW.speed,
    vy: -THROW.rise,
    spin: player.facing * THROW.spin,
  })

  save.brokenPackages.push(nearest.id)
  world.shake = Math.max(world.shake, 2)
  sounds.packageThrow()
}

function shoveNeighbours(packages: LoosePackage[], struck: LoosePackage, facing: number): void {
  for (const loose of packages) {
    const distance = Math.hypot(loose.x - struck.x, loose.y - struck.y)

    if (loose === struck || loose.isThrown || distance > WAKE_REACH) {
      continue
    }

    loose.restTime = 0

    const force = Math.max(0, 1 - distance / SHOVE.reach)

    loose.vx += facing * SHOVE.speed * force
    loose.vy -= SHOVE.rise * force
    loose.spin += facing * SHOVE.spin * force * (0.5 + Math.random())
  }
}

export function updatePackages(world: World, dt: number): void {
  const isAllAtRest = world.packages.every((loose) => !loose.isThrown && isAsleep(loose))

  if (isAllAtRest) {
    return
  }

  const lying = world.packages.filter(({ isThrown }) => !isThrown)

  if (stepPackages(lying, dt, world.blocked) > KNOCK_SPEED) {
    sounds.packageKnock()
  }

  world.packages = world.packages.filter((loose) => {
    if (!loose.isThrown) {
      return loose.y < WORLD_HEIGHT
    }

    fly(loose, dt)

    if (!hitsEnemy(world, loose) && !hitsLevel(world, loose)) {
      return loose.y < WORLD_HEIGHT
    }

    burstPackage(world, loose)

    return false
  })
}

function fly(loose: LoosePackage, dt: number): void {
  loose.vy += THROW.gravity * dt
  loose.x += loose.vx * dt
  loose.y += loose.vy * dt
  loose.angle += loose.spin * dt
}

function hitsEnemy(world: World, loose: LoosePackage): boolean {
  const packageBox = boxAround(loose)

  const enemy = world.enemies.find((target) => {
    const canBeHit = !target.dead && isAwake(target)

    return canBeHit && overlaps(packageBox, hitBoxOf(target))
  })

  if (enemy) {
    damageEnemy(world, enemy, THROW.damage, Math.sign(loose.vx), THROW.knockback)
  }

  return enemy !== undefined
}

function hitsLevel(world: World, loose: LoosePackage): boolean {
  const { left, right, bottom } = boxAround(loose)

  const front = loose.vx > 0 ? right : left

  if (isSolid(Math.floor(front / TILE), Math.floor(loose.y / TILE), world.blocked)) {
    return true
  }

  return (
    loose.vy > 0 && isFloor(Math.floor(loose.x / TILE), Math.floor(bottom / TILE), world.blocked)
  )
}
