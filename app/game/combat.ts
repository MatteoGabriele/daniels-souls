import { setBossBeat } from './audio/music'
import { sounds } from './audio/sounds'
import { playVoiceChime } from './audio/voiceChime'
import { sayCatchphrase } from './catchphrases'
import { TILE } from './constants'
import type { Attack, Enemy, Essence, Shockwave } from './entities'
import { arena } from './level'
import { attackProgress, attackStyle } from './attacks'
import { boxOf, overlaps, type Box } from './physics'
import { blocksFrom, isAwake } from './skeleton'
import { cutShots } from './shots'
import { encoreGoal, punchDamage } from './state'
import { launchSword } from './swordDrop'
import { cleaveImpact, slashMark } from './swordFx'
import { strikeWalls } from './walls'
import { burst, say, showToast, type World } from './world'

export function startPunch(world: World, combo = 0): void {
  const player = world.player
  if (player.healTime > 0) return
  turnToNearbyEnemy(world)
  const duration = attackStyle(world.save).durations[combo] ?? 0.22
  player.attack = { combo, timeLeft: duration, duration, struck: new Set(), wallStruck: false, queued: false, lunged: false, impact: false }
  if (world.save.hasSword) sounds.swordSwing(combo)
  else sounds.swing(combo)
}

function turnToNearbyEnemy(world: World): void {
  const player = world.player
  const isNear = (enemy: Enemy, side: number) =>
    !enemy.dead && isAwake(enemy) && Math.sign(enemy.x - player.x) === side && Math.abs(enemy.x - player.x) < 32 && Math.abs(enemy.y - player.y) < 26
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
  const style = attackStyle(world.save)
  const progress = attackProgress(attack)
  if (progress > style.strikeFrom && !attack.lunged) lunge(world, attack)
  if (progress > style.strikeFrom && progress < style.strikeTo) strike(world, attack)
  if (progress >= style.strikeTo && !attack.impact) finishStrike(world, attack)
  if (attack.timeLeft > 0) return
  player.attack = null
  if (attack.queued && attack.combo < 2) startPunch(world, attack.combo + 1)
}

function lunge(world: World, attack: Attack): void {
  const player = world.player
  attack.lunged = true
  if (player.onGround) player.vx = player.facing * attackStyle(world.save).lunge
}

function strike(world: World, attack: Attack): void {
  const hitbox = attackStyle(world.save).box(world.player)
  strikeEnemies(world, attack, hitbox)
  if (world.save.hasSword) cutShots(world, hitbox)
  if (!attack.wallStruck) attack.wallStruck = strikeWalls(world, hitbox, comboDamage(world, attack))
}

function finishStrike(world: World, attack: Attack): void {
  attack.impact = true
  if (world.save.hasSword && attack.combo === 2 && world.player.onGround) cleaveImpact(world)
}

function blockPunch(world: World, enemy: Enemy): void {
  const player = world.player
  player.vx = -player.facing * 110
  world.shake = Math.max(world.shake, 2)
  world.freeze = Math.max(world.freeze, 0.04)
  burst(world, enemy.x + enemy.facing * 6, enemy.y - 10, '#ffe9a8', 6, 90)
  sounds.shieldBlock()
}

const comboDamage = (world: World, attack: Attack) => punchDamage(world.save) * attackStyle(world.save).damage * (attack.combo === 2 ? 1.5 : 1)

function strikeEnemies(world: World, attack: Attack, hitbox: Box): void {
  const player = world.player
  const style = attackStyle(world.save)
  for (const enemy of world.enemies) {
    if (enemy.dead || !isAwake(enemy) || attack.struck.has(enemy) || !overlaps(hitbox, boxOf(enemy))) continue
    attack.struck.add(enemy)
    if (!world.save.hasSword && blocksFrom(enemy, player.x)) {
      blockPunch(world, enemy)
      continue
    }
    if (world.save.hasSword) slashMark(world, enemy, attack.combo)
    damageEnemy(world, enemy, comboDamage(world, attack), player.facing, attack.combo === 2 ? style.finisherKnockback : style.knockback)
  }
}

export function damageEnemy(world: World, enemy: Enemy, amount: number, direction: number, knockback: number): void {
  enemy.health -= amount
  enemy.flash = 0.12
  world.freeze = Math.max(world.freeze, 0.05)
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
  if (big) sounds.slam()
  else sounds.skeletonDown()
  for (let i = 0; i < (big ? 20 : 10); i++) {
    world.particles.push({
      x: enemy.x + (Math.random() - 0.5) * 8, y: enemy.y - 8, vx: (Math.random() - 0.5) * 120, vy: -60 - Math.random() * 60,
      life: 1.6 + Math.random(), color: debrisColor(big), gravity: 300, floor: enemy.y, size: Math.random() < 0.5 ? 2 : 1,
    })
  }
  world.smokes.push({
    x: enemy.x, y: enemy.y, time: 0, voice: big ? 8 : Math.random() < 0.3 ? 2 : 1,
    puffs: Array.from({ length: big ? 26 : 14 }, () => ({ angle: Math.random() * Math.PI * 2, radius: 4 + Math.random() * (big ? 16 : 9), size: 2 + Math.random() * 2 })),
  })
  if (big) bossDefeated(world, enemy)
}

function debrisColor(big: boolean): string {
  if (big) return Math.random() < 0.7 ? '#f2b632' : '#7a4a10'
  return ['#e0d8c0', '#e0d8c0', '#b8b098', '#5a1a1a', '#8a7a6a', '#6a4a2a'][Math.floor(Math.random() * 6)] ?? '#e0d8c0'
}

function bossDefeated(world: World, enemy: Enemy): void {
  world.save.bossDefeated = true
  const arenaCenter = ((arena.left + arena.right) / 2) * TILE
  world.save.swordDrop = launchSword(enemy.x, enemy.y, Math.sign(arenaCenter - enemy.x) || 1)
  world.freeze = 0.25
  world.shake = 10
  burst(world, enemy.x, enemy.y - 30, '#ffffff', 30, 140)
  sounds.swordPop()
  setBossBeat(false)
  world.hud.bossVisible = false
  world.hud.bossBubble.visible = false
  showToast(world, 'Your stolen notes fall out. The brass melts into a blade.')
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

export function updateShockwaveHits(world: World): void {
  const player = world.player
  for (const wave of world.waves) {
    if (wave.friendly) waveHitsEnemies(world, wave)
    else if (Math.abs(player.x - wave.x) < 7 && player.y > wave.y - 10 && player.y <= wave.y + 2) hurtPlayer(world, wave.x)
  }
}

function waveHitsEnemies(world: World, wave: Shockwave): void {
  for (const enemy of world.enemies) {
    if (enemy.dead || !isAwake(enemy) || wave.struck.has(enemy) || Math.abs(enemy.x - wave.x) > 9 || Math.abs(enemy.y - wave.y) > 4) continue
    wave.struck.add(enemy)
    damageEnemy(world, enemy, punchDamage(world.save) * 2, wave.direction, 140)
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
  if (!save.heardVoice) {
    save.heardVoice = true
    showToast(world, 'A piece of your voice! Spend Voice at a jukebox.')
  } else if (!wasReady && save.encore >= goal) showToast(world, 'Encore ready. Press F for Faith.')
}
