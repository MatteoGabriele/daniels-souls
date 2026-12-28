import { ROWS, TILE } from '../constants'
import type { Area } from '../level'
import { fillRect, noise } from '../pixel'
import { BLOCK, layCourses, SLAB, type Course } from './materials/courses'
import { isCrack, rockTone } from './materials/rock'
import { closeTone, scaleTone } from './materials/tone'

type Ctx = CanvasRenderingContext2D
type Material = 'slab' | 'block' | 'rock' | 'earth' | 'dark'

interface Ground {
  color: string
  material: Material
}

export const GROUND: Record<Area, Ground> = {
  yard: { color: '#4a3424', material: 'earth' },
  campus: { color: '#9a9eaa', material: 'block' },
  office: { color: '#5a5e6a', material: 'slab' },
  servers: { color: '#3a3e48', material: 'slab' },
  forge: { color: '#3e2c2e', material: 'rock' },
  sewer: { color: '#3e2c2e', material: 'rock' },
  watchRoom: { color: '#3e2c2e', material: 'rock' },
  peaks: { color: '#3a2e34', material: 'rock' },
  dataCenter: { color: '#2a2e38', material: 'slab' },
  archive: { color: '#4a4440', material: 'slab' },
  quench: { color: '#2e424a', material: 'block' },
  duct: { color: '#08090c', material: 'dark' },
  service: { color: '#3e4046', material: 'slab' },
  attic: { color: '#4a3c34', material: 'block' },
  roof: { color: '#7a7e8a', material: 'slab' },
  loft: { color: '#2a3440', material: 'slab' },
}

const FLOOR_FACE = (ROWS - 2) * TILE + 5
const COURSES: Partial<Record<Material, Omit<Course, 'color'>>> = { slab: SLAB, block: BLOCK }
const SCORCHED = { color: '#2a2024', deep: '#c8542a', high: '#6a2418' }

export function drawGround(ctx: Ctx, area: Area, col: number, row: number): void {
  const { color, material } = GROUND[area]
  const [left, top] = [col * TILE, row * TILE]
  const course = COURSES[material]
  if (course) layCourses(ctx, { left, top, width: TILE, height: TILE }, { ...course, color, originY: FLOOR_FACE })
  else if (material === 'rock') drawRock(ctx, color, left, top)
  else fillRect(ctx, color, left, top, TILE, TILE)
  if (material === 'earth') drawEarth(ctx, color, left, top)
}

function drawRock(ctx: Ctx, color: string, left: number, top: number): void {
  for (let y = top; y < top + TILE; y++) for (let x = left; x < left + TILE; x++) fillRect(ctx, rockTone(x, y, color), x, y, 1, 1)
}

function drawEarth(ctx: Ctx, color: string, left: number, top: number): void {
  for (let dy = 0; dy < TILE; dy += 4) fillRect(ctx, closeTone(color, noise(Math.floor(left / 32) + (top + dy) * 31) * 0.8), left, top + dy, TILE, 4)
  for (let i = 0; i < 9; i++) {
    const pick = noise(left * 3 + top * 7 + i * 13)
    fillRect(ctx, scaleTone(color, pick > 0.6 ? 1.3 : 0.76), left + noise(left + top + i * 5) * 13, top + noise(left + top * 3 + i * 11) * 14, 1 + Math.floor(pick * 3), 1 + Math.round(pick))
  }
}

export function drawScorchedRock(ctx: Ctx, left: number, top: number, isDeep: boolean): void {
  drawRock(ctx, SCORCHED.color, left, top)
  for (let y = top; y < top + TILE; y++) {
    for (let x = left; x < left + TILE; x++) if (noise(x * 7 + y * 13) > 0.7 && isCrack(x, y)) fillRect(ctx, isDeep ? SCORCHED.deep : SCORCHED.high, x, y, 1, 1)
  }
}
