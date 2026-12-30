import { sounds } from './audio/sounds'
import type { Enemy } from './entities'
import { burst, type World } from './world'

const SLASH_LENGTH = 20
const CLEAVE_REACH = 24
const SLASH_ANGLES = [0.8, -0.8, 1.35]

export function slashMark(world: World, enemy: Enemy, combo: number): void {
  const angle = SLASH_ANGLES[combo] ?? 0.8
  const x = enemy.x
  const y = enemy.y - Math.min(enemy.height, 18) * 0.55
  const dx = Math.cos(angle) * world.player.facing
  const dy = Math.sin(angle)

  for (let s = -SLASH_LENGTH / 2; s <= SLASH_LENGTH / 2; s++) {
    const core = Math.abs(s) < SLASH_LENGTH / 3

    world.particles.push({
      x: x + dx * s,
      y: y + dy * s,
      vx: 0,
      vy: 0,
      life: core ? 0.12 : 0.07,
      color: core ? '#ffffff' : '#ffe9a8',
      gravity: 0,
      floor: null,
      size: 1,
    })
  }

  burst(world, x, y, '#fff6d8', 8, 130)

  const freeze = combo === 2 ? 0.12 : 0.07

  world.freeze = Math.max(world.freeze, freeze)

  const shake = combo === 2 ? 6 : 3

  world.shake = Math.max(world.shake, shake)
  sounds.swordHit(combo === 2)
}

export function cleaveImpact(world: World): void {
  const player = world.player
  const x = player.x + player.facing * CLEAVE_REACH
  const floor = player.y

  world.waves.push({
    x,
    y: floor,
    direction: player.facing,
    scale: 1,
    time: 0,
    life: 0.7,
    friendly: true,
    struck: new Set(),
  })

  for (let i = 0; i < 16; i++) {
    world.particles.push({
      x,
      y: floor - 1,
      vx: (Math.random() - 0.5) * 160,
      vy: -60 - Math.random() * 140,
      life: 0.3 + Math.random() * 0.3,
      color: i % 3 ? '#ffe27a' : '#ffffff',
      gravity: 500,
      floor: null,
      size: 1,
    })
  }

  for (let i = 0; i < 14; i++) {
    world.particles.push({
      x: x + (Math.random() - 0.5) * 14,
      y: floor - 2,
      vx: (Math.random() - 0.5) * 70,
      vy: -20 - Math.random() * 50,
      life: 1 + Math.random() * 0.6,
      color: i % 2 ? '#6a6270' : '#4a4250',
      gravity: 260,
      floor,
      size: 2,
    })
  }

  world.shake = Math.max(world.shake, 8)
  world.freeze = Math.max(world.freeze, 0.06)
  sounds.swordSlam()
}
