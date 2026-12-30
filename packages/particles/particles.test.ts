import { describe, expect, it } from 'vite-plus/test'
import { createBurst, updateParticles, type Ground, type Particle } from './index.ts'

const ground: Ground = { tileSize: 16, bottom: 200, isFloor: (_, row) => row === 4 }

const particle = (change: Partial<Particle>): Particle => ({
  x: 8,
  y: 40,
  vx: 20,
  vy: 50,
  life: 5,
  color: '#fff',
  gravity: 400,
  floor: null,
  size: 1,
  ...change,
})

function run(start: Particle, steps: number): Particle[] {
  let particles = [start]

  for (let step = 0; step < steps; step++) {
    particles = updateParticles(particles, 1 / 60, ground)
  }

  return particles
}

describe('updateParticles', () => {
  it('stops a particle on its line', () => {
    expect(run(particle({ floor: 60 }), 60)).toMatchObject([{ y: 60, vy: 0 }])
  })

  it('stops a particle on the tiles', () => {
    expect(run(particle({ floor: 'ground' }), 60)).toMatchObject([{ y: 64 }])
  })

  it('removes a particle at the end of its life or below the map', () => {
    expect(run(particle({ life: 0.1 }), 10)).toEqual([])
    expect(run(particle({ y: 195 }), 10)).toEqual([])
  })
})

describe('createBurst', () => {
  it('creates the given number of particles at one point', () => {
    const burst = createBurst({ x: 3, y: 4, color: '#f00', count: 6 })

    expect(burst).toHaveLength(6)

    for (const piece of burst) {
      expect(piece).toMatchObject({ x: 3, y: 4, color: '#f00' })
    }
  })
})
