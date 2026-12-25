import { STAND_STILL, walkTowards } from './approach'
import { sounds } from './audio/sounds'
import type { HeldActions } from './input'
import { warningCan, type Point } from './level'
import { WARNING } from './matteoLines'
import { arrivesAt, reaches, sneakProgress, SNEAK_TIME, stopDaniel, talkSpot } from './matteoSneak'
import { startMonologue } from './monologue'
import type { SaveState } from './state'
import type { World } from './world'

type WarningPhase = 'wait' | 'approach' | 'sneakOut' | 'warn' | 'sneakBack' | 'gone'

export interface MatteoWarning {
  phase: WarningPhase
  time: number
}

const RISE = { crouch: 6, height: 12, peek: 0.35, peekUntil: 0.6 }

const isOver = ({ heardWarning, bossDefeated, speedrun, cycle }: SaveState) => heardWarning || bossDefeated || speedrun || cycle > 0

export const createWarning = (save: SaveState): MatteoWarning => ({ phase: isOver(save) ? 'gone' : 'wait', time: 0 })

export const isHearingWarning = ({ warning }: World) => warning.phase !== 'wait' && warning.phase !== 'gone'

export function warningSpot({ warning }: World): Point | null {
  const { phase, time } = warning
  if (phase === 'wait' || phase === 'approach' || phase === 'gone') return null
  return { x: warningCan.x, y: warningCan.y + RISE.crouch - RISE.height * riseAmount(sneakProgress(phase, time)) }
}

function riseAmount(out: number): number {
  if (out < RISE.peekUntil) return Math.min(RISE.peek, out * 2)
  return RISE.peek + ((out - RISE.peekUntil) / (1 - RISE.peekUntil)) * (1 - RISE.peek)
}

export function warningInput({ warning, player }: World): HeldActions {
  return warning.phase === 'approach' ? walkTowards(player, talkSpot(warningCan)) : STAND_STILL
}

export function updateWarning(world: World, dt: number): void {
  const { warning } = world
  warning.time += dt
  if (warning.phase === 'wait' && reaches(world, warningCan)) {
    stopDaniel(world)
    enter(world, 'approach')
  } else if (warning.phase === 'approach' && arrivesAt(world, warningCan, warning.time)) {
    enter(world, 'sneakOut')
    sounds.binLidUp()
  } else if (warning.phase === 'sneakOut' && warning.time >= SNEAK_TIME) warn(world)
  else if (warning.phase === 'sneakBack' && warning.time >= SNEAK_TIME) shutLid(world)
}

function enter({ warning }: World, phase: WarningPhase): void {
  Object.assign(warning, { phase, time: 0 })
}

function shutLid(world: World): void {
  enter(world, 'gone')
  sounds.binLidShut()
}

function warn(world: World): void {
  enter(world, 'warn')
  startMonologue(world, WARNING, () => {
    world.save.heardWarning = true
    enter(world, 'sneakBack')
    sounds.binLidUp()
  })
}
