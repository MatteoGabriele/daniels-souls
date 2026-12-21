import { setBossBeat } from './audio/music'
import { sounds } from './audio/sounds'
import { playVoiceChime } from './audio/voiceChime'
import { sayCatchphrase } from './catchphrases'
import { ROWS, TILE, WORLD_HEIGHT } from './constants'
import type { Enemy, Essence } from './entities'
import { tileAt } from './level'
import { boxOf, overlaps, type Box } from './physics'
import { encoreGoal, punchDamage } from './state'
import { burst, say, showToast, type World } from './world'

export function startPunch(world: World, combo = 0): void {
  const player = world.player
  if (player.healTime > 0) return
  turnToNearbyEnemy(world)
  const duration = combo === 2 ? 0.3 : 0.22
  player.attack = { combo, timeLeft: duration, duration, struck: new Set(), queued: false }
  sounds.swing(combo)
}

function turnToNearbyEnemy(world: World): void {
  const player = world.player
  const isNear = (enemy: Enemy, side: number) =>
    !enemy.dead && Math.sign(enemy.x - player.x) === side && Math.abs(enemy.x - player.x) < 32 && Math.abs(enemy.y - player.y) < 26
  const enemyAhead = world.enemies.some((enemy) => isNear(enemy, player.facing))
  const enemyBehind = world.enemies.some((enemy) => isNear(enemy, -player.facing))
  if (!enemyAhead && enemyBehind) player.facing = -player.facing
}

export function queuePunch(world: World): void {
  const attack = world.player.attack
  if (attack && attack.timeLeft < 0.14) attack.queued = true
}

export function updateAttack(world: World, dt: number): void {
  const player = world.player
  const attack = player.attack
  if (!attack) return
  attack.timeLeft -= dt
  const elapsed = attack.duration - attack.timeLeft
  if (elapsed > 0.04 && elapsed < 0.15) strikeEnemies(world, attackBox(world))
  if (attack.timeLeft > 0) return
  player.attack = null
  if (attack.queued && attack.combo < 2) startPunch(world, attack.combo + 1)
}

function attackBox(world: World): Box {
  const player = world.player
  const front = player.facing > 0 ? player.x : player.x - 18
  return { left: front, top: player.y - 17, right: front + 18, bottom: player.y - 4 }
}

function strikeEnemies(world: World, hitbox: Box): void {
  const player = world.player
  const attack = player.attack
  if (!attack) return
  for (const enemy of world.enemies) {
    if (enemy.dead || attack.struck.has(enemy) || !overlaps(hitbox, boxOf(enemy))) continue
    attack.struck.add(enemy)
    damageEnemy(world, enemy, punchDamage(world.save) * (attack.combo === 2 ? 1.5 : 1), player.facing, attack.combo === 2 ? 160 : 90)
  }
}

export function damageEnemy(world: World, enemy: Enemy, amount: number, direction: number, knockback: number): void {
  enemy.health -= amount
  enemy.flash = 0.12
  world.freeze = 0.05
  world.shake = Math.max(world.shake, 2)
  sounds.hit()
  burst(world, enemy.x, enemy.y - enemy.height * 0.6, '#e8e2cc', 5, 60, 220)
  if (enemy.health <= 0) {
    defeatEnemy(world, enemy)
    return
  }
  if (enemy.kind === 'sax') return
  enemy.state = 'hurt'
  enemy.timer = 0.25
  enemy.vx = direction * knockback
  enemy.vy = -70
}

function defeatEnemy(world: World, enemy: Enemy): void {
  const big = enemy.kind === 'sax'
  enemy.dead = true
  world.save.kills++
  sounds.bones()
  for (let i = 0; i < (big ? 20 : 10); i++) {
    world.particles.push({
      x: enemy.x + (Math.random() - 0.5) * 8, y: enemy.y - 8, vx: (Math.random() - 0.5) * 120, vy: -60 - Math.random() * 60,
      life: 1.6 + Math.random(), color: Math.random() < 0.7 ? '#e8e2cc' : '#9a947e', gravity: 300, floor: enemy.y, size: Math.random() < 0.5 ? 2 : 1,
    })
  }
  world.smokes.push({
    x: enemy.x, y: enemy.y, time: 0, voice: big ? 8 : Math.random() < 0.3 ? 2 : 1,
    puffs: Array.from({ length: big ? 26 : 14 }, () => ({ angle: Math.random() * Math.PI * 2, radius: 4 + Math.random() * (big ? 16 : 9), size: 2 + Math.random() * 2 })),
  })
  if (big) saxDefeated(world, enemy)
}

function saxDefeated(world: World, enemy: Enemy): void {
  world.save.bossDefeated = true
  world.save.saxDrop = { x: enemy.x, y: enemy.y }
  world.gatesClosed = false
  setBossBeat(false)
  world.hud.bossVisible = false
  world.hud.bossBubble.visible = false
  window.setTimeout(() => {
    showToast(world, 'The shutters lift. A golden sax lies on the floor.')
    sounds.shutter()
    sounds.door()
  }, 900)
}

export function hurtPlayer(world: World, fromX: number, amount = 1): void {
  const player = world.player
  if (player.invulnerable > 0 || player.dashTime > 0 || player.dead) return
  player.health -= amount
  player.invulnerable = 1
  player.stunned = 0.25
  player.healTime = 0
  player.attack = null
  player.vx = (Math.sign(player.x - fromX) || 1) * 150
  player.vy = -180
  world.shake = 5
  sounds.hurt()
  if (player.health <= 0) player.dead = true
}

export function checkHazards(world: World): void {
  const player = world.player
  const row = Math.floor((player.y - 4) / TILE)
  const left = Math.floor((player.x - 2) / TILE)
  const right = Math.floor((player.x + 2) / TILE)
  const onGlass = row >= 0 && row < ROWS && (tileAt(left, row) === '^' || tileAt(right, row) === '^')
  if (onGlass || player.y > WORLD_HEIGHT + 30) fallBackToSafety(world)
}

function fallBackToSafety(world: World): void {
  const player = world.player
  player.health -= 1
  player.x = player.safeSpot.x
  player.y = player.safeSpot.y
  player.vx = 0
  player.vy = 0
  player.invulnerable = 1.2
  player.attack = null
  player.dashTime = 0
  world.shake = 4
  sounds.hurt()
  if (player.health <= 0) player.dead = true
}

export function updateShockwaveHits(world: World): void {
  const player = world.player
  for (const wave of world.waves) {
    if (Math.abs(player.x - wave.x) < 7 && player.y > wave.y - 10 && player.y <= wave.y + 2) hurtPlayer(world, wave.x)
  }
}

export function collectVoice(world: World): void {
  const player = world.player
  world.essences = world.essences.filter((essence) => {
    const close = Math.abs(essence.x - player.x) < 10 && essence.y - 4 > player.y - 24 && essence.y - 4 < player.y + 4
    if (essence.age < 0.25 || !close) return true
    pickUpEssence(world, essence)
    return false
  })
  const stash = world.save.stash
  if (stash && Math.abs(stash.x - player.x) < 12 && Math.abs(stash.y - player.y) < 20) {
    world.save.voice += stash.amount
    world.save.stash = null
    showToast(world, `${stash.amount} Voice recovered.`)
    say(world, 'Careless no more!', 1.2)
    sounds.recover()
  }
}

function pickUpEssence(world: World, essence: Essence): void {
  const save = world.save
  const goal = encoreGoal(save)
  const wasReady = save.encore >= goal
  save.voice++
  save.encore = Math.min(goal, save.encore + 1)
  if (essence.cacheKey !== null && !save.foundVoice.includes(essence.cacheKey)) save.foundVoice.push(essence.cacheKey)
  const streak = playVoiceChime(world.clock)
  if (streak % 3 === 0) sayCatchphrase(world)
  world.floaters.push({ x: world.player.x, y: world.player.y - 26, text: '+1', time: 0 })
  burst(world, essence.x, essence.y - 5, '#ffe27a', 10, 50)
  world.hud.voicePulse++
  if (!wasReady && save.encore >= goal) showToast(world, 'Encore ready. Press F for Faith.')
}
