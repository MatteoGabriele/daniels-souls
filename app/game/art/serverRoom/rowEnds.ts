import { drawText, fillEllipse, fillRect } from '#engine/pixel'
import { createCanvas } from '../backdrop'
import { DEPTH, FLOOR, projectY, ROW } from './view'

type Ctx = CanvasRenderingContext2D

export const ROW_END = {
  top: Math.round(projectY(ROW.top, DEPTH.front)),
  width: Math.round(ROW.width / DEPTH.front),
  height: Math.round(projectY(FLOOR, DEPTH.front)) - Math.round(projectY(ROW.top, DEPTH.front)),
}

export const FAN_FRAMES = 4
const STEEL = { rim: '#1c252d', hole: '#040608', blade: '#2a3640', hub: '#4a5a64' }
const RIM_LIGHT = '#4e6a76'
const CENTER = Math.floor(ROW_END.width / 2)

export function bakeCoolers(): HTMLCanvasElement[] {
  const coolerFrames = Array.from({ length: FAN_FRAMES }, (_, frame) => {
    const [canvas, ctx] = createCanvas(ROW_END.width, ROW_END.height)

    drawPanel(ctx, ROW_END.width - 1)

    const fanRows = [11, 26]

    for (const y of fanRows) {
      drawBigFan(ctx, CENTER, y, frame)
    }

    for (let y = 37; y < ROW_END.height - 6; y += 2) {
      fillRect(ctx, '#0a0e14', 3, y, ROW_END.width - 6, 1)
    }

    fillRect(ctx, '#a8702c', 3, ROW_END.height - 4, 2, 1)

    return canvas
  })

  return coolerFrames
}

export function bakeRowSign(row: number): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(ROW_END.width, ROW_END.height)

  drawPanel(ctx, 0)
  fillRect(ctx, '#06090c', 3, 4, ROW_END.width - 6, 9)
  drawText(ctx, `G${row % 10}`, 5, 6, '#3e545e')

  for (let i = 0; i < 5; i++) {
    fillRect(ctx, '#0a0e14', 4, 18 + i * 3, 9, 1)

    const lineColor = i === 3 ? '#7a5420' : '#2a3c44'

    fillRect(ctx, lineColor, 4, 18 + i * 3, 4 + ((row + i * 3) % 5), 1)
  }

  fillRect(ctx, '#26313a', ROW_END.width - 4, 36, 1, 8)

  return canvas
}

function drawPanel(ctx: Ctx, litEdge: number): void {
  const { width, height } = ROW_END

  fillRect(ctx, '#0a0e12', 0, 0, width, height)
  fillRect(ctx, '#1c252d', 0, 0, width, 1)
  fillRect(ctx, RIM_LIGHT, litEdge, 1, 1, height)
  fillRect(ctx, '#0a0d12', 0, height - 2, width, 2)
}

export function drawBigFan(
  ctx: Ctx,
  x: number,
  y: number,
  frame: number,
  radius = 6,
  tones = STEEL,
): void {
  fillEllipse(ctx, x, y, radius, radius, tones.rim)
  fillEllipse(ctx, x, y, radius - 1, radius - 1, tones.hole)

  const angle = (frame / FAN_FRAMES) * (Math.PI / 2)

  for (let blade = 0; blade < 4; blade++) {
    const turn = angle + (blade * Math.PI) / 2

    for (let r = 1; r < radius - 1; r++) {
      fillRect(
        ctx,
        tones.blade,
        x + Math.cos(turn + r * 0.12) * r,
        y + Math.sin(turn + r * 0.12) * r,
        1,
        1,
      )
    }
  }

  fillRect(ctx, tones.hub, x, y, 1, 1)
}
