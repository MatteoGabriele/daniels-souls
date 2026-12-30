import { maxHealth } from './state'
import { hideToast, isShowingToast, showToast, type World } from './world'

export const HEAL_TIP = 'Hurt? Press Q to heal.'

function needsHealTip(world: World): boolean {
  const { player, save, tips } = world

  return !tips.heal && !player.dead && player.hotfixes > 0 && player.health < maxHealth(save)
}

export function suggestHeal(world: World): void {
  if (needsHealTip(world)) {
    showToast(world, HEAL_TIP)
  }
}

export function updateHealHint(world: World): void {
  const { hud, save } = world
  const showing = isShowingToast(world, HEAL_TIP)

  if (showing && !needsHealTip(world)) {
    hideToast(world, HEAL_TIP)

    return
  }

  if (save.speedrun || save.kills === 0 || (hud.toastVisible && !showing)) {
    return
  }

  suggestHeal(world)
}
