export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  /** The time that is left, in seconds. */
  life: number
  color: string
  gravity: number
  /** The line where the particle lands, `ground` for the tiles of the map, or null to fall forever. */
  floor: number | 'ground' | null
  size: number
}

export interface Ground {
  tileSize: number
  /** The particles below this line disappear. */
  bottom: number
  isFloor: (col: number, row: number) => boolean
}

export interface Burst {
  x: number
  y: number
  color: string
  count: number
  speed?: number
  gravity?: number
}

const LANDING_MARGIN = 1
const GRIP = 0.5

/** Creates particles that fly from one point in all directions, a little more up than down. */
export function createBurst({ x, y, color, count, speed = 60, gravity = 0 }: Burst): Particle[] {
  const burst = Array.from({ length: count }, () => {
    const angle = Math.random() * Math.PI * 2
    const velocity = speed * (0.5 + Math.random() * 0.5)

    return {
      x,
      y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity - speed * 0.3,
      life: 0.4 + Math.random() * 0.3,
      color,
      gravity,
      floor: null,
      size: 1,
    }
  })

  return burst
}

/** Moves the particles. Returns the ones that are still visible. */
export function updateParticles(
  particles: readonly Particle[],
  seconds: number,
  ground: Ground,
): Particle[] {
  const living = particles.filter((particle) => {
    particle.life -= seconds
    particle.vy += particle.gravity * seconds
    particle.x += particle.vx * seconds

    if (particle.floor === 'ground') {
      landOnGround(particle, seconds, ground)
    } else {
      landOnLine(particle, particle.floor, seconds)
    }

    return particle.life > 0 && particle.y < ground.bottom
  })

  return living
}

function landOnLine(particle: Particle, line: number | null, seconds: number): void {
  particle.y += particle.vy * seconds

  if (line === null || particle.y < line) {
    return
  }

  stopAt(particle, line)
  particle.gravity = 0
}

function landOnGround(particle: Particle, seconds: number, { tileSize, isFloor }: Ground): void {
  const nextY = particle.y + particle.vy * seconds
  const row = Math.floor(nextY / tileSize)
  const top = row * tileSize

  const lands =
    particle.vy >= 0 &&
    particle.y <= top + LANDING_MARGIN &&
    isFloor(Math.floor(particle.x / tileSize), row)

  if (lands) {
    stopAt(particle, top)
  } else {
    particle.y = nextY
  }
}

function stopAt(particle: Particle, y: number): void {
  particle.y = y
  particle.vy = 0
  particle.vx *= GRIP
}
