import { duckMusic } from './audio/music'
import { sounds } from './audio/sounds'
import { damageEnemy } from './combat'
import { isAwake } from './skeleton'
import { encoreGoal, punchDamage } from './state'
import { burst, say, type World } from './world'

const BLAST_RADIUS = 90
const BLAST_GROW_TIME = 0.4
export const BLAST_TIME = 1.1
export const HIT_TIME = 0.55
const JINGLE_TIME = 2.1

export const blastRadius = (time: number) => (time / BLAST_GROW_TIME) * BLAST_RADIUS

export function releaseFaith(world: World): void {
  if (world.save.encore < encoreGoal(world.save)) return
  world.save.encore = 0
  castFaith(world)
  say(world, 'Gotta have faith!', 2)
}

export function castFaith(world: World): void {
  const player = world.player
  player.invulnerable = Math.max(player.invulnerable, 1)
  world.blast = { x: player.x, y: player.y - 10, time: 0, struck: new Set() }
  world.shake = 6
  sounds.faith()
  duckMusic(JINGLE_TIME)
  burst(world, player.x, player.y - 10, '#fff6d8', 24, 160)
  dropFeathers(world)
}

function dropFeathers(world: World): void {
  const { x, y } = world.player
  for (let i = 0; i < 18; i++) {
    world.particles.push({
      x: x + (Math.random() - 0.5) * 90, y: y - 50 - Math.random() * 60, vx: (Math.random() - 0.5) * 16, vy: 8 + Math.random() * 14,
      life: 1.4 + Math.random() * 0.8, color: Math.random() < 0.7 ? '#ffffff' : '#ffe9a8', gravity: 6, floor: null, size: 1,
    })
  }
}

export function updateBlast(world: World, dt: number): void {
  const blast = world.blast
  if (!blast) return
  blast.time += dt
  if (blast.time > BLAST_TIME) {
    world.blast = null
    return
  }
  if (blast.time > HIT_TIME) return
  const radius = blastRadius(blast.time)
  for (const enemy of world.enemies) {
    if (enemy.dead || !isAwake(enemy) || blast.struck.has(enemy)) continue
    if (Math.hypot(enemy.x - blast.x, enemy.y - enemy.height / 2 - blast.y) > radius) continue
    blast.struck.add(enemy)
    damageEnemy(world, enemy, 4 + punchDamage(world.save), Math.sign(enemy.x - blast.x) || 1, 200)
  }
}
