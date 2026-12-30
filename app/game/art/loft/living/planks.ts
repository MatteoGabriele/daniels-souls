import { noise } from '#engine/math'
import { fillRect, mixColor } from '#engine/pixel'
import { LIVING, PLANKS } from './layout'

type Ctx = CanvasRenderingContext2D

const PLANK_TONES = ['#7a5a40', '#6c4e38', '#86664a', '#745238']

export function drawPlanks(ctx: Ctx): void {
  const { x, width, top } = PLANKS

  fillRect(ctx, 'rgba(0,0,0,.35)', x + 1, top + 2, width, LIVING.floor - top - 2)

  for (let row = 0, y = top; y < LIVING.floor - 1; row++, y += 6) {
    const joint = 12 + Math.floor(noise(row + 8) * 32)
    const height = Math.min(6, LIVING.floor - 1 - y)

    for (const [from, to] of [
      [0, joint],
      [joint, width],
    ] as const) {
      const tone = PLANK_TONES[Math.floor(noise(row * 7 + from) * PLANK_TONES.length)] ?? '#7a5a40'

      fillRect(ctx, tone, x + from, y, to - from, height)
      fillRect(ctx, mixColor(tone, '#ffffff', 0.14), x + from, y, to - from, 1)

      fillRect(
        ctx,
        mixColor(tone, '#000000', 0.18),
        x + from + 4 + noise(row + from) * 6,
        y + 3,
        6,
        1,
      )

      fillRect(ctx, '#2e2018', x + to - 1, y, 1, height)
      fillRect(ctx, '#c0b0a0', x + from + 1, y + 2, 1, 1)
    }

    fillRect(ctx, '#2e2018', x, y + height - 1, width, 1)
  }
}
