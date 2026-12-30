import { sounds } from './audio/sounds'
import type { Cat } from './cat'
import { pawDust } from './catFx'
import { gaitOf, isBigCat } from './catGait'
import { findPrey } from './catHunt'
import { startJump } from './catJump'
import { leapTo } from './catLeap'
import { brake, isWayClear, steer, turnTo } from './catMotion'
import { findRoute } from './catRoute'
import { TILE } from './constants'
import type { Essence } from './entities'
import { burst, type World } from './world'

const FETCH_RANGE = 120
const FETCH_HEIGHT = 7 * TILE
const TOUCH_WIDTH = 7
const TOUCH_HEIGHT = 12
const FETCH_LIMIT = 3
const GIVE_UP_REST = 5
const TAKEOFF_WIDTH = 4
const FLY_SPEED = 190
const FLY_GAIN = 6
const FUR = '#f2f0ea'

const isDropped = (essence: Essence) =>
  essence.onGround && !essence.fetched && essence.cacheKey === null

export function findSoul(world: World, cat: Cat): Essence | undefined {
  const player = world.player
  let best: Essence | undefined

  for (const essence of world.essences) {
    if (!isDropped(essence) || cat.skippedSouls.includes(essence)) {
      continue
    }

    if (
      Math.abs(essence.x - player.x) > FETCH_RANGE ||
      Math.abs(essence.y - cat.y) > FETCH_HEIGHT
    ) {
      continue
    }

    if (!best || Math.abs(essence.x - cat.x) < Math.abs(best.x - cat.x)) {
      best = essence
    }
  }

  return best
}

export function updateFetch(world: World, cat: Cat, dt: number): void {
  cat.fetchRest -= dt

  if (cat.fetchRest <= 0 && cat.skippedSouls.length > 0) {
    cat.skippedSouls = []
  }

  const soul = findPrey(world, cat) ? undefined : findSoul(world, cat)

  cat.fetchTime = soul ? cat.fetchTime + dt : 0

  if (soul && cat.fetchTime > FETCH_LIMIT) {
    skipSoul(cat, soul)
  }

  for (const essence of world.essences) {
    if (
      isDropped(essence) &&
      Math.abs(essence.x - cat.x) < TOUCH_WIDTH &&
      Math.abs(essence.y - cat.y) < TOUCH_HEIGHT
    ) {
      bat(world, cat, essence)
    }
  }
}

function skipSoul(cat: Cat, soul: Essence): void {
  cat.skippedSouls.push(soul)
  Object.assign(cat, { fetchTime: 0, fetchRest: GIVE_UP_REST, route: null })
}

export function approachSoul(world: World, cat: Cat, soul: Essence, dt: number): void {
  if (cat.route?.goal !== soul) {
    cat.route = findRoute(cat, soul, world.blocked) ?? null
  }

  const route = cat.route

  if (!route) {
    skipSoul(cat, soul)

    return
  }

  const dx = route.takeoff.x - cat.x

  const isAtTakeoff = Math.abs(dx) < TAKEOFF_WIDTH

  if (route.landing && isAtTakeoff) {
    const leap = leapTo(cat, route.landing, world.blocked)

    if (leap) {
      startJump(world, cat, leap.vx, leap.vy, 'follow')

      return
    }
  }

  const direction = Math.sign(dx)

  if (Math.abs(dx) < 1 || !isWayClear(cat, direction, world.blocked)) {
    brake(cat, dt)
    cat.route = null

    return
  }

  const { sprint, acceleration } = gaitOf(world)

  turnTo(cat, direction, isBigCat(world))
  steer(cat, direction * sprint, dt, acceleration)
}

function bat(world: World, cat: Cat, essence: Essence): void {
  essence.fetched = true
  essence.onGround = false
  cat.fetchTime = 0
  cat.facing = Math.sign(world.player.x - cat.x) || cat.facing
  sounds.catHop()
  pawDust(world, cat.x, cat.y)
  burst(world, essence.x, essence.y - 4, FUR, 3, 30)
}

export function flyToPlayer(world: World, essence: Essence, dt: number): void {
  const player = world.player
  const dx = player.x - essence.x
  const dy = player.y - 12 - essence.y
  const distance = Math.hypot(dx, dy) || 1
  const step = Math.min(distance, (FLY_SPEED + distance * FLY_GAIN) * dt)

  essence.x += (dx / distance) * step
  essence.y += (dy / distance) * step
}
