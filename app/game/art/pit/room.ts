import { drawRun } from '#engine/materials'
import { fillRect } from '#engine/pixel'
import { drawBales } from './bales'
import { drawFloorClutter, drawWallClutter } from './clutter'
import { LEFT, PIT_LAMPS, RIGHT, TOP } from './layout'
import { drawPress } from './press'
import { drawShutterFrames } from './shutter'

type Ctx = CanvasRenderingContext2D

export function drawPit(ctx: Ctx): void {
  drawRun(ctx, { x: LEFT + 2, y: TOP + 3, length: RIGHT - LEFT - 4, size: 5, color: '#5e5a58' }, 58)

  drawRun(
    ctx,
    { x: LEFT + 2, y: TOP + 10, length: RIGHT - LEFT - 4, size: 3, color: '#7a4e38' },
    83,
  )

  drawWallClutter(ctx)
  drawPress(ctx)
  drawBales(ctx)
  drawFloorClutter(ctx)
  drawShutterFrames(ctx)

  for (const lamp of PIT_LAMPS) {
    fillRect(ctx, '#4a4a54', lamp, TOP, 1, 16)
    fillRect(ctx, '#6a6a74', lamp - 5, TOP + 16, 11, 3)
    fillRect(ctx, '#ffe0a0', lamp - 3, TOP + 19, 7, 1)
  }
}
