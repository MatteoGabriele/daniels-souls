import { sounds } from './audio/sounds'
import { liftSpot } from './level'
import { burst, type World } from './world'

export const TEAR = { rips: [0.3, 0.55, 0.8], doors: 1, end: 1.5 }
const TAPE = '#ffd21a'

export function tearTime(world: World): number | null {
  const crossing = world.crossing
  return crossing && crossing.time < 0 ? crossing.time + TEAR.end : null
}

export function updateTear(world: World, before: number, after: number): void {
  const passed = (mark: number) => before < mark && after >= mark
  if (TEAR.rips.some(passed)) {
    sounds.tapeRip()
    world.shake = Math.max(world.shake, 1)
    burst(world, liftSpot.x, liftSpot.y - 20, TAPE, 5, 60, 260)
  }
  if (passed(TEAR.doors)) sounds.ironDoor()
  if (passed(TEAR.end)) world.save.liftOpen = true
}
