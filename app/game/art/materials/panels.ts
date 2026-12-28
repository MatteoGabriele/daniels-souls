import { fillRect, noise } from '../../pixel'
import { scaleTone, type Surface } from './tone'

type Ctx = CanvasRenderingContext2D

export interface PanelStyle {
  color: string
  width: number
  height: number
  seed?: number
}

const SHADES = 5
const MIN_BOLTED = 18

export function drawPanels(ctx: Ctx, { left, top, width, height }: Surface, style: PanelStyle): void {
  const { color, seed = 0 } = style
  const seam = scaleTone(color, 0.66)
  const lip = scaleTone(color, 1.2)
  for (let dy = 0; dy < height; dy++) {
    const shade = Math.floor((dy / height) * SHADES) / (SHADES - 1)
    fillRect(ctx, scaleTone(color, 1.08 - shade * 0.1), left, top + dy, width, 1)
  }
  for (let dx = 0, col = 0; dx < width; dx += style.width, col++) {
    const wide = Math.min(style.width, width - dx)
    for (let dy = 0, row = 0; dy < height; dy += style.height, row++) {
      const high = Math.min(style.height, height - dy)
      const pick = noise(col * 7 + row * 31 + seed) - 0.5
      fillRect(ctx, `rgba(${pick > 0 ? '200,214,230' : '6,8,16'},${(Math.abs(pick) * 0.12).toFixed(3)})`, left + dx, top + dy, wide, high)
      fillRect(ctx, seam, left + dx, top + dy, wide, 1)
      fillRect(ctx, lip, left + dx + 1, top + dy + 1, wide - 1, 1)
      if (high < MIN_BOLTED) continue
      for (const bolt of [8, style.width - 10]) if (bolt < wide - 2) fillRect(ctx, seam, left + dx + bolt, top + dy + 12, 2, 2)
    }
    fillRect(ctx, seam, left + dx, top, 1, height)
  }
}
