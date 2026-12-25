import type { Enemy } from './entities'
import { UNDERGROUND_X } from './level'
import type { Matteo } from './matteo'
import type { World } from './world'

export interface Sweep {
  time: number
}

export const SWEEP = { time: 1, range: 280 }
const SWEEP_PERIOD = 3.4
export const SPOT_TIME = 4.2

export const createSweep = (): Sweep => ({ time: SWEEP.time })

export const isSweeping = (sweep: Sweep) => sweep.time < SWEEP.time

export const sweepRadius = (sweep: Sweep) => (sweep.time / SWEEP.time) * SWEEP.range

export const inSameHalf = (a: number, b: number) => a < UNDERGROUND_X === b < UNDERGROUND_X

const canSweep = (world: World) => !world.hud.cinematic && !world.monologue && !world.gatesClosed && !world.climb

export function updateSweep(world: World, matteo: Matteo, dt: number): void {
  const { sweep, spotted } = matteo
  sweep.time += dt
  if (sweep.time >= SWEEP_PERIOD) sweep.time = canSweep(world) ? 0 : SWEEP.time
  for (const [enemy, left] of spotted) {
    if (left <= dt || !isAsleep(enemy)) spotted.delete(enemy)
    else spotted.set(enemy, left - dt)
  }
  if (!isSweeping(sweep)) return
  for (const enemy of world.enemies) {
    if (isAsleep(enemy) && inSameHalf(enemy.x, matteo.x) && Math.abs(enemy.x - matteo.x) < sweepRadius(sweep)) spotted.set(enemy, SPOT_TIME)
  }
}

const isAsleep = (enemy: Enemy) => !enemy.dead && enemy.kind === 'agent' && enemy.state === 'dormant'
