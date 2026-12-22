import { boostMusic } from './audio/music'
import { sounds } from './audio/sounds'
import { damageEnemy } from './combat'
import { isAwake } from './agent'
import type { NitroBlast } from './entities'
import { encoreGoal, punchDamage } from './state'
import { burst, type World } from './world'

const BLAST_RADIUS = 90
const BLAST_GROW_TIME = 0.4
export const HIT_TIME = 0.55
export const AFTER_TIME = 1.6
const TURBO_BARS = 2
const NUXT_GREEN = '#00dc82'

export const sinceDrop = (blast: NitroBlast) => blast.time - blast.charge
export const blastRadius = (blast: NitroBlast) => Math.max(0, sinceDrop(blast) / BLAST_GROW_TIME) * BLAST_RADIUS

export function releaseNitro(world: World): void {
  if (world.save.encore < encoreGoal(world.save)) return
  world.save.encore = 0
  castNitro(world)
}

export function castNitro(world: World): void {
  const player = world.player
  const charge = sounds.nitro()
  player.invulnerable = Math.max(player.invulnerable, charge + 1)
  world.blast = { x: player.x, y: player.y - 10, time: 0, charge, struck: new Set() }
  world.shake = 2
  boostMusic(TURBO_BARS)
}

function dropBits(world: World): void {
  const { x, y } = world.player
  for (let i = 0; i < 24; i++) {
    world.particles.push({
      x: x + (Math.random() - 0.5) * 110, y: y - 40 - Math.random() * 70, vx: (Math.random() - 0.5) * 10, vy: 20 + Math.random() * 30,
      life: 1 + Math.random() * 0.8, color: Math.random() < 0.7 ? NUXT_GREEN : '#d8ffe9', gravity: 20, floor: null, size: 1,
    })
  }
}

function compile(world: World, blast: NitroBlast): void {
  world.shake = 7
  burst(world, blast.x, blast.y, NUXT_GREEN, 28, 170)
  burst(world, blast.x, blast.y, '#ffffff', 10, 120)
  dropBits(world)
}

export function updateBlast(world: World, dt: number): void {
  const blast = world.blast
  if (!blast) return
  const before = sinceDrop(blast)
  blast.time += dt
  const since = sinceDrop(blast)
  if (before < 0 && since >= 0) compile(world, blast)
  if (since > AFTER_TIME) {
    world.blast = null
    return
  }
  if (since < 0 || since > HIT_TIME) return
  const radius = blastRadius(blast)
  for (const enemy of world.enemies) {
    if (enemy.dead || !isAwake(enemy) || blast.struck.has(enemy)) continue
    if (Math.hypot(enemy.x - blast.x, enemy.y - enemy.height / 2 - blast.y) > radius) continue
    blast.struck.add(enemy)
    damageEnemy(world, enemy, 4 + punchDamage(world.save), Math.sign(enemy.x - blast.x) || 1, 200)
  }
}
