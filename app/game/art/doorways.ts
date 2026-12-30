import { addGlow, fillEllipse, fillRect } from '#engine/pixel'
import { DOORWAYS, isSliding, type Doorway } from '../doorways'
import { drawSlidingFrame } from './slidingDoor'
import { drawStairsDown, drawStairsUp } from './stairs'

type Ctx = CanvasRenderingContext2D

const SHAFT = { half: 24, top: 46 }
const IRON = { half: 9, height: 26 }

export function drawDoorFrames(ctx: Ctx): void {
  for (const door of DOORWAYS) {
    if (door.kind === 'lift') {
      drawLiftShaft(ctx, door)
    } else if (door.kind === 'iron') {
      drawIronDoor(ctx, door)
    } else if (isSliding(door)) {
      drawSlidingFrame(ctx, door)
    }
  }
}

function drawLiftShaft(ctx: Ctx, { x, y }: Doorway): void {
  const { half, top } = SHAFT

  fillRect(ctx, '#474c58', x - half, top, half * 2, y - top)

  for (let row = top; row < y; row += 22) {
    fillRect(ctx, '#363a45', x - half, row, half * 2, 1)
    fillRect(ctx, '#565c69', x - half, row + 1, half * 2, 1)

    const boltOffsets = [-half + 6, half - 8]

    for (const dx of boltOffsets) {
      fillRect(ctx, '#30343e', x + dx, row + 6, 2, 2)
    }
  }

  fillRect(ctx, '#6a707e', x - half, top, 2, y - top)
  fillRect(ctx, '#31353f', x + half - 5, top, 5, y - top)
  fillRect(ctx, '#22252e', x + half - 2, top, 2, y - top)
  fillRect(ctx, '#8a909c', x + half - 2, top, 1, y - 19 - top)
}

function drawIronDoor(ctx: Ctx, door: Doorway): void {
  const { x, y } = door
  const top = y - IRON.height

  fillEllipse(ctx, x, top, IRON.half + 3, 7, '#8a7a72')
  fillRect(ctx, '#8a7a72', x - IRON.half - 3, top, IRON.half * 2 + 7, IRON.height)
  fillEllipse(ctx, x, top + 1, IRON.half, 5, '#0a0a10')
  fillRect(ctx, '#0a0a10', x - IRON.half, top, IRON.half * 2 + 1, IRON.height)

  if (door.stairs === 'down') {
    drawStairsDown(ctx, door)
  } else {
    drawStairsUp(ctx, door)
  }
}

export function drawDoorLights(ctx: Ctx, clock: number): void {
  for (const door of DOORWAYS) {
    if (door.kind === 'iron') {
      const lampHeight = door.stairs === 'down' ? 5 : 12

      addGlow(
        ctx,
        'rgba(80,220,230,.4)',
        door.x,
        door.y - lampHeight,
        16,
        0.6 + Math.sin(clock * 2) * 0.1,
      )
    }
  }
}
