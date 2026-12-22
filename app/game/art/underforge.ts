import { ROWS, TILE, WORLD_HEIGHT } from '../constants'
import { CAVE_MOUTH_COL, SHAFT_COL, UNDERGROUND_X } from '../level'
import { addGlow, fillRect, seededRandom } from '../pixel'

type Ctx = CanvasRenderingContext2D

interface Point {
  x: number
  y: number
}

interface Fall {
  x: number
  top: number
  bottom: number
  phase: number
}

const FLOOR = (ROWS - 2) * TILE
const LEFT = UNDERGROUND_X
const MOUTH = CAVE_MOUTH_COL * TILE
const SHAFT = { left: SHAFT_COL * TILE, right: (SHAFT_COL + 2) * TILE }
const HALL = { left: 143 * TILE, right: 164 * TILE, top: 2 * TILE }
const ROCK = { body: '#1a1014', seam: '#22161a', vein: '#7a2614', dust: '#2c1d22' }
const HALL_AIR = ['#3a1216', '#4a1818', '#5e2018', '#742c1a']
const FAR_PEAK = { body: '#2c1418', rim: '#b04a22' }
const NEAR_PEAK = { body: '#180a0e', rim: '#7a2a16' }
const MOLTEN = ['#fff0b0', '#ffd060', '#ff9a2a', '#e8561a']
const MOULD_HEAT = ['#ff9a2a', '#d8561a', '#a83a14', '#6a2412']
const CRUCIBLE = { x: 2575, y: 60 }
const LEDGE = { left: 2484, right: 2620, y: 112 }
export const MOULDS: number[] = [2500, 2530, 2566, 2598]
export const FORGE_TORCHES: Point[] = [{ x: 2104, y: 100 }, { x: 2696, y: 108 }, { x: 2776, y: 108 }]

const FALLS: Fall[] = [
  { x: 2330, top: 70, bottom: 150, phase: 0 },
  { x: 2410, top: 52, bottom: 150, phase: 1.7 },
  { x: 2470, top: 80, bottom: 150, phase: 3.1 },
]

export function drawUnderforge(ctx: Ctx): void {
  drawBackWall(ctx)
  drawShaft(ctx)
  drawHall(ctx)
  drawChains(ctx)
  for (const torch of FORGE_TORCHES) drawTorchBracket(ctx, torch)
}

function mouthEdge(y: number): number {
  return MOUTH - Math.round(4 + Math.abs(Math.sin(y * 0.21) * 6 + Math.sin(y * 0.07) * 4))
}

function drawBackWall(ctx: Ctx): void {
  const random = seededRandom(61)
  for (let y = 0; y < WORLD_HEIGHT; y++) {
    const right = mouthEdge(y)
    fillRect(ctx, y % 9 === 0 ? ROCK.seam : ROCK.body, LEFT, y, right - LEFT, 1)
  }
  for (let i = 0; i < 520; i++) {
    const x = LEFT + random() * (MOUTH - LEFT - 16)
    fillRect(ctx, random() > 0.85 ? ROCK.vein : ROCK.dust, x, random() * WORLD_HEIGHT, 1 + Math.round(random() * 3), 1)
  }
}

function drawShaft(ctx: Ctx): void {
  fillRect(ctx, '#0a0608', SHAFT.left, 0, SHAFT.right - SHAFT.left, FLOOR)
  for (const x of [SHAFT.left + 3, SHAFT.left + 11]) fillRect(ctx, '#6a5446', x, 0, 1, FLOOR)
  for (let y = 4; y < FLOOR; y += 6) fillRect(ctx, '#6a5446', SHAFT.left + 3, y, 9, 1)
}

function drawHall(ctx: Ctx): void {
  const height = FLOOR - HALL.top
  for (let y = HALL.top; y < FLOOR; y++) {
    const band = Math.min(HALL_AIR.length - 1, Math.floor(((y - HALL.top) / height) * HALL_AIR.length))
    fillRect(ctx, HALL_AIR[band] ?? '#2a0e12', HALL.left, y, HALL.right - HALL.left, 1)
  }
  drawPeakRange(ctx, FAR_PEAK, 48, 3, 0.9)
  drawPeakRange(ctx, NEAR_PEAK, 88, 7, 1.3)
  drawLedge(ctx)
  drawCrucible(ctx)
}

function drawPeakRange(ctx: Ctx, colors: typeof FAR_PEAK, summit: number, seed: number, slope: number): void {
  const random = seededRandom(seed)
  const peaks = Array.from({ length: 4 }, (_, i) => ({ x: HALL.left + 30 + i * 90 + random() * 40, y: summit + random() * 24 }))
  for (let x = HALL.left; x < HALL.right; x++) {
    let top = FLOOR
    for (const peak of peaks) {
      const jag = Math.sin(x * 0.5 + seed) * 2 + Math.sin(x * 1.7) * 1
      top = Math.min(top, Math.round(peak.y + Math.abs(x - peak.x) * slope + jag))
    }
    if (top >= FLOOR) continue
    fillRect(ctx, colors.body, x, top, 1, FLOOR - top)
    fillRect(ctx, colors.rim, x, top, 1, 1)
  }
}

function drawLedge(ctx: Ctx): void {
  const { left, right, y } = LEDGE
  fillRect(ctx, '#2a1a1a', left, y, right - left, 5)
  fillRect(ctx, '#4a3030', left, y, right - left, 1)
  for (const x of [left + 10, right - 12]) fillRect(ctx, '#1a1012', x, y + 5, 4, FLOOR - y - 5)
  fillRect(ctx, '#3a1a14', left + 4, y - 2, right - left - 8, 2)
  for (const x of MOULDS) {
    fillRect(ctx, '#1a1012', x - 6, y - 22, 13, 22)
    fillRect(ctx, '#3a2626', x - 6, y - 22, 13, 1)
  }
}

function drawCrucible(ctx: Ctx): void {
  const { x, y } = CRUCIBLE
  for (const dx of [-8, 8]) fillRect(ctx, '#5a5054', x + dx, HALL.top, 1, y - HALL.top)
  fillRect(ctx, '#5a5054', x - 8, y, 17, 1)
  for (let row = 0; row < 12; row++) {
    const half = 9 - Math.floor(row / 3)
    fillRect(ctx, row % 4 ? '#4a4044' : '#6a5a5c', x - half - 2 + Math.floor(row / 4), y + 2 + row, half * 2, 1)
  }
  fillRect(ctx, '#ff9a2a', x - 10, y + 2, 4, 1)
}

function drawChains(ctx: Ctx): void {
  for (const [x, length] of [[2320, 34], [2372, 20], [2440, 44], [2604, 26], [2178, 10], [2742, 12]] as const) {
    const top = x > HALL.left && x < HALL.right ? HALL.top : x < HALL.left ? 4 * TILE : 5 * TILE
    for (let y = 0; y < length; y += 3) fillRect(ctx, y % 6 ? '#4a4044' : '#2e2629', x, top + y, 1, 2)
    fillRect(ctx, '#5a5054', x - 1, top + length, 3, 2)
  }
}

function drawTorchBracket(ctx: Ctx, { x, y }: Point): void {
  fillRect(ctx, '#3a3236', x - 1, y, 3, 8)
  fillRect(ctx, '#5a4a40', x - 2, y - 2, 5, 2)
}

export function drawForgeDepths(ctx: Ctx, clock: number): void {
  for (const fall of FALLS) drawLavaFall(ctx, fall, clock)
  drawPour(ctx, clock)
  MOULDS.forEach((x, i) => drawMould(ctx, x, i, clock))
  for (const torch of FORGE_TORCHES) drawFlame(ctx, torch, clock)
}

function drawLavaFall(ctx: Ctx, fall: Fall, clock: number): void {
  for (let y = fall.top; y < fall.bottom; y++) {
    const sway = Math.round(Math.sin(y * 0.15 + fall.phase) * 1.5)
    const hot = Math.floor(y * 0.3 - clock * 12 + fall.phase * 5) % 5 === 0
    fillRect(ctx, hot ? MOLTEN[1] ?? '#ffd060' : MOLTEN[3] ?? '#e8561a', fall.x + sway, y, 1, 1)
  }
  addGlow(ctx, 'rgba(255,110,40,.35)', fall.x, fall.bottom - 4, 10, 0.6)
}

function drawPour(ctx: Ctx, clock: number): void {
  const lipX = CRUCIBLE.x - 9
  const targetY = LEDGE.y - 22
  for (let y = CRUCIBLE.y + 3; y < targetY; y++) {
    const pulse = Math.floor(y * 0.5 - clock * 20) % 4 === 0
    fillRect(ctx, pulse ? MOLTEN[0] ?? '#fff0b0' : MOLTEN[1] ?? '#ffd060', lipX + 1, y, 2, 1)
  }
  addGlow(ctx, 'rgba(255,170,60,.45)', lipX + 2, targetY, 14, 0.7)
  addGlow(ctx, 'rgba(255,120,40,.3)', CRUCIBLE.x - 6, CRUCIBLE.y + 3, 12, 0.6)
}

function drawMould(ctx: Ctx, x: number, index: number, clock: number): void {
  const heat = (Math.sin(clock * 0.8 - index * 1.3) + 1) / 2
  const color = MOULD_HEAT[Math.min(MOULD_HEAT.length - 1, Math.floor((1 - heat) * MOULD_HEAT.length))] ?? '#a83a14'
  const top = LEDGE.y - 20
  fillRect(ctx, color, x - 2, top, 4, 4)
  fillRect(ctx, color, x - 3, top + 5, 6, 8)
  fillRect(ctx, color, x - 3, top + 13, 2, 6)
  fillRect(ctx, color, x + 1, top + 13, 2, 6)
  fillRect(ctx, '#140c10', x - 2, top + 1, 4, 1)
  addGlow(ctx, 'rgba(255,120,40,.25)', x, top + 9, 9, heat * 0.6)
}

function drawFlame(ctx: Ctx, { x, y }: Point, clock: number): void {
  const flick = Math.floor(clock * 10 + x) % 3
  fillRect(ctx, MOLTEN[3] ?? '#e8561a', x - 2, y - 5, 5, 3)
  fillRect(ctx, MOLTEN[2] ?? '#ff9a2a', x - 1, y - 7 - flick, 3, 3 + flick)
  fillRect(ctx, MOLTEN[0] ?? '#fff0b0', x, y - 6, 1, 2)
  addGlow(ctx, 'rgba(255,140,50,.4)', x, y - 6, 16, 0.6)
}
