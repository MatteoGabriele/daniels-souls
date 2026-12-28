import { fillRect } from '../../pixel'

type Ctx = CanvasRenderingContext2D

export const BIOME_BLUE = '#60a5fa'
const EMBLEM = { width: 69, height: 60 }
const CUT = [[13, 33], [21, 30], [29, 28.8], [39.8, 29.6], [35, 44.6], [28, 44.4], [20, 47.5], [15, 53]] as const

function distanceToCut(px: number, py: number): number {
  return Math.min(...CUT.slice(1).map(([bx, by], i) => {
    const [ax, ay] = CUT[i] ?? [bx, by]
    const share = Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)))
    return Math.hypot(px - ax - (bx - ax) * share, py - ay - (by - ay) * share)
  }))
}

export function drawEmblem(ctx: Ctx, x: number, y: number, width: number, color: string): void {
  const scale = EMBLEM.width / width
  for (let row = 0; row < Math.round(EMBLEM.height / scale); row++) {
    for (let col = 0; col < width; col++) {
      const px = (col + 0.5) * scale
      const py = (row + 0.5) * scale
      const inside = Math.abs(px - EMBLEM.width / 2) < (py / EMBLEM.height) * (EMBLEM.width / 2) + scale * 0.3
      const onHill = Math.hypot(px - 29.2, py - 59.7) < 28.9
      if ((inside || onHill) && distanceToCut(px, py) > Math.max(2.7, scale * 0.76)) fillRect(ctx, color, x + col, y + row, 1, 1)
    }
  }
}

