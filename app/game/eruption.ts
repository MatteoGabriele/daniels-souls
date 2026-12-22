import { sounds } from './audio/sounds'
import { areaAt } from './level'
import { showToast, type World } from './world'

const RUMBLE_TIME = 2.6

export const eruptionAge = (world: World) => (world.save.eruptedAt === null ? null : world.clock - world.save.eruptedAt)

export function updateEruption(world: World): void {
  const age = eruptionAge(world)
  if (age !== null) {
    if (age < RUMBLE_TIME) world.shake = Math.max(world.shake, 2 * (1 - age / RUMBLE_TIME))
    return
  }
  if (areaAt(world.player.x) !== 'peaks') return
  world.save.eruptedAt = world.clock
  world.shake = Math.max(world.shake, 5)
  sounds.eruption()
  showToast(world, 'The agents ran the Forge too hot. The mountain erupts.', 3.6)
}
