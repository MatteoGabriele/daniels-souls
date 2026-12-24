import { sounds } from './audio/sounds'
import type { Attack } from './entities'
import { TILE } from './constants'
import { floorY, type Point } from './level'
import { overlaps, type Box } from './physics'
import { burst, type World } from './world'

export type BreakableId = 'pizza' | 'lift' | 'tank'

export interface Breakable extends Point {
  id: BreakableId
  width: number
  height: number
  debris: string[]
  crash: () => void
}

export interface Crack {
  hits: number
  struck: Attack | null
  joltAt: number
}

const HITS = 3
const DEBRIS_COUNT = 22

export const BREAKABLES: Record<BreakableId, Breakable> = {
  pizza: { id: 'pizza', x: 91, y: floorY(5), width: 16, height: 20, debris: ['#c9a06a', '#e0bc84', '#c0263a'], crash: sounds.boxesFall },
  lift: { id: 'lift', x: 1018, y: floorY(63), width: 24, height: 30, debris: ['#8a909e', '#5a606c', '#ffd84a'], crash: sounds.ventBreak },
  tank: { id: 'tank', x: 318 * TILE + 8, y: 5 * TILE, width: 18, height: 34, debris: ['#bff4ff', '#5ad0d8', '#2a8a9a'], crash: sounds.glassBreak },
}

export const createCracks = (): Record<BreakableId, Crack> => ({ pizza: newCrack(), lift: newCrack(), tank: newCrack() })

const newCrack = (): Crack => ({ hits: 0, struck: null, joltAt: -Infinity })

export const isBroken = (world: World, id: BreakableId) => world.save.broken.includes(id)

const boxAround = ({ x, y, width, height }: Breakable): Box => ({ left: x - width / 2, top: y - height, right: x + width / 2, bottom: y })

export function strikeBreakables(world: World, attack: Attack, hitbox: Box): void {
  for (const target of Object.values(BREAKABLES)) {
    const crack = world.cracks[target.id]
    if (isBroken(world, target.id) || crack.struck === attack || !overlaps(hitbox, boxAround(target))) continue
    crack.struck = attack
    crack.hits++
    crack.joltAt = world.clock
    world.shake = Math.max(world.shake, 1)
    burst(world, target.x, target.y - target.height / 2, target.debris[0] ?? '#fff', 4, 50, 220)
    if (crack.hits < HITS) sounds.ventHit()
    else shatter(world, target)
  }
}

function shatter(world: World, target: Breakable): void {
  world.save.broken.push(target.id)
  world.shake = Math.max(world.shake, 3)
  target.crash()
  for (let i = 0; i < DEBRIS_COUNT; i++) {
    world.particles.push({
      x: target.x + (Math.random() - 0.5) * target.width, y: target.y - Math.random() * target.height,
      vx: (Math.random() - 0.5) * 110, vy: -30 - Math.random() * 90, life: 0.8 + Math.random(),
      color: target.debris[i % target.debris.length] ?? '#fff', gravity: 420, floor: 'ground', size: 1 + (i % 2),
    })
  }
}
