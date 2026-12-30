import { clamp } from '#engine/math'
import type { Box } from '#engine/math'
import { boxOf, overlaps } from '#engine/physics'
import { sounds } from './audio/sounds'
import { isAwake } from './agent'
import type { Cat } from './cat'
import { isBigCat, type Gait } from './catGait'
import { clawMarks } from './catFx'
import { canRide, startRide } from './catRide'
import { damageEnemy } from './combat'
import type { Enemy } from './entities'
import type { World } from './world'

const HUNT_RANGE = 100
const HUNT_HEIGHT = 40
const SCRATCH_DAMAGE = 1
const SCRATCH_PUSH = 60
const BATTLE = { damage: 3, push: 160, reach: 14, height: 14 }
const RECOIL = 70

const POUNCE = { x: 150, y: 190 }
const BIG_POUNCE = { minimum: 130, maximum: 270, y: 200, time: 0.34 }

export function pounceSpeed(world: World, cat: Cat, prey: Enemy): { x: number; y: number } {
  const direction = Math.sign(prey.x - cat.x) || cat.facing

  if (!isBigCat(world)) {
    return { x: direction * POUNCE.x, y: -POUNCE.y }
  }

  const speed = Math.abs(prey.x - cat.x) / BIG_POUNCE.time

  return {
    x: direction * clamp(speed, BIG_POUNCE.minimum, BIG_POUNCE.maximum),
    y: -BIG_POUNCE.y,
  }
}

export function findPrey(world: World, cat: Cat): Enemy | undefined {
  if (cat.cooldown > 0) {
    return undefined
  }

  const player = world.player
  let best: Enemy | undefined

  for (const enemy of world.enemies) {
    if (enemy.dead || !isAwake(enemy)) {
      continue
    }

    if (Math.abs(enemy.x - player.x) > HUNT_RANGE || Math.abs(enemy.y - cat.y) > HUNT_HEIGHT) {
      continue
    }

    if (!best || Math.abs(enemy.x - cat.x) < Math.abs(best.x - cat.x)) {
      best = enemy
    }
  }

  return best
}

export const canPounce = (cat: Cat, prey: Enemy, gait: Gait) =>
  Math.abs(prey.x - cat.x) < gait.pounceRange && Math.abs(prey.y - cat.y) < gait.pounceHeight

function clawBox(cat: Cat, battle: boolean): Box {
  const box = boxOf(cat)

  if (!battle) {
    return box
  }

  return {
    left: box.left - BATTLE.reach,
    top: box.top - BATTLE.height,
    right: box.right + BATTLE.reach,
    bottom: box.bottom,
  }
}

export function scratch(world: World, cat: Cat): void {
  if (cat.struck) {
    return
  }

  const battle = isBigCat(world)
  const claws = clawBox(cat, battle)

  const prey = world.enemies.find((enemy) => {
    const isTarget = !enemy.dead && isAwake(enemy)

    return isTarget && overlaps(claws, boxOf(enemy))
  })

  if (!prey) {
    return
  }

  cat.struck = true

  const ride = !battle && canRide(prey)

  sounds.catScratch()
  clawMarks(world, prey, cat.facing)

  const push = battle ? BATTLE.push : SCRATCH_PUSH

  const damage = battle ? BATTLE.damage : SCRATCH_DAMAGE
  const knockback = ride ? 0 : push

  damageEnemy(world, prey, damage, cat.facing, knockback, false)

  if (ride && !prey.dead) {
    startRide(cat, prey)
  } else if (!battle) {
    cat.leapVx = -cat.facing * RECOIL
  }
}
