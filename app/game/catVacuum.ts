import { sounds } from './audio/sounds'
import type { Cat } from './cat'
import { pawDust } from './catFx'
import { gaitOf, isBigCat } from './catGait'
import { startJump, tryLeap } from './catJump'
import { brake, isWayClear, steer } from './catMotion'
import { GRAVITY } from './constants'
import { zoneAt } from './level'
import { VACUUM_FLOOR, VACUUM_HEIGHT } from './vacuum'
import type { World } from './world'

const SIGHT = 120
const DANIEL_NEAR = 90
const DANIEL_GONE = 120
const APPROACH_LIMIT = 5
const GIVE_UP_REST = 6
const SAME_LEVEL = 4
const HOP_FROM = 20
const HOP_SPEED = 155
const HOP_TIME = (HOP_SPEED * 2) / GRAVITY
const BOARD_WIDTH = 6
const CENTER_RATE = 10
const HOP_OFF = { x: 90, y: 140 }
const BUTTON_RING = 880

const danielDistance = ({ player, vacuum }: World) => Math.abs(player.x - vacuum.x)

export function wantsVacuum(world: World, cat: Cat): boolean {
  const { player, vacuum } = world

  if (isBigCat(world) || cat.vacuumRest > 0 || zoneAt(player.x) !== zoneAt(vacuum.x)) {
    return false
  }

  return danielDistance(world) < DANIEL_NEAR && Math.abs(cat.x - vacuum.x) < SIGHT
}

export function approachVacuum(world: World, cat: Cat, dt: number): void {
  cat.vacuumTime += dt

  if (cat.vacuumTime > APPROACH_LIMIT) {
    Object.assign(cat, { vacuumTime: 0, vacuumRest: GIVE_UP_REST })

    return
  }

  const dx = world.vacuum.x - cat.x
  const direction = Math.sign(dx) || cat.facing
  const isLevel = Math.abs(cat.y - VACUUM_FLOOR) < SAME_LEVEL

  if (isLevel && Math.abs(dx) < HOP_FROM) {
    startJump(world, cat, dx / HOP_TIME, -HOP_SPEED, 'follow')

    return
  }

  if (!isLevel && tryLeap(world, cat, { x: world.vacuum.x, y: VACUUM_FLOOR })) {
    return
  }

  if (!isWayClear(cat, direction, world.blocked)) {
    brake(cat, dt)

    return
  }

  const { base, gain, sprint, acceleration } = gaitOf(world)

  cat.facing = direction
  steer(cat, direction * Math.min(sprint, base + Math.abs(dx) * gain), dt, acceleration)
}

export function landsOnVacuum(world: World, cat: Cat): boolean {
  if (cat.mode !== 'leap' || cat.crouch > 0 || cat.vy < 0 || !wantsVacuum(world, cat)) {
    return false
  }

  const height = VACUUM_FLOOR - cat.y

  return Math.abs(cat.x - world.vacuum.x) < BOARD_WIDTH && height >= 0 && height <= VACUUM_HEIGHT
}

export function boardVacuum(world: World, cat: Cat): void {
  Object.assign(cat, {
    mode: 'spin',
    y: VACUUM_FLOOR - VACUUM_HEIGHT,
    vx: 0,
    vy: 0,
    onGround: true,
    vacuumTime: 0,
    stuckTime: 0,
    apartTime: 0,
  })

  world.vacuum.turn = cat.facing > 0 ? 0 : 0.5
  sounds.pawTap(BUTTON_RING)
}

export function updateSpin(world: World, cat: Cat, dt: number): void {
  cat.x += (world.vacuum.x - cat.x) * Math.min(1, dt * CENTER_RATE)

  if (danielDistance(world) > DANIEL_GONE) {
    hopOff(world, cat)
  }
}

function hopOff(world: World, cat: Cat): void {
  const direction = Math.sign(world.player.x - cat.x) || 1

  Object.assign(cat, {
    mode: 'leap',
    then: 'follow',
    facing: direction,
    onGround: false,
    leapVx: direction * HOP_OFF.x,
    vx: direction * HOP_OFF.x,
    leapVy: -HOP_OFF.y,
    vy: -HOP_OFF.y,
  })

  sounds.catHop()
  pawDust(world, cat.x, cat.y)
}
