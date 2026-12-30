import { fillRect } from '#engine/pixel'
import { LEAKS, LEFT, PIPE_BOTTOM, RIGHT } from './layout'

type Ctx = CanvasRenderingContext2D

const RUSTY = 104
const THIN = 112
const PITCH = 34

export function drawPipes(ctx: Ctx): void {
  const width = RIGHT - LEFT

  fillRect(ctx, '#7a4632', LEFT, RUSTY, width, 5)
  fillRect(ctx, '#a86848', LEFT, RUSTY, width, 1)
  fillRect(ctx, '#46261c', LEFT, RUSTY + 4, width, 1)
  fillRect(ctx, '#5c6468', LEFT, THIN, width, 2)
  fillRect(ctx, '#848e92', LEFT, THIN, width, 1)

  for (let x = LEFT + 28; x < RIGHT - 16; x += PITCH) {
    fillRect(ctx, '#5a3022', x, RUSTY - 1, 3, 7)
    fillRect(ctx, '#c08058', x, RUSTY - 1, 1, 7)
    fillRect(ctx, '#3a3432', x + 14, RUSTY - 2, 1, 13)
  }

  for (const x of LEAKS) {
    fillRect(ctx, 'rgba(168,84,44,.55)', x, PIPE_BOTTOM, 2, 32)
  }
}
