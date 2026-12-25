import { fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

const HAIR = { dark: '#2e1e1c', light: '#5e4034' }
const SKIN = { fill: '#e8b088', shade: '#c08860' }
const REACH = 4.6
const HAIR_HALF = [2, 4, 4, 5, 5, 5, 6, 6, 6, 6]
const FACE_ANGLE = [0, 0, 0.3, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5]
const LOCK = [[-1, 3], [-2, 4], [-1, 3], [-1, 2]] as const

const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))

export function drawHead(ctx: Ctx, x: number, top: number, angle: number, open: boolean, gaze: -1 | 1 | null): void {
  HAIR_HALF.forEach((half, row) => {
    for (let dx = -half; dx <= half; dx++) {
      const around = wrap(Math.asin(dx / (half + 0.5)) - angle)
      const isFace = Math.abs(around) < (FACE_ANGLE[row] ?? 0)
      const curl = (Math.round(around * 5) * 3 + row * 5 + 200) % 7 === 0
      fillRect(ctx, isFace ? SKIN.fill : curl ? HAIR.light : HAIR.dark, x + dx, top + row, 1, 1)
    }
  })
  const dots = (around: number[], row: number, color: string) => {
    for (const at of around) if (Math.cos(at + angle) > 0.5) fillRect(ctx, color, x + Math.round(Math.sin(at + angle) * REACH), top + row, 1, 1)
  }
  if (gaze === null) dots([-0.22, 0.22], 5, '#140c10')
  else {
    dots([-0.45, -0.22, 0.22, 0.45], 5, '#fff6ea')
    dots(gaze < 0 ? [-0.45, 0.22] : [-0.22, 0.45], 5, '#140c10')
  }
  dots([0], 6, SKIN.shade)
  dots([-0.22, 0, 0.22], 7, HAIR.dark)
  dots([-0.22, 0, 0.22], 8, open ? '#7a2430' : '#fff6ea')
  dots([0], 9, HAIR.dark)
  dots([-0.22, 0, 0.22], 10, HAIR.dark)
  dots([-0.22, 0, 0.22], 11, '#f2ece0')
}

export function drawLocks(ctx: Ctx, x: number, top: number, angle: number): void {
  for (const side of [-1, 1]) {
    const around = angle + side * 1.05
    if (Math.cos(around) < 0.05) continue
    const center = x + Math.round(Math.sin(around) * 5.4)
    LOCK.forEach(([offset, width], row) => {
      const left = center + (side < 0 ? offset : -offset - width + 1)
      fillRect(ctx, HAIR.dark, left, top + row, width, 1)
      if (row % 3 !== 1) fillRect(ctx, HAIR.light, left + 1, top + row, 1, 1)
    })
  }
}
