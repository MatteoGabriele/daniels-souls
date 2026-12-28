import { fillRect, mixColor, noise } from '../../pixel'
import { drawPipe } from '../loft/props'
import { drawPanels } from '../materials/panels'
import { scaleTone } from '../materials/tone'
import { ROOM } from '../serviceLayout'
import { drawCeiling } from './ceiling'
import { BEAMS } from './layout'
import { drawPlate } from './plating'
import { drawWallWear } from './wallWear'

type Ctx = CanvasRenderingContext2D

const { left: LEFT, right: RIGHT, top: TOP, back: BACK, floor: FLOOR, side: SIDE } = ROOM
const WIDTH = RIGHT - LEFT
const DEPTH = FLOOR - BACK
const RUST = { top: 126, color: '#7a4a26' }
const WALL = '#55626c'
const FLOOR_TONES = ['#2c343a', '#3a444c', '#4a565e']
const FLOOR_JOINT = '#1c2228'
const BEAM_RAMP = ['#7c8c98', '#5c6a75', '#2a333b', '#2a333b', '#3a454e', '#6e7e8a', '#4c5964']

export function drawShell(ctx: Ctx): void {
  drawWall(ctx)
  drawFloor(ctx)
  drawSideWalls(ctx)
  drawCeiling(ctx)
  for (const x of BEAMS) drawBeam(ctx, x)
}

function drawWall(ctx: Ctx): void {
  drawPanels(ctx, { left: LEFT, top: TOP, width: WIDTH, height: BACK - TOP }, { color: WALL, width: 28, height: 30, seed: 5 })
  fillRect(ctx, RUST.color, LEFT, RUST.top, WIDTH, BACK - RUST.top)
  for (let x = 0; x < WIDTH; x++) {
    if (noise(Math.floor(x / 3)) > 0.55) fillRect(ctx, WALL, LEFT + x, RUST.top, 1, 1 + Math.floor(noise(x) * 3))
  }
  fillRect(ctx, '#b87838', LEFT, RUST.top, WIDTH, 1)
  drawWallWear(ctx)
  fillRect(ctx, FLOOR_JOINT, LEFT, BACK - 4, WIDTH, 4)
}

function drawFloor(ctx: Ctx): void {
  const center = LEFT + WIDTH / 2
  for (let row = 0; row < DEPTH; row++) fillRect(ctx, FLOOR_TONES[Math.floor(row / 3.4)] ?? '#4a565e', LEFT, BACK + row, WIDTH, 1)
  for (let front = LEFT; front <= RIGHT; front += 16) {
    for (let row = 0; row < DEPTH; row++) fillRect(ctx, FLOOR_JOINT, center + (front - center) * (0.88 + (row / DEPTH) * 0.12), BACK + row, 1, 1)
  }
  for (let row = 1; row < DEPTH; row += 2) {
    for (let x = row % 4; x < WIDTH; x += 4) fillRect(ctx, '#161c22', LEFT + x, BACK + row, 2, 1)
  }
  for (let x = 0; x < WIDTH; x += 8) {
    fillRect(ctx, '#c89a2a', LEFT + x, FLOOR - 1, 4, 1)
    fillRect(ctx, '#16181a', LEFT + x + 4, FLOOR - 1, 4, 1)
  }
}

function drawSideWalls(ctx: Ctx): void {
  for (let i = 0; i < SIDE; i++) {
    const height = FLOOR - Math.round((i / SIDE) * DEPTH) - TOP
    for (const x of [LEFT + i, RIGHT - 1 - i]) fillRect(ctx, scaleTone('#46525c', 0.62 + i * 0.02), x, TOP, 1, height)
  }
}

function drawBeam(ctx: Ctx, x: number): void {
  fillRect(ctx, 'rgba(0,0,0,.4)', x + 10, TOP, 4, BACK - TOP)
  drawPipe(ctx, x, TOP, BACK + 2 - TOP, 10, BEAM_RAMP, true)
  for (let y = TOP + 6; y < BACK; y += 9) {
    for (const dx of [1, 8]) fillRect(ctx, '#9db0bc', x + dx, y, 1, 1)
  }
  drawBeamWear(ctx, x)
  drawPlate(ctx, x - 2, BACK - 4, 14, 6, '#4c5964')
  drawPlate(ctx, x - 2, TOP + 21, 14, 4, '#5c6a75')
}

function drawBeamWear(ctx: Ctx, x: number): void {
  for (let y = BACK - 22; y < BACK - 4; y++) {
    for (let dx = 0; dx < 10; dx++) {
      const isWorn = noise(dx * 3.7 + y * 11.3 + x) < 0.16
      if (!isWorn) fillRect(ctx, mixColor((dx + y) % 8 < 4 ? '#a87f28' : '#191b1d', '#2a333b', dx > 1 && dx < 5 ? 0.45 : 0.1), x + dx, y, 1, 1)
    }
  }
  for (let i = 0; i < 26; i++) {
    const y = TOP + 26 + noise(i + x) * 74
    fillRect(ctx, noise(i * 3 + x) > 0.5 ? 'rgba(122,66,34,.6)' : 'rgba(10,14,18,.4)', x + noise(i + 40 + x) * 9, y, 1, 1 + noise(i + 9) * 5)
  }
}
