import { GRAVITY, TILE, WORLD_HEIGHT } from './constants'
import type { Particle } from './entities'
import { isFloor, isSolid } from './physics'
import { tearUpRubble } from './impact'
import { flyToPlayer } from './catFetch'
import { updateRescue } from './secondChance'
import type { World } from './world'

export const SMOKE_TIME = 0.35
const WAVE_SPEED = 135

export function updateEffects(world: World, dt: number): void {
  updateSmokes(world, dt)
  updateEssences(world, dt)
  updateParticles(world, dt)
  updateWaves(world, dt)
  updateRescue(world, dt)
  world.dents = world.dents.filter((dent) => (dent.time += dt) < dent.life)
  world.floaters = world.floaters.filter((floater) => (floater.time += dt) < 0.9)
  world.shake = Math.max(0, world.shake - dt * 30)
}

function updateSmokes(world: World, dt: number): void {
  world.smokes = world.smokes.filter((smoke) => {
    smoke.time += dt
    if (smoke.time < SMOKE_TIME) return true
    for (let i = 0; i < smoke.souls; i++) {
      world.essences.push({ x: smoke.x + (i - (smoke.souls - 1) / 2) * 7, y: smoke.y - 12, vy: -40, onGround: false, age: 0, cacheKey: null, gone: false, fetched: false })
    }
    return false
  })
}

function updateEssences(world: World, dt: number): void {
  for (const essence of world.essences) {
    essence.age += dt
    if (essence.fetched) {
      flyToPlayer(world, essence, dt)
      continue
    }
    if (essence.onGround) continue
    essence.vy = Math.min(essence.vy + GRAVITY * 0.5 * dt, 250)
    const nextY = essence.y + essence.vy * dt
    const col = Math.floor(essence.x / TILE)
    const row = Math.floor(nextY / TILE)
    if (essence.vy > 0 && isFloor(col, row, world.blocked) && essence.y <= row * TILE + 1) {
      essence.y = row * TILE
      essence.onGround = true
      essence.age = 0
    } else {
      essence.y = nextY
    }
    if (essence.y > WORLD_HEIGHT + 20) essence.gone = true
  }
  world.essences = world.essences.filter((essence) => !essence.gone)
}

function updateParticles(world: World, dt: number): void {
  world.particles = world.particles.filter((particle) => {
    particle.life -= dt
    particle.vy += particle.gravity * dt
    particle.x += particle.vx * dt
    if (particle.floor === 'ground') landOnGround(world, particle, dt)
    else landOnLine(particle, dt)
    return particle.life > 0 && particle.y < WORLD_HEIGHT + 20
  })
}

function landOnLine(particle: Particle, dt: number): void {
  particle.y += particle.vy * dt
  if (particle.floor === null || particle.floor === 'ground' || particle.y < particle.floor) return
  particle.y = particle.floor
  particle.vy = 0
  particle.vx *= 0.5
  particle.gravity = 0
}

function landOnGround(world: World, particle: Particle, dt: number): void {
  const nextY = particle.y + particle.vy * dt
  const row = Math.floor(nextY / TILE)
  const onFloor = particle.vy >= 0 && particle.y <= row * TILE + 1 && isFloor(Math.floor(particle.x / TILE), row, world.blocked)
  if (!onFloor) {
    particle.y = nextY
    return
  }
  particle.y = row * TILE
  particle.vy = 0
  particle.vx *= 0.5
}

function updateWaves(world: World, dt: number): void {
  world.waves = world.waves.filter((wave) => {
    wave.time += dt
    wave.x += wave.direction * WAVE_SPEED * dt
    tearUpRubble(world, wave, dt)
    const col = Math.floor((wave.x + wave.direction * 4) / TILE)
    const blocked = isSolid(col, Math.floor((wave.y - 4) / TILE), world.blocked)
    const grounded = isFloor(col, Math.floor((wave.y + 1) / TILE), world.blocked)
    return !blocked && grounded && wave.time < wave.life
  })
}
