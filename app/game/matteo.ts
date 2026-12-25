import { STAND_STILL, walkTowards } from './approach'
import { sounds } from './audio/sounds'
import type { HeldActions } from './input'
import { matteoBush, type Point } from './level'
import { EXPLANATION, GREETING } from './matteoLines'
import { arrivesAt, reaches, SNEAK_TIME, sneakSpot, stopDaniel, talkSpot } from './matteoSneak'
import { startMonologue } from './monologue'
import type { SaveState } from './state'
import type { World } from './world'

type MatteoPhase = 'wait' | 'approach' | 'sneakOut' | 'greet' | 'give' | 'explain' | 'sneakBack' | 'inside'

export interface Matteo {
  phase: MatteoPhase
  time: number
  rustleRest: number
}

export const GIVE_TIME = 1.7
export const HANDOVER_TIME = 0.6
const SNEAK_SIDE = -24
const RUSTLE = { range: 120, height: 60, time: 0.5, every: 1.6 }

export const createMatteo = (save: SaveState): Matteo => ({ phase: save.hasScanner || save.unmaskedAgent ? 'inside' : 'wait', time: 0, rustleRest: 0 })

export const isMeetingMatteo = ({ matteo }: World) => matteo.phase !== 'wait' && matteo.phase !== 'inside'

export const isHoldingScanner = ({ matteo }: World) => matteo.phase === 'explain' || (matteo.phase === 'give' && matteo.time >= HANDOVER_TIME)

export const isRustling = ({ matteo }: World) =>
  matteo.phase === 'wait' ? matteo.rustleRest > RUSTLE.every - RUSTLE.time : (matteo.phase === 'sneakOut' || matteo.phase === 'sneakBack') && matteo.time < SNEAK_TIME

export function matteoSpot({ matteo }: World): Point | null {
  const { phase, time } = matteo
  if (phase === 'wait' || phase === 'approach' || phase === 'inside') return null
  return sneakSpot(matteoBush, SNEAK_SIDE, phase, time)
}

export function meetingInput({ matteo, player }: World): HeldActions {
  return matteo.phase === 'approach' ? walkTowards(player, talkSpot(matteoBush)) : STAND_STILL
}

export function updateMatteo(world: World, dt: number): void {
  const { matteo } = world
  matteo.time += dt
  if (matteo.phase === 'wait') waitForDaniel(world, dt)
  else if (matteo.phase === 'approach') approach(world)
  else if (matteo.phase === 'sneakOut' && matteo.time >= SNEAK_TIME) greet(world)
  else if (matteo.phase === 'give') give(world, dt)
  else if (matteo.phase === 'sneakBack' && matteo.time >= SNEAK_TIME) hide(world)
}

function enter({ matteo }: World, phase: MatteoPhase): void {
  Object.assign(matteo, { phase, time: 0 })
}

function waitForDaniel(world: World, dt: number): void {
  const { matteo, player } = world
  matteo.rustleRest -= dt
  const isNear = Math.abs(player.x - matteoBush.x) < RUSTLE.range && Math.abs(player.y - matteoBush.y) <= RUSTLE.height
  if (isNear && matteo.rustleRest <= 0) {
    matteo.rustleRest = RUSTLE.every
    sounds.rustle()
  }
  if (!reaches(world, matteoBush)) return
  stopDaniel(world)
  enter(world, 'approach')
}

function approach(world: World): void {
  if (!arrivesAt(world, matteoBush, world.matteo.time)) return
  enter(world, 'sneakOut')
  sounds.rustle()
}

function greet(world: World): void {
  enter(world, 'greet')
  startMonologue(world, GREETING, () => enter(world, 'give'))
}

function give(world: World, dt: number): void {
  const { matteo, save } = world
  if (matteo.time >= HANDOVER_TIME && matteo.time - dt < HANDOVER_TIME) {
    save.hasScanner = true
    sounds.getItem()
  }
  if (matteo.time < GIVE_TIME) return
  enter(world, 'explain')
  startMonologue(world, EXPLANATION, () => {
    enter(world, 'sneakBack')
    sounds.rustle()
  })
}

function hide(world: World): void {
  enter(world, 'inside')
}
