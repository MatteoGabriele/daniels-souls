import { STAND_STILL, walkTowards } from './approach'
import { sounds } from './audio/sounds'
import type { HeldActions } from './input'
import { matteoBush } from './level'
import { EXPLANATION, GREETING } from './matteoLines'
import {
  arrivesAt,
  reaches,
  sneakProgress,
  stopDaniel,
  talkSpot,
  type Hideout,
  type Stance,
} from './matteoSneak'
import { startMonologue } from './monologue'
import type { SaveState } from './state'
import { burst, showToast, type World } from './world'

type MatteoPhase =
  | 'wait'
  | 'approach'
  | 'sneakOut'
  | 'greet'
  | 'give'
  | 'explain'
  | 'sneakBack'
  | 'inside'

export interface Matteo {
  phase: MatteoPhase
  time: number
  rustleRest: number
}

const GIVE_TIME = 1.4
const SCANNER_TEXT = 'Scanner. Knows who is human.'
const GOLD = '#ffe27a'
const SNEAK = { outTime: 2.4, backTime: 1.7, walkUntil: 0.84, from: 6, to: -33 }
const HIDEOUT: Hideout = { ...matteoBush, talkDistance: 64 }
const RUSTLE = { range: 120, height: 60, time: 0.5, every: 1.6, sneakUntil: 0.3 }

export const createMatteo = (save: SaveState): Matteo => {
  const isAtHome = save.hasScanner || save.unmaskedAgent
  const phase = isAtHome ? 'inside' : 'wait'

  return {
    phase,
    time: 0,
    rustleRest: 0,
  }
}

export const isMeetingMatteo = ({ matteo }: World) =>
  matteo.phase !== 'wait' && matteo.phase !== 'inside'

export const isRustling = ({ matteo }: World) => {
  if (matteo.phase === 'wait') {
    return matteo.rustleRest > RUSTLE.every - RUSTLE.time
  }

  return wayOut(matteo) < RUSTLE.sneakUntil
}

const wayOut = ({ phase, time }: Matteo) => {
  const sneakTime = phase === 'sneakOut' ? SNEAK.outTime : SNEAK.backTime

  return sneakProgress(phase, time, sneakTime)
}

export function matteoStance({ matteo }: World): Stance | null {
  const { phase } = matteo

  if (phase === 'wait' || phase === 'approach' || phase === 'inside') {
    return null
  }

  const out = wayOut(matteo)
  const way = Math.min(1, out / SNEAK.walkUntil)
  const walked = (SNEAK.from - SNEAK.to) * way
  const crouch = Math.min(1, (1 - out) / (1 - SNEAK.walkUntil))

  const isSneaking = way > 0 && way < 1
  const shownWalk = isSneaking ? walked : null

  return {
    x: matteoBush.x + SNEAK.from - walked,
    y: matteoBush.y,
    crouch,
    walked: shownWalk,
  }
}

export function meetingInput({ matteo, player }: World): HeldActions {
  return matteo.phase === 'approach' ? walkTowards(player, talkSpot(HIDEOUT)) : STAND_STILL
}

export function updateMatteo(world: World, dt: number): void {
  const { matteo } = world

  matteo.time += dt

  if (matteo.phase === 'wait') {
    waitForDaniel(world, dt)
  } else if (matteo.phase === 'approach') {
    approach(world)
  } else if (matteo.phase === 'sneakOut' && matteo.time >= SNEAK.outTime) {
    greet(world)
  } else if (matteo.phase === 'give' && matteo.time >= GIVE_TIME) {
    explain(world)
  } else if (matteo.phase === 'sneakBack' && matteo.time >= SNEAK.backTime) {
    hide(world)
  }
}

function enter({ matteo }: World, phase: MatteoPhase): void {
  Object.assign(matteo, { phase, time: 0 })
}

function waitForDaniel(world: World, dt: number): void {
  const { matteo, player } = world

  matteo.rustleRest -= dt

  const isNear =
    Math.abs(player.x - matteoBush.x) < RUSTLE.range &&
    Math.abs(player.y - matteoBush.y) <= RUSTLE.height

  if (isNear && matteo.rustleRest <= 0) {
    matteo.rustleRest = RUSTLE.every
    sounds.rustle()
  }

  if (!reaches(world, HIDEOUT)) {
    return
  }

  stopDaniel(world)
  enter(world, 'approach')
}

function approach(world: World): void {
  if (!arrivesAt(world, HIDEOUT, world.matteo.time)) {
    return
  }

  enter(world, 'sneakOut')
  sounds.rustle()
}

function greet(world: World): void {
  enter(world, 'greet')
  startMonologue(world, GREETING, () => giveScanner(world))
}

function giveScanner(world: World): void {
  enter(world, 'give')
  world.save.hasScanner = true
  sounds.relic()
  burst(world, world.player.x, world.player.y - 12, GOLD, 24, 80)
  showToast(world, SCANNER_TEXT)
}

function explain(world: World): void {
  enter(world, 'explain')

  startMonologue(world, EXPLANATION, () => {
    enter(world, 'sneakBack')
    sounds.rustle()
  })
}

function hide(world: World): void {
  enter(world, 'inside')
}
