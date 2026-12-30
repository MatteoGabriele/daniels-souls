import { drawText, fillRect } from '#engine/pixel'
import { PIT } from '../../level'
import { TILE } from '../../constants'
import type { World } from '../../world'
import { FLOOR, TOP } from './layout'

type Ctx = CanvasRenderingContext2D

const DOORS = [PIT.left * TILE, PIT.right * TILE]
const HOUSING = 13
const SLAT = 5
const SIGN = { x: (PIT.left + 1) * TILE + 7, y: TOP + 17, width: 35, height: 17 }

export function drawShutterFrames(ctx: Ctx): void {
  for (const left of DOORS) {
    fillRect(ctx, '#5c626e', left - 2, TOP, TILE + 4, HOUSING)
    fillRect(ctx, '#868c98', left - 2, TOP, TILE + 4, 1)
    fillRect(ctx, '#343842', left - 2, TOP + HOUSING - 2, TILE + 4, 2)

    const railOffsets = [0, TILE - 2]

    for (const dx of railOffsets) {
      fillRect(ctx, '#2a2c36', left + dx, TOP + 4, 2, 2)
    }

    fillRect(ctx, '#7a4a30', left + 5, TOP + 6, 3, 3)

    const bracketOffsets = [-2, TILE]

    for (const dx of bracketOffsets) {
      fillRect(ctx, '#4a4e5a', left + dx, TOP + HOUSING, 2, FLOOR - TOP - HOUSING)
      fillRect(ctx, '#6e7480', left + dx, TOP + HOUSING, 1, FLOOR - TOP - HOUSING)
    }
  }

  const { x, y, width, height } = SIGN

  const chainOffsets = [4, width - 5]

  for (const dx of chainOffsets) {
    fillRect(ctx, '#4a4a54', x + dx, TOP, 1, y - TOP)
  }

  fillRect(ctx, '#4a4e5a', x, y, width, height)
  fillRect(ctx, '#7a808e', x, y, width, 1)
}

export function drawShutters(ctx: Ctx, { shutter }: World): void {
  const top = TOP + HOUSING
  const drop = Math.round((FLOOR - top) * shutter)

  if (drop <= 0) {
    return
  }

  for (const left of DOORS) {
    fillRect(ctx, '#474b56', left, top, TILE, drop)

    for (let y = top + drop - SLAT; y > top; y -= SLAT) {
      fillRect(ctx, '#646a76', left, y, TILE, 1)
      fillRect(ctx, '#2c2f38', left, y + SLAT - 1, TILE, 1)
    }

    fillRect(ctx, '#22242c', left, top + drop - 3, TILE, 3)
    fillRect(ctx, '#a07a30', left + 2, top + drop - 2, TILE - 4, 1)
  }
}

export function drawBuildSign(ctx: Ctx, { save, clock }: World): void {
  const isDone = save.bundleHeap !== null
  const { x, y, width, height } = SIGN
  const isDim = !isDone && Math.sin(clock * 2.3) + Math.sin(clock * 7.1) > 1.7
  const failedColor = isDim ? '#7a2a28' : '#d85040'
  const color = isDone ? '#58c070' : failedColor
  const signColor = isDone ? '#12301e' : '#381014'

  fillRect(ctx, signColor, x + 2, y + 2, width - 4, height - 4)
  drawText(ctx, 'BUILD', x + 8, y + 3, color)

  const verdict = isDone ? 'PASSED' : 'FAILED'

  drawText(ctx, verdict, x + 6, y + 9, color)
}
