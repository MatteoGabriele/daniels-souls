import { drawDamp, drawPanels, drawRun, drawStreaks } from '#engine/materials'
import { noise } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { ceilingLeak } from '../../level'
import { CEILING_Y } from '../headquarters'
import { DESK, FLOOR, MACHINE, MACHINES, ROOM } from './layout'

type Ctx = CanvasRenderingContext2D

const CONCRETE = { body: '#4c515c', stain: 'rgba(16,22,28,.3)' }
const PAINT = { top: 128, body: '#3a4650', line: '#5c6a74' }
const WATER = { y: 61, collars: 78 }
const PIPE_Y = 92

export function drawTapeRoomWall(ctx: Ctx): void {
  const { left, right } = ROOM
  const width = right - left

  drawPanels(
    ctx,
    { left, top: CEILING_Y, width, height: PAINT.top - CEILING_Y },
    { color: CONCRETE.body, width: 46, height: 27, seed: 3 },
  )

  drawStreaks(ctx, { left, top: CEILING_Y + 8, width, height: 60 }, 24, 200)
  fillRect(ctx, PAINT.body, left, PAINT.top, right - left, FLOOR - PAINT.top)
  fillRect(ctx, PAINT.line, left, PAINT.top, right - left, 1)
  drawDamp(ctx, '#2c363e', left, FLOOR - 3, width, 4)
  drawPeeling(ctx)
  drawPipes(ctx)
  drawStain(ctx)
  fillRect(ctx, '#22262e', left, FLOOR - 3, right - left, 3)
  drawConduit(ctx)
  drawCalendar(ctx)
}

function drawPipes(ctx: Ctx): void {
  const { left, right } = ROOM
  const length = right - left

  fillRect(ctx, 'rgba(6,8,16,.3)', left, WATER.y + 5, length, 6)
  drawRun(ctx, { x: left, y: WATER.y, length, size: 5, color: '#6a4030' }, WATER.collars)
  drawRun(ctx, { x: left, y: WATER.y + 7, length, size: 3, color: '#2c4a56' })

  for (let x = left + 58; x < right - 4; x += WATER.collars) {
    fillRect(ctx, '#22262e', x, WATER.y - 3, 3, 15)
    fillRect(ctx, '#4a505c', x, WATER.y - 3, 1, 15)
  }
}

function drawPeeling(ctx: Ctx): void {
  for (let i = 0; i < 26; i++) {
    const x = ROOM.left + noise(i + 70) * (ROOM.right - ROOM.left - 6)

    fillRect(
      ctx,
      CONCRETE.body,
      x,
      PAINT.top + noise(i + 90) ** 2 * 26,
      1 + noise(i + 110) * 4,
      1 + Math.floor(noise(i + 130) * 2),
    )
  }
}

function drawStain(ctx: Ctx): void {
  for (let y = CEILING_Y; y < FLOOR - 4; y++) {
    const fallen = (y - CEILING_Y) / (FLOOR - CEILING_Y)
    const half = 6 * (1 - fallen) + noise(Math.floor(y / 3)) * 2

    fillRect(ctx, CONCRETE.stain, ceilingLeak.x - half, y, Math.round(half * 2), 1)
    fillRect(ctx, CONCRETE.stain, ceilingLeak.x - half / 2, y, Math.round(half), 1)
  }
}

function drawConduit(ctx: Ctx): void {
  const first = (MACHINES[0] ?? 0) + 7

  fillRect(ctx, '#2c313b', first, PIPE_Y, ROOM.right - first, 2)
  fillRect(ctx, '#6a7280', first, PIPE_Y, ROOM.right - first, 1)

  for (const x of MACHINES) {
    fillRect(ctx, '#2c313b', x + 7, PIPE_Y, 2, FLOOR - MACHINE.height - PIPE_Y)
    fillRect(ctx, '#6a7280', x + 7, PIPE_Y, 1, FLOOR - MACHINE.height - PIPE_Y)
  }
}

function drawCalendar(ctx: Ctx): void {
  const x = DESK.left + 8
  const y = 119

  fillRect(ctx, '#d8d0b8', x, y, 8, 10)
  fillRect(ctx, '#a8402c', x, y, 8, 2)

  for (let i = 0; i < 9; i++) {
    const dayColor = i < 5 ? '#a8402c' : '#8a846e'

    const col = i % 3
    const row = Math.floor(i / 3)

    fillRect(ctx, dayColor, x + 1 + col * 2, y + 3 + row * 2, 1, 1)
  }
}
