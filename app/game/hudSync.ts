import type { View } from './camera'
import { VIEW_HEIGHT, VIEW_WIDTH, WORLD_WIDTH } from './constants'
import { hordeLeft } from './horde'
import type { Bubble } from './hud'
import { bouncer } from './level'
import { encoreGoal, maxHealth, UPGRADES, upgradeCost } from './state'
import type { World } from './world'

export function tickHudTimers(world: World, dt: number): void {
  const { hud, timers } = world
  if (timers.toast > 0 && (timers.toast -= dt) <= 0) hud.toastVisible = false
  if (timers.bubble > 0 && (timers.bubble -= dt) <= 0) hud.bubble.visible = false
  if (timers.bouncerBubble > 0 && (timers.bouncerBubble -= dt) <= 0) hud.bouncerBubble.visible = false
  if (timers.bossBubble > 0) {
    timers.bossBubble -= dt
    hud.bossBubble.visible = timers.bossBubble > 0 && timers.bossBubble < 2.6
  }
}

export function syncHud(world: World, view: View): void {
  const { hud, save, player } = world
  hud.health = Math.max(0, player.health)
  hud.maxHealth = maxHealth(save)
  hud.voice = save.voice
  hud.encore = save.encore
  hud.encoreGoal = encoreGoal(save)
  hud.crosses = player.crosses
  hud.progress = player.x / WORLD_WIDTH
  placeBubble(hud.bubble, player.x - view.x, player.y - 26 - view.y)
  placeBubble(hud.bouncerBubble, bouncer.x - view.x, bouncer.y - 30 - view.y)
  if (world.horde) hud.bossHealth = hordeLeft(world)
  const boss = world.enemies.find((enemy) => enemy.kind === 'sax')
  if (!boss) return
  hud.bossHealth = Math.max(0, boss.health / boss.maxHealth)
  placeBubble(hud.bossBubble, boss.x - view.x, boss.y - boss.height - 6 - view.y)
}

function placeBubble(bubble: Bubble, x: number, y: number): void {
  if (!bubble.visible) return
  bubble.x = (x / VIEW_WIDTH) * 100
  bubble.y = (y / VIEW_HEIGHT) * 100
}

export function refreshUpgrades(world: World): void {
  const save = world.save
  world.hud.upgrades = UPGRADES.map((upgrade) => {
    const cost = upgradeCost(save, upgrade) ?? null
    return {
      id: upgrade.id,
      name: upgrade.name,
      effect: upgrade.effect,
      level: save.upgrades[upgrade.id],
      maxLevel: upgrade.costs.length,
      cost,
      affordable: cost !== null && save.voice >= cost,
    }
  })
}
