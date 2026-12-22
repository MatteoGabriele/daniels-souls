import { COLS, ROWS, TILE, WORLD_HEIGHT, WORLD_WIDTH } from '../constants'
import { areaAt, floorY, isLava, terminals, signs, tileAt, type Area } from '../level'
import { fillRect, seededRandom } from '../pixel'
import { createCanvas } from './backdrop'
import { drawKeycaps } from './keycaps'
import { drawBeanBag, drawHackBanner, drawPingPongTable, drawScooterRack, drawWhiteboard } from './hackProps'
import { drawForgeShop } from './forgeShop'
import { applyLighting } from './lighting'
import { drawHeadquarters } from './headquarters'
import { drawYard } from './yard'
import { drawTerminal } from './terminal'
import { drawLounger, drawPalm, drawParasol, drawSignpost } from './props'

type Ctx = CanvasRenderingContext2D

const AREA_INDEX: Record<Area, number> = { deck: 0, bar: 1, pool: 2, roof: 3, yard: 4, dataCenter: 5 }
const BLOCK_FILL = ['#9a9eaa', '#a88a6a', '#c8c4c0', '#9a9eaa', '#4a3424', '#2a2e38']
const BLOCK_SHADE = ['#8a8e9a', '#987a5a', '#b8b4b0', '#8a8e9a', '#3e2c1e', '#262a33']
const BLOCK_EDGE = ['#6e727e', '#806448', '#a8a4a0', '#6e727e', '#2e2016', '#1a1d24']

export function bakeWorld(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(WORLD_WIDTH, WORLD_HEIGHT)
  const random = seededRandom(7)
  drawYard(ctx)
  drawHeadquarters(ctx)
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
  if (tile === '#' && (isLava(col - 1) || isLava(col + 1))) {
    drawScorchedStone(ctx, x, y, exposed, row, random)
  } else if (tile === '#') {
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
    drawKeycaps(ctx, col, x, y + TILE)
  }
}

function drawScorchedStone(ctx: Ctx, x: number, y: number, exposed: boolean, row: number, random: () => number): void {
  fillRect(ctx, '#2a2024', x, y, TILE, TILE)
  fillRect(ctx, '#1a1418', x, y + 15, TILE, 1)
  if (exposed) {
    fillRect(ctx, '#4a3a3a', x, y, TILE, 2)
    fillRect(ctx, '#6a5654', x, y, TILE, 1)
  }
  const glow = row >= ROWS - 2 ? '#ff7a2a' : '#8a2a1a'
  for (let k = 0; k < 3; k++) fillRect(ctx, glow, x + 2 + random() * 11, y + 4 + random() * 9, 1 + Math.round(random() * 2), 1)
}

function drawSurface(ctx: Ctx, area: Area, col: number, x: number, y: number, random: () => number): void {
  if (area === 'deck' || area === 'roof') {
    fillRect(ctx, '#5a5e6a', x, y, TILE, 5)
    fillRect(ctx, '#7a7e8c', x, y, TILE, 1)
    fillRect(ctx, '#3a3e48', x + 7, y + 1, 1, 4)
    fillRect(ctx, '#3a3e48', x, y + 4, TILE, 1)
  } else if (area === 'yard') {
    fillRect(ctx, '#2a4a26', x, y, TILE, 3)
    fillRect(ctx, '#3a6232', x, y, TILE, 1)
    for (let k = 0; k < 4; k++) fillRect(ctx, '#3a6232', x + random() * 15, y - 1, 1, 1)
  } else if (area === 'dataCenter') {
    fillRect(ctx, '#5a606c', x, y, TILE, 4)
    fillRect(ctx, '#7a808c', x, y, TILE, 1)
    for (let k = 2; k < TILE; k += 4) fillRect(ctx, '#3a3e48', x + k, y + 2, 1, 1)
    fillRect(ctx, '#2a2e38', x + 15, y, 1, 4)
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
    fillRect(ctx, '#c8ccd4', x, y, TILE, 4)
    fillRect(ctx, '#ffffff', x, y, TILE, 1)
    fillRect(ctx, '#2a2e38', x, y + 4, TILE, 28)
    fillRect(ctx, '#00dc82', x, y + 6, TILE, 1)
  } else if (area === 'bar') {
    fillRect(ctx, '#9a6a3a', x, y, TILE, 3)
    fillRect(ctx, '#b88850', x, y, TILE, 1)
    fillRect(ctx, '#5a3a20', x + 7, y + 3, 2, 20)
  } else if (area === 'roof') {
    fillRect(ctx, '#3a3e4a', x, y, TILE, 3)
    fillRect(ctx, '#6a7080', x, y, TILE, 1)
    fillRect(ctx, '#8a8e9a', x + 6, y + 3, 4, 16)
  } else {
    fillRect(ctx, '#e8e0d0', x, y, TILE, 3)
    fillRect(ctx, '#ffffff', x, y, TILE, 1)
    fillRect(ctx, '#9a9080', x + 3, y + 3, 2, 30)
    fillRect(ctx, '#9a9080', x + 11, y + 3, 2, 30)
  }
}

function drawProps(ctx: Ctx): void {
  for (const col of [24, 75, 113, 145]) drawPalm(ctx, col * TILE, floorY(col))
  drawScooterRack(ctx, 17 * TILE, floorY(17))
  drawHackBanner(ctx, 29 * TILE, floorY(29))
  drawWhiteboard(ctx, 60 * TILE, floorY(60))
  drawBeanBag(ctx, 26 * TILE, floorY(26), '#c0263a')
  drawBeanBag(ctx, 72 * TILE, floorY(72), '#4a6ea8')
  drawPingPongTable(ctx, 63 * TILE + 8, floorY(63))
  drawForgeShop(ctx)
  drawLounger(ctx, 141 * TILE, floorY(141))
  drawParasol(ctx, 125 * TILE + 8, floorY(125))
  for (const sign of signs) drawSignpost(ctx, sign.x, sign.y)
  for (const box of terminals) drawTerminal(ctx, box.x, box.y)
}
