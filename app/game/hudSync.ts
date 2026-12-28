import type { View } from './camera'
import { VIEW_HEIGHT, VIEW_WIDTH } from './constants'
import { hordeLeft } from './horde'
import type { Bubble, Marker } from './hud'
import { actionAnchor } from './interactions'
import type { Point } from './level'
import { isGettingScanner } from './matteo'
import { guideKeys } from './soulGuide'
import { encoreGoal, hasBackupDuck, maxHealth, UPGRADES, upgradeCost } from './state'
import { isPadOpen } from './wallPad'
import type { World } from './world'

const ABOVE_SOUL = 10

export function tickHudTimers(world: World, dt: number): void {
  const { hud, timers } = world
  if (timers.toast > 0 && (timers.toast -= dt) <= 0) hud.toastVisible = false
  if (timers.bubble > 0 && (timers.bubble -= dt) <= 0) hud.bubble.visible = false
  if (timers.bossBubble > 0) {
    timers.bossBubble -= dt
    hud.bossBubble.visible = timers.bossBubble > 0
  }
}

export function syncHud(world: World, view: View): void {
  const { hud, save, player } = world
  hud.dialogue.learned = world.tips.dialogue
  hud.scannerBox = isGettingScanner(world)
  hud.cycle = save.cycle
  hud.speedrun = save.speedrun
  hud.runTime = save.runTime
  hud.health = Math.max(0, player.health)
  hud.maxHealth = maxHealth(save)
  hud.souls = save.souls
  hud.encore = save.encore
  hud.encoreGoal = encoreGoal(save)
  hud.hotfixes = player.hotfixes
  hud.hasDuck = hasBackupDuck(save)
  hud.duckReady = player.duckReady
  hud.canHeal = player.hotfixes > 0 && player.health > 0 && player.health < hud.maxHealth && player.healTime <= 0
  placeBubble(hud.bubble, player.x - view.x, player.y - 26 - view.y)
  const { speaker } = world.chatter
  if (speaker) placeBubble(hud.chatterBubble, speaker.x - view.x, speaker.y - speaker.height - 9 - view.y)
  placeMarker(hud.action, actionAnchor(world), view)
  placeGuide(world, view)
  hud.pad.visible = isPadOpen(world)
  if (world.pad) Object.assign(hud.pad, { typed: world.pad.typed, message: world.pad.message, status: world.pad.status })
  if (world.horde) hud.bossHealth = hordeLeft(world)
  const boss = world.enemies.find((enemy) => enemy.kind === 'boss')
  if (!boss) return
  hud.bossHealth = Math.max(0, boss.health / boss.maxHealth)
  placeBubble(hud.bossBubble, boss.x - view.x, boss.y - boss.height - 6 - view.y)
}

function placeBubble(bubble: Bubble, x: number, y: number): void {
  if (!bubble.visible) return
  bubble.x = (x / VIEW_WIDTH) * 100
  bubble.y = (y / VIEW_HEIGHT) * 100
}

function placeGuide({ hud, guide }: World, view: View): void {
  const keys = guide ? guideKeys(guide) : []
  placeMarker(hud.guide, guide && keys.length ? { x: guide.x, y: guide.y - ABOVE_SOUL } : null, view)
  if (keys.length) hud.guide.keys = keys
}

function placeMarker(marker: Marker, anchor: Point | null, view: View): void {
  marker.visible = anchor !== null
  if (!anchor) return
  marker.x = ((anchor.x - view.x) / VIEW_WIDTH) * 100
  marker.y = ((anchor.y - view.y) / VIEW_HEIGHT) * 100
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
      affordable: cost !== null && save.souls >= cost,
    }
  })
}
