import { drawDamp, drawStreaks } from '#engine/materials'
import { noise } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { ROOM } from '../serviceLayout'

type Ctx = CanvasRenderingContext2D

const { left: LEFT, right: RIGHT, top: TOP, back: BACK } = ROOM
const WIDTH = RIGHT - LEFT
const PAINT_TOP = 126

const PATCHES = [
  { x: LEFT + 96, y: 62, width: 24, height: 13 },
  { x: LEFT + 283, y: 106, width: 25, height: 18 },
  { x: LEFT + 9, y: 72, width: 14, height: 20 },
]

export function drawWallWear(ctx: Ctx): void {
  drawGrain(ctx)

  for (const patch of PATCHES) {
    drawPatch(ctx, patch)
  }

  drawStreaks(ctx, { left: LEFT, top: TOP + 14, width: WIDTH, height: 100 }, 78, 8, 0.36)
  drawPeeling(ctx)

  for (let row = 0; row < 14; row++) {
    fillRect(ctx, `rgba(6,6,10,${(0.035 * row).toFixed(3)})`, LEFT, BACK - 14 + row, WIDTH, 1)
  }

  drawDamp(ctx, 'rgba(20,30,26,.6)', LEFT, BACK - 3, WIDTH, 17)
}

function drawGrain(ctx: Ctx): void {
  for (let i = 0; i < 1500; i++) {
    const isLight = noise(i + 33) > 0.62

    const grainColor = isLight ? 'rgba(190,210,222,.09)' : 'rgba(8,12,18,.16)'

    fillRect(
      ctx,
      grainColor,
      LEFT + noise(i + 1000) * WIDTH,
      TOP + noise(i + 3000) * (BACK - TOP),
      1 + Math.floor(noise(i) * 3),
      1,
    )
  }

  for (let i = 0; i < 40; i++) {
    const x = LEFT + noise(i + 5100) * WIDTH
    const y = 60 + noise(i + 5200) * 80
    const length = 3 + Math.floor(noise(i + 5300) * 8)

    for (let step = 0; step < length; step++) {
      fillRect(
        ctx,
        'rgba(196,214,224,.2)',
        x + step,
        y + Math.floor(step * (noise(i + 5400) - 0.5)),
        1,
        1,
      )
    }
  }
}

function drawPatch(
  ctx: Ctx,
  { x, y, width, height }: { x: number; y: number; width: number; height: number },
): void {
  fillRect(ctx, 'rgba(4,6,10,.4)', x + 1, y + 2, width, height)
  fillRect(ctx, '#6a6f70', x, y, width, height)
  fillRect(ctx, '#5a5f62', x + 1, y + 1, width - 1, height - 1)

  for (let dx = 0; dx < width; dx += 2) {
    const flatEdges = [0, height - 1]

    for (const dy of flatEdges) {
      const flatEdgeColor = noise(dx + dy) > 0.5 ? '#8f989c' : '#3a3e40'

      fillRect(ctx, flatEdgeColor, x + dx, y + dy, 1, 1)
    }
  }

  for (let dy = 0; dy < height; dy += 2) {
    const sideEdges = [0, width - 1]

    for (const dx of sideEdges) {
      const isWorn = noise(dy * 3 + dx) > 0.5
      const sideEdgeColor = isWorn ? '#8f989c' : '#3a3e40'

      fillRect(ctx, sideEdgeColor, x + dx, y + dy, 1, 1)
    }
  }

  for (let i = 0; i < 14; i++) {
    fillRect(
      ctx,
      'rgba(126,70,36,.55)',
      x + 1 + noise(i + x) * (width - 4),
      y + 1 + noise(i + y) * (height - 2),
      1 + noise(i) * 3,
      1,
    )
  }
}

function drawPeeling(ctx: Ctx): void {
  for (let i = 0; i < 70; i++) {
    const x = LEFT + noise(i + 810) * WIDTH
    const y = PAINT_TOP + 3 + noise(i + 820) * (BACK - PAINT_TOP - 9)
    const width = 1 + Math.floor(noise(i + 830) * 6)

    fillRect(ctx, '#9a6636', x, y - 1, width, 1)
    fillRect(ctx, '#4c565e', x, y, width, 1 + Math.floor(noise(i + 840) * 2))
  }
}
