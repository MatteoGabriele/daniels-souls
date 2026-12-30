import { addGlow, fillRect } from '#engine/pixel'

type Ctx = CanvasRenderingContext2D

export const FIXED = { width: 7, height: 6 }

export function drawFixedPackage(ctx: Ctx, centerX: number, centerY: number, scale = 1): void {
  const x = Math.round(centerX) - 3
  const y = Math.round(centerY) - 3

  if (scale < 0.75) {
    fillRect(ctx, '#0c5a3c', x + 1, y + 1, 5, 4)
    fillRect(ctx, '#7af0b4', x + 2, y + 2, 3, 2)

    return
  }

  fillRect(ctx, '#0c5a3c', x, y, 7, 6)
  fillRect(ctx, '#7af0b4', x + 1, y + 1, 5, 4)
  fillRect(ctx, '#e8fff2', x + 1, y + 1, 5, 1)
  fillRect(ctx, '#3ccc88', x + 1, y + 4, 5, 1)
  fillRect(ctx, '#1ea868', x + 3, y + 1, 1, 4)
}

export const glowFixed = (ctx: Ctx, x: number, y: number) =>
  addGlow(ctx, 'rgba(90,255,170,.45)', x, y, 10, 0.7)
