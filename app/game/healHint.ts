import { maxHealth } from './state'
import { showToast, type World } from './world'

const HEAL_TIP = 'Hurt? Press Q to heal.'

function needsHealTip(world: World): boolean {
  const { player, save, tips } = world
  return !tips.heal && !player.dead && player.hotfixes > 0 && player.health < maxHealth(save)
}

export function suggestHeal(world: World): void {
  if (needsHealTip(world)) showToast(world, HEAL_TIP)
}

export function updateHealHint(world: World): void {
  const { hud, save, timers } = world
  const showing = hud.toastVisible && hud.toast === HEAL_TIP
  if (showing && !needsHealTip(world)) {
    hud.toastVisible = false
    timers.toast = 0
    return
  }
  if (save.speedrun || save.kills === 0 || (hud.toastVisible && !showing)) return
  suggestHeal(world)
}
