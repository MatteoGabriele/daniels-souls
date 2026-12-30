import { sounds } from './audio/sounds'
import type { Shockwave } from './entities'
import type { World } from './world'

export interface Impact {
  radius: number
  chunks: number
  dust: number
  fallingRocks: number
  shake: number
}

export const BOSS_QUAKE: Impact = { radius: 14, chunks: 34, dust: 22, fallingRocks: 10, shake: 12 }

const RUBBLE = ['#6a5068', '#4a3a4c', '#8a7488', '#2a2030']
const DUST = ['#8a7a86', '#6a5e68', '#a8989e']
const SPARK = '#ff9ad0'
const DENT_LIFE = 5
const RUBBLE_RATE = 40
const SKY_DROP = 110
const SKY_SPREAD = 150

const pick = (colors: readonly string[], i: number) => colors[i % colors.length] ?? '#555'

export function groundImpact(world: World, x: number, floor: number, impact: Impact): void {
  world.dents.push({ x, y: floor, radius: impact.radius, time: 0, life: DENT_LIFE })

  for (let i = 0; i < impact.chunks; i++) {
    const side = i % 2 ? 1 : -1
    const isBig = i % 3 === 0
    const extraSize = isBig ? 2 : i % 2

    world.particles.push({
      x: x + side * Math.random() * impact.radius,
      y: floor - 2,
      vx: side * (30 + Math.random() * 6 * impact.radius),
      vy: -80 - Math.random() * 12 * impact.radius,
      life: 1.4 + Math.random() * 0.8,
      color: pick(RUBBLE, i),
      gravity: 520,
      floor: 'ground',
      size: 1 + extraSize,
    })
  }

  for (let i = 0; i < impact.dust; i++) {
    world.particles.push({
      x: x + (Math.random() - 0.5) * impact.radius * 2.4,
      y: floor - 1 - Math.random() * 4,
      vx: (Math.random() - 0.5) * 50,
      vy: -10 - Math.random() * 30,
      life: 0.6 + Math.random() * 0.8,
      color: pick(DUST, i),
      gravity: -15,
      floor: null,
      size: 1,
    })
  }

  for (let i = 0; i < impact.chunks / 2; i++) {
    world.particles.push({
      x,
      y: floor - 1,
      vx: (Math.random() - 0.5) * 220,
      vy: -40 - Math.random() * 160,
      life: 0.25 + Math.random() * 0.25,
      color: i % 3 ? SPARK : '#ffffff',
      gravity: 500,
      floor: null,
      size: 1,
    })
  }

  for (let i = 0; i < impact.fallingRocks; i++) {
    world.particles.push({
      x: x + (Math.random() - 0.5) * SKY_SPREAD * 2,
      y: floor - SKY_DROP - Math.random() * 40,
      vx: (Math.random() - 0.5) * 20,
      vy: Math.random() * 40,
      life: 3,
      color: pick(RUBBLE, i),
      gravity: 360,
      floor: 'ground',
      size: 2 + (i % 2),
    })
  }

  world.shake = Math.max(world.shake, impact.shake)
  sounds.quake()
}

export function tearUpRubble(world: World, wave: Shockwave, dt: number): void {
  if (Math.random() > RUBBLE_RATE * wave.scale * dt) {
    return
  }

  world.particles.push({
    x: wave.x - wave.direction * Math.random() * 6,
    y: wave.y - 2,
    vx: -wave.direction * (10 + Math.random() * 40),
    vy: -60 - Math.random() * 70 * wave.scale,
    life: 1,
    color: wave.friendly ? '#7a6a50' : pick(RUBBLE, Math.floor(wave.time * 60)),
    gravity: 480,
    floor: 'ground',
    size: 1 + Math.floor(Math.random() * 2),
  })
}
