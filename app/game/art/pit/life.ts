import { noise } from '#engine/math'
import { addGlow, drawText, fillRect } from '#engine/pixel'
import type { World } from '../../world'
import { drawBuildSign, drawShutters } from './shutter'
import { FLOOR, LEFT, PANEL, RIGHT, SIZE_BOARD, TOP } from './layout'

type Ctx = CanvasRenderingContext2D

const GROWTH = { start: 9412, perSecond: 3, most: 99999 }
const MOTES = 18

export function drawPitLife(ctx: Ctx, world: World): void {
  const { clock, save } = world

  drawBuildSign(ctx, world)

  const { x, y } = SIZE_BOARD

  const grownSize = Math.min(GROWTH.most, GROWTH.start + clock * GROWTH.perSecond)
  const size = save.bundleHeap ? '0 KB' : `${Math.floor(grownSize)} KB`
  const sizeColor = save.bundleHeap ? '#58c070' : '#e89040'

  drawText(ctx, size, x + 5, y + 13, sizeColor)

  if (!save.bundleHeap && Math.sin(clock * 4) > 0) {
    fillRect(ctx, '#ff6a4a', PANEL.x + 14, PANEL.y + 6, 3, 3)
    addGlow(ctx, 'rgba(255,80,50,.4)', PANEL.x + 15, PANEL.y + 7, 8)
  }

  ctx.globalAlpha = 0.3

  for (let i = 0; i < MOTES; i++) {
    const drift = (clock * 0.015 + noise(i + 300)) % 1

    const height = TOP + noise(i + 360) * (FLOOR - TOP)
    const sway = Math.sin(clock * 0.5 + i) * 4

    fillRect(ctx, '#d8c8a0', LEFT + drift * (RIGHT - LEFT), height + sway, 1, 1)
  }

  ctx.globalAlpha = 1
  drawShutters(ctx, world)
}
