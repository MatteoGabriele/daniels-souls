import { ROWS, TILE, WORLD_HEIGHT } from '../constants'
import { CAVE_MOUTH_COL, SHAFT_COL, UNDERGROUND_X } from '../level'
import { addGlow, fillRect, seededRandom } from '../pixel'

type Ctx = CanvasRenderingContext2D

interface Point {
  x: number
  y: number
}

interface Pillar {
  x: number
  half: number
  top: number
}

const FLOOR = (ROWS - 2) * TILE
const MOUTH = CAVE_MOUTH_COL * TILE
const SHAFT = { left: SHAFT_COL * TILE, right: (SHAFT_COL + 2) * TILE }
const ROCK = { body: '#2a1a1e', light: '#4a3030', seam: '#1c1014', vein: '#8a3016' }
const FLAME = ['#fff0b0', '#ff9a2a', '#e8561a']
const LOW_ROOF = 4 * TILE
const HALL_ROOF = 2 * TILE
const TUNNEL_ROOF = 5 * TILE
const MOUTH_WALL = 14
const FLARE = 16
export const FORGE_TORCHES: Point[] = [{ x: 2104, y: 100 }, { x: 2696, y: 112 }, { x: 2776, y: 112 }]

const PILLARS: Pillar[] = [
  { x: SHAFT.right, half: 9, top: LOW_ROOF },
  { x: 2104, half: 9, top: LOW_ROOF },
  { x: 141 * TILE + 12, half: 28, top: HALL_ROOF },
  { x: 164 * TILE + 8, half: 24, top: HALL_ROOF },
  { x: 2696, half: 9, top: TUNNEL_ROOF },
  { x: 2776, half: 9, top: TUNNEL_ROOF },
]

export function drawUnderforge(ctx: Ctx): void {
  fillRect(ctx, ROCK.seam, UNDERGROUND_X, 0, SHAFT.right - UNDERGROUND_X, WORLD_HEIGHT)
  drawShaft(ctx)
  for (const [i, pillar] of PILLARS.entries()) drawPillar(ctx, pillar, 61 + i)
  drawMouth(ctx)
  drawChains(ctx)
  for (const torch of FORGE_TORCHES) drawTorchBracket(ctx, torch)
}

export function mouthEdge(y: number): number {
  return MOUTH - Math.round(4 + Math.abs(Math.sin(y * 0.21) * 6 + Math.sin(y * 0.07) * 4))
}

function drawMouth(ctx: Ctx): void {
  for (let y = 0; y < WORLD_HEIGHT; y++) {
    const edge = mouthEdge(y)
    const left = MOUTH - MOUTH_WALL - 8 - Math.round(Math.abs(Math.sin(y * 0.13)) * 5)
    fillRect(ctx, y % 9 === 0 ? ROCK.seam : ROCK.body, left, y, edge - left, 1)
  }
}

function drawPillar(ctx: Ctx, { x, half, top }: Pillar, seed: number): void {
  const random = seededRandom(seed)
  for (let y = top; y < FLOOR; y++) {
    const spread = Math.max(0, FLARE - (y - top)) ** 2 / 20 + Math.max(0, FLARE - (FLOOR - y)) ** 2 / 28
    const wobble = Math.sin(y * 0.3 + seed) * 1.5
    const left = Math.round(x - half - spread - wobble)
    const width = Math.round((half + spread) * 2 + wobble)
    fillRect(ctx, y % 9 === 0 ? ROCK.seam : ROCK.body, left, y, width, 1)
    fillRect(ctx, ROCK.light, left, y, 2, 1)
    fillRect(ctx, ROCK.seam, left + width - 3, y, 3, 1)
  }
  for (let i = 0; i < 22; i++) {
    fillRect(ctx, random() > 0.8 ? ROCK.vein : ROCK.light, x - half + random() * (half * 2 - 4), top + random() * (FLOOR - top), 1 + Math.round(random() * 3), 1)
  }
}

function drawShaft(ctx: Ctx): void {
  fillRect(ctx, '#0a0608', SHAFT.left, 0, SHAFT.right - SHAFT.left, FLOOR)
  for (const x of [SHAFT.left + 3, SHAFT.left + 11]) fillRect(ctx, '#6a5446', x, 0, 1, FLOOR)
  for (let y = 4; y < FLOOR; y += 6) fillRect(ctx, '#6a5446', SHAFT.left + 3, y, 9, 1)
}

function drawChains(ctx: Ctx): void {
  for (const [x, length, top] of [[2178, 10, LOW_ROOF], [2320, 24, HALL_ROOF], [2424, 30, HALL_ROOF], [2536, 18, HALL_ROOF], [2742, 12, TUNNEL_ROOF]] as const) {
    for (let y = 0; y < length; y += 3) fillRect(ctx, y % 6 ? '#4a4044' : '#2e2629', x, top + y, 1, 2)
    fillRect(ctx, '#5a5054', x - 1, top + length, 3, 2)
  }
}

function drawTorchBracket(ctx: Ctx, { x, y }: Point): void {
  fillRect(ctx, '#3a3236', x - 1, y, 3, 8)
  fillRect(ctx, '#5a4a40', x - 2, y - 2, 5, 2)
}

export function drawTorches(ctx: Ctx, clock: number): void {
  for (const { x, y } of FORGE_TORCHES) {
    const flick = Math.floor(clock * 10 + x) % 3
    fillRect(ctx, FLAME[2] ?? '#e8561a', x - 2, y - 5, 5, 3)
    fillRect(ctx, FLAME[1] ?? '#ff9a2a', x - 1, y - 7 - flick, 3, 3 + flick)
    fillRect(ctx, FLAME[0] ?? '#fff0b0', x, y - 6, 1, 2)
    addGlow(ctx, 'rgba(255,140,50,.4)', x, y - 6, 16, 0.6)
  }
}
