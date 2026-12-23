import { sounds } from './audio/sounds'
import { isAwake } from './agent'
import type { Cat } from './cat'
import { clawMarks } from './catFx'
import { canRide, startRide } from './catRide'
import { damageEnemy } from './combat'
import type { Enemy } from './entities'
import { boxOf, overlaps } from './physics'
import type { World } from './world'

const HUNT_RANGE = 100
const HUNT_HEIGHT = 40
const POUNCE_RANGE = 36
const POUNCE_HEIGHT = 20
const SCRATCH_DAMAGE = 1
const RECOIL = 70

export const POUNCE = { x: 150, y: 190 }

export function findPrey(world: World, cat: Cat): Enemy | undefined {
  if (cat.cooldown > 0) return undefined
  const player = world.player
  let best: Enemy | undefined
  for (const enemy of world.enemies) {
    if (enemy.dead || !isAwake(enemy)) continue
    if (Math.abs(enemy.x - player.x) > HUNT_RANGE || Math.abs(enemy.y - cat.y) > HUNT_HEIGHT) continue
    if (!best || Math.abs(enemy.x - cat.x) < Math.abs(best.x - cat.x)) best = enemy
  }
  return best
}

export const canPounce = (cat: Cat, prey: Enemy) =>
  Math.abs(prey.x - cat.x) < POUNCE_RANGE && Math.abs(prey.y - cat.y) < POUNCE_HEIGHT

export function scratch(world: World, cat: Cat): void {
  if (cat.struck) return
  const claws = boxOf(cat)
  const prey = world.enemies.find((enemy) => !enemy.dead && isAwake(enemy) && overlaps(claws, boxOf(enemy)))
  if (!prey) return
  cat.struck = true
  const ride = canRide(prey)
  sounds.catScratch()
  clawMarks(world, prey, cat.facing)
  damageEnemy(world, prey, SCRATCH_DAMAGE, cat.facing, ride ? 0 : 60, false)
  if (ride && !prey.dead) startRide(cat, prey)
  else cat.leapVx = -cat.facing * RECOIL
}
