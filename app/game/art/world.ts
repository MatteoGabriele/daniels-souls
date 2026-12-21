import { COLS, ROWS, TILE, WORLD_HEIGHT, WORLD_WIDTH } from '../constants'
import { areaAt, exitDoor, floorY, jukeboxes, signs, tileAt, type Area } from '../level'
import { fillRect, seededRandom } from '../pixel'
import { createCanvas } from './backdrop'
import { applyLighting } from './lighting'
import { drawFlamingo, drawJukebox, drawLounger, drawPalm, drawParasol, drawSignpost, drawStaffDoor } from './props'

type Ctx = CanvasRenderingContext2D

const AREA_INDEX: Record<Area, number> = { deck: 0, bar: 1, pool: 2, roof: 3 }
const BLOCK_FILL = ['#5a3a40', '#3a2228', '#4a5a6a', '#3a2a32']
const BLOCK_SHADE = ['#523438', '#341e24', '#42525e', '#34262c']
const BLOCK_EDGE = ['#4a2e34', '#2a1820', '#3a4854', '#2a2028']

export function bakeWorld(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(WORLD_WIDTH, WORLD_HEIGHT)
  const random = seededRandom(7)
  drawWalls(ctx)
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) drawTile(ctx, col, row, random)
  }
  drawProps(ctx)
  applyLighting(ctx, WORLD_WIDTH, WORLD_HEIGHT)
  return canvas
}

function drawBrickWall(ctx: Ctx, fromCol: number, toCol: number, top: number, base: string, line: string): void {
  fillRect(ctx, base, fromCol * TILE, top, (toCol - fromCol) * TILE, WORLD_HEIGHT - top)
  for (let y = top + 2; y < WORLD_HEIGHT; y += 6) {
    fillRect(ctx, line, fromCol * TILE, y + 5, (toCol - fromCol) * TILE, 1)
    for (let x = fromCol * TILE + ((y / 6) % 2) * 8; x < toCol * TILE; x += 16) fillRect(ctx, line, x, y, 1, 6)
  }
}

function drawWalls(ctx: Ctx): void {
  fillRect(ctx, '#c9a0a4', 0, 30, 17 * TILE, WORLD_HEIGHT - 30)
  fillRect(ctx, '#a8848a', 0, 30, 17 * TILE, 3)
  for (let i = 0; i < 6; i++) {
    fillRect(ctx, '#2a1830', 20 + i * 40, 70, 18, 26)
    fillRect(ctx, '#3a5a8a', 23 + i * 40, 74, 2, 8)
  }
  drawBrickWall(ctx, 61, 96, 0, '#2a1d2b', '#22172a')
  fillRect(ctx, '#3a2410', 61 * TILE, 0, 35 * TILE, 8)
  drawPoolWall(ctx, 96, 131)
  for (let i = 0; i < 30; i++) fillRect(ctx, ['#3a8a4a', '#c0263a', '#e8c050', '#5a7ad0'][i % 4] ?? '#fff', 64 * TILE + 4 + i * 4, 62 + (i % 2) * 28, 2, 7)
  drawBrickWall(ctx, 161, 211, 40, '#3a2a32', '#2e2028')
  fillRect(ctx, '#5a5a62', 137 * TILE, 20, 26, 40)
  fillRect(ctx, '#6a6a72', 137 * TILE, 20, 26, 3)
  fillRect(ctx, '#4a3a40', 145 * TILE, 50, 12, 62)
}

function drawPoolWall(ctx: Ctx, fromCol: number, toCol: number): void {
  const left = fromCol * TILE
  const width = (toCol - fromCol) * TILE
  const top = (ROWS - 2) * TILE - 34
  fillRect(ctx, '#d8d0c8', left, top, width, 34)
  fillRect(ctx, '#f0ece4', left, top, width, 2)
  for (let x = left + 6; x < left + width; x += 22) fillRect(ctx, '#2f6a7a', x, top + 10, 12, 8)
  for (let x = left; x < left + width; x += 4) fillRect(ctx, x % 8 ? '#ff6aa8' : '#ffe9f2', x, top + 26, 4, 2)
}

function drawTile(ctx: Ctx, col: number, row: number, random: () => number): void {
  const tile = tileAt(col, row)
  const x = col * TILE
  const y = row * TILE
  const area = areaAt(x)
  const index = AREA_INDEX[area]
  const exposed = row === 0 || tileAt(col, row - 1) !== '#'
  if (tile === '#') {
    fillRect(ctx, BLOCK_FILL[index] ?? '#000', x, y, TILE, TILE)
    if ((row + col) % 2) fillRect(ctx, BLOCK_SHADE[index] ?? '#000', x + 1, y + 1, 7, 7)
    fillRect(ctx, BLOCK_EDGE[index] ?? '#000', x, y + 15, TILE, 1)
    if (exposed) drawSurface(ctx, area, col, x, y, random)
  } else if (tile === '=') {
    drawPlatform(ctx, area, col, x, y)
  } else if (tile === '~' && row === ROWS - 2) {
    fillRect(ctx, '#7ac8e0', x, y, TILE, 8)
    fillRect(ctx, '#5aa8c8', x, y + 3, TILE, 1)
    fillRect(ctx, '#5aa8c8', x + (col % 2) * 8, y, 1, 8)
  } else if (tile === '^') {
    for (let k = 0; k < 5; k++) {
      const shardX = x + 1 + k * 3
      const shardY = y + 10 - (k % 3) * 2
      fillRect(ctx, k % 2 ? '#8fd8ff' : '#c8f0ff', shardX, shardY, 2, 6 + (k % 3) * 2)
      fillRect(ctx, '#ffffff', shardX, shardY, 1, 1)
    }
  }
}

function drawSurface(ctx: Ctx, area: Area, col: number, x: number, y: number, random: () => number): void {
  if (area === 'deck' && col >= 26 && col <= 31) {
    fillRect(ctx, '#2f6a7a', x, y, TILE, 5)
    fillRect(ctx, '#4a8a9a', x, y, TILE, 1)
  } else if (area === 'deck') {
    fillRect(ctx, '#d8b4aa', x, y, TILE, 5)
    fillRect(ctx, '#f0d4cc', x, y, TILE, 1)
    fillRect(ctx, '#a8847c', x + 8, y, 1, 5)
  } else if (area === 'pool') {
    fillRect(ctx, '#e8f0f4', x, y, TILE, 5)
    fillRect(ctx, '#ffffff', x, y, TILE, 1)
    fillRect(ctx, '#4a9ac0', x, y + 4, TILE, 1)
    fillRect(ctx, '#b8c8d0', x + 8, y + 1, 1, 3)
  } else if (area === 'bar') {
    fillRect(ctx, '#8a5a34', x, y, TILE, 4)
    fillRect(ctx, '#a87444', x, y, TILE, 1)
    fillRect(ctx, '#5a3a20', x + (col % 3) * 5, y, 1, 4)
  } else {
    fillRect(ctx, '#6a6270', x, y, TILE, 4)
    fillRect(ctx, '#8a8290', x, y, TILE, 1)
    for (let k = 0; k < 4; k++) fillRect(ctx, '#4a4250', x + random() * 15, y + 1 + random() * 3, 1, 1)
  }
}

function drawPlatform(ctx: Ctx, area: Area, col: number, x: number, y: number): void {
  if (area === 'bar' && col >= 64 && col <= 71) {
    fillRect(ctx, '#7a4424', x, y, TILE, 4)
    fillRect(ctx, '#9a5a30', x, y, TILE, 1)
    fillRect(ctx, '#4a2410', x, y + 4, TILE, 28)
  } else if (area === 'bar') {
    fillRect(ctx, '#9a6a3a', x, y, TILE, 3)
    fillRect(ctx, '#b88850', x, y, TILE, 1)
    fillRect(ctx, '#5a3a20', x + 7, y + 3, 2, 20)
  } else if (area === 'roof') {
    fillRect(ctx, '#8a8c94', x, y, TILE, 3)
    fillRect(ctx, '#b8bcc4', x, y, TILE, 1)
    for (let k = 0; k < 16; k++) fillRect(ctx, '#5a5c64', x + k, y + 3 + Math.abs(8 - k), 1, 1)
  } else {
    fillRect(ctx, '#e8e0d0', x, y, TILE, 3)
    fillRect(ctx, '#ffffff', x, y, TILE, 1)
    fillRect(ctx, '#9a9080', x + 3, y + 3, 2, 30)
    fillRect(ctx, '#9a9080', x + 11, y + 3, 2, 30)
  }
}

function drawProps(ctx: Ctx): void {
  drawFlamingo(ctx, 27 * TILE, floorY(28))
  for (const col of [8, 24, 47, 58, 97, 124, 129]) drawPalm(ctx, col * TILE, floorY(col))
  for (const col of [11, 52, 125]) drawLounger(ctx, col * TILE, floorY(col))
  drawParasol(ctx, 111 * TILE, floorY(111))
  for (const sign of signs) drawSignpost(ctx, sign.x, sign.y)
  for (const box of jukeboxes) drawJukebox(ctx, box.x, box.y)
  drawStaffDoor(ctx, exitDoor.x, exitDoor.y)
}
