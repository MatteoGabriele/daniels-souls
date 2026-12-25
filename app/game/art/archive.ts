import { ARCHIVE_BELT, NODE_MODULES } from '../belts'
import { ROWS, TILE, VIEW_WIDTH } from '../constants'
import { ARCHIVE, DEPOT } from '../level'
import { addGlow, fillRect, noise, seededRandom } from '../pixel'
import { drawBalancedTower, drawInstallScreen, drawLockedPackage, drawMissingPackage, drawOddAndEven } from './archiveProps'
import { drawBelt, drawBeltLife, drawHatch } from './belt'
import { drawCrate, drawCrateLife } from './nodeModules'
import { drawParcelPile, drawParcelRow } from './parcels'

type Ctx = CanvasRenderingContext2D

interface Screen {
  x: number
  y: number
}

const FLOOR = (ROWS - 2) * TILE
const ROOM_LEFT = (ARCHIVE.left + 1) * TILE
const LEFT = (DEPOT.left + 1) * TILE
const RIGHT = ARCHIVE.right * TILE
const TOP = 2 * TILE
const BAY = 58
const SHELF_GAP = 24
const BEIGE = { body: '#a89c84', dark: '#6a6252', screen: '#10201a' }
const SCREENS: Screen[] = [{ x: LEFT + 224, y: FLOOR }, { x: LEFT + 372, y: FLOOR }]
const INSTALLER: Screen = { x: LEFT + 414, y: FLOOR }
const PILES = [{ x: LEFT + 86, rows: 1 }, { x: LEFT + 238, rows: 2 }, { x: LEFT + 378, rows: 1 }, { x: LEFT + 430, rows: 1 }]
const SHELVES = [84, 220, 356, 424].map((dx) => LEFT + dx)
const BALANCED = { x: LEFT + 312, y: FLOOR }
export const ARCHIVE_LAMPS = [LEFT + 74, LEFT + 220, LEFT + 380, LEFT + 456]

export function drawArchive(ctx: Ctx): void {
  const random = seededRandom(404)
  fillRect(ctx, '#1e1c24', ROOM_LEFT, TOP, RIGHT - ROOM_LEFT, FLOOR - TOP)
  for (let y = TOP; y < FLOOR; y += 8) fillRect(ctx, '#18161e', ROOM_LEFT + ((y / 8) % 2) * 10, y, RIGHT - ROOM_LEFT - 10, 1)
  for (const x of SHELVES) drawShelves(ctx, x, random)
  for (const lamp of ARCHIVE_LAMPS) {
    fillRect(ctx, '#4a4a54', lamp, TOP, 1, 10)
    fillRect(ctx, '#6a6a74', lamp - 5, TOP + 10, 11, 3)
    fillRect(ctx, '#ffe0a0', lamp - 3, TOP + 13, 7, 1)
  }
  for (const screen of [...SCREENS, INSTALLER]) drawOldMachine(ctx, screen)
  for (const pile of PILES) drawParcelPile(ctx, { ...pile, floor: FLOOR }, random)
  drawMissingPackage(ctx, { x: LEFT + 223, y: 108 })
  drawOddAndEven(ctx, { x: LEFT + 364, y: 84 })
  drawLockedPackage(ctx, { x: LEFT + 453, y: FLOOR })
  drawCrate(ctx, NODE_MODULES)
  drawBalancedTower(ctx, BALANCED, random)
  drawBelt(ctx, ARCHIVE_BELT, TOP)
  drawHatch(ctx, ARCHIVE_BELT.right, ARCHIVE_BELT.y)
}

function drawShelves(ctx: Ctx, x: number, random: () => number): void {
  for (const post of [x, x + BAY - 2]) fillRect(ctx, '#3a3844', post, TOP + 18, 2, FLOOR - TOP - 18)
  for (let y = FLOOR - 4; y > TOP + 30; y -= SHELF_GAP) {
    fillRect(ctx, '#4a4654', x, y, BAY, 2)
    drawParcelRow(ctx, { left: x + 3, right: x + BAY - 3, bottom: y, room: SHELF_GAP - 4 }, random)
  }
}

function drawOldMachine(ctx: Ctx, { x, y }: Screen): void {
  fillRect(ctx, BEIGE.dark, x - 11, y - 8, 22, 8)
  fillRect(ctx, BEIGE.body, x - 11, y - 8, 22, 2)
  fillRect(ctx, BEIGE.body, x - 9, y - 24, 18, 15)
  fillRect(ctx, BEIGE.screen, x - 7, y - 22, 14, 10)
}

export function drawArchiveLife(ctx: Ctx, clock: number, viewX: number): void {
  if (viewX + VIEW_WIDTH < LEFT || viewX > RIGHT) return
  SCREENS.forEach((screen, i) => {
    if (noise(Math.floor(clock * 6) + i * 40) > 0.92) return
    for (let row = 0; row < 3; row++) fillRect(ctx, '#ffb040', screen.x - 5, screen.y - 20 + row * 3, 2 + Math.floor(noise(row + i * 7 + Math.floor(clock * 0.7)) * 8), 1)
    addGlow(ctx, 'rgba(255,170,60,.35)', screen.x, screen.y - 17, 16, 0.6)
  })
  addGlow(ctx, 'rgba(255,170,60,.35)', INSTALLER.x, INSTALLER.y - 17, 16, 0.6)
  drawInstallScreen(ctx, INSTALLER, clock)
  drawCrateLife(ctx, NODE_MODULES, clock)
  drawBeltLife(ctx, ARCHIVE_BELT, clock)
  for (let i = 0; i < 26; i++) {
    const drift = (clock * 0.02 + noise(i)) % 1
    ctx.globalAlpha = 0.35
    fillRect(ctx, '#d8c8a0', LEFT + drift * (RIGHT - LEFT), TOP + noise(i + 60) * (FLOOR - TOP) + Math.sin(clock * 0.5 + i) * 4, 1, 1)
  }
  ctx.globalAlpha = 1
}
