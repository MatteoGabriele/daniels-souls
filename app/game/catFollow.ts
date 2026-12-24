import type { Cat } from './cat'
import { findSoul } from './catFetch'
import { canPounce, findPrey } from './catHunt'
import { startIdle } from './catIdle'
import { startJump, startPounce } from './catJump'
import { findLeap } from './catLeap'
import { gaitOf, isBigCat } from './catGait'
import { brake, isWayClear, steer, turnTo } from './catMotion'
import { TILE } from './constants'
import type { Point } from './level'
import type { World } from './world'

const ARRIVE = 6
const SAME_LEVEL = 6
const STEP = TILE + 1
const PLAN_WAIT = 0.15
const LEAP_REACH = 6

export function updateFollow(world: World, cat: Cat, dt: number): void {
  cat.skidding = false
  if (!cat.onGround) return
  const gait = gaitOf(world)
  const prey = findPrey(world, cat)
  if (prey && canPounce(cat, prey, gait)) {
    startPounce(world, cat, prey)
    return
  }
  const soul = prey ? undefined : findSoul(world, cat)
  const chase = prey ?? soul
  const goal = chase ?? heelSpot(world, cat)
  const dx = goal.x - cat.x
  const level = Math.abs(goal.y - cat.y) < SAME_LEVEL
  if (!chase && Math.abs(dx) < ARRIVE && isStill(world) && (level || isNearPlayer(world, cat))) {
    settle(cat, dt)
    return
  }
  const goalLanded = prey ? prey.onGround : soul ? true : world.player.onGround
  if (!level && goalLanded && tryLeap(world, cat, goal)) return
  const direction = Math.sign(dx)
  if (Math.abs(dx) < (soul ? 1 : ARRIVE)) {
    brake(cat, dt)
    return
  }
  if (!isWayClear(cat, direction, world.blocked)) {
    brake(cat, dt)
    if (!tryLeap(world, cat, goal) && !chase && isNearPlayer(world, cat)) settle(cat, dt)
    return
  }
  turnTo(cat, direction, isBigCat(world))
  const speed = chase ? gait.sprint : Math.min(gait.sprint, gait.base + Math.abs(dx) * gait.gain)
  steer(cat, direction * speed, dt, gait.acceleration)
}

function heelSpot(world: World, cat: Cat): Point {
  const player = world.player
  const moving = Math.abs(player.vx) > 20
  const side = moving ? -Math.sign(player.vx) : Math.sign(cat.x - player.x) || -player.facing
  return { x: player.x + side * (cat.heel + gaitOf(world).heel), y: player.y }
}

const isStill = (world: World) => world.player.onGround && Math.abs(world.player.vx) < 20

const isNearPlayer = (world: World, cat: Cat) =>
  Math.abs(world.player.x - cat.x) < gaitOf(world).near && Math.abs(world.player.y - cat.y) <= STEP

function settle(cat: Cat, dt: number): void {
  brake(cat, dt)
  if (Math.abs(cat.vx) < 5) startIdle(cat)
}

function tryLeap(world: World, cat: Cat, goal: Point): boolean {
  if (cat.planWait > 0) return false
  cat.planWait = PLAN_WAIT
  const leap = findLeap(cat, goal, LEAP_REACH, world.blocked)
  if (!leap) return false
  startJump(world, cat, leap.vx, leap.vy, 'follow')
  return true
}
