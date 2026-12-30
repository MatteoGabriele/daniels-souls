import type { Blocked } from '#engine/physics'
import type { Cat } from './cat'
import { approachSoul, findSoul } from './catFetch'
import { canPounce, findPrey } from './catHunt'
import { startIdle } from './catIdle'
import { startPounce, tryLeap } from './catJump'
import { playSpot, startPlay } from './catPlay'
import { findToy, type Toy } from './catToys'
import { approachPlush, wantsPlush } from './crabPlush'
import { approachVacuum, wantsVacuum } from './catVacuum'
import { gaitOf, isBigCat } from './catGait'
import { brake, isWayClear, steer, turnTo } from './catMotion'
import { TILE } from './constants'
import type { Point } from './level'
import { isFloor } from './physics'
import type { World } from './world'

const ARRIVE = 6
const SAME_LEVEL = 6
const STEP = TILE + 1
const BESIDE = 2
const APPROACH_LIMIT = 3
const GIVE_UP_REST = 6

export function updateFollow(world: World, cat: Cat, dt: number): void {
  cat.skidding = false

  if (!cat.onGround) {
    return
  }

  if (wantsVacuum(world, cat)) {
    approachVacuum(world, cat, dt)

    return
  }

  if (wantsPlush(world, cat)) {
    approachPlush(world, cat, dt)

    return
  }

  const gait = gaitOf(world)
  const prey = findPrey(world, cat)

  if (prey && canPounce(cat, prey, gait)) {
    startPounce(world, cat, prey)

    return
  }

  const soul = prey ? undefined : findSoul(world, cat)

  if (soul) {
    approachSoul(world, cat, soul, dt)

    return
  }

  const toy = prey ? undefined : findToy(world, cat)

  if (toy) {
    approachToy(world, cat, toy, dt)

    return
  }

  const goal = prey ?? heelSpot(world, cat)
  const dx = goal.x - cat.x
  const level = Math.abs(goal.y - cat.y) < SAME_LEVEL

  const isAtHeel = Math.abs(dx) < ARRIVE && (level || isNearPlayer(world, cat))

  if (!prey && isAtHeel && isStill(world)) {
    settle(cat, dt)

    return
  }

  const goalLanded = prey ? prey.onGround : world.player.onGround

  if (!level && goalLanded && tryLeap(world, cat, goal)) {
    return
  }

  const direction = Math.sign(dx)

  if (Math.abs(dx) < ARRIVE) {
    brake(cat, dt)

    return
  }

  if (!isWayClear(cat, direction, world.blocked)) {
    brake(cat, dt)

    if (!tryLeap(world, cat, goal) && !prey && isNearPlayer(world, cat)) {
      settle(cat, dt)
    }

    return
  }

  turnTo(cat, direction, isBigCat(world))

  const speed = prey ? gait.sprint : Math.min(gait.sprint, gait.base + Math.abs(dx) * gait.gain)

  steer(cat, direction * speed, dt, gait.acceleration)
}

function approachToy(world: World, cat: Cat, toy: Toy, dt: number): void {
  cat.toyTime += dt

  if (cat.toyTime > APPROACH_LIMIT) {
    Object.assign(cat, { toyTime: 0, playRest: GIVE_UP_REST })

    return
  }

  const spot = playSpot(world, cat, toy)
  const big = isBigCat(world)
  const hasRoom = !big || isStandable(spot, world.blocked)
  const isLevel = hasRoom && Math.abs(spot.y - cat.y) < SAME_LEVEL

  if (!isLevel && !big && tryLeap(world, cat, spot)) {
    return
  }

  const dx = spot.x - cat.x
  const direction = Math.sign(dx)

  if (Math.abs(dx) < BESIDE || !isWayClear(cat, direction, world.blocked)) {
    brake(cat, dt)

    if (Math.abs(cat.vx) < 5) {
      startPlay(cat, toy, !isLevel)
    }

    return
  }

  turnTo(cat, direction, big)

  const { base, gain, acceleration, sprint } = gaitOf(world)

  steer(cat, direction * Math.min(sprint, base + Math.abs(dx) * gain), dt, acceleration)
}

const isStandable = ({ x, y }: Point, blocked: Blocked) =>
  isFloor(Math.floor(x / TILE), Math.floor(y / TILE), blocked)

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

  if (Math.abs(cat.vx) < 5) {
    startIdle(cat)
  }
}
