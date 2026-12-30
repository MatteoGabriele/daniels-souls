import { randomBetween } from '#engine/math'
import { sounds } from './audio/sounds'
import type { Cat, CatActivity } from './cat'
import { gaitOf, isBigCat } from './catGait'
import { findSoul } from './catFetch'
import { findPrey } from './catHunt'
import { findToy } from './catToys'
import { startJump } from './catJump'
import { wantsPlush } from './crabPlush'
import { wantsVacuum } from './catVacuum'
import { findLeap } from './catLeap'
import { TILE } from './constants'
import { isWayClear, steer } from './catMotion'
import type { World } from './world'

const FAR_BELOW = 40
const ABOVE = TILE + 4
const STROLL_RANGE = 32
const EXPLORE_RANGE = 48
const EXPLORE_REACH = 4
const MEOW_CHANCE = 0.3
const LOAF_AFTER = 4

export function startIdle(cat: Cat): void {
  Object.assign(cat, { mode: 'idle', vx: 0, idleTime: 0, reaction: randomBetween(0.15, 0.5) })
  setActivity(cat, 'sit', randomBetween(0.8, 1.8))
}

export function wakeFromRest(world: World, cat: Cat): void {
  Object.assign(cat, { mode: 'idle', idleTime: 0, reaction: 0 })
  stretch(world, cat)
}

export function updateIdle(world: World, cat: Cat, dt: number): void {
  cat.idleTime += dt
  cat.activityTime -= dt

  if (cat.activity !== 'stroll' && cat.onGround) {
    cat.vx = 0
  }

  if (
    wantsVacuum(world, cat) ||
    wantsPlush(world, cat) ||
    findPrey(world, cat) ||
    findSoul(world, cat) ||
    findToy(world, cat)
  ) {
    cat.mode = 'follow'

    return
  }

  if (cat.activity === 'stretch') {
    if (cat.activityTime <= 0) {
      setActivity(cat, 'sit', randomBetween(0.3, 0.8))
    }

    return
  }

  if (wantsToFollow(world, cat)) {
    cat.reaction -= dt

    if (cat.reaction <= 0) {
      leave(world, cat)
    }

    return
  }

  cat.reaction = randomBetween(0.15, 0.5)

  if (cat.activity === 'stroll') {
    stroll(world, cat, dt)
  }

  if (cat.activityTime <= 0) {
    pickActivity(world, cat)
  }
}

function wantsToFollow(world: World, cat: Cat): boolean {
  const player = world.player
  const reach = cat.activity === 'loaf' ? gaitOf(world).lazyReach : gaitOf(world).followReach

  if (Math.abs(player.x - cat.x) > reach) {
    return true
  }

  if (!player.onGround) {
    return false
  }

  return player.y < cat.y - ABOVE || player.y > cat.y + FAR_BELOW
}

function leave(world: World, cat: Cat): void {
  if (cat.activity === 'loaf') {
    stretch(world, cat)

    return
  }

  Object.assign(cat, { mode: 'follow', heel: randomBetween(10, 24) })
}

function stretch(world: World, cat: Cat): void {
  setActivity(cat, 'stretch', 0.7)

  if (Math.random() >= MEOW_CHANCE) {
    return
  }

  if (isBigCat(world)) {
    sounds.battleGrowl()
  } else {
    sounds.catMeow()
  }
}

function setActivity(cat: Cat, activity: CatActivity, time: number): void {
  cat.activity = activity
  cat.activityTime = time
}

function pickActivity(world: World, cat: Cat): void {
  const roll = Math.random()

  if (roll < 0.25 && cat.idleTime > LOAF_AFTER) {
    setActivity(cat, 'loaf', randomBetween(4, 8))
  } else if (roll < 0.45) {
    setActivity(cat, 'groom', randomBetween(2, 3.5))
  } else if (roll < 0.58) {
    look(cat)
  } else if (roll < 0.72) {
    startStroll(world, cat)
  } else if (roll < 0.88 && explore(world, cat)) {
    return
  } else {
    setActivity(cat, 'sit', randomBetween(1.5, 3))
  }
}

function look(cat: Cat): void {
  cat.facing = -cat.facing
  setActivity(cat, 'sit', randomBetween(0.8, 1.6))
}

function startStroll(world: World, cat: Cat): void {
  cat.strollX = world.player.x + randomBetween(-STROLL_RANGE, STROLL_RANGE)
  setActivity(cat, 'stroll', 3)
}

function stroll(world: World, cat: Cat, dt: number): void {
  const dx = cat.strollX - cat.x
  const direction = Math.sign(dx)

  if (Math.abs(dx) < 3 || !isWayClear(cat, direction, world.blocked)) {
    cat.vx = 0
    setActivity(cat, 'sit', randomBetween(1, 2))

    return
  }

  cat.facing = direction
  steer(cat, direction * gaitOf(world).stroll, dt)
}

function explore(world: World, cat: Cat): boolean {
  const player = world.player

  const goal = {
    x: player.x + randomBetween(-EXPLORE_RANGE, EXPLORE_RANGE),
    y: Math.random() < 0.6 ? cat.y - 40 : player.y,
  }

  const leap = findLeap(cat, goal, EXPLORE_REACH, world.blocked)

  if (!leap || Math.abs(leap.x - player.x) > EXPLORE_RANGE) {
    return false
  }

  startJump(world, cat, leap.vx, leap.vy, 'idle')

  return true
}
