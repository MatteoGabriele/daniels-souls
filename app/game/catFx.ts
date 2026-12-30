import { sounds } from './audio/sounds'
import type { Enemy } from './entities'
import { burst, type World } from './world'

const MARK_LENGTH = 7
const MARK_GAP = 3
export const FUR = '#f2f0ea'
const DUST = ['#8a8e9a', '#6a6e7a']
const DUST_COUNT = 3

export function clawMarks(world: World, enemy: Enemy, facing: number): void {
  const x = enemy.x - facing * 3
  const y = enemy.y - enemy.height + 3

  for (let claw = -1; claw <= 1; claw++) {
    for (let step = 0; step < MARK_LENGTH; step++) {
      const core = step > 0 && step < MARK_LENGTH - 1

      world.particles.push({
        x: x + facing * (claw * MARK_GAP + step * 0.7),
        y: y + step + Math.abs(claw),
        vx: 0,
        vy: 0,
        life: core ? 0.2 : 0.12,
        color: core ? '#ffffff' : '#ff8a9a',
        gravity: 0,
        floor: null,
        size: 1,
      })
    }
  }

  burst(world, enemy.x, y + 3, FUR, 3, 40, 200)
  world.freeze = Math.max(world.freeze, 0.04)
  world.shake = Math.max(world.shake, 1)
}

const PAW_SPREAD = [-16, 0, 16]
const LANDING_SHAKE = 1.5

export function heavyLanding(world: World, x: number, y: number): void {
  for (const side of PAW_SPREAD) {
    pawDust(world, x + side, y)
  }

  world.shake = Math.max(world.shake, LANDING_SHAKE)
  sounds.battleLand()
}

export function pawDust(world: World, x: number, y: number): void {
  for (let i = 0; i < DUST_COUNT; i++) {
    world.particles.push({
      x: x + (Math.random() - 0.5) * 6,
      y: y - 1,
      vx: (Math.random() - 0.5) * 50,
      vy: -10 - Math.random() * 20,
      life: 0.2 + Math.random() * 0.15,
      color: DUST[i % DUST.length] ?? '#8a8e9a',
      gravity: 160,
      floor: y,
      size: 1,
    })
  }
}
