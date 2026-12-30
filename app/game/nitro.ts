import { boostMusic } from './audio/music'
import { sounds } from './audio/sounds'
import { damageEnemy } from './combat'
import { isAwake } from './agent'
import type { Enemy, NitroBlast } from './entities'
import { encoreGoal, punchDamage } from './state'
import { burst, type World } from './world'

const BLAST_RADIUS = 90
const BLAST_GROW_TIME = 0.4
export const HIT_TIME = 0.55
export const AFTER_TIME = 1.6
const TURBO_BARS = 2
const NUXT_GREEN = '#00dc82'
const SPARKS = [NUXT_GREEN, '#ffffff', '#d8ffe9']

const SHIELD_TIME = 1

export const blastRadius = (blast: NitroBlast) =>
  Math.min(1, blast.time / BLAST_GROW_TIME) * BLAST_RADIUS

export function releaseNitro(world: World): void {
  if (world.save.encore < encoreGoal(world.save)) {
    return
  }

  world.save.encore = 0
  castNitro(world)
}

export function castNitro(world: World): void {
  const player = world.player

  sounds.nitro()
  player.invulnerable = Math.max(player.invulnerable, SHIELD_TIME)

  const blast = { x: player.x, y: player.y - 10, time: 0, struck: new Map<Enemy, number>() }

  world.blast = blast
  strike(world, blast)
  boostMusic(TURBO_BARS)
}

function throwSparks(world: World, blast: NitroBlast): void {
  for (let i = 0; i < 12; i++) {
    const angle = -Math.PI * (0.15 + Math.random() * 0.7)
    const speed = 50 + Math.random() * 70

    world.particles.push({
      x: blast.x,
      y: blast.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      life: 0.25 + Math.random() * 0.45,
      color: SPARKS[i % SPARKS.length] ?? NUXT_GREEN,
      gravity: 380,
      floor: null,
      size: 1,
    })
  }
}

function strike(world: World, blast: NitroBlast): void {
  world.shake = 4
  burst(world, blast.x, blast.y + 10, NUXT_GREEN, 10, 80)
  throwSparks(world, blast)
}

export function updateBlast(world: World, dt: number): void {
  const blast = world.blast

  if (!blast) {
    return
  }

  blast.time += dt

  if (blast.time > AFTER_TIME) {
    world.blast = null

    return
  }

  if (blast.time > HIT_TIME) {
    return
  }

  const radius = blastRadius(blast)

  for (const enemy of world.enemies) {
    if (enemy.dead || !isAwake(enemy) || blast.struck.has(enemy)) {
      continue
    }

    if (Math.hypot(enemy.x - blast.x, enemy.y - enemy.height / 2 - blast.y) > radius) {
      continue
    }

    blast.struck.set(enemy, blast.time)
    damageEnemy(world, enemy, 4 + punchDamage(world.save), Math.sign(enemy.x - blast.x) || 1, 200)
  }
}
