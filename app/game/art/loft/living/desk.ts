import { fillRect } from '#engine/pixel'
import { drawEmblem } from '../biome'
import { DUCT } from '../layout'
import { drawCable } from '../props'
import { drawSticker } from '../sticker'
import { DESK, EMBLEM, LIVING, RACK, SCREENS } from './layout'

type Ctx = CanvasRenderingContext2D

const { x, width, top } = DESK
const FLOOR = LIVING.floor

export function drawStudy(ctx: Ctx): void {
  drawEmblem(ctx, EMBLEM.x + 1, EMBLEM.y + 1, EMBLEM.width, '#141a26')

  drawCable(
    ctx,
    { x: EMBLEM.x + EMBLEM.width - 2, y: EMBLEM.y + 21 },
    { x: RACK.x + 3, y: RACK.top },
    3,
    '#1c2028',
  )

  drawRack(ctx)
  drawDesk(ctx)
}

function drawRack(ctx: Ctx): void {
  const { x: left, width: size, top: head } = RACK
  const pipes = DUCT.y + DUCT.height + 20
  const pipeOffsets = [6, 8]

  for (const dx of pipeOffsets) {
    const pipeColor = dx === 6 ? '#2c5cb0' : '#1c2c4c'

    fillRect(ctx, pipeColor, left + dx, pipes, 2, head - pipes)
  }

  fillRect(ctx, '#3a4452', left, head, size, FLOOR - head)
  fillRect(ctx, '#8290a4', left, head, size, 1)

  for (let y = head + 3; y < FLOOR - 4; y += 4) {
    fillRect(ctx, '#10141c', left + 2, y, size - 4, 3)
    fillRect(ctx, '#4e5a6a', left + 2, y, size - 4, 1)
  }

  drawSticker(ctx, left + 9, FLOOR - 5)
}

function drawDesk(ctx: Ctx): void {
  fillRect(ctx, 'rgba(8,8,16,.6)', x + 3, top + 2, width - 6, FLOOR - top - 2)
  fillRect(ctx, '#6a4a34', x + 2, top + 2, 13, FLOOR - top - 3)

  const drawerRows = [3, 7]

  for (const dy of drawerRows) {
    fillRect(ctx, '#7e5a40', x + 3, top + dy, 11, 3)
    fillRect(ctx, '#d8b478', x + 7, top + dy + 1, 3, 1)
  }

  drawSticker(ctx, x + 9, top + 7)
  fillRect(ctx, '#8290a4', x + width - 4, top + 2, 1, FLOOR - top - 2)
  fillRect(ctx, '#4a5464', x + width - 3, top + 2, 1, FLOOR - top - 2)
  fillRect(ctx, '#20262f', x + width - 13, top + 4, 7, FLOOR - top - 4)
  fillRect(ctx, '#5a6676', x + width - 13, top + 4, 7, 1)
  fillRect(ctx, '#a47c56', x, top, width, 1)
  fillRect(ctx, '#6e4e36', x, top + 1, width, 1)

  for (const { x: left, y, width: size, height } of Object.values(SCREENS)) {
    fillRect(ctx, '#14171d', left - 1, y - 1, size + 2, height + 2)
    fillRect(ctx, '#5a6272', left - 1, y - 1, size + 2, 1)
  }

  const screens = [SCREENS.wide, SCREENS.tall]

  for (const { x: left, width: size } of screens) {
    fillRect(ctx, '#2a2e38', left + size / 2 - 1, 146, 2, 1)
    fillRect(ctx, '#4a5060', left + size / 2 - 3, 147, 6, 1)
  }

  fillRect(ctx, '#c8ccd4', SCREENS.laptop.x - 1, 147, 11, 1)
  fillRect(ctx, '#e4e0d4', x + 45, top - 3, 3, 3)
  fillRect(ctx, '#60a5fa', x + 46, top - 2, 1, 1)
}

export function drawDeskChair(ctx: Ctx): void {
  const middle = x + 24

  fillRect(ctx, '#74423a', middle - 5, 146, 10, 8)
  fillRect(ctx, '#a8685c', middle - 4, 145, 8, 1)
  fillRect(ctx, '#5a302a', middle - 3, 148, 6, 4)
  fillRect(ctx, '#4a2622', middle - 5, 155, 10, 2)

  const armOffsets = [-6, 5]

  for (const dx of armOffsets) {
    fillRect(ctx, '#2a2f3a', middle + dx, 151, 1, 4)
  }

  fillRect(ctx, '#4a5060', middle - 1, 157, 2, 1)
  fillRect(ctx, '#2a2f3a', middle - 5, 158, 10, 1)

  const wheelOffsets = [-5, 3]

  for (const dx of wheelOffsets) {
    fillRect(ctx, '#14171d', middle + dx, 159, 2, 1)
  }
}
