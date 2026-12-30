import { addGlow, drawText, fillRect } from '#engine/pixel'
import type { EntryDoor } from '../../entryDoor'
import { hqEntrance } from '../../level'
import { CEILING_Y } from '../headquarters'
import { CANOPY, CUT_X, DOOR_TOP, FLOOR } from './layout'

type Ctx = CanvasRenderingContext2D

const WALL = 16
const STEEL = { body: '#8a92a4', light: '#ccd4e0', dark: '#3a4050' }
const PANE = 'rgba(120,190,215,.3)'
const PANE_SHINE = 'rgba(210,240,255,.55)'
const LEAF = { width: 17, top: DOOR_TOP + 5 }
const LAMPS = [CANOPY.left + 9, CANOPY.left + 25, CANOPY.left + 41]
export const CANOPY_LAMP = { x: CANOPY.left + 26, y: CANOPY.top + 14 }

export function drawPorch(ctx: Ctx): void {
  const { left, right, top } = CANOPY

  fillRect(ctx, STEEL.body, left + 3, top + 7, 2, FLOOR - top - 7)
  fillRect(ctx, STEEL.light, left + 3, top + 7, 1, FLOOR - top - 7)
  fillRect(ctx, '#20242e', left, top, right - left, 8)
  fillRect(ctx, STEEL.light, left, top, right - left, 1)
  drawText(ctx, 'ENTRANCE', left + 9, top + 2, '#ffe2a8')

  for (const x of LAMPS) {
    fillRect(ctx, '#ffe8c0', x - 1, top + 8, 4, 1)
  }

  drawDoorway(ctx)
  drawPlanter(ctx, left + 7)
  drawBadgeReader(ctx, right - 7)
}

function drawDoorway(ctx: Ctx): void {
  fillRect(ctx, '#c89a68', CUT_X, DOOR_TOP, WALL, FLOOR - DOOR_TOP)
  fillRect(ctx, '#8a6240', CUT_X, FLOOR - 4, WALL, 4)

  const framePosts = [CUT_X, CUT_X + WALL - 2]

  for (const x of framePosts) {
    fillRect(ctx, STEEL.light, x, DOOR_TOP, 2, FLOOR - DOOR_TOP)
  }
}

function drawPlanter(ctx: Ctx, x: number): void {
  fillRect(ctx, '#d0d4dc', x, FLOOR - 8, 14, 8)
  fillRect(ctx, '#ffffff', x, FLOOR - 8, 14, 1)

  for (let i = 0; i < 14; i += 2) {
    const leafColor = i % 4 ? '#3e8a40' : '#57a850'

    fillRect(ctx, leafColor, x + i, FLOOR - 14 - ((i * 5) % 4), 2, 7 + ((i * 5) % 4))
  }
}

function drawBadgeReader(ctx: Ctx, x: number): void {
  fillRect(ctx, STEEL.dark, x, FLOOR - 15, 2, 15)
  fillRect(ctx, STEEL.body, x - 1, FLOOR - 18, 4, 5)
}

export function drawLobbyWall(ctx: Ctx, right: number): void {
  const left = CUT_X + WALL

  fillRect(ctx, '#5a3c26', left, CEILING_Y, right - left, FLOOR - CEILING_Y)

  for (let x = left; x < right; x += 4) {
    fillRect(ctx, '#3e2818', x, CEILING_Y, 1, FLOOR - CEILING_Y)
  }

  fillRect(ctx, '#2a1c12', right - 1, CEILING_Y, 1, FLOOR - CEILING_Y)
  fillRect(ctx, '#22242c', left, FLOOR - 3, right - left, 3)
}

export function drawDoorFloor(ctx: Ctx): void {
  fillRect(ctx, STEEL.body, CUT_X, FLOOR, WALL, 5)
  fillRect(ctx, STEEL.light, CUT_X, FLOOR, WALL, 1)

  for (let x = CUT_X + 1; x < CUT_X + WALL; x += 3) {
    fillRect(ctx, STEEL.dark, x, FLOOR + 2, 1, 2)
  }

  fillRect(ctx, '#34302e', CUT_X - 24, FLOOR, 22, 2)
  fillRect(ctx, '#7a2a30', CUT_X + WALL + 4, FLOOR, 30, 2)
}

export function drawCutWall(ctx: Ctx): void {
  fillRect(ctx, '#050609', CUT_X, 0, WALL, DOOR_TOP)

  const wallEdges = [CUT_X, CUT_X + WALL - 1]

  for (const x of wallEdges) {
    fillRect(ctx, 'rgba(200,210,235,.2)', x, 0, 1, DOOR_TOP)
  }

  fillRect(ctx, STEEL.body, CUT_X, DOOR_TOP, WALL, 5)
  fillRect(ctx, STEEL.light, CUT_X, DOOR_TOP, WALL, 1)
  fillRect(ctx, STEEL.dark, CUT_X, DOOR_TOP + 4, WALL, 1)
}

export function drawEntryDoor(ctx: Ctx, { opening, side }: EntryDoor): void {
  const angle = (opening * Math.PI) / 2
  const width = Math.max(2, Math.round(LEAF.width * Math.sin(angle)))
  const left = side > 0 ? hqEntrance.x : hqEntrance.x - width
  const height = FLOOR - LEAF.top

  fillRect(ctx, PANE, left, LEAF.top, width, height)
  fillRect(ctx, STEEL.light, left, LEAF.top, 1, height)
  fillRect(ctx, STEEL.light, left + width - 1, LEAF.top, 1, height)
  fillRect(ctx, STEEL.body, left, LEAF.top, width, 1)
  fillRect(ctx, STEEL.body, left, FLOOR - 2, width, 2)

  if (width > 6) {
    fillRect(ctx, STEEL.light, left + 2, LEAF.top + 13, width - 4, 1)

    for (let i = 0; i < 6; i++) {
      fillRect(ctx, PANE_SHINE, left + width - 4 - Math.floor(i / 2), LEAF.top + 3 + i, 1, 1)
    }
  }

  const open = opening > 0

  const lampColor = open ? '#3aff8a' : '#ffd890'

  fillRect(ctx, lampColor, hqEntrance.x - 2, DOOR_TOP + 2, 4, 1)

  const readerColor = open ? '#3aff8a' : '#ff5a4a'

  fillRect(ctx, readerColor, CUT_X - 7, FLOOR - 16, 1, 1)

  const lampGlow = open ? 'rgba(60,255,140,.35)' : 'rgba(255,216,144,.3)'

  addGlow(ctx, lampGlow, hqEntrance.x, DOOR_TOP + 4, 12, 0.7)
}

export function drawPorchLight(ctx: Ctx): void {
  for (const x of LAMPS) {
    addGlow(ctx, 'rgba(255,216,150,.4)', x + 1, CANOPY.top + 10, 12, 0.6)
  }
}
