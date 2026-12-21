import { sounds } from './audio/sounds'
import { damageEnemy } from './combat'
import type { Enemy } from './entities'
import type { HeldActions } from './input'
import { isAwake } from './skeleton'
import { punchDamage } from './state'
import { burst, type World } from './world'

const BOUNCE_SPEED = -230
const HIGH_BOUNCE_SPEED = -330
const HEAD_MARGIN = 4

function landsOnHead(world: World, enemy: Enemy, previousY: number): boolean {
  const player = world.player
  const head = enemy.y - enemy.height
  const reach = (player.width + enemy.width) / 2
  return !enemy.dead && isAwake(enemy) && Math.abs(player.x - enemy.x) < reach && previousY <= head + HEAD_MARGIN && player.y >= head
}

export function checkHeadStomp(world: World, held: HeldActions, previousY: number): void {
  const player = world.player
  if (player.vy <= 0 || player.dead) return
  const enemy = world.enemies.find((candidate) => landsOnHead(world, candidate, previousY))
  if (!enemy) return
  player.y = enemy.y - enemy.height
  player.vy = held.has('jump') ? HIGH_BOUNCE_SPEED : BOUNCE_SPEED
  player.airJumps = 0
  player.airDashReady = true
  player.invulnerable = Math.max(player.invulnerable, 0.2)
  sounds.headStomp()
  burst(world, player.x, player.y, '#ffe9a8', 6, 70)
  damageEnemy(world, enemy, punchDamage(world.save) + 2, Math.sign(enemy.x - player.x) || player.facing, 40)
}
