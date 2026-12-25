import { sounds } from './audio/sounds'
import type { Attack } from './entities'
import { TILE } from './constants'
import { floorY, grilleSpot, ROOFTOP_OPEN, ropeSpot, type Point } from './level'
import { overlaps, type Box } from './physics'
import { VENT_SIZE } from './vent'
import { burst, type World } from './world'

export type BreakableId = 'pizza' | 'tank' | 'duckTank' | 'grille' | 'ceilingPanel'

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
const GLASS = ['#bff4ff', '#5ad0d8', '#2a8a9a']
const DEBRIS_COUNT = 22

export const BREAKABLES: Record<BreakableId, Breakable> = {
  pizza: { id: 'pizza', x: 91, y: floorY(5), width: 16, height: 20, debris: ['#c9a06a', '#e0bc84', '#c0263a'], crash: sounds.boxesFall },
  tank: { id: 'tank', x: 342 * TILE + 8, y: 5 * TILE, width: 18, height: 34, debris: GLASS, crash: sounds.glassBreak },
  duckTank: { id: 'duckTank', x: 311 * TILE, y: 5 * TILE, width: 18, height: 34, debris: GLASS, crash: sounds.glassBreak },
  grille: { id: 'grille', x: grilleSpot.x, y: grilleSpot.y, width: 8, height: VENT_SIZE.height, debris: ['#8a909e', '#5a606c', '#c8ccd4'], crash: sounds.ventBreak },
  ceilingPanel: { id: 'ceilingPanel', x: ropeSpot.x, y: 50, width: 18, height: 6, debris: ['#3a3e48', '#a8a498', '#20242e'], crash: sounds.ventBreak },
}

export const createCracks = (): Record<BreakableId, Crack> => ({ pizza: newCrack(), tank: newCrack(), duckTank: newCrack(), grille: newCrack(), ceilingPanel: newCrack() })

const newCrack = (): Crack => ({ hits: 0, struck: null, joltAt: -Infinity })

export const isBroken = (world: World, id: BreakableId) => world.save.broken.includes(id)

const isSealed = (id: BreakableId) => id === 'ceilingPanel' && !ROOFTOP_OPEN

const boxAround = ({ x, y, width, height }: Breakable): Box => ({ left: x - width / 2, top: y - height, right: x + width / 2, bottom: y })

export function strikeBreakables(world: World, attack: Attack, hitbox: Box): void {
  for (const target of Object.values(BREAKABLES)) {
    const crack = world.cracks[target.id]
    if (isSealed(target.id) || isBroken(world, target.id) || crack.struck === attack || !overlaps(hitbox, boxAround(target))) continue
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
  scatterDebris(world, target, target.debris)
}

export function scatterDebris(world: World, target: Point & { width: number; height: number }, debris: string[]): void {
  for (let i = 0; i < DEBRIS_COUNT; i++) {
    world.particles.push({
      x: target.x + (Math.random() - 0.5) * target.width, y: target.y - Math.random() * target.height,
      vx: (Math.random() - 0.5) * 110, vy: -30 - Math.random() * 90, life: 0.8 + Math.random(),
      color: debris[i % debris.length] ?? '#fff', gravity: 420, floor: 'ground', size: 1 + (i % 2),
    })
  }
}
