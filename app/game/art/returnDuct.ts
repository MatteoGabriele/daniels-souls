import type { View } from '#engine/camera'
import { noise } from '#engine/math'
import { addGlow, drawText, fillRect } from '#engine/pixel'
import { RETURN_DUCT } from '../level'
import type { World } from '../world'
import { drawTube, drawTubeDark, tubeOf } from './ductTube'
import { drawWeb } from './webs'

type Ctx = CanvasRenderingContext2D

const TUBE = tubeOf(RETURN_DUCT)
const CHALK = '#a8ffd8'
const MARK_OFFSETS = [212, 140, 68]
const MARKS = MARK_OFFSETS.map((dx) => TUBE.left + dx)
const SLITS = [4, 8, 12, 16]

export function drawReturnDuct(ctx: Ctx): void {
  const { left, right, top, floor } = TUBE

  drawTube(ctx, RETURN_DUCT)

  for (let i = 0; i < 18; i++) {
    fillRect(
      ctx,
      '#6a6250',
      left + noise(i + 5) * (right - left),
      floor - 1,
      1 + Math.round(noise(i + 20) * 2),
      1,
    )
  }

  for (const x of MARKS) {
    drawText(ctx, '</', x, top + 9, CHALK)
  }

  const webOffsets = [30, 104, 186]

  for (const dx of webOffsets) {
    drawWeb(ctx, { x: left + dx, y: top + 2, side: 1, down: 1, size: 10 })
  }
}

export function drawReturnDuctFront(ctx: Ctx, world: World, view: View): void {
  const { left, top, floor } = TUBE

  drawTubeDark(ctx, TUBE, world.player, view)

  const open = world.save.rackOpen

  if (open) {
    fillRect(ctx, '#4a6a7a', left - 4, top + 2, 4, floor - top - 2)
  } else {
    for (const dy of SLITS) {
      fillRect(ctx, '#7ab4c0', left - 2, top + dy, 2, 1)
    }
  }

  const power = open ? 0.9 : 0.6

  addGlow(
    ctx,
    'rgba(110,190,220,.4)',
    left,
    floor - 9,
    40,
    power + Math.sin(world.clock * 1.7) * 0.06,
  )
}
