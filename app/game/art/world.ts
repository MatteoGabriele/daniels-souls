import { COLS, ROWS, TILE, WORLD_HEIGHT, WORLD_WIDTH } from '../constants'
import { areaAt, exitDoor, floorY, jukeboxes, signs, tileAt, type Area } from '../level'
import { fillRect, seededRandom } from '../pixel'
import { createCanvas } from './backdrop'
import { applyLighting } from './lighting'
import { drawVilla } from './villa'
import { drawYard } from './yard'
import { drawJukebox } from './jukebox'
import { drawFlamingo, drawLounger, drawPalm, drawParasol, drawSignpost, drawStaffDoor } from './props'

type Ctx = CanvasRenderingContext2D

const AREA_INDEX: Record<Area, number> = { deck: 0, bar: 1, pool: 2, roof: 3, yard: 4 }
const BLOCK_FILL = ['#c8a890', '#a88a6a', '#c8c4c0', '#c8a890', '#4a3424']
const BLOCK_SHADE = ['#b89880', '#987a5a', '#b8b4b0', '#b89880', '#3e2c1e']
const BLOCK_EDGE = ['#a08068', '#806448', '#a8a4a0', '#a08068', '#2e2016']

export function bakeWorld(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(WORLD_WIDTH, WORLD_HEIGHT)
  const random = seededRandom(7)
  drawYard(ctx)
  drawVilla(ctx)
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) drawTile(ctx, col, row, random)
  }
  drawProps(ctx)
  applyLighting(ctx, WORLD_WIDTH, WORLD_HEIGHT)
  return canvas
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
    drawGlass(ctx, x, y)
  }
}

const SHARDS = [[1, 9, 3], [4, 5, 2], [6, 8, 3], [9, 4, 2], [11, 7, 3], [13, 10, 2]]

function drawGlass(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, '#1a0e14', x, y + 14, TILE, 2)
  for (const [shardX = 0, shardY = 0, width = 2] of SHARDS) {
    const height = 16 - shardY
    fillRect(ctx, '#1a0e14', x + shardX - 1, y + shardY - 1, width + 2, height + 1)
    fillRect(ctx, shardX % 2 ? '#2a8a4a' : '#7a4a1a', x + shardX, y + shardY, width, height)
    fillRect(ctx, '#ffffff', x + shardX, y + shardY, 1, 2)
  }
}

function drawSurface(ctx: Ctx, area: Area, col: number, x: number, y: number, random: () => number): void {
  if (area === 'deck' && col >= 42 && col <= 47) {
    fillRect(ctx, '#2f6a7a', x, y, TILE, 5)
    fillRect(ctx, '#4a8a9a', x, y, TILE, 1)
  } else if (area === 'deck' || area === 'roof') {
    fillRect(ctx, '#c0603a', x, y, TILE, 5)
    fillRect(ctx, '#d8805a', x, y, TILE, 1)
    fillRect(ctx, '#8a3a2a', x + 7, y + 1, 1, 4)
    fillRect(ctx, '#8a3a2a', x, y + 4, TILE, 1)
  } else if (area === 'yard') {
    fillRect(ctx, '#2a4a26', x, y, TILE, 3)
    fillRect(ctx, '#3a6232', x, y, TILE, 1)
    for (let k = 0; k < 4; k++) fillRect(ctx, '#3a6232', x + random() * 15, y - 1, 1, 1)
  } else if (area === 'pool') {
    fillRect(ctx, '#e8f0f4', x, y, TILE, 5)
    fillRect(ctx, '#ffffff', x, y, TILE, 1)
    fillRect(ctx, '#4a9ac0', x, y + 4, TILE, 1)
    fillRect(ctx, '#b8c8d0', x + 8, y + 1, 1, 3)
  } else if (area === 'bar') {
    fillRect(ctx, '#8a5a34', x, y, TILE, 4)
    fillRect(ctx, '#a87444', x, y, TILE, 1)
    fillRect(ctx, '#5a3a20', x + (col % 3) * 5, y, 1, 4)
  }
  for (let k = 0; k < 3; k++) fillRect(ctx, BLOCK_EDGE[AREA_INDEX[area]] ?? '#000', x + random() * 15, y + 6 + random() * 8, 1, 1)
}

function drawPlatform(ctx: Ctx, area: Area, col: number, x: number, y: number): void {
  if (area === 'bar' && col >= 80 && col <= 87) {
    fillRect(ctx, '#7a4424', x, y, TILE, 4)
    fillRect(ctx, '#9a5a30', x, y, TILE, 1)
    fillRect(ctx, '#4a2410', x, y + 4, TILE, 28)
  } else if (area === 'bar') {
    fillRect(ctx, '#9a6a3a', x, y, TILE, 3)
    fillRect(ctx, '#b88850', x, y, TILE, 1)
    fillRect(ctx, '#5a3a20', x + 7, y + 3, 2, 20)
  } else if (area === 'roof') {
    fillRect(ctx, '#b8503a', x, y, TILE, 3)
    fillRect(ctx, '#d0704a', x, y, TILE, 1)
    fillRect(ctx, '#f2e8da', x + 6, y + 3, 4, 16)
  } else {
    fillRect(ctx, '#e8e0d0', x, y, TILE, 3)
    fillRect(ctx, '#ffffff', x, y, TILE, 1)
    fillRect(ctx, '#9a9080', x + 3, y + 3, 2, 30)
    fillRect(ctx, '#9a9080', x + 11, y + 3, 2, 30)
  }
}

function drawProps(ctx: Ctx): void {
  drawFlamingo(ctx, 43 * TILE, floorY(44))
  for (const col of [24, 40, 63, 74, 113, 140, 145]) drawPalm(ctx, col * TILE, floorY(col))
  for (const col of [27, 68, 141]) drawLounger(ctx, col * TILE, floorY(col))
  drawParasol(ctx, 127 * TILE, floorY(127))
  for (const sign of signs) drawSignpost(ctx, sign.x, sign.y)
  for (const box of jukeboxes) drawJukebox(ctx, box.x, box.y)
  drawStaffDoor(ctx, exitDoor.x, exitDoor.y)
}
