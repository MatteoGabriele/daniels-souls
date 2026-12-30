import { fillRect } from '#engine/pixel'

type Ctx = CanvasRenderingContext2D

interface Point {
  x: number
  y: number
}

const CABLE = { body: '#24242e', shine: '#5a5a6a', tie: '#e8c02a' }
const TIE_PITCH = 22

export function drawCable(ctx: Ctx, from: Point, to: Point, sag = 0): void {
  const steps = Math.ceil(Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y)))

  for (let i = 0; i <= steps; i++) {
    const t = steps ? i / steps : 0
    const x = Math.round(from.x + (to.x - from.x) * t)
    const y = Math.round(from.y + (to.y - from.y) * t + Math.sin(t * Math.PI) * sag)

    fillRect(ctx, CABLE.body, x - 1, y - 1, 3, 3)
    fillRect(ctx, CABLE.shine, x, y - 1, 1, 1)

    if (i % TIE_PITCH === TIE_PITCH / 2) {
      fillRect(ctx, CABLE.tie, x, y - 1, 1, 3)
    }
  }
}
