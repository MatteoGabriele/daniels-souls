import { ROWS, TILE } from '../constants'
import { JUNCTION_COL, mainDoors, SERVER_HALL_COL, trapdoor, TRAY_ROW, UNDERGROUND_X } from '../level'
import { fillRect, seededRandom } from '../pixel'
import { CABLE_START } from './cableRoute'
import { COOLING_DUCT, drawCoolingDuct } from './coolingDuct'
import { CEILING_Y } from './headquarters'
import { drawDoorWall } from './slidingDoor'

type Ctx = CanvasRenderingContext2D

interface Rack {
  x: number
  top: number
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
const RACKS_LEFT = 1812
const RACKS_RIGHT = RIGHT - 28
const DUCT_RACKS_TOP = COOLING_DUCT.bottom + 1
const LED_COLORS = ['#7ab4c0', '#5a94a4', '#5a94a4', '#a8702c']
const HOLE = { left: trapdoor.x - 8, width: TILE }
const SERVER_BLOCK = { left: 102 * TILE, right: 104 * TILE, top: 9 * TILE }
const TRAY_Y = TRAY_ROW * TILE
const JUNCTION = { left: JUNCTION_COL * TILE, top: 8 * TILE }
const WATER_PIPES = [{ y: 50, turn: 1796, body: '#2a343c', shine: '#46545e' }, { y: 56, turn: 1788, body: '#342c2c', shine: '#544644' }]

const RACKS: Rack[] = []
for (let x = RACKS_LEFT; x + RACK.width <= RACKS_RIGHT; x += RACK.width + 2) RACKS.push({ x, top: RACK.top })
for (const x of [1848, RIGHT - RACK.width - 2]) RACKS.push({ x, top: DUCT_RACKS_TOP })

const isCovered = ({ x, y }: Blink) => y >= JUNCTION.top && x >= JUNCTION.left && x < JUNCTION.left + TILE

const random = seededRandom(57)
const BLINKS: Blink[] = RACKS.flatMap(({ x, top }) => {
  const blinks: Blink[] = []
  for (let y = top + 6; y < FLOOR - 8; y += 4) {
    if (random() < 0.35) continue
    blinks.push({ x: x + 3 + Math.floor(random() * 3) * 2, y, color: LED_COLORS[Math.floor(random() * LED_COLORS.length)] ?? '#5a94a4', rate: 2 + random() * 8, phase: random() * 4 })
  }
  return blinks
}).filter((blink) => !isCovered(blink))

export function drawServerHall(ctx: Ctx): void {
  drawWaterPipes(ctx)
  for (const rack of RACKS) drawRack(ctx, rack)
  drawCoolingDuct(ctx)
  drawDoorWall(ctx, mainDoors.servers.x, CEILING_Y)
  drawCableRun(ctx)
  drawTray(ctx)
}

function drawWaterPipes(ctx: Ctx): void {
  for (const { y, turn, body, shine } of WATER_PIPES) {
    fillRect(ctx, body, LEFT, y, turn - LEFT, 3)
    fillRect(ctx, shine, LEFT, y, turn - LEFT, 1)
    fillRect(ctx, body, turn - 3, CEILING_Y, 3, y - CEILING_Y)
    for (let x = LEFT + 70; x < turn - 10; x += 56) {
      fillRect(ctx, '#5a6272', x, y - 1, 3, 5)
      fillRect(ctx, '#3a3e48', x + 1, CEILING_Y, 1, y - CEILING_Y - 1)
    }
  }
}

function drawRack(ctx: Ctx, { x, top }: Rack): void {
  fillRect(ctx, '#2a2f3a', x, top, RACK.width, FLOOR - top)
  fillRect(ctx, '#0c0e12', x + 1, top + 3, RACK.width - 2, FLOOR - top - 4)
  fillRect(ctx, '#3a404c', x, top, RACK.width, 2)
  for (let y = top + 5; y + 7 < FLOOR; y += 8) {
    fillRect(ctx, '#1e2632', x + 2, y, RACK.width - 4, 7)
    fillRect(ctx, '#384456', x + 2, y, RACK.width - 4, 1)
    fillRect(ctx, '#06080c', x + 9, y + 2, 4, 4)
    fillRect(ctx, '#4a5a72', x + 10, y + 3, 2, 2)
  }
  fillRect(ctx, '#2a6ac0', x + 12, TRAY_Y + 3, 1, top - TRAY_Y - 3)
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
  for (let i = 0; i < 4; i++) {
    const x = SERVER_BLOCK.left + 4 + i * 6
    if (Math.floor(clock * 5 + i) % 2) fillRect(ctx, '#7ab4c0', x, SERVER_BLOCK.top + 5, 1, 1)
  }
}
