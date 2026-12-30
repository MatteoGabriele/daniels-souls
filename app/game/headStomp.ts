import { hitBoxOf } from './bundleBody'
import { sounds } from './audio/sounds'
import { damageEnemy, hurtPlayer } from './combat'
import type { Enemy } from './entities'
import type { HeldActions } from './input'
import { isRaw } from './agentModels'
import { isAwake } from './agent'
import { punchDamage } from './state'
import { burst, type World } from './world'

const BOUNCE_SPEED = -230
const HIGH_BOUNCE_SPEED = -330
const HEAD_MARGIN = 4
const BOSS_STOMP_GUARD = 3.5
const BURN_PUSH = 160

function landsOnHead(world: World, enemy: Enemy, previousY: number): boolean {
  const player = world.player
  const { left, right, top: head } = hitBoxOf(enemy)
  const reach = player.width / 2

  return (
    !enemy.dead &&
    isAwake(enemy) &&
    player.x > left - reach &&
    player.x < right + reach &&
    previousY <= head + HEAD_MARGIN &&
    player.y >= head
  )
}

export function checkHeadStomp(world: World, held: HeldActions, previousY: number): void {
  const player = world.player

  if (player.vy <= 0 || player.dead || player.knockedBack) {
    return
  }

  const enemy = world.enemies.find((candidate) => landsOnHead(world, candidate, previousY))

  if (!enemy) {
    return
  }

  player.y = hitBoxOf(enemy).top

  if (enemy.stompGuard > 0 || isRaw(enemy.model)) {
    burnOff(world, enemy)

    return
  }

  if (enemy.kind === 'boss') {
    enemy.stompGuard = BOSS_STOMP_GUARD
  }

  player.vy = held.has('jump') ? HIGH_BOUNCE_SPEED : BOUNCE_SPEED
  player.airJumps = 0
  player.airDashReady = true
  player.invulnerable = Math.max(player.invulnerable, 0.2)
  sounds.headStomp()
  burst(world, player.x, player.y, '#ffe9a8', 6, 70)

  damageEnemy(
    world,
    enemy,
    punchDamage(world.save) + 2,
    Math.sign(enemy.x - player.x) || player.facing,
    40,
  )
}

function burnOff(world: World, enemy: Enemy): void {
  const player = world.player
  const away = Math.sign(player.x - enemy.x) || -player.facing

  burst(world, player.x, player.y, '#ff3030', 8, 90)
  hurtPlayer(world, enemy.x)
  player.vx = away * BURN_PUSH
  player.vy = BOUNCE_SPEED
}
