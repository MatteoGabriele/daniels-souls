import { queueHymn } from './audio/music'
import { sounds } from './audio/sounds'
import { BOOT_TIME } from './agent'
import { updateEnemy } from './enemies'
import { createAgent, type Enemy } from './entities'
import { floorY, type Point } from './level'
import { startMonologue, type Line } from './monologue'
import { TILE } from './constants'
import { hasArrived, STAND_STILL, walkTowards } from './approach'
import type { HeldActions } from './input'
import type { SaveState } from './state'
import type { World } from './world'
import { viewport } from './viewport'

export const DISGUISE_COL = 84
export const SCAN_TIME = 2.4
export const DETECT_TIME = 1.6

export type DisguisePhase = 'wait' | 'approach' | 'talk' | 'scan' | 'ambush'

export interface Disguise extends Point {
  facing: number
  phase: DisguisePhase
  time: number
  agent: Enemy | null
}

const TALK_RANGE = 30
const PASS_RANGE = 90
const NOTICE_RANGE = 110
const TALK_SPOT = 20
const APPROACH_TIMEOUT = 3
const SHOT_CENTER = 27

const student = (text: string): Line => ({ speaker: 'Student', text })
const daniel = (text: string): Line => ({ speaker: 'Daniel', text })

const SMALL_TALK: Line[] = [
  student('Daniel, from the Nuxt team?'),
  daniel("That's me. Still coding?"),
  student('Yes, did you see my PR?'),
  daniel('The 4,000-line one?'),
  student('Yeah, haha. Small refactor.'),
  daniel('It deletes all the tests.'),
  student('Great catch — Daniel. Thank you for the nudge.'),
  daniel('...Hold on.'),
]

export function createDisguise(save: SaveState): Disguise | null {
  if (save.unmaskedAgent) {
    return null
  }

  return {
    x: DISGUISE_COL * TILE + 8,
    y: floorY(DISGUISE_COL),
    facing: -1,
    phase: 'wait',
    time: 0,
    agent: null,
  }
}

export const isScanning = (world: World) => world.disguise?.phase === 'scan'

export const isAmbushed = (world: World) => world.disguise?.phase === 'ambush'

export const isHoldingDaniel = (world: World) =>
  world.disguise?.phase === 'approach' || isScanning(world) || isAmbushed(world)

export function disguiseShot({ disguise }: World): number | null {
  if (disguise && disguise.phase !== 'wait') {
    return disguise.x + SHOT_CENTER - viewport.width / 2
  }

  return null
}

const talkSpot = (disguise: Disguise) => disguise.x - TALK_SPOT

export function approachInput(world: World): HeldActions {
  const disguise = world.disguise

  if (disguise?.phase === 'approach') {
    return walkTowards(world.player, talkSpot(disguise))
  }

  return STAND_STILL
}

export function updateDisguise(world: World, dt: number): void {
  const disguise = world.disguise

  if (!disguise) {
    return
  }

  disguise.time += dt

  if (disguise.phase === 'wait') {
    waitForDaniel(world, disguise)
  } else if (disguise.phase === 'approach') {
    approach(world, disguise)
  } else if (disguise.phase === 'scan') {
    scan(world, disguise, dt)
  } else if (disguise.agent && disguise.phase === 'ambush') {
    ambush(world, disguise.agent, dt)
  }
}

function ambush(world: World, agent: Enemy, dt: number): void {
  updateEnemy(world, agent, dt)

  if (agent.struckPlayer) {
    world.disguise = null
  }
}

function waitForDaniel(world: World, disguise: Disguise): void {
  const player = world.player
  const dx = player.x - disguise.x

  if (Math.abs(player.y - disguise.y) > 60) {
    return
  }

  if (Math.abs(dx) < NOTICE_RANGE) {
    disguise.facing = Math.sign(dx) || disguise.facing
  }

  if (dx < -TALK_RANGE || dx > PASS_RANGE) {
    return
  }

  player.attack = null
  player.dashTime = 0
  player.trail = []
  disguise.phase = 'approach'
  disguise.time = 0
}

function approach(world: World, disguise: Disguise): void {
  const player = world.player

  disguise.facing = Math.sign(player.x - disguise.x) || disguise.facing

  const arrived = hasArrived(player, talkSpot(disguise))

  if (!arrived && disguise.time < APPROACH_TIMEOUT) {
    return
  }

  player.x = talkSpot(disguise)
  player.vx = 0
  player.facing = 1
  disguise.facing = -1
  disguise.phase = 'talk'
  startMonologue(world, SMALL_TALK, startScan)
}

function startScan(world: World): void {
  const disguise = world.disguise

  if (!disguise) {
    return
  }

  disguise.phase = 'scan'
  disguise.time = 0
  sounds.scan()
}

function scan(world: World, disguise: Disguise, dt: number): void {
  if (disguise.time - dt < DETECT_TIME && disguise.time >= DETECT_TIME) {
    sounds.aiDetected()
    world.shake = Math.max(world.shake, 1.5)
    queueHymn()
  }

  if (disguise.time < SCAN_TIME) {
    return
  }

  const agent = createAgent({ col: DISGUISE_COL, model: 'autocompleter' }, world.save.cycle)

  agent.x = disguise.x
  agent.facing = disguise.facing
  agent.state = 'rise'
  agent.timer = BOOT_TIME
  world.enemies.push(agent)
  disguise.agent = agent
  world.save.unmaskedAgent = true
  world.shake = Math.max(world.shake, 2)
  disguise.phase = 'ambush'
  disguise.time = 0
  sounds.agentBoot()
}
