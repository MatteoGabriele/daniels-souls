import type { View } from '../camera'
import { RETURN_DUCT } from '../level'
import { addGlow, drawText, fillRect, noise } from '../pixel'
import type { World } from '../world'
import { drawTube, drawTubeDark, tubeOf } from './ductTube'
import { drawWeb } from './webs'

type Ctx = CanvasRenderingContext2D

const TUBE = tubeOf(RETURN_DUCT)
const CHALK = '#a8ffd8'
const MARKS = [212, 140, 68].map((dx) => TUBE.left + dx)
const SLITS = [4, 8, 12, 16]

export function drawReturnDuct(ctx: Ctx): void {
  const { left, right, top, floor } = TUBE
  drawTube(ctx, RETURN_DUCT)
  for (let i = 0; i < 18; i++) fillRect(ctx, '#6a6250', left + noise(i + 5) * (right - left), floor - 1, 1 + Math.round(noise(i + 20) * 2), 1)
  for (const x of MARKS) drawText(ctx, '</', x, top + 9, CHALK)
  for (const dx of [30, 104, 186]) drawWeb(ctx, { x: left + dx, y: top + 2, side: 1, down: 1, size: 10 })
}

export function drawReturnDuctFront(ctx: Ctx, world: World, view: View): void {
  const { left, top, floor } = TUBE
  drawTubeDark(ctx, TUBE, world.player, view)
  const open = world.save.rackOpen
  if (open) fillRect(ctx, '#4a6a7a', left - 4, top + 2, 4, floor - top - 2)
  else for (const dy of SLITS) fillRect(ctx, '#7ab4c0', left - 2, top + dy, 2, 1)
  addGlow(ctx, 'rgba(110,190,220,.4)', left, floor - 9, 40, (open ? 0.9 : 0.6) + Math.sin(world.clock * 1.7) * 0.06)
}
