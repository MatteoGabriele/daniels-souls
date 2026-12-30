import { rockTone } from '#engine/materials'
import { addGlow, fillRect } from '#engine/pixel'
import { ROWS, TILE, WORLD_HEIGHT } from '../constants'
import { CAVE_MOUTH_COL, SHAFT_COL } from '../level'
import { drawTunnel, TUNNEL_FRAMES } from './tunnel'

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
const ROCK = { light: '#4a3030', seam: '#1c1014' }
const FLAME = ['#fff0b0', '#ff9a2a', '#e8561a']
const LOW_ROOF = 4 * TILE
const HALL_ROOF = 2 * TILE
const TUNNEL_ROOF = 5 * TILE
const MOUTH_WALL = 14
const FLARE = 16

export const FORGE_TORCHES: Point[] = [
  { x: 3624, y: 100 },
  ...TUNNEL_FRAMES.map((x) => ({ x, y: 112 })),
]

const PILLARS: Pillar[] = [
  { x: SHAFT.right, half: 9, top: LOW_ROOF },
  { x: 3624, half: 9, top: LOW_ROOF },
  { x: 236 * TILE + 12, half: 28, top: HALL_ROOF },
  { x: 259 * TILE + 8, half: 24, top: HALL_ROOF },
]

export function drawUnderforge(ctx: Ctx): void {
  fillRect(ctx, ROCK.seam, SHAFT.left - TILE, 0, SHAFT.right - SHAFT.left + TILE, WORLD_HEIGHT)
  drawShaft(ctx)

  for (const [i, pillar] of PILLARS.entries()) {
    drawPillar(ctx, pillar, 61 + i)
  }

  drawMouth(ctx)
  drawTunnel(ctx)
  drawChains(ctx)

  for (const torch of FORGE_TORCHES) {
    drawTorchBracket(ctx, torch)
  }
}

export function mouthEdge(y: number): number {
  const jag = Math.abs(Math.sin(y * 0.21) * 6 + Math.sin(y * 0.07) * 4)

  return MOUTH - Math.round(4 + jag)
}

function drawMouth(ctx: Ctx): void {
  for (let y = 0; y < WORLD_HEIGHT; y++) {
    const edge = mouthEdge(y)
    const left = MOUTH - MOUTH_WALL - 8 - Math.round(Math.abs(Math.sin(y * 0.13)) * 5)

    for (let x = left; x < edge; x++) {
      fillRect(ctx, rockTone(x, y, '#2f1e20'), x, y, 1, 1)
    }
  }
}

function drawPillar(ctx: Ctx, { x, half, top }: Pillar, seed: number): void {
  for (let y = top; y < FLOOR; y++) {
    const topFlare = Math.max(0, FLARE - (y - top))
    const bottomFlare = Math.max(0, FLARE - (FLOOR - y))
    const spread = topFlare ** 2 / 20 + bottomFlare ** 2 / 28

    const wobble = Math.sin(y * 0.3 + seed) * 1.5
    const left = Math.round(x - half - spread - wobble)
    const width = Math.round((half + spread) * 2 + wobble)

    for (let dx = 0; dx < width; dx++) {
      const pillarColor = dx > width - 5 ? '#1f1317' : '#33211f'

      fillRect(ctx, rockTone(left + dx, y, pillarColor), left + dx, y, 1, 1)
    }

    fillRect(ctx, ROCK.light, left, y, 1, 1)
  }
}

function drawShaft(ctx: Ctx): void {
  fillRect(ctx, '#0a0608', SHAFT.left, 0, SHAFT.right - SHAFT.left, FLOOR)

  const railColumns = [SHAFT.left + 3, SHAFT.left + 11]

  for (const x of railColumns) {
    fillRect(ctx, '#6a5446', x, 0, 1, FLOOR)
  }

  for (let y = 4; y < FLOOR; y += 6) {
    fillRect(ctx, '#6a5446', SHAFT.left + 3, y, 9, 1)
  }
}

function drawChains(ctx: Ctx): void {
  for (const [x, length, top] of [
    [3698, 10, LOW_ROOF],
    [3840, 24, HALL_ROOF],
    [3944, 30, HALL_ROOF],
    [4056, 18, HALL_ROOF],
    [4262, 12, TUNNEL_ROOF],
  ] as const) {
    for (let y = 0; y < length; y += 3) {
      const linkColor = y % 6 ? '#4a4044' : '#2e2629'

      fillRect(ctx, linkColor, x, top + y, 1, 2)
    }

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
