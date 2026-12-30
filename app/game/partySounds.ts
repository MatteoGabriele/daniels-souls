import { sounds } from './audio/sounds'
import { areaAt, denVent } from './level'
import { looseContact } from './looseContact'
import { MOUSE_RUNS } from './mouseRuns'
import type { World } from './world'

const HEARING = 230
const SIGN_X = denVent.x + 60
const LIT = 0.5
const NOISY_MOUSE = MOUSE_RUNS[1]

export function updatePartySounds(world: World, dt: number): void {
  const { player, clock } = world

  if (areaAt(player.x) !== 'archive') {
    return
  }

  const nearness = Math.max(0, 1 - Math.abs(player.x - SIGN_X) / HEARING)

  if (nearness === 0) {
    return
  }

  if (looseContact(clock) > LIT && looseContact(clock - dt) < LIT) {
    sounds.neonTick(nearness)
  }

  if (NOISY_MOUSE && startsRun(NOISY_MOUSE, clock, dt)) {
    sounds.ratSqueak()
  }
}

function startsRun(
  { every, offset }: { every: number; offset: number },
  clock: number,
  dt: number,
): boolean {
  const runs = (time: number) => Math.floor((time + offset) / every)

  return runs(clock) > runs(clock - dt)
}
