import { STAND_STILL, walkTowards } from './approach'
import { sounds } from './audio/sounds'
import type { HeldActions } from './input'
import { warningCan } from './level'
import { WARNING } from './matteoLines'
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
import type { World } from './world'

type WarningPhase = 'wait' | 'approach' | 'sneakOut' | 'warn' | 'sneakBack' | 'gone'

export interface MatteoWarning {
  phase: WarningPhase
  time: number
}

const HIDEOUT: Hideout = { ...warningCan, talkDistance: 44 }
const DUCK_TIME = 0.6

const isOver = ({ heardWarning, bossDefeated, speedrun, cycle }: SaveState) =>
  heardWarning || bossDefeated || speedrun || cycle > 0

export const createWarning = (save: SaveState): MatteoWarning => ({
  phase: isOver(save) ? 'gone' : 'wait',
  time: 0,
})

export const isHearingWarning = ({ warning }: World) =>
  warning.phase !== 'wait' && warning.phase !== 'gone'

export function warningStance({ warning: { phase, time } }: World): Stance {
  const isDucked = phase === 'wait' || phase === 'approach' || phase === 'gone'

  return {
    ...warningCan,
    crouch: isDucked ? 1 : 1 - sneakProgress(phase, time, DUCK_TIME),
    walked: null,
  }
}

export function warningInput({ warning, player }: World): HeldActions {
  return warning.phase === 'approach' ? walkTowards(player, talkSpot(HIDEOUT)) : STAND_STILL
}

export function updateWarning(world: World, dt: number): void {
  const { warning } = world

  warning.time += dt

  if (warning.phase === 'wait' && reaches(world, HIDEOUT)) {
    stopDaniel(world)
    enter(world, 'approach')
  } else if (warning.phase === 'approach' && arrivesAt(world, HIDEOUT, warning.time)) {
    enter(world, 'sneakOut')
    sounds.canBump()
  } else if (warning.phase === 'sneakOut' && warning.time >= DUCK_TIME) {
    warn(world)
  } else if (warning.phase === 'sneakBack' && warning.time >= DUCK_TIME) {
    enter(world, 'gone')
  }
}

function enter({ warning }: World, phase: WarningPhase): void {
  Object.assign(warning, { phase, time: 0 })
}

function warn(world: World): void {
  enter(world, 'warn')

  startMonologue(world, WARNING, () => {
    world.save.heardWarning = true
    enter(world, 'sneakBack')
    sounds.canBump()
  })
}
