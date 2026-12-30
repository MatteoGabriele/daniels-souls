import { closeTone, drawRun } from '#engine/materials'
import { noise, seededRandom } from '#engine/math'
import { fillRect, scaleColor } from '#engine/pixel'
import { FLOOR_Y, TILE } from '../constants'
import {
  JUNCTION_COL,
  mainDoors,
  SERVER_HALL_COL,
  trapdoor,
  TRAY_ROW,
  TRAY_START_COL,
  UNDERGROUND_X,
} from '../level'
import { CABLE_START } from './cableRoute'
import { drawCoolingDuct } from './coolingDuct'
import { CEILING_Y } from './headquarters'
import { drawDoorWall } from './slidingDoor'
import { drawTapeRoomWall } from './tapeRoom/wall'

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

const LEFT = SERVER_HALL_COL * TILE
const RIGHT = UNDERGROUND_X - TILE
const RACK = { width: 16, top: CEILING_Y + 26 }
const RACKS_LEFT = 2980
const RACKS_RIGHT = 2988
const LED_COLORS = ['#7ab4c0', '#5a94a4', '#5a94a4', '#a8702c']
const HOLE = { left: trapdoor.x - 8, width: TILE }
const SERVER_BLOCK = { left: 175 * TILE, right: 177 * TILE, top: 9 * TILE }
const TRAY_Y = TRAY_ROW * TILE
const TRAY_LEFT = TRAY_START_COL * TILE
const JUNCTION = { left: JUNCTION_COL * TILE, top: 8 * TILE }

const WATER_PIPES = [
  { y: 50, turn: 2964, color: '#2a3e48' },
  { y: 56, turn: 2956, color: '#4c342c' },
]

const RACKS: Rack[] = []

for (let x = RACKS_LEFT; x + RACK.width <= RACKS_RIGHT; x += RACK.width + 2) {
  RACKS.push({ x, top: RACK.top })
}

const isCovered = ({ x, y }: Blink) =>
  y >= JUNCTION.top && x >= JUNCTION.left && x < JUNCTION.left + TILE

const random = seededRandom(57)

const BLINKS: Blink[] = RACKS.flatMap(({ x, top }) => {
  const blinks: Blink[] = []

  for (let y = top + 6; y < FLOOR_Y - 8; y += 4) {
    if (random() < 0.35) {
      continue
    }

    blinks.push({
      x: x + 3 + Math.floor(random() * 3) * 2,
      y,
      color: LED_COLORS[Math.floor(random() * LED_COLORS.length)] ?? '#5a94a4',
      rate: 2 + random() * 8,
      phase: random() * 4,
    })
  }

  return blinks
}).filter((blink) => !isCovered(blink))

export function drawServerHall(ctx: Ctx): void {
  drawWaterPipes(ctx)
  drawTapeRoomWall(ctx)

  for (const rack of RACKS) {
    drawRack(ctx, rack)
  }

  drawCoolingDuct(ctx)
  drawDoorWall(ctx, mainDoors.servers.x, CEILING_Y)
  drawCableRun(ctx)
  drawTray(ctx)
}

function drawWaterPipes(ctx: Ctx): void {
  for (const { y, turn, color } of WATER_PIPES) {
    for (let x = LEFT + 70; x < turn - 10; x += 56) {
      fillRect(ctx, '#3a3e48', x + 1, CEILING_Y, 1, y - CEILING_Y)
    }

    drawRun(ctx, { x: LEFT, y, length: turn - LEFT, size: 4, color }, 56)

    drawRun(ctx, {
      x: turn - 4,
      y: CEILING_Y,
      length: y - CEILING_Y + 2,
      size: 4,
      color,
      upright: true,
    })
  }
}

function drawRack(ctx: Ctx, { x, top }: Rack): void {
  fillRect(ctx, '#2a2f3a', x, top, RACK.width, FLOOR_Y - top)
  fillRect(ctx, '#363c49', x, top, 1, FLOOR_Y - top)
  fillRect(ctx, '#1b1f27', x + RACK.width - 1, top, 1, FLOOR_Y - top)
  fillRect(ctx, '#0c0e12', x + 1, top + 3, RACK.width - 2, FLOOR_Y - top - 4)
  fillRect(ctx, '#3a404c', x, top, RACK.width, 2)

  for (let dx = 3; dx < RACK.width - 2; dx += 2) {
    fillRect(ctx, '#242933', x + dx, top + 1, 1, 1)
  }

  for (let y = top + 5; y + 7 < FLOOR_Y; y += 8) {
    drawRackUnit(ctx, x + 2, y, closeTone('#1e2632', noise(x * 3 + y)))
  }

  fillRect(ctx, '#2a6ac0', x + 12, TRAY_Y + 3, 1, top - TRAY_Y - 3)
}

function drawRackUnit(ctx: Ctx, x: number, y: number, color: string): void {
  fillRect(ctx, color, x, y, RACK.width - 4, 7)
  fillRect(ctx, '#384456', x, y, RACK.width - 4, 1)
  fillRect(ctx, scaleColor(color, 0.6), x, y + 6, RACK.width - 4, 1)

  const slotRows = [2, 4]

  for (const dy of slotRows) {
    fillRect(ctx, scaleColor(color, 0.55), x + 1, y + dy, 5, 1)
  }

  fillRect(ctx, '#06080c', x + 7, y + 2, 4, 4)
  fillRect(ctx, '#4a5a72', x + 8, y + 3, 2, 2)
}

function drawTray(ctx: Ctx): void {
  fillRect(ctx, '#5a4e1a', TRAY_LEFT, TRAY_Y, RIGHT - TRAY_LEFT, 3)
  fillRect(ctx, '#a08a2a', TRAY_LEFT, TRAY_Y, RIGHT - TRAY_LEFT, 1)

  for (let x = TRAY_LEFT + 8; x < RIGHT; x += 48) {
    fillRect(ctx, '#3a3e48', x, CEILING_Y, 1, TRAY_Y - CEILING_Y)
  }
}

function drawCableRun(ctx: Ctx): void {
  fillRect(ctx, '#3a3e48', HOLE.left, FLOOR_Y, HOLE.width, 2 * TILE)
  fillRect(ctx, '#24262e', HOLE.left, FLOOR_Y + 15, HOLE.width, 1)
  fillRect(ctx, '#1a1e26', JUNCTION.left, JUNCTION.top, TILE, FLOOR_Y - JUNCTION.top)
  fillRect(ctx, '#2e343f', JUNCTION.left, JUNCTION.top, 1, FLOOR_Y - JUNCTION.top)

  for (let y = JUNCTION.top + 15; y < FLOOR_Y - 4; y += 4) {
    fillRect(ctx, '#10131a', JUNCTION.left + 3, y, TILE - 6, 1)
  }

  const clampColumns = [1, TILE - 2]

  for (const dx of clampColumns) {
    const clampRows = [JUNCTION.top + 4, FLOOR_Y - 4]

    for (const y of clampRows) {
      fillRect(ctx, '#4a505c', JUNCTION.left + dx, y, 1, 1)
    }
  }

  fillRect(ctx, '#e8c02a', JUNCTION.left, JUNCTION.top, TILE, 2)
  fillRect(ctx, '#2a2e38', CABLE_START.x - 2, JUNCTION.top + 6, 5, 5)
}

export function drawServerFurniture(ctx: Ctx): void {
  const { left, right, top } = SERVER_BLOCK

  fillRect(ctx, '#2a2f3a', left, top, right - left, FLOOR_Y - top)
  fillRect(ctx, '#4a505c', left, top, right - left, 2)
  fillRect(ctx, '#363c49', left, top + 2, 1, FLOOR_Y - top - 2)
  fillRect(ctx, '#1b1f27', right - 1, top + 2, 1, FLOOR_Y - top - 2)

  for (let y = top + 4; y < FLOOR_Y - 2; y += 4) {
    fillRect(ctx, '#14171e', left + 2, y, right - left - 4, 2)
    fillRect(ctx, closeTone('#262c37', noise(y)), left + 3, y, 9, 1)
  }

  fillRect(ctx, '#0e1015', left, FLOOR_Y - 1, right - left, 1)
}

export function drawServerLights(ctx: Ctx, clock: number): void {
  for (const blink of BLINKS) {
    if (Math.floor(clock * blink.rate + blink.phase) % 3 === 0) {
      continue
    }

    fillRect(ctx, blink.color, blink.x, blink.y, 1, 1)
  }

  for (let i = 0; i < 4; i++) {
    const x = SERVER_BLOCK.left + 4 + i * 6

    if (Math.floor(clock * 5 + i) % 2) {
      fillRect(ctx, '#7ab4c0', x, SERVER_BLOCK.top + 5, 1, 1)
    }
  }
}
