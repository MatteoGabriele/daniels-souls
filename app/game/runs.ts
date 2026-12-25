import { isEntering } from './rise'
import { createSaveState, type SaveState } from './state'
import type { World } from './world'

export type RunKind = 'new' | 'speedrun' | 'next'

export function createRun(kind: RunKind, finished: SaveState): SaveState {
  if (kind === 'next') return nextCycle(finished)
  if (kind === 'speedrun') return { ...createSaveState(), speedrun: true, unmaskedAgent: true }
  return createSaveState()
}

function nextCycle(save: SaveState): SaveState {
  return {
    ...createSaveState(),
    cycle: save.cycle + 1,
    souls: save.souls,
    upgrades: { ...save.upgrades },
    hasSword: true,
    heroForm: save.heroForm,
    hasCat: save.hasCat,
    hasMatteo: save.hasMatteo,
    ventOpen: save.hasCat,
    heardSoul: true,
    hasHealed: save.hasHealed,
    heardStash: save.heardStash,
    unmaskedAgent: true,
  }
}

export function tickRunClock(world: World, dt: number): void {
  const { save, hud } = world
  if (!save.speedrun || hud.mode === 'start' || hud.mode === 'end') return
  if (world.unplug !== null || isEntering(world)) return
  save.runTime += dt
}
