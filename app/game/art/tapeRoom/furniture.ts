import { noise } from '#engine/math'
import { fillEllipse, fillRect } from '#engine/pixel'
import { looseWire } from '../../level'
import { drawBrokenFixture, WIRE_END } from '../officeLights'
import { DESK, FLOOR, LAMP, MACHINE, MACHINES, ROOM, SHELF, STEEL, TERMINAL } from './layout'

type Ctx = CanvasRenderingContext2D

const TAPES = ['#8a7a5c', '#6a4438', '#4c6470', '#8a7a5c', '#5a6048', '#a08a5a', '#3e4c5a']
const BOARDS = [0, 10, 20, 30]

export function drawTapeRoomFurniture(ctx: Ctx): void {
  drawBrokenFixture(ctx, looseWire.x - WIRE_END, true)
  drawShelf(ctx)

  for (const x of MACHINES) {
    drawMachine(ctx, x)
  }

  drawDesk(ctx)
  drawChair(ctx, DESK.left + 8)
  drawTapeBox(ctx, ROOM.left + 70)
}

function drawShelf(ctx: Ctx): void {
  const { left, right, top } = SHELF
  const width = right - left

  fillRect(ctx, '#14171d', left + 2, top + 2, width - 4, FLOOR - top - 2)

  const lowerBoards = BOARDS.slice(1)

  lowerBoards.forEach((dy, row) => drawTapes(ctx, left + 3, right - 3, top + dy, row))

  for (const dy of BOARDS) {
    fillRect(ctx, STEEL.body, left, top + dy, width, 2)
    fillRect(ctx, STEEL.light, left, top + dy, width, 1)
  }

  const posts = [left, left + width / 2 - 1, right - 2]

  for (const x of posts) {
    fillRect(ctx, STEEL.body, x, top, 2, FLOOR - top)
  }
}

function drawTapes(ctx: Ctx, left: number, right: number, bottom: number, row: number): void {
  for (let x = left, i = row * 31; x < right - 2; x += 3, i++) {
    if (noise(i + 3) > 0.86) {
      continue
    }

    const height = 6 + Math.floor(noise(i + 50) * 2)

    fillRect(
      ctx,
      TAPES[Math.floor(noise(i) * TAPES.length)] ?? '#8a7a5c',
      x,
      bottom - height,
      2,
      height,
    )

    fillRect(ctx, '#d8d0b8', x, bottom - height + 2, 2, 1)
  }
}

function drawMachine(ctx: Ctx, x: number): void {
  const { width, height, reel } = MACHINE
  const top = FLOOR - height

  fillRect(ctx, '#59626f', x, top, width, height)
  fillRect(ctx, '#8a94a4', x, top, width, 1)
  fillRect(ctx, '#2a2f39', x + width - 1, top + 1, 1, height - 1)
  fillRect(ctx, '#12151b', x + 1, top + 2, width - 3, 19)

  const reelRows = [7, 16]

  for (const dy of reelRows) {
    fillEllipse(ctx, x + 6, top + dy, reel, reel, '#5c4c40')
  }

  fillRect(ctx, '#3a414d', x + 1, top + 23, width - 3, 5)

  for (let i = 0; i < 3; i++) {
    fillRect(ctx, '#20242c', x + 2 + i * 4, top + 25, 3, 1)
  }
}

function drawDesk(ctx: Ctx): void {
  const { left, width, top } = DESK

  fillRect(ctx, '#7a5c40', left, top, width, 2)
  fillRect(ctx, '#a07c58', left, top, width, 1)
  fillRect(ctx, '#4a3628', left + width - 12, top + 2, 11, FLOOR - top - 2)

  const drawerRows = [4, 8]

  for (const dy of drawerRows) {
    fillRect(ctx, '#8a6a4a', left + width - 8, top + dy, 3, 1)
  }

  fillRect(ctx, '#4a3628', left + 1, top + 2, 2, FLOOR - top - 2)

  const { x, y, width: wide, height } = TERMINAL

  fillRect(ctx, '#9a9280', x, y, wide, height)
  fillRect(ctx, '#c0b8a4', x, y, wide, 1)
  fillRect(ctx, '#120c06', x + 1, y + 1, wide - 3, height - 3)
  fillRect(ctx, '#6a6456', x + 2, top - 1, wide - 4, 1)
  fillRect(ctx, STEEL.dark, LAMP.x + 4, LAMP.y + 1, 1, top - LAMP.y - 1)
  fillRect(ctx, STEEL.dark, LAMP.x + 2, top - 1, 5, 1)
  fillRect(ctx, '#3e5a48', LAMP.x - 6, LAMP.y, 10, 1)
  fillRect(ctx, '#2e4436', LAMP.x - 7, LAMP.y + 1, 9, 2)
  fillRect(ctx, '#ffd890', LAMP.x - 6, LAMP.y + 3, 7, 1)
  fillRect(ctx, '#e0d8c4', LAMP.x - 8, top - 2, 3, 2)
}

function drawChair(ctx: Ctx, x: number): void {
  fillRect(ctx, '#1c1f26', x, FLOOR - 15, 2, 9)
  fillRect(ctx, '#3a2c28', x, FLOOR - 7, 9, 2)
  fillRect(ctx, '#1c1f26', x + 4, FLOOR - 5, 1, 4)
  fillRect(ctx, '#1c1f26', x + 1, FLOOR - 1, 7, 1)
}

function drawTapeBox(ctx: Ctx, x: number): void {
  fillRect(ctx, '#8a7048', x, FLOOR - 6, 11, 6)
  fillRect(ctx, '#5a4830', x + 1, FLOOR - 6, 9, 1)

  TAPES.slice(0, 3).forEach((color, i) =>
    fillRect(ctx, color, x + 2 + i * 3, FLOOR - 9 + (i % 2), 2, 4),
  )
}
