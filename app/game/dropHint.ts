import { hasFloorBelow, isOnPlatform } from './physics'
import { hideToast, isShowingToast, showToast, type World } from './world'

export const DROP_TIP = 'Press S to drop down.'
const WAIT = 4

function canDropSafely({ player, blocked }: World): boolean {
  return isOnPlatform(player, blocked) && hasFloorBelow(player, blocked)
}

export function updateDropHint(world: World, dt: number): void {
  const { hud, player, save, timers, tips } = world
  const isWanted = !tips.drop && !save.speedrun && !hud.bossVisible && !player.dead

  if (isWanted && !player.onGround) {
    return
  }

  if (!isWanted || !canDropSafely(world)) {
    timers.platform = 0
    hideToast(world, DROP_TIP)

    return
  }

  timers.platform += dt

  if (timers.platform < WAIT || (hud.toastVisible && !isShowingToast(world, DROP_TIP))) {
    return
  }

  showToast(world, DROP_TIP)
}
