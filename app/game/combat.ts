import type { Box } from '#engine/math'
import { overlaps } from '#engine/physics'
import { setMusicSection } from './audio/music'
import { sceneMusic } from './sceneMusic'
import { sounds } from './audio/sounds'
import { playSoulChime } from './audio/soulChime'
import { TILE } from './constants'
import type { Attack, Enemy, Essence, Player, Shockwave } from './entities'
import { isAmbushed } from './disguise'
import { healElapsed, POP_AT } from './drink'
import { canPush, pushEnemy, swingForce } from './forcePush'
import { suggestHeal } from './healHint'
import { arena } from './level'
import { attackProgress, attackStyle } from './attacks'
import { isAwake } from './agent'
import { isBossPresenting, isIntroState } from './bossIntro'
import { strikeBreakables } from './breakables'
import { strikePackages } from './loosePackages'
import { strikeChair } from './adminChair'
import { isNapping, SHELL_SHARE } from './crabNap'
import { hitBoxOf, isPadded, PADDING_SHARE } from './bundleBody'
import { startBundleEnd } from './bundleFight'
import { startCrabEnd } from './crabEnd'
import { startMeltdown } from './meltdown'
import { isRaw } from './agentModels'
import { cutShots } from './shots'
import { releaseSouls } from './soulSmoke'
import { splatter } from './splatter'
import { damageTaken, encoreGoal, hasForcePush, punchDamage } from './state'
import { startAftermath } from './aftermath'
import { hitStrength } from './difficulty'
import { launchSword } from './swordDrop'
import { cleaveImpact, slashMark } from './swordFx'
import { FIRST_SOUL_LINES, startMonologue } from './monologue'
import { SOUL_GLOW_TIME } from './soulGuide'
import { startRecovery } from './recovery'
import { losePlayer } from './secondChance'
import { strikeVent } from './vent'
import { strikeSubAgents } from './subAgents'
import { burst, type World } from './world'

export function startPunch(world: World, combo = 0): void {
  const player = world.player

  if (player.healTime > 0) {
    return
  }

  turnToNearbyEnemy(world)

  const duration = attackStyle(world.save).durations[combo] ?? 0.22

  player.attack = {
    combo,
    timeLeft: duration,
    duration,
    struck: new Set(),
    queued: false,
    lunged: false,
    impact: false,
  }

  if (world.save.hasSword) {
    sounds.swordSwing(combo)
  } else {
    sounds.swing(combo)
  }
}

function turnToNearbyEnemy(world: World): void {
  const player = world.player

  const isNear = (enemy: Enemy, side: number) => {
    return (
      !enemy.dead &&
      isAwake(enemy) &&
      Math.sign(enemy.x - player.x) === side &&
      Math.abs(enemy.x - player.x) < 32 &&
      Math.abs(enemy.y - player.y) < 26
    )
  }

  const enemyAhead = world.enemies.some((enemy) => isNear(enemy, player.facing))
  const enemyBehind = world.enemies.some((enemy) => isNear(enemy, -player.facing))

  if (!enemyAhead && enemyBehind) {
    player.facing = -player.facing
  }
}

export function queuePunch(world: World): void {
  const attack = world.player.attack

  if (attack && attack.timeLeft < 0.14) {
    attack.queued = true
  }
}

export function updateAttack(world: World, dt: number): void {
  const player = world.player
  const attack = player.attack

  if (!attack) {
    return
  }

  attack.timeLeft -= dt

  const style = attackStyle(world.save)
  const progress = attackProgress(attack)

  if (progress > style.strikeFrom && !attack.lunged) {
    lunge(world, attack)
  }

  if (progress > style.strikeFrom && progress < style.strikeTo) {
    strike(world, attack)
  }

  if (progress >= style.strikeTo && !attack.impact) {
    finishStrike(world, attack)
  }

  if (attack.timeLeft > 0) {
    return
  }

  player.attack = null

  if (attack.queued && attack.combo < 2) {
    startPunch(world, attack.combo + 1)
  }
}

function lunge(world: World, attack: Attack): void {
  const player = world.player

  attack.lunged = true

  if (player.onGround) {
    player.vx = player.facing * attackStyle(world.save).lunge
  }

  if (attack.combo === 2 && hasForcePush(world.save)) {
    swingForce(world)
  }
}

function strike(world: World, attack: Attack): void {
  const hitbox = attackStyle(world.save).box(world.player)

  strikeEnemies(world, attack, hitbox)
  strikeVent(world, attack, hitbox)
  strikeSubAgents(world, hitbox)
  strikeBreakables(world, attack, hitbox)
  strikePackages(world, attack, hitbox)
  strikeChair(world, hitbox)

  if (world.save.hasSword) {
    cutShots(world, hitbox)
  }
}

function finishStrike(world: World, attack: Attack): void {
  attack.impact = true

  if (world.save.hasSword && attack.combo === 2 && world.player.onGround) {
    cleaveImpact(world)
  }
}

const comboDamage = (world: World, attack: Attack) => {
  const finisherBoost = attack.combo === 2 ? 1.5 : 1

  return punchDamage(world.save) * attackStyle(world.save).damage * finisherBoost
}

function strikeEnemies(world: World, attack: Attack, hitbox: Box): void {
  const player = world.player
  const style = attackStyle(world.save)

  for (const enemy of world.enemies) {
    if (
      enemy.dead ||
      !isAwake(enemy) ||
      attack.struck.has(enemy) ||
      !overlaps(hitbox, hitBoxOf(enemy))
    ) {
      continue
    }

    attack.struck.add(enemy)

    if (world.save.hasSword) {
      slashMark(world, enemy, attack.combo)
    }

    const finisher = attack.combo === 2

    if (finisher && canPush(world, enemy)) {
      pushEnemy(world, enemy, comboDamage(world, attack), player.facing)
    } else {
      const knockback = finisher ? style.finisherKnockback : style.knockback

      damageEnemy(world, enemy, comboDamage(world, attack), player.facing, knockback)
    }
  }
}

export function damageEnemy(
  world: World,
  enemy: Enemy,
  amount: number,
  direction: number,
  knockback: number,
  heavy = true,
): void {
  if (enemy.state === 'burst' || (enemy.boss === 'bundle' && isIntroState(enemy.state))) {
    return
  }

  const isShelled = enemy.boss === 'crab' && !isNapping(enemy)

  const softShare = isPadded(enemy) ? PADDING_SHARE : 1
  const damageShare = isShelled ? SHELL_SHARE : softShare

  enemy.health -= amount * damageShare
  enemy.flash = 0.12

  if (heavy) {
    world.freeze = Math.max(world.freeze, 0.05)
    world.shake = Math.max(world.shake, 2)

    if (isShelled) {
      sounds.shellHit()
    } else if (isPadded(enemy)) {
      sounds.paperHit()
    } else {
      sounds.hit()
    }
  }

  if (isNapping(enemy)) {
    burst(world, enemy.x, enemy.y - enemy.height * 0.6, '#ffd060', 14, 110, 260)
  }

  const { left, right } = hitBoxOf(enemy)

  const sparkColor = enemy.boss === 'bundle' ? '#e6d4b4' : '#bff4ff'
  const sparkCount = isShelled ? 2 : 5

  burst(world, (left + right) / 2, enemy.y - enemy.height * 0.6, sparkColor, sparkCount, 60, 220)

  if (enemy.health <= 0) {
    defeatEnemy(world, enemy, direction)

    return
  }

  if (enemy.kind === 'boss') {
    return
  }

  enemy.state = 'hurt'
  enemy.timer = 0.25
  enemy.vx = direction * knockback
  enemy.vy = -70
}

export function defeatEnemy(world: World, enemy: Enemy, direction: number): void {
  const big = enemy.kind === 'boss'

  world.save.kills++

  if (enemy.boss === 'crab' || enemy.boss === 'bundle') {
    bossDefeated(world, enemy)

    return
  }

  enemy.dead = true

  if (big) {
    sounds.slam()
  } else {
    sounds.agentDown()
  }

  splatter(world, enemy, direction)
  releaseSouls(world, enemy)

  if (isRaw(enemy.model)) {
    startMeltdown(world, enemy)
  }

  if (big) {
    bossDefeated(world, enemy)
  }
}

function bossDefeated(world: World, enemy: Enemy): void {
  if (enemy.boss === 'crab') {
    crabDefeated(world, enemy)
  } else if (enemy.boss === 'bundle') {
    bundleDefeated(world, enemy)
  } else {
    sunDefeated(world, enemy)
  }

  world.freeze = 0.25
  world.shake = 10
  burst(world, enemy.x, enemy.y - 30, '#ffffff', 30, 140)
  world.hud.bossVisible = false
  world.hud.bossBubble.visible = false
}

function crabDefeated(world: World, enemy: Enemy): void {
  world.save.crabDefeated = true
  world.shots = []
  world.waves = world.waves.filter((wave) => wave.friendly)
  setMusicSection(sceneMusic(world.save))
  startCrabEnd(world, enemy)
}

function bundleDefeated(world: World, enemy: Enemy): void {
  world.shots = []
  setMusicSection(sceneMusic(world.save))
  startBundleEnd(world, enemy)
}

function sunDefeated(world: World, enemy: Enemy): void {
  world.save.bossDefeated = true
  setMusicSection('main')

  if (world.save.hasSword) {
    startAftermath(world)
  } else {
    dropSword(world, enemy)
  }
}

function dropSword(world: World, enemy: Enemy): void {
  const arenaCenter = ((arena.left + arena.right) / 2) * TILE

  world.save.swordDrop = launchSword(enemy.x, enemy.y, Math.sign(arenaCenter - enemy.x) || 1)
  sounds.swordPop()
}

export function hurtPlayer(world: World, fromX: number, amount = 1): void {
  const player = world.player

  if (player.invulnerable > 0 || player.dashTime > 0 || player.dead || isBossPresenting(world)) {
    return
  }

  player.health -= amount * hitStrength(world.save.cycle) * damageTaken(world.save)
  player.invulnerable = 1
  player.stunned = 0.25
  player.knockedBack = true
  interruptHeal(player)
  player.attack = null
  player.vx = (Math.sign(player.x - fromX) || 1) * 150
  player.vy = -180
  world.shake = 5
  sounds.hurt()

  if (player.health <= 0) {
    losePlayer(world)
  } else if (!isAmbushed(world)) {
    suggestHeal(world)
  }
}

function interruptHeal(player: Player): void {
  if (player.healTime > 0 && healElapsed(player) < POP_AT) {
    player.hotfixes++
  }

  player.healTime = 0
}

export function updateShockwaveHits(world: World): void {
  const player = world.player

  for (const wave of world.waves) {
    if (wave.friendly) {
      waveHitsEnemies(world, wave)
    } else if (
      Math.abs(player.x - wave.x) < 7 &&
      player.y > wave.y - 10 &&
      player.y <= wave.y + 2
    ) {
      hurtPlayer(world, wave.x)
    }
  }
}

function waveHitsEnemies(world: World, wave: Shockwave): void {
  for (const enemy of world.enemies) {
    if (
      enemy.dead ||
      !isAwake(enemy) ||
      wave.struck.has(enemy) ||
      Math.abs(enemy.x - wave.x) > 9 ||
      Math.abs(enemy.y - wave.y) > 4
    ) {
      continue
    }

    wave.struck.add(enemy)
    damageEnemy(world, enemy, punchDamage(world.save) * 2, wave.direction, 140)
  }
}

export function collectSouls(world: World): void {
  const player = world.player

  world.essences = world.essences.filter((essence) => {
    const close =
      Math.abs(essence.x - player.x) < 10 &&
      essence.y - 4 > player.y - 24 &&
      essence.y - 4 < player.y + 4

    if (essence.age < 0.25 || !close) {
      return true
    }

    pickUpEssence(world, essence)

    return false
  })

  const stash = world.save.stash

  if (stash && Math.abs(stash.x - player.x) < 12 && Math.abs(stash.y - player.y) < 20) {
    startRecovery(world, stash)
  }
}

function pickUpEssence(world: World, essence: Essence): void {
  const save = world.save

  save.souls++
  save.encore = Math.min(encoreGoal(save), save.encore + 1)

  if (essence.cacheKey !== null && !save.foundSouls.includes(essence.cacheKey)) {
    save.foundSouls.push(essence.cacheKey)
  }

  playSoulChime(world.clock)
  world.floaters.push({ x: world.player.x, y: world.player.y - 26, text: '+1', time: 0 })
  burst(world, essence.x, essence.y - 5, '#ffe27a', 10, 50)
  world.hud.soulPulse++

  if (!save.heardSoul) {
    save.heardSoul = true
    world.player.soulGlow = SOUL_GLOW_TIME
    startMonologue(world, FIRST_SOUL_LINES)
  }
}
