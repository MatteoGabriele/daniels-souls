import { ball, limb, noise, part } from '#engine/baker'

export const SUN_RADIUS = 35
const TURNS = 36
const CENTER_Y = SUN_RADIUS
const RAYS = [1, 0.78, 0.94, 0.72, 1, 0.83, 0.94, 0.67, 1, 0.78, 0.89, 0.72]
const TWIST = [0, 0.05, -0.04, 0.06, -0.02, 0.04, -0.05, 0.03, 0.01, -0.06, 0.04, -0.03]
const BEND = 0.1
const VEIN = 0.04

const LINE = '#6a2018'

const crust = {
  grain: (x, y, z) => (noise(x * 0.5, y * 0.5, z * 0.5) - 0.5) * 0.24,
  shine: 0.3,
  gloss: 16,
}

export const SUN_MATERIALS = {
  crust: {
    ramp: ['#2e0c14', '#6a2018', '#a83c26', '#d85e38', '#f0845a', '#ffb088', '#ffe0c0'],
    ...crust,
  },
  backRay: { ramp: ['#24080f', '#4a1414', '#7a281e', '#a8422a', '#cc6440', '#e88c62'], ...crust },
  vein: { ramp: ['#b8501c', '#e88428', '#ffb83c', '#ffe07a'], glow: 0.35, line: LINE },
  hot: {
    ramp: ['#8a0c10', '#d01c18', '#ff3c28', '#ff7a4a', '#ffc490'],
    glow: 0.3,
    line: '#8a0c10',
  },
  socket: { ramp: ['#1a060a', '#2e0c10', '#4e1814', '#74281a'] },
  orb: {
    ramp: ['#a85a14', '#dc8c1c', '#f8b830', '#ffdc68', '#fff6c0', '#ffffff'],
    glow: 0.06,
    shine: 0.55,
    gloss: 34,
    isExact: true,
    line: LINE,
  },
  slit: { ramp: ['#7a0a10', '#a81016', '#d82020'], glow: 0.1, line: '#8a0c10' },
}

const point = (angle, reach, z) => [Math.cos(angle) * reach, Math.sin(angle) * reach, z]

function sunParts({ angle, reach, hotFrom, isGlaring }) {
  const shapes = [ball([0, 0, 0], [14.5, 14.5, 8.5], 'crust')]

  RAYS.forEach((share, index) => {
    const at = (index / RAYS.length) * Math.PI * 2 + TWIST[index]
    const length = share * SUN_RADIUS * reach
    const middle = point(at + BEND * 0.4, length * 0.62, 1.5)

    shapes.push(
      limb(point(at, 7, 0), middle, 6, 3.9, 'crust', 2.5),
      limb(middle, point(at + BEND, length - 0.8, 0), 3.9, 0.8, 'crust', 1),
    )

    const back = at + Math.PI / RAYS.length

    shapes.push(
      limb(point(back, 7, -6), point(back - BEND, length * 0.78, -7), 4.6, 0.7, 'backRay'),
    )
  })

  const core = [
    ball([0, 0, 6.5], [8.4, 8.4, 3.4], 'socket'),
    ball([0, 0, 8.6], [5.8, 5.8, 4], 'orb'),
  ]

  if (isGlaring) {
    core.push(ball([0, 0, 12], [1.2, 4.6, 1.5], 'slit'))
  }

  const options = {
    at: [0, CENTER_Y, 0],

    bumps: (x, y, z, material) => {
      if (material === 'crust') {
        return -noise(x * 0.6, y * 0.6, z * 0.6) * 0.8
      }

      return 0
    },
  }

  return [
    part(markRays(shapes, hotFrom), { ...options, turn: angle, bound: [0, 0, 0, SUN_RADIUS + 2] }),
    part(core, { ...options, bound: [0, 0, 8, 12] }),
  ]
}

const markRays = (shapes, hotFrom) => {
  const markedShapes = shapes.map((shape) => {
    if (shape.material === 'crust' && hotFrom < 1) {
      return { ...shape, material: `crustHot${hotFrom}` }
    }

    return shape
  })

  return markedShapes
}

function isVein(x, y, z) {
  const isOnFront = z > 3 && Math.hypot(x, y) < 19
  const height = noise(x * 0.24 + 7, y * 0.24, 2)

  return isOnFront && Math.abs(height - 0.5) < VEIN
}

function crustWith(hotFrom) {
  function swapMaterial(x, y, z) {
    if (Math.hypot(x, y) > SUN_RADIUS * hotFrom) {
      return 'hot'
    }

    if (isVein(x, y, z)) {
      return 'vein'
    }

    return undefined
  }

  return {
    ...SUN_MATERIALS.crust,

    swap: swapMaterial,
  }
}

Object.assign(SUN_MATERIALS, {
  crust: crustWith(1),
  'crustHot0.6': crustWith(0.6),
  'crustHot0.5': crustWith(0.5),
})

const turning = (options) => {
  const frames = Array.from({ length: TURNS }, (_, index) =>
    sunParts({
      angle: (index / TURNS) * Math.PI * 2,
      reach: 1,
      hotFrom: 1,
      isGlaring: false,
      ...options,
    }),
  )

  return frames
}

export const SUN_CLIPS = {
  spin: turning({}),
  glare: turning({ reach: 0.88, hotFrom: 0.6, isGlaring: true }),
  scorch: turning({ hotFrom: 0.5 }),
}
