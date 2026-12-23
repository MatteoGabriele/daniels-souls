import { sounds } from './audio/sounds'
import type { Cat, CatMode } from './cat'
import { pawDust } from './catFx'
import { POUNCE, scratch } from './catHunt'
import type { World } from './world'

type Landing = Extract<CatMode, 'follow' | 'idle'>

const CROUCH_TIME = 0.08
const POUNCE_CROUCH = 0.06
const LAND_TIME = 0.08
const SCRATCH_REST = 1.4
const MISS_REST = 0.5
const SETTLE_TIME = 1.2
const CARRY = 0.4

export function startJump(cat: Cat, vx: number, vy: number, then: Landing): void {
  Object.assign(cat, { mode: 'leap', then, crouch: CROUCH_TIME, leapVx: vx, leapVy: vy, vx: 0 })
  if (vx !== 0) cat.facing = Math.sign(vx)
}

export function startPounce(cat: Cat, direction: number): void {
  Object.assign(cat, { mode: 'pounce', then: 'follow', crouch: POUNCE_CROUCH, leapVx: direction * POUNCE.x, leapVy: -POUNCE.y, vx: 0, struck: false, facing: direction })
}

export function updateJump(world: World, cat: Cat, dt: number): void {
  if (cat.crouch > 0) {
    cat.vx = 0
    cat.crouch -= dt
    if (cat.crouch <= 0) launch(world, cat)
    return
  }
  if (cat.onGround) {
    land(world, cat)
    return
  }
  cat.vx = cat.leapVx
  if (cat.mode === 'pounce') scratch(world, cat)
}

function launch(world: World, cat: Cat): void {
  cat.vx = cat.leapVx
  cat.vy = cat.leapVy
  cat.onGround = false
  if (cat.mode === 'pounce') sounds.catHop()
  pawDust(world, cat.x, cat.y)
}

function land(world: World, cat: Cat): void {
  if (cat.mode === 'pounce') cat.cooldown = cat.struck ? SCRATCH_REST : MISS_REST
  const carry = cat.then === 'follow' ? cat.leapVx * CARRY : 0
  Object.assign(cat, { mode: cat.then, vx: carry, landTime: LAND_TIME })
  pawDust(world, cat.x, cat.y)
  if (cat.then === 'idle') Object.assign(cat, { activity: 'sit', activityTime: SETTLE_TIME })
}
