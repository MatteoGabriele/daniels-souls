import { fillRect } from '#engine/pixel'
import { createCanvas } from '../backdrop'

type Ctx = CanvasRenderingContext2D

interface SoftBeam {
  height: number
  from: number
  to: number
  color: string
  power: number
  lean?: number
}

const STEPS = 90
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

export function bakeSoftBeam({
  height,
  from,
  to,
  color,
  power,
  lean = 0,
}: SoftBeam): HTMLCanvasElement {
  const half = Math.ceil(Math.max(from, to) + Math.abs(lean)) + 2
  const [canvas, ctx] = createCanvas(half * 2, height)

  for (let y = 0; y < height; y++) {
    const share = y / height
    const reach = from + (to - from) * share

    for (let x = 0; x < half * 2; x++) {
      const off = Math.abs(x - half - lean * share) / reach

      if (off >= 1) {
        continue
      }

      const dither = ((BAYER[(y & 3) * 4 + (x & 3)] ?? 0) / 16 - 0.5) * 0.014
      const strength = power * (1 - off ** 2) * (1 - share * 0.7)
      const alpha = Math.round((strength + dither) * STEPS) / STEPS

      if (alpha > 0) {
        fillRect(ctx, `rgba(${color},${alpha.toFixed(3)})`, x, y, 1, 1)
      }
    }
  }

  return canvas
}

export function drawSoftBeam(
  ctx: Ctx,
  beam: HTMLCanvasElement,
  x: number,
  y: number,
  alpha = 1,
): void {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = alpha
  ctx.drawImage(beam, Math.round(x - beam.width / 2), y)
  ctx.restore()
}
