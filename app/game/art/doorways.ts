import { DOORWAYS, isSliding, type Doorway } from '../doorways'
import { addGlow, fillEllipse, fillRect } from '../pixel'
import { drawSlidingFrame } from './slidingDoor'
import { drawStairsDown, drawStairsUp } from './stairs'

type Ctx = CanvasRenderingContext2D

export const LIFT = { half: 24, door: 12, height: 30, ceiling: 32, underPipes: 46 }
const IRON = { half: 9, height: 26 }

export function drawDoorFrames(ctx: Ctx): void {
  for (const door of DOORWAYS) {
    if (door.kind === 'lift') drawLiftCore(ctx, door)
    else if (door.kind === 'iron') drawIronDoor(ctx, door)
    else if (isSliding(door)) drawSlidingFrame(ctx, door)
  }
}

function drawLiftCore(ctx: Ctx, { x, y, lock }: Doorway): void {
  const top = lock ? LIFT.underPipes : LIFT.ceiling
  fillRect(ctx, '#3a3e4a', x - LIFT.half, top, LIFT.half * 2, y - top)
  fillRect(ctx, '#5a606c', x - LIFT.half, top, 2, y - top)
  fillRect(ctx, '#22252e', x + LIFT.half - 2, top, 2, y - top)
  for (let line = top + 14; line < y - 40; line += 14) fillRect(ctx, '#2e323c', x - LIFT.half + 2, line, LIFT.half * 2 - 4, 1)
  fillRect(ctx, '#7a808c', x - LIFT.door - 2, y - LIFT.height - 2, LIFT.door * 2 + 4, LIFT.height + 2)
  fillRect(ctx, '#0a0c12', x - LIFT.door, y - LIFT.height, LIFT.door * 2, LIFT.height)
  fillRect(ctx, '#c8b070', x - LIFT.door + 2, y - LIFT.height + 2, LIFT.door * 2 - 4, LIFT.height - 2)
  fillRect(ctx, '#8a7a50', x - LIFT.door + 2, y - 12, LIFT.door * 2 - 4, 1)
}

function drawIronDoor(ctx: Ctx, door: Doorway): void {
  const { x, y } = door
  const top = y - IRON.height
  fillEllipse(ctx, x, top, IRON.half + 3, 7, '#8a7a72')
  fillRect(ctx, '#8a7a72', x - IRON.half - 3, top, IRON.half * 2 + 7, IRON.height)
  fillEllipse(ctx, x, top + 1, IRON.half, 5, '#0a0a10')
  fillRect(ctx, '#0a0a10', x - IRON.half, top, IRON.half * 2 + 1, IRON.height)
  if (door.stairs === 'down') drawStairsDown(ctx, door)
  else drawStairsUp(ctx, door)
}

export function drawDoorLights(ctx: Ctx, clock: number): void {
  for (const door of DOORWAYS) {
    if (door.kind === 'iron') addGlow(ctx, 'rgba(80,220,230,.4)', door.x, door.y - (door.stairs === 'down' ? 5 : 12), 16, 0.6 + Math.sin(clock * 2) * 0.1)
  }
}
