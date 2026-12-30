import { hasArrived, STAND_STILL, walkTowards } from './approach'
import { sounds } from './audio/sounds'
import type { HeldActions } from './input'
import type { Point } from './level'
import { stopDaniel } from './matteoSneak'
import { PIT_FLOOR } from './bundleFight'
import { knock } from './restlessBox'
import { takeRelic } from './relics'
import { hasForcePush } from './state'
import { burst, type World } from './world'

export interface HookScene {
  side: -1 | 1
  box: Point
  time: number | null
}

export interface GlovePose extends Point {
  angle: number
  isFront: boolean
  scale: number
}

export const HOOK = {
  knocks: [0.1, 0.3, 0.46],
  open: 0.62,
  top: 1.35,
  swirl: 1.7,
  hit: 3.5,
  end: 4.8,
}

const STAND_AWAY = 21
const REACH = 16
const RISE = 26
const LID = 10
const KNOCK = 1.6
const CHEST = 11
const ORBIT = { turns: 3.25, radius: 25, tilt: 0.3, lift: 18 }
const CARDBOARD = ['#b89868', '#997850', '#d4b98c', '#a02832']
const SPARKS = ['#ff5a4a', '#ffd070', '#ffffff']

const ease = (share: number) => share * share * (3 - 2 * share)

const shareOf = (time: number, from: number, to: number) =>
  Math.max(0, Math.min(1, (time - from) / (to - from)))

export const isHookBoxOpen = ({ save, hookScene }: World) =>
  hasForcePush(save) || (hookScene?.time ?? 0) >= HOOK.open

export const hookBoxAt = ({ restlessBox }: World): Point | null =>
  restlessBox && { x: restlessBox.body.x, y: PIT_FLOOR }

export function isNearHookBox(world: World): boolean {
  const { save, player, hookScene } = world
  const box = hookBoxAt(world)

  return (
    box !== null &&
    !hasForcePush(save) &&
    hookScene === null &&
    player.onGround &&
    Math.abs(player.x - box.x) < REACH &&
    Math.abs(player.y - box.y) < 4
  )
}

export function openHookBox(world: World): void {
  const box = hookBoxAt(world)

  if (!box) {
    return
  }

  stopDaniel(world)
  world.hookScene = { side: world.player.x < box.x ? -1 : 1, box, time: null }
}

const standSpot = ({ side, box }: HookScene) => box.x + side * STAND_AWAY

export function hookInput({ player, hookScene }: World): HeldActions {
  return hookScene?.time === null ? walkTowards(player, standSpot(hookScene)) : STAND_STILL
}

export function updateHookBox(world: World, dt: number): void {
  const { hookScene: scene, player } = world

  if (!scene) {
    return
  }

  if (scene.time === null) {
    if (!player.onGround || !hasArrived(player, standSpot(scene))) {
      return
    }

    scene.time = 0
  }

  player.facing = -scene.side

  const before = scene.time
  const time = before + dt

  scene.time = time

  const passed = (mark: number) => before < mark && time >= mark

  const isKnocking = HOOK.knocks.some(passed)

  if (isKnocking) {
    hitFromInside(world)
  }

  if (passed(HOOK.open)) {
    burstOpen(world, scene.box)
  }

  if (passed(HOOK.swirl)) {
    sounds.gloveSwirl(HOOK.hit - HOOK.swirl)
  }

  if (passed(HOOK.hit)) {
    powerUp(world)
  }

  if (time >= HOOK.end) {
    world.hookScene = null
  }
}

function hitFromInside({ restlessBox }: World): void {
  if (restlessBox) {
    knock(restlessBox, KNOCK)
  }

  sounds.boxHit()
}

function burstOpen(world: World, box: Point): void {
  sounds.boxesFall()
  sounds.gloveRise()
  world.shake = Math.max(world.shake, 3)
  CARDBOARD.forEach((color) => burst(world, box.x, box.y - 14, color, 5, 70, 260))
}

function powerUp(world: World): void {
  const { player } = world

  takeRelic(world, 'glove', { x: player.x, y: player.y - 4 })
  sounds.forcePush()
  world.shake = Math.max(world.shake, 6)
  world.freeze = Math.max(world.freeze, 0.1)
  SPARKS.forEach((color) => burst(world, player.x, player.y - CHEST, color, 14, 120))
}

export function gloveAt({ player, hookScene }: World, time: number): GlovePose | null {
  if (!hookScene || time < HOOK.open || time >= HOOK.hit) {
    return null
  }

  if (time < HOOK.swirl) {
    return risingGlove(hookScene.box, time)
  }

  const spot = orbitAt(player, hookScene, time)
  const next = orbitAt(player, hookScene, time + 0.02)

  return {
    ...spot,
    angle: Math.atan2(next.x - spot.x, spot.y - next.y),
    isFront: spot.depth > 0,
    scale: gloveScale(spot.depth, HOOK.hit - time),
  }
}

const gloveScale = (depth: number, left: number) => {
  if (left < 0.12) {
    return 0.35
  }

  if (left < 0.28) {
    return 0.55
  }

  if (left < 0.5 || depth < -0.3) {
    return 0.8
  }

  return 1
}

function risingGlove(box: Point, time: number): GlovePose {
  const share = shareOf(time, HOOK.open, HOOK.top)
  const risen = 1 - (1 - share) ** 3
  const hover = Math.sin(shareOf(time, HOOK.top, HOOK.swirl) * Math.PI) * 2
  const y = box.y - LID - RISE * risen + hover

  return { x: box.x, y, angle: ease(share) * Math.PI * 4, isFront: true, scale: 1 }
}

function orbitAt(player: Point, { side, box }: HookScene, time: number): Point & { depth: number } {
  const share = shareOf(time, HOOK.swirl, HOOK.hit)
  const startTurn = side < 0 ? 0 : Math.PI
  const turn = -side * Math.PI * 2 * ORBIT.turns * share ** 1.35 + startTurn
  const radius = ORBIT.radius * (1 - share ** 2.2)
  const join = ease(Math.min(1, share * 5))
  const depth = Math.sin(turn) * -side
  const lift = ORBIT.lift * (1 - ease(share))

  const orbit = {
    x: player.x + Math.cos(turn) * radius,
    y: player.y - CHEST - lift + depth * radius * ORBIT.tilt,
  }

  const top = { x: box.x, y: box.y - LID - RISE }

  return { x: top.x + (orbit.x - top.x) * join, y: top.y + (orbit.y - top.y) * join, depth }
}
