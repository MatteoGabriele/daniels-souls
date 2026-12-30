import { sounds } from './audio/sounds'
import type { Cat, CatMode } from './cat'
import { gaitOf, isBigCat } from './catGait'
import { brake, steer } from './catMotion'
import { createTankGlass, isInCrabHall, isTankEmpty, releaseCrab, type TapScene } from './crabTank'
import { crabPerch, crabTank, loftHatch, type Point } from './level'
import { stopDaniel } from './matteoSneak'
import { say, type World } from './world'

const TAP_TIMES = [2, 2.3, 3.6, 3.9, 5.1, 5.35, 6.4, 6.6, 6.8]
const RISE_AT = 1.4
const LEAP_AT = 7.7
const PAW_BACK_TIME = 0.13
const SPOT = { cat: -9, bigCat: -20 }
const PAW_HEIGHT = { cat: 13, bigCat: 24 }
const ARRIVE = 2
const APPROACH_LIMIT = 3
const GLASS_RING = 1240
const STARTLE = { x: 90, y: 180 }
const LINES: Record<number, string> = { 1: 'Patak, no.', 5: 'Patak. Please.' }
const READY_MODES = new Set<CatMode>(['follow', 'idle', 'play'])

export const TAPS = TAP_TIMES.length

export const isTapScene = ({ tankGlass, save }: World) => tankGlass.scene !== null && !save.speedrun

export const tapSpot = (world: World): Point => {
  const pawHeight = isBigCat(world) ? PAW_HEIGHT.bigCat : PAW_HEIGHT.cat

  return {
    x: crabPerch.x - 4,
    y: loftHatch.y - pawHeight,
  }
}

export const isOnHindLegs = (scene: TapScene) => scene.phase === 'tap' && scene.time > RISE_AT

export const isPawBack = ({ time }: TapScene) =>
  TAP_TIMES.some((at) => time < at && time > at - PAW_BACK_TIME)

export function updateTapTrigger(world: World): void {
  const { cat, player, tankGlass } = world

  if (
    !cat ||
    tankGlass.scene ||
    isTankEmpty(world) ||
    !player.onGround ||
    !READY_MODES.has(cat.mode)
  ) {
    return
  }

  if (player.x < crabTank.right || !isInCrabHall(world)) {
    return
  }

  stopDaniel(world)
  tankGlass.scene = { phase: 'approach', time: 0 }
  Object.assign(cat, { mode: 'tap', play: null })
}

export function updateTap(world: World, cat: Cat, dt: number): void {
  const { scene } = world.tankGlass

  if (!scene || !isInCrabHall(world)) {
    world.tankGlass = createTankGlass()
    cat.mode = 'follow'

    return
  }

  const before = scene.time

  scene.time += dt

  if (scene.phase === 'approach') {
    approachGlass(world, cat, scene, dt)

    return
  }

  cat.vx = 0

  const isTapping = TAP_TIMES.some((at) => before < at && scene.time >= at)

  if (isTapping) {
    tap(world)
  }

  if (scene.time >= LEAP_AT) {
    finish(world, cat)
  }
}

function approachGlass(world: World, cat: Cat, scene: TapScene, dt: number): void {
  const distance = isBigCat(world) ? SPOT.bigCat : SPOT.cat
  const x = crabPerch.x + distance
  const dx = x - cat.x

  if (Math.abs(dx) > ARRIVE && scene.time < APPROACH_LIMIT) {
    const { base, gain, sprint, acceleration } = gaitOf(world)

    cat.facing = Math.sign(dx)

    if (cat.onGround) {
      steer(cat, cat.facing * Math.min(sprint, base + Math.abs(dx) * gain), dt, acceleration)
    }

    return
  }

  brake(cat, dt)
  Object.assign(cat, { x, vx: 0, facing: 1 })
  Object.assign(scene, { phase: 'tap', time: 0 })
  world.player.facing = Math.sign(crabPerch.x - world.player.x) || 1
}

function tap(world: World): void {
  const { tankGlass } = world

  tankGlass.taps++
  tankGlass.joltAt = world.clock

  if (isBigCat(world)) {
    sounds.headButt(GLASS_RING)
  } else {
    sounds.pawTap(GLASS_RING)
  }

  if (tankGlass.taps > TAPS / 2) {
    sounds.clawSnap()
  }

  const line = LINES[tankGlass.taps]

  if (line && !world.save.speedrun) {
    say(world, line)
  }
}

function finish(world: World, cat: Cat): void {
  world.tankGlass.scene = null
  releaseCrab(world)

  const away = Math.sign(world.player.x - cat.x) || 1

  Object.assign(cat, {
    mode: 'leap',
    then: 'follow',
    facing: away,
    leapVx: away * STARTLE.x,
    vx: away * STARTLE.x,
    vy: -STARTLE.y,
    onGround: false,
  })

  sounds.catHop()
}
