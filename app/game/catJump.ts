import { sounds } from './audio/sounds'
import type { Cat, CatMode } from './cat'
import { heavyLanding, pawDust } from './catFx'
import { gaitOf, isBigCat } from './catGait'
import { pounceSpeed, scratch } from './catHunt'
import { findLeap } from './catLeap'
import type { Enemy } from './entities'
import type { Point } from './level'
import { DROP_NUDGE } from './physics'
import type { World } from './world'

type Landing = Extract<CatMode, 'follow' | 'idle'>

const SCRATCH_REST = 1.4
const MISS_REST = 0.5
const SETTLE_TIME = 1.2
const HARD_LANDING = 120
const PLAN_WAIT = 0.15
const LEAP_REACH = 6

export function startJump(world: World, cat: Cat, vx: number, vy: number, then: Landing): void {
  Object.assign(cat, {
    mode: 'leap',
    then,
    crouch: gaitOf(world).crouch,
    leapVx: vx,
    leapVy: vy,
    vx: 0,
    route: null,
  })

  if (vx !== 0) {
    cat.facing = Math.sign(vx)
  }
}

export function tryLeap(world: World, cat: Cat, goal: Point): boolean {
  if (cat.planWait > 0) {
    return false
  }

  cat.planWait = PLAN_WAIT

  const leap = findLeap(cat, goal, LEAP_REACH, world.blocked)

  if (!leap) {
    return false
  }

  startJump(world, cat, leap.vx, leap.vy, 'follow')

  return true
}

export function startPounce(world: World, cat: Cat, prey: Enemy): void {
  const speed = pounceSpeed(world, cat, prey)

  Object.assign(cat, {
    mode: 'pounce',
    then: 'follow',
    crouch: gaitOf(world).pounceCrouch,
    leapVx: speed.x,
    leapVy: speed.y,
    vx: 0,
    struck: false,
    route: null,
    facing: Math.sign(speed.x),
  })
}

export function updateJump(world: World, cat: Cat, dt: number): void {
  if (cat.crouch > 0) {
    cat.vx = 0
    cat.crouch -= dt

    if (cat.crouch <= 0) {
      launch(world, cat)
    }

    return
  }

  if (cat.onGround) {
    land(world, cat)

    return
  }

  cat.vx = cat.leapVx

  if (cat.mode === 'pounce') {
    scratch(world, cat)
  }
}

function launch(world: World, cat: Cat): void {
  cat.vx = cat.leapVx
  cat.vy = cat.leapVy
  cat.onGround = false

  if (cat.leapVy === 0) {
    cat.y += DROP_NUDGE
  }

  if (cat.mode === 'pounce') {
    if (isBigCat(world)) {
      sounds.battlePounce()
    } else {
      sounds.catHop()
    }
  }

  pawDust(world, cat.x, cat.y)
}

function land(world: World, cat: Cat): void {
  if (cat.mode === 'pounce') {
    cat.cooldown = cat.struck ? SCRATCH_REST : MISS_REST
  }

  const carry = cat.then === 'follow' ? cat.leapVx * gaitOf(world).carry : 0

  Object.assign(cat, { mode: cat.then, vx: carry, landTime: gaitOf(world).landTime })

  if (isBigCat(world) && Math.abs(cat.leapVy) > HARD_LANDING) {
    heavyLanding(world, cat.x, cat.y)
  } else {
    pawDust(world, cat.x, cat.y)
  }

  if (cat.then === 'idle') {
    Object.assign(cat, { activity: 'sit', activityTime: SETTLE_TIME })
  }
}
