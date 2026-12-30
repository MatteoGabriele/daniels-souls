import { BRICK, drawStreaks, layCourses } from '#engine/materials'
import { noise } from '#engine/math'
import { addGlow, fillRect } from '#engine/pixel'
import { ARCHIVE_BELT, NODE_MODULES, PARCEL } from '../belts'
import { ROWS, TILE } from '../constants'
import { ARCHIVE, DEPOT } from '../level'
import { drawBalancedTower, drawLockedPackage } from './archiveProps'
import { drawBelt, drawBeltLife } from './belt'
import { drawCrate, drawCrateLife } from './nodeModules'
import { drawArchiveBack, drawArchiveStacks, drawCatwalkBoxes, drawShelfRow } from './archiveStock'
import { drawFixedPipe } from './fixedPipe'
import { drawPit } from './pit/room'
import { drawSwallowed } from './swallowed'
import { drawSpinner, type SpinnerKind } from './spinner'
import { viewport } from '../viewport'

type Ctx = CanvasRenderingContext2D

interface Machine {
  x: number
  y: number
  spinner: SpinnerKind
}

const FLOOR = (ROWS - 2) * TILE
const ROOM_LEFT = (ARCHIVE.left + 1) * TILE
const LEFT = (DEPOT.left + 1) * TILE
const RIGHT = ARCHIVE.right * TILE
const TOP = 2 * TILE
const BAY = 58
const SHELF_GAP = 24
const BEIGE = { body: '#a89c84', dark: '#6a6252', screen: '#10201a' }

const MACHINES: Machine[] = [
  { x: LEFT + 224, y: FLOOR, spinner: 'dots' },
  { x: LEFT + 372, y: FLOOR, spinner: 'line' },
  { x: LEFT + 414, y: FLOOR, spinner: 'bounce' },
]

const SHELF_OFFSETS = [84, 220, 356, 424]
const SHELVES = SHELF_OFFSETS.map((dx) => LEFT + dx)
const BALANCED = { x: LEFT + 312, y: FLOOR }
export const ARCHIVE_LAMPS = [LEFT + 74, LEFT + 220, LEFT + 380, LEFT + 456]

export function drawArchive(ctx: Ctx): void {
  layCourses(
    ctx,
    { left: ROOM_LEFT, top: TOP, width: RIGHT - ROOM_LEFT, height: FLOOR - TOP },
    { ...BRICK, color: '#1e1c24', joint: 0.76 },
  )

  drawStreaks(ctx, { left: ROOM_LEFT, top: TOP, width: RIGHT - ROOM_LEFT, height: 90 }, 70, 18)
  drawArchiveBack(ctx)
  SHELVES.forEach((x, i) => drawShelves(ctx, x, i))

  for (const lamp of ARCHIVE_LAMPS) {
    fillRect(ctx, '#4a4a54', lamp, TOP, 1, 10)
    fillRect(ctx, '#6a6a74', lamp - 5, TOP + 10, 11, 3)
    fillRect(ctx, '#ffe0a0', lamp - 3, TOP + 13, 7, 1)
  }

  for (const machine of MACHINES) {
    drawOldMachine(ctx, machine)
  }

  drawArchiveStacks(ctx)
  drawCatwalkBoxes(ctx)
  drawLockedPackage(ctx, { x: LEFT + 453, y: FLOOR })
  drawCrate(ctx, NODE_MODULES)
  drawBalancedTower(ctx, BALANCED)
  drawPit(ctx)
  drawBelt(ctx, { ...ARCHIVE_BELT, right: ARCHIVE_BELT.right + PARCEL.width + 2 }, TOP)
}

function drawShelves(ctx: Ctx, x: number, shelf: number): void {
  const posts = [x, x + BAY - 2]

  for (const post of posts) {
    fillRect(ctx, '#3a3844', post, TOP + 18, 2, FLOOR - TOP - 18)
  }

  for (let y = FLOOR - 4, row = 0; y > TOP + 30; y -= SHELF_GAP, row++) {
    fillRect(ctx, '#4a4654', x, y, BAY, 2)
    drawShelfRow(ctx, x + 3, y, shelf * 2 + row * 3 + shelf * row)
  }
}

function drawOldMachine(ctx: Ctx, { x, y }: Machine): void {
  fillRect(ctx, BEIGE.dark, x - 11, y - 8, 22, 8)
  fillRect(ctx, BEIGE.body, x - 11, y - 8, 22, 2)
  fillRect(ctx, BEIGE.body, x - 9, y - 24, 18, 15)
  fillRect(ctx, '#bcb198', x - 9, y - 24, 18, 1)
  fillRect(ctx, '#857a64', x + 8, y - 23, 1, 14)

  for (let dx = -8; dx < 0; dx += 2) {
    fillRect(ctx, '#3e3a30', x + dx, y - 5, 1, 3)
  }

  fillRect(ctx, '#2a2720', x + 2, y - 5, 7, 1)
  fillRect(ctx, '#4e483a', x - 11, y - 1, 22, 1)
  fillRect(ctx, BEIGE.screen, x - 7, y - 22, 14, 10)
}

export function drawArchiveLife(ctx: Ctx, clock: number, viewX: number): void {
  if (viewX + viewport.width < LEFT || viewX > RIGHT) {
    return
  }

  MACHINES.forEach(({ x, y, spinner }, i) => {
    if (noise(Math.floor(clock * 6) + i * 40) > 0.97) {
      return
    }

    drawSpinner(
      ctx,
      spinner,
      { x: x - 7, y: y - 22, width: 14, height: 10 },
      '#ffb040',
      clock + i * 0.37,
    )

    addGlow(ctx, 'rgba(255,170,60,.35)', x, y - 17, 16, 0.6)
  })

  drawCrateLife(ctx, NODE_MODULES, clock)
  drawBeltLife(ctx, ARCHIVE_BELT, clock)
  drawSwallowed(ctx, clock)
  drawFixedPipe(ctx, clock)

  for (let i = 0; i < 26; i++) {
    const drift = (clock * 0.02 + noise(i)) % 1

    ctx.globalAlpha = 0.35

    const y = TOP + noise(i + 60) * (FLOOR - TOP)
    const sway = Math.sin(clock * 0.5 + i) * 4

    fillRect(ctx, '#d8c8a0', LEFT + drift * (RIGHT - LEFT), y + sway, 1, 1)
  }

  ctx.globalAlpha = 1
}
