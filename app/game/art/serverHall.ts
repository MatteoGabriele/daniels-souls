import { ROWS, TILE } from '../constants'
import { JUNCTION_COL, SERVER_HALL_COL, trapdoor, TRAY_ROW, UNDERGROUND_X } from '../level'
import { addGlow, fillRect, seededRandom } from '../pixel'
import { CABLE_START } from './cableRoute'
import { CEILING_Y } from './headquarters'

type Ctx = CanvasRenderingContext2D

interface Screen {
  x: number
  y: number
  phase: number
}

interface Blink {
  x: number
  y: number
  color: string
  rate: number
  phase: number
}

const FLOOR = (ROWS - 2) * TILE
const LEFT = SERVER_HALL_COL * TILE
const RIGHT = UNDERGROUND_X - TILE
const RACK = { width: 16, top: CEILING_Y + 26 }
const RACKS_LEFT = LEFT + 112
const RACKS_RIGHT = RIGHT - 10
const SCREEN = { width: 24, height: 16 }
const CODE = ['#3ae89a', '#7ab0ff', '#b48cff', '#e8e4dc']
const LED_COLORS = ['#3aff8a', '#3aff8a', '#5ab0ff', '#ffb84a', '#ff4a4a']
const HOLE = { left: trapdoor.x - 8, width: TILE }
const SERVER_BLOCK = { left: 102 * TILE, right: 104 * TILE, top: 9 * TILE }
const TRAY_Y = TRAY_ROW * TILE
const JUNCTION = { left: JUNCTION_COL * TILE, top: 8 * TILE }
const SCREENS_TOP = TRAY_Y + 8

const SCREENS: Screen[] = []
for (let row = 0; row < 3; row++) {
  for (let col = 0; col < 4; col++) SCREENS.push({ x: LEFT + 6 + col * 26, y: SCREENS_TOP + 4 + row * 20, phase: row * 4 + col * 3 })
}

const RACK_XS: number[] = []
for (let x = RACKS_LEFT; x + RACK.width <= RACKS_RIGHT; x += RACK.width + 2) RACK_XS.push(x)

const random = seededRandom(57)
const BLINKS: Blink[] = RACK_XS.flatMap((x) => {
  const blinks: Blink[] = []
  for (let y = RACK.top + 6; y < FLOOR - 8; y += 4) {
    if (random() < 0.35) continue
    blinks.push({ x: x + 3 + Math.floor(random() * 3) * 2, y, color: LED_COLORS[Math.floor(random() * LED_COLORS.length)] ?? '#3aff8a', rate: 2 + random() * 8, phase: random() * 4 })
  }
  return blinks
}).filter((blink) => blink.y < JUNCTION.top || blink.x < JUNCTION.left || blink.x >= JUNCTION.left + TILE)

export function drawServerHall(ctx: Ctx): void {
  fillRect(ctx, '#10141c', LEFT, CEILING_Y, RIGHT - LEFT, FLOOR - CEILING_Y)
  for (let x = LEFT + 20; x < RIGHT; x += 40) fillRect(ctx, '#161b25', x, CEILING_Y, 1, FLOOR - CEILING_Y)
  fillRect(ctx, '#0a0c12', LEFT, FLOOR - 6, RIGHT - LEFT, 6)
  fillRect(ctx, '#2a2e38', LEFT + 2, SCREENS_TOP, 4 * 26 + 6, 3 * 20 + 2)
  for (const screen of SCREENS) drawScreenFrame(ctx, screen)
  for (const x of RACK_XS) drawRack(ctx, x)
  drawCableRun(ctx)
  drawTray(ctx)
}

function drawScreenFrame(ctx: Ctx, { x, y }: Screen): void {
  fillRect(ctx, '#3a3e4a', x - 1, y - 1, SCREEN.width + 2, SCREEN.height + 2)
  fillRect(ctx, '#05070a', x, y, SCREEN.width, SCREEN.height)
}

function drawRack(ctx: Ctx, x: number): void {
  fillRect(ctx, '#2a2f3a', x, RACK.top, RACK.width, FLOOR - RACK.top)
  fillRect(ctx, '#0c0e12', x + 1, RACK.top + 3, RACK.width - 2, FLOOR - RACK.top - 4)
  fillRect(ctx, '#3a404c', x, RACK.top, RACK.width, 2)
  for (let y = RACK.top + 4; y < FLOOR - 4; y += 4) fillRect(ctx, '#1a1e26', x + 2, y, RACK.width - 4, 3)
  fillRect(ctx, '#2a6ac0', x + 12, TRAY_Y + 3, 1, RACK.top - TRAY_Y - 3)
}

function drawTray(ctx: Ctx): void {
  fillRect(ctx, '#5a4e1a', LEFT, TRAY_Y, RIGHT - LEFT, 3)
  fillRect(ctx, '#a08a2a', LEFT, TRAY_Y, RIGHT - LEFT, 1)
  for (let x = LEFT + 24; x < RIGHT; x += 48) fillRect(ctx, '#3a3e48', x, CEILING_Y, 1, TRAY_Y - CEILING_Y)
}

function drawCableRun(ctx: Ctx): void {
  fillRect(ctx, '#3a3e48', HOLE.left, FLOOR, HOLE.width, 2 * TILE)
  fillRect(ctx, '#24262e', HOLE.left, FLOOR + 15, HOLE.width, 1)
  fillRect(ctx, '#1a1e26', JUNCTION.left, JUNCTION.top, TILE, FLOOR - JUNCTION.top)
  fillRect(ctx, '#e8c02a', JUNCTION.left, JUNCTION.top, TILE, 2)
  fillRect(ctx, '#2a2e38', CABLE_START.x - 2, JUNCTION.top + 6, 5, 5)
}

export function drawServerFurniture(ctx: Ctx): void {
  const { left, right, top } = SERVER_BLOCK
  fillRect(ctx, '#2a2f3a', left, top, right - left, FLOOR - top)
  fillRect(ctx, '#4a505c', left, top, right - left, 2)
  for (let y = top + 4; y < FLOOR; y += 4) fillRect(ctx, '#14171e', left + 2, y, right - left - 4, 2)
}

export function drawServerLights(ctx: Ctx, clock: number): void {
  for (const blink of BLINKS) {
    if (Math.floor(clock * blink.rate + blink.phase) % 3 === 0) continue
    fillRect(ctx, blink.color, blink.x, blink.y, 1, 1)
  }
  for (const screen of SCREENS) drawScreenCode(ctx, screen, clock)
  addGlow(ctx, 'rgba(90,200,255,.25)', LEFT + 56, CEILING_Y + 50, 50, 0.5)
  for (let i = 0; i < 4; i++) {
    const x = SERVER_BLOCK.left + 4 + i * 6
    if (Math.floor(clock * 5 + i) % 2) fillRect(ctx, '#3aff8a', x, SERVER_BLOCK.top + 5, 1, 1)
  }
}

function drawScreenCode(ctx: Ctx, screen: Screen, clock: number): void {
  const scroll = Math.floor(clock * 5 + screen.phase)
  for (let line = 0; line < 5; line++) {
    const index = scroll + line
    const indent = (index * 3) % 4
    const length = 4 + ((index * 7 + screen.phase) % 14)
    fillRect(ctx, CODE[(index + screen.phase) % CODE.length] ?? '#3ae89a', screen.x + 2 + indent, screen.y + 2 + line * 3, Math.min(length, SCREEN.width - 4 - indent), 1)
  }
}
