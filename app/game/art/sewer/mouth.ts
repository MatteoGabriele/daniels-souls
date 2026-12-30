import { fillRect } from '#engine/pixel'
import { FLOOR, RIGHT, ROOF, SHAFT_X } from './layout'

type Ctx = CanvasRenderingContext2D

const GATE = { left: RIGHT - 34, width: 12, top: ROOF + 24 }
const ROCK = { body: '#1a0f13', seam: '#120a0e' }
const GAP = { width: 7, height: 27 }

export function drawMouth(ctx: Ctx): void {
  drawOpenGate(ctx)

  for (let y = ROOF - 6; y < FLOOR + 3; y++) {
    const jag = Math.abs(Math.sin(y * 0.21) * 4 + Math.sin(y * 0.6))
    const edge = RIGHT - 16 + Math.round(jag)

    const rockColor = y % 9 ? ROCK.body : ROCK.seam

    fillRect(ctx, rockColor, edge, y, SHAFT_X - edge, 1)
  }

  for (let dy = 0; dy < GAP.height; dy++) {
    const width = Math.round(GAP.width * Math.sqrt(1 - (dy / GAP.height) ** 3))

    fillRect(ctx, '#0a0608', SHAFT_X - width, FLOOR - dy - 1, width, 1)
  }
}

function drawOpenGate(ctx: Ctx): void {
  const { left, width, top } = GATE

  for (let dx = 0; dx < width; dx += 3) {
    fillRect(ctx, '#8a5a44', left + dx, top, 1, FLOOR - top)
  }

  const hingeRows = [top, top + 18, FLOOR - 4]

  for (const y of hingeRows) {
    fillRect(ctx, '#a06a50', left - 1, y, width + 1, 1)
  }
}
