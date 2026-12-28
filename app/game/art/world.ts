import { COLS, ROWS, TILE, WORLD_HEIGHT, WORLD_WIDTH } from '../constants'
import { areaAt, floorY, isLava, terminals, tileAt, type Area } from '../level'
import { fillRect, seededRandom } from '../pixel'
import { createCanvas } from './backdrop'
import { drawDoorFloor, drawPorch } from './campus/entrance'
import { drawPlaza } from './campus/plaza'
import { drawWallDetails, drawFloorDetails } from './details/index'
import { drawForgeShop } from './forgeShop'
import { applyLighting } from './lighting'
import { drawHeadquarters } from './headquarters'
import { drawOffice, drawOfficeFurniture } from './office'
import { drawServerHall, drawServerFurniture } from './serverHall'
import { drawUnderforge } from './underforge'
import { drawArchive } from './archive'
import { drawCatwalk } from './catwalk'
import { drawDoorFrames } from './doorways'
import { drawQuenchHall } from './quenchHall'
import { drawDuct } from './duct'
import { drawReturnDuct } from './returnDuct'
import { drawOldDoor } from './oldDoor'
import { drawAttic } from './attic'
import { drawRooftop } from './rooftop'
import { ROOM } from './loft/layout'
import { drawLoft, drawLoftHatch } from './loft/room'
import { drawGiantKitchen } from './giantKitchen'
import { drawServiceRoom } from './serviceRoom'
import { drawPeaks } from './peaks'
import { drawDataCenter } from './dataCenter'
import { drawApproach } from './approach'
import { drawDataCenterFront } from './dataCenterFront'
import { drawCableRoute } from './cableRoute'
import { drawYard } from './yard'
import { drawSections } from './sections'
import { drawStation } from './stations/index'
import { SCREEN_OFF } from './stations/station'
import { CAMPUS_LAMPS, drawLamp } from './lamps'

type Ctx = CanvasRenderingContext2D

interface Stone {
  fill: string
  shade: string
  edge: string
}

const STONES: Record<Area, Stone> = {
  yard: { fill: '#4a3424', shade: '#3e2c1e', edge: '#2e2016' },
  campus: { fill: '#9a9eaa', shade: '#8a8e9a', edge: '#6e727e' },
  office: { fill: '#5a5e6a', shade: '#4e525e', edge: '#3a3e48' },
  servers: { fill: '#3a3e48', shade: '#33363f', edge: '#24262e' },
  forge: { fill: '#3e2c2e', shade: '#35262a', edge: '#22171a' },
  peaks: { fill: '#3a2e34', shade: '#32282e', edge: '#221a20' },
  dataCenter: { fill: '#2a2e38', shade: '#262a33', edge: '#1a1d24' },
  archive: { fill: '#4a4440', shade: '#423c38', edge: '#2a2624' },
  quench: { fill: '#2e424a', shade: '#283a42', edge: '#1a282e' },
  duct: { fill: '#08090c', shade: '#08090c', edge: '#08090c' },
  service: { fill: '#3e4046', shade: '#383a40', edge: '#26282c' },
  attic: { fill: '#4a3c34', shade: '#42352e', edge: '#2c221c' },
  roof: { fill: '#7a7e8a', shade: '#6e727e', edge: '#50545e' },
  loft: { fill: '#2a3440', shade: '#242d38', edge: '#161d26' },
}

export function bakeWorld(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(WORLD_WIDTH, WORLD_HEIGHT)
  const random = seededRandom(7)
  drawYard(ctx)
  drawHeadquarters(ctx)
  drawOffice(ctx)
  drawServerHall(ctx)
  drawUnderforge(ctx)
  drawPeaks(ctx)
  drawApproach(ctx)
  drawDataCenterFront(ctx)
  drawDataCenter(ctx)
  drawArchive(ctx)
  drawOldDoor(ctx)
  drawQuenchHall(ctx)
  drawServiceRoom(ctx)
  drawAttic(ctx)
  drawRooftop(ctx)
  drawLoft(ctx)
  drawDoorFrames(ctx)
  drawCableRoute(ctx)
  drawWallDetails(ctx)
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) drawTile(ctx, col, row, random)
  }
  drawGiantKitchen(ctx)
  drawDuct(ctx)
  drawReturnDuct(ctx)
  drawLoftHatch(ctx)
  drawProps(ctx)
  applyLighting(ctx, WORLD_WIDTH, WORLD_HEIGHT)
  drawSections(ctx)
  return canvas
}

function drawTile(ctx: Ctx, col: number, row: number, random: () => number): void {
  const tile = tileAt(col, row)
  const x = col * TILE
  const y = row * TILE
  const area = areaAt(x)
  const exposed = row > 0 && tileAt(col, row - 1) === '.'
  if (area === 'loft' && row * TILE >= ROOM.floor && x >= ROOM.left && x < ROOM.right) return
  const hanging = row < ROWS - 1 && tileAt(col, row + 1) === '.'
  if (tile === '#' && (isLava(col - 1) || isLava(col + 1))) {
    drawScorchedStone(ctx, x, y, exposed, row, random)
  } else if (tile === '#') {
    const stone = STONES[area]
    fillRect(ctx, stone.fill, x, y, TILE, TILE)
    if ((row + col) % 2) fillRect(ctx, stone.shade, x + 1, y + 1, 7, 7)
    fillRect(ctx, stone.edge, x, y + 15, TILE, 1)
    if (exposed) drawSurface(ctx, area, col, x, y, random)
    if (hanging && area === 'forge') drawStalactites(ctx, x, y + TILE, random)
    if (area === 'forge' || area === 'peaks') drawGrit(ctx, stone, x, y, random)
  } else if (tile === '=' && area !== 'servers' && area !== 'campus') {
    drawPlatform(ctx, area, col, row)
  } else if (tile === '~') {
    drawCatwalk(ctx, col, row)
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

function drawGrit(ctx: Ctx, stone: Stone, x: number, y: number, random: () => number): void {
  for (let k = 0; k < 4; k++) fillRect(ctx, stone.edge, x + random() * 15, y + random() * 15, 1 + Math.round(random()), 1)
}

function drawStalactites(ctx: Ctx, x: number, bottom: number, random: () => number): void {
  fillRect(ctx, '#5a3a34', x, bottom - 3, TILE, 2)
  fillRect(ctx, '#8a5a44', x, bottom - 1, TILE, 1)
  for (let k = 0; k < 2; k++) {
    const tipX = x + 2 + Math.floor(random() * 11)
    const length = 3 + Math.floor(random() * 6)
    for (let i = 0; i < length; i++) fillRect(ctx, i < length - 1 ? '#4a302c' : '#9a6048', tipX - (i < 2 ? 1 : 0), bottom + i, i < 2 ? 3 : 1, 1)
  }
}

function drawSurface(ctx: Ctx, area: Area, col: number, x: number, y: number, random: () => number): void {
  if (area === 'campus') {
    fillRect(ctx, '#5a5e6a', x, y, TILE, 5)
    fillRect(ctx, '#7a7e8c', x, y, TILE, 1)
    fillRect(ctx, '#3a3e48', x + 7, y + 1, 1, 4)
    fillRect(ctx, '#3a3e48', x, y + 4, TILE, 1)
  } else if (area === 'yard') {
    fillRect(ctx, '#2a4a26', x, y, TILE, 3)
    fillRect(ctx, '#3a6232', x, y, TILE, 1)
    for (let k = 0; k < 4; k++) fillRect(ctx, '#3a6232', x + random() * 15, y - 1, 1, 1)
  } else if (area === 'office') {
    fillRect(ctx, '#2e3444', x, y, TILE, 4)
    fillRect(ctx, '#4a5266', x, y, TILE, 1)
    for (let k = col % 2; k < TILE; k += 3) fillRect(ctx, '#262b38', x + k, y + 2, 1, 1)
  } else if (area === 'servers' || area === 'dataCenter' || area === 'archive' || area === 'quench' || area === 'service') {
    fillRect(ctx, '#5a606c', x, y, TILE, 4)
    fillRect(ctx, '#7a808c', x, y, TILE, 1)
    for (let k = 2; k < TILE; k += 4) fillRect(ctx, '#3a3e48', x + k, y + 2, 1, 1)
    fillRect(ctx, '#2a2e38', x + 15, y, 1, 4)
  } else if (area === 'loft') {
    fillRect(ctx, '#3a4856', x, y, TILE, 4)
    fillRect(ctx, '#8aa0b2', x, y, TILE, 1)
    for (let k = 1; k < TILE; k += 3) fillRect(ctx, '#161c1c', x + k, y + 2, 2, 1)
  } else if (area === 'attic') {
    fillRect(ctx, '#6a5240', x, y, TILE, 4)
    fillRect(ctx, '#8a6c50', x, y, TILE, 1)
    fillRect(ctx, '#3a2c22', x + (col % 2) * 8, y, 1, 4)
  } else if (area === 'roof') {
    fillRect(ctx, '#565a66', x, y, TILE, 4)
    fillRect(ctx, '#a8acb8', x, y, TILE, 1)
  } else if (area === 'forge') {
    fillRect(ctx, '#3a2a2a', x, y, TILE, 3)
    fillRect(ctx, '#5a4440', x, y, TILE, 1)
    if (random() > 0.6) fillRect(ctx, '#8a2a1a', x + random() * 12, y + 2, 3, 1)
  } else if (area === 'peaks') {
    fillRect(ctx, '#4a3e44', x, y, TILE, 3)
    fillRect(ctx, '#6a5a5e', x, y, TILE, 1)
    for (let k = 0; k < 3; k++) fillRect(ctx, '#7a6a6a', x + random() * 15, y - 1, 2, 1)
  }
  if (area === 'campus' || area === 'yard') {
    for (let k = 0; k < 3; k++) fillRect(ctx, STONES[area].edge, x + random() * 15, y + 6 + random() * 8, 1, 1)
  }
}

function groundBelow(col: number, row: number): number {
  let below = row + 1
  while (below < ROWS && tileAt(col, below) !== '#') below++
  return below * TILE
}

function drawPlatform(ctx: Ctx, area: Area, col: number, row: number): void {
  const x = col * TILE
  const y = row * TILE
  if (area === 'office' && y > 6 * TILE) {
    fillRect(ctx, '#d8dce4', x, y, TILE, 4)
    fillRect(ctx, '#ffffff', x, y, TILE, 1)
    fillRect(ctx, '#3a3e4a', x, y + 4, TILE, WORLD_HEIGHT - 2 * TILE - y - 4)
    fillRect(ctx, '#00dc82', x, y + 6, TILE, 1)
  } else if (area === 'office') {
    fillRect(ctx, '#8a6a4a', x, y, TILE, 3)
    fillRect(ctx, '#a8845a', x, y, TILE, 1)
    fillRect(ctx, '#4a3a2a', x + 7, y + 3, 2, 4)
  } else {
    fillRect(ctx, '#4a3e44', x, y, TILE, 5)
    fillRect(ctx, '#6a5a5e', x, y, TILE, 1)
    if (tileAt(col - 1, row) === '=' && tileAt(col + 1, row) === '=') drawRockStack(ctx, x + TILE / 2, y + 5, groundBelow(col, row))
  }
}

function drawRockStack(ctx: Ctx, center: number, top: number, bottom: number): void {
  for (let y = top; y < bottom; y++) {
    const spread = Math.max(0, 14 - (y - top)) + Math.max(0, 16 - (bottom - y)) * 0.6
    const half = Math.round(8 + spread + Math.sin(y * 0.35) * 1.5)
    fillRect(ctx, y % 9 === 0 ? '#1e161c' : '#2a2026', center - half, y, half * 2, 1)
    fillRect(ctx, '#4a3e44', center - half, y, 2, 1)
    fillRect(ctx, '#1e161c', center + half - 3, y, 3, 1)
  }
}

function drawProps(ctx: Ctx): void {
  for (const x of CAMPUS_LAMPS) drawLamp(ctx, x, floorY(Math.floor(x / TILE)))
  drawPlaza(ctx)
  drawPorch(ctx)
  drawDoorFloor(ctx)
  drawFloorDetails(ctx)
  drawOfficeFurniture(ctx)
  drawServerFurniture(ctx)
  drawForgeShop(ctx)
  for (const box of terminals) drawStation(ctx, box, SCREEN_OFF)
}
