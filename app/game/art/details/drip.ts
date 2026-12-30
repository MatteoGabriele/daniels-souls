import { fillRect } from '#engine/pixel'

export interface Drip {
  x: number
  from: number
  to: number
  period: number
  color: string
}

export const DRIP_GRAVITY = 260
const RIPPLE_TIME = 0.6

export function drawDrip(
  ctx: CanvasRenderingContext2D,
  { x, from, to, period, color }: Drip,
  clock: number,
): void {
  const time = clock % period
  const fallTime = Math.sqrt((2 * (to - from)) / DRIP_GRAVITY)

  if (time < fallTime) {
    fillRect(ctx, color, x, from + (DRIP_GRAVITY * time * time) / 2, 1, 2)

    return
  }

  const ripple = (time - fallTime) / RIPPLE_TIME

  if (ripple >= 1) {
    return
  }

  const reach = 1 + ripple * 6

  ctx.globalAlpha = 1 - ripple

  const sides = [-1, 1]

  for (const side of sides) {
    fillRect(ctx, color, x + side * reach, to, 2, 1)
  }

  if (ripple < 0.3) {
    fillRect(ctx, color, x, to - 2, 1, 1)
  }

  ctx.globalAlpha = 1
}
