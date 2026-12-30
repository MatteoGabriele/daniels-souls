import type { Box } from '#engine/math'
import { overlaps } from '#engine/physics'
import { sounds } from './audio/sounds'
import type { Attack } from './entities'
import { vent, type Point } from './level'
import { burst, type World } from './world'

export interface VentState {
  hits: number
  struck: Attack | null
  joltAt: number
  openTime: number
}

export const VENT_SIZE = { width: 11, height: 13 }
const VENT_HITS = 3

const GRILLE = ['#646e7e', '#3e4552', '#242932']

const REACH = { x: 48, y: 40 }

const ventBox: Box = {
  left: vent.x - 2,
  top: vent.y - VENT_SIZE.height - 1,
  right: vent.x + VENT_SIZE.width,
  bottom: vent.y,
}

export const createVentState = (): VentState => ({
  hits: 0,
  struck: null,
  joltAt: -Infinity,
  openTime: 0,
})

export const isAtVent = ({ x, y }: Point) =>
  Math.abs(x - vent.x) < REACH.x && y <= vent.y && y > vent.y - REACH.y

export function strikeVent(world: World, attack: Attack, hitbox: Box): void {
  const state = world.vent

  if (
    world.save.ventOpen ||
    !isAtVent(world.player) ||
    state.struck === attack ||
    !overlaps(hitbox, ventBox)
  ) {
    return
  }

  state.struck = attack
  state.hits++
  state.joltAt = world.clock
  world.shake = Math.max(world.shake, 1)
  burst(world, vent.x, vent.y - VENT_SIZE.height / 2, '#9aa0ac', 4, 50, 220)

  if (state.hits < VENT_HITS) {
    sounds.ventHit()

    return
  }

  world.save.ventOpen = true
  world.shake = Math.max(world.shake, 2)
  sounds.ventBreak()
  dropGrille(world)
}

function dropGrille(world: World): void {
  for (let i = 0; i < 14; i++) {
    world.particles.push({
      x: vent.x + Math.random() * VENT_SIZE.width,
      y: vent.y - Math.random() * VENT_SIZE.height,
      vx: -20 - Math.random() * 50,
      vy: -30 - Math.random() * 40,
      life: 0.6 + Math.random() * 0.5,
      color: GRILLE[i % GRILLE.length] ?? '#5a606c',
      gravity: 400,
      floor: null,
      size: 1,
    })
  }
}
