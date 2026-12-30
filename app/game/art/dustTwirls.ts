import { clamp } from '#engine/math'
import { fillRect } from '#engine/pixel'
import type { Twirl } from '../dustTwirls'

const TAIL = { specks: 22, step: 0.034 }
const TAIL_DRIFT = 20
const SPIN = 9
const FLATNESS = 0.6
const ALPHA = 0.45
const FADE_WIDTH = 50

export function drawTwirls(
  ctx: CanvasRenderingContext2D,
  twirls: Twirl[],
  strength: number,
  end: number,
): void {
  for (const twirl of twirls) {
    for (let i = 0; i < TAIL.specks; i++) {
      drawSpeck(ctx, twirl, i, strength, end)
    }
  }
}

function drawSpeck(
  ctx: CanvasRenderingContext2D,
  { x, y, size, age }: Twirl,
  i: number,
  strength: number,
  end: number,
): void {
  const delay = i * TAIL.step
  const angle = (age - delay) * SPIN
  const speckX = x + TAIL_DRIFT * delay + Math.cos(angle) * size
  const speckY = y + Math.sin(angle) * size * FLATNESS + Math.sin((age - delay) * 1.3) * 3
  const nearEnd = clamp((speckX - end) / FADE_WIDTH)
  const alpha = strength * nearEnd * ALPHA * (1 - i / TAIL.specks)

  if (alpha > 0.01) {
    fillRect(
      ctx,
      `rgba(190,190,185,${alpha.toFixed(2)})`,
      Math.round(speckX),
      Math.round(speckY),
      1,
      1,
    )
  }
}
