import { addGlow, fillRect } from '#engine/pixel'
import { BURNER, HOOD } from './layout'

type Ctx = CanvasRenderingContext2D

export function drawKitchenLife(ctx: Ctx, clock: number): void {
  const { x, top } = BURNER

  for (let i = 0; i < 4; i++) {
    const tall = Math.sin(clock * 13 + i * 2.1) > 0

    const flameDrop = tall ? 0 : 1
    const flameHeight = tall ? 2 : 1

    fillRect(ctx, '#4a9aff', x + 2 + i * 2, top + flameDrop, 1, flameHeight)

    if (tall) {
      fillRect(ctx, '#d0ecff', x + 2 + i * 2, top + 1, 1, 1)
    }
  }

  addGlow(ctx, 'rgba(80,150,255,.5)', x + 5, top + 1, 10, 0.6)

  for (let i = 0; i < 4; i++) {
    const rise = (clock * 0.45 + i / 4) % 1
    const sway = Math.sin(clock * 1.6 + i * 2 + rise * 5) * 2 * (1 - rise)

    fillRect(
      ctx,
      `rgba(220,230,238,${(0.5 * Math.sin(rise * Math.PI)).toFixed(2)})`,
      HOOD.x + sway,
      top - 9 - rise * (top - 14 - HOOD.y),
      2,
      1,
    )
  }

  const rattle = Math.sin(clock * 17) > 0.6 ? 1 : 0

  fillRect(ctx, '#c8d2da', x + rattle, top - 9, 10, 1)
}
