import { MAIN_COLS, ROWS, TILE } from '../constants'
import { arena, DATA_CENTER_WALL_COL, mainDoors, mainPlug, socket } from '../level'
import { drawText, fillRect, seededRandom } from '../pixel'
import { FOG_CENTER } from './fog'
import { drawDoorWall } from './slidingDoor'

type Ctx = CanvasRenderingContext2D

export interface Rack {
  x: number
  top: number
}

export interface Led {
  x: number
  y: number
  color: string
  rate: number
  phase: number
  rack: number
}

const FLOOR = (ROWS - 2) * TILE
const LEFT = DATA_CENTER_WALL_COL * TILE
const RIGHT = MAIN_COLS * TILE
const CEILING = 20
const TRAY_Y = 30
const RACK_WIDTH = 18
const RACK_HEIGHT = 74
const GROUP = 3
const GROUP_GAP = 14
const RACKS_END = mainPlug.x - 64
const LED_COLORS = ['#3aff8a', '#3aff8a', '#5ab0ff', '#ffb84a']
const WALL = { body: '#141820', seam: '#1c212a', base: '#0e1118' }
const METAL = { cap: '#3a3e4a', light: '#6a7080', dark: '#24262e' }

export const DC_CENTER = Math.round((arena.left + arena.right + 1) * TILE * 0.5)
export const DISPLAY = { x: DC_CENTER - 36, y: 46, width: 72, height: 24 }
export const SOCKET = socket
export const LIGHT_STRIPS: number[] = []
for (let x = LEFT + 30; x < RIGHT - 20; x += 56) LIGHT_STRIPS.push(x)

export const RACKS: Rack[] = []
for (let x = LEFT + 72, i = 0; x + RACK_WIDTH <= RACKS_END; i++) {
  RACKS.push({ x, top: FLOOR - RACK_HEIGHT })
  x += RACK_WIDTH + ((i + 1) % GROUP ? 1 : GROUP_GAP)
}

const random = seededRandom(41)
export const LEDS: Led[] = RACKS.flatMap((rack, index) => {
  const leds: Led[] = []
  for (let y = rack.top + 6; y < FLOOR - 6; y += 5) {
    for (const dx of [3, 5]) {
      if (random() < 0.3) continue
      leds.push({ x: rack.x + dx, y, color: LED_COLORS[Math.floor(random() * LED_COLORS.length)] ?? '#3aff8a', rate: 1 + random() * 6, phase: random() * 4, rack: index })
    }
  }
  return leds
})

export function drawDataCenter(ctx: Ctx): void {
  drawShell(ctx)
  drawCableTray(ctx)
  RACKS.forEach((rack) => drawRack(ctx, rack))
  drawDoorWall(ctx, mainDoors.dataCenter.x, CEILING + 9)
  drawChiller(ctx)
  drawDisplayFrame(ctx)
  drawPowerRoom(ctx)
}

function drawShell(ctx: Ctx): void {
  fillRect(ctx, WALL.body, LEFT, CEILING, RIGHT - LEFT, FLOOR - CEILING)
  for (let x = LEFT + 40; x < RIGHT; x += 40) fillRect(ctx, WALL.seam, x, CEILING, 1, FLOOR - CEILING)
  fillRect(ctx, WALL.base, LEFT, FLOOR - 6, RIGHT - LEFT, 6)
  fillRect(ctx, '#0a0c12', LEFT, CEILING, RIGHT - LEFT, 8)
  fillRect(ctx, METAL.cap, LEFT - 2, CEILING - 4, RIGHT - LEFT + 2, 4)
  fillRect(ctx, METAL.light, LEFT - 2, CEILING - 4, RIGHT - LEFT + 2, 1)
  drawText(ctx, 'DATA CENTER', LEFT + 22, CEILING + 1, '#7ae8ff')
  for (const x of LIGHT_STRIPS) {
    fillRect(ctx, METAL.dark, x - 1, CEILING + 7, 18, 2)
    fillRect(ctx, '#cfe8ff', x, CEILING + 8, 16, 1)
  }
}

function drawCableTray(ctx: Ctx): void {
  fillRect(ctx, '#5a4e1a', LEFT + 6, TRAY_Y, RIGHT - LEFT - 6, 4)
  fillRect(ctx, '#a08a2a', LEFT + 6, TRAY_Y, RIGHT - LEFT - 6, 1)
  for (let x = LEFT + 8; x < RIGHT; x += 6) fillRect(ctx, '#7a6a22', x, TRAY_Y + 1, 1, 3)
  RACKS.forEach((rack, i) => {
    if (i % GROUP !== 1) return
    for (const [dx, color] of [[4, '#2a6ac0'], [8, '#c0402a'], [12, '#2a2e38']] as const) {
      fillRect(ctx, color, rack.x + dx, TRAY_Y + 4, 1, rack.top - TRAY_Y - 4)
    }
  })
}

function drawChiller(ctx: Ctx): void {
  const left = FOG_CENTER - 34
  fillRect(ctx, METAL.dark, left, TRAY_Y + 5, 68, 10)
  fillRect(ctx, '#8a96aa', left + 1, TRAY_Y + 5, 66, 3)
  fillRect(ctx, METAL.light, left + 1, TRAY_Y + 8, 66, 4)
  for (const dx of [8, 24, 40, 56]) {
    fillRect(ctx, METAL.cap, left + dx, TRAY_Y + 14, 6, 4)
    fillRect(ctx, '#c8d8e8', left + dx + 1, TRAY_Y + 17, 4, 1)
  }
  for (const dx of [4, 62]) fillRect(ctx, METAL.cap, left + dx, CEILING, 2, TRAY_Y + 5 - CEILING)
}

function drawRack(ctx: Ctx, rack: Rack): void {
  const { x, top } = rack
  fillRect(ctx, '#2a2f3a', x, top, RACK_WIDTH, FLOOR - top)
  fillRect(ctx, '#0c0e12', x + 1, top + 3, RACK_WIDTH - 2, FLOOR - top - 4)
  fillRect(ctx, '#3a404c', x, top, RACK_WIDTH, 2)
  for (let y = top + 4; y < FLOOR - 4; y += 5) {
    fillRect(ctx, '#1a1e26', x + 2, y, RACK_WIDTH - 4, 4)
    fillRect(ctx, '#242a34', x + 2, y, RACK_WIDTH - 4, 1)
    for (let dx = 8; dx < RACK_WIDTH - 3; dx += 2) fillRect(ctx, '#0c0e12', x + dx, y + 2, 1, 1)
  }
  fillRect(ctx, '#4a505c', x + RACK_WIDTH - 3, top + 30, 1, 6)
}

function drawDisplayFrame(ctx: Ctx): void {
  const { x, y, width, height } = DISPLAY
  fillRect(ctx, METAL.dark, x - 2, y - 2, width + 4, height + 4)
  fillRect(ctx, METAL.light, x - 2, y - 2, width + 4, 1)
  fillRect(ctx, '#05070a', x, y, width, height)
  fillRect(ctx, METAL.dark, DC_CENTER - 1, TRAY_Y + 4, 2, y - TRAY_Y - 6)
}

function drawPowerRoom(ctx: Ctx): void {
  const left = RACKS_END + 10
  const width = RIGHT - TILE - left
  fillRect(ctx, '#1c2029', left, CEILING + 40, width, FLOOR - CEILING - 46)
  fillRect(ctx, '#2a2f3a', left, CEILING + 40, width, 1)
  drawText(ctx, 'MAIN POWER', SOCKET.x + 22, SOCKET.y - 2, '#e8c02a')
  for (let x = left; x < left + width; x += 8) {
    fillRect(ctx, '#e8c02a', x, FLOOR - 10, 4, 4)
    fillRect(ctx, '#14161c', x + 4, FLOOR - 10, 4, 4)
  }
  fillRect(ctx, '#e8c02a', SOCKET.x - 27, SOCKET.y + 19, 56, 9)
  drawText(ctx, 'DO NOT UNPLUG', SOCKET.x - 25, SOCKET.y + 21, '#14161c')
  fillRect(ctx, '#4a505c', SOCKET.x - 8, SOCKET.y - 4, 16, 20)
  fillRect(ctx, '#2a2f3a', SOCKET.x - 6, SOCKET.y - 2, 12, 16)
  fillRect(ctx, '#0a0c10', SOCKET.x - 4, SOCKET.y + 3, 2, 4)
  fillRect(ctx, '#0a0c10', SOCKET.x + 2, SOCKET.y + 3, 2, 4)
}
