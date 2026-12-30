import { createCanvas } from './backdrop'

type Ctx = CanvasRenderingContext2D
type Dot = readonly [number, number]
type Rgb = readonly [number, number, number]

export interface Tube {
  image: HTMLCanvasElement
  x: number
  y: number
}

const REACH = 30
const FLOOR = 160
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

export function trace(points: readonly Dot[]): Dot[] {
  const dots = new Map<string, Dot>()

  points.slice(1).forEach(([toX, toY], i) => {
    const [fromX, fromY] = points[i] ?? [toX, toY]
    const steps = Math.max(Math.abs(toX - fromX), Math.abs(toY - fromY), 1)

    for (let s = 0; s <= steps; s++) {
      const dot: Dot = [
        Math.round(fromX + ((toX - fromX) * s) / steps),
        Math.round(fromY + ((toY - fromY) * s) / steps),
      ]

      dots.set(dot.join(), dot)
    }
  })

  return [...dots.values()]
}

type Seams = (x: number, y: number) => boolean

const isMortar: Seams = (x, y) => {
  const course = Math.floor(y / 6)
  const shift = (course % 2) * 6

  return y % 6 === 0 || (x + shift) % 12 === 0
}

export function makeTube(dots: readonly Dot[], color: Rgb, power = 1, isSeam = isMortar): Tube {
  const xs = dots.map(([x]) => x)
  const ys = dots.map(([, y]) => y)
  const x = Math.min(...xs) - REACH
  const y = Math.min(...ys) - REACH
  const width = Math.max(...xs) + REACH - x
  const height = Math.max(...ys) + REACH - y
  const [image, lit] = createCanvas(width, height)

  const visibleHeight = Math.min(height, FLOOR - y)

  for (let py = 0; py < visibleHeight; py++) {
    for (let px = 0; px < width; px++) {
      const distances = dots.map(([dx, dy]) => Math.hypot(dx - x - px, dy - y - py))
      const far = Math.min(...distances)

      if (far > REACH) {
        continue
      }

      const wall = isSeam(px + x, py + y) ? 0.45 : 1
      const halo = 0.34 * Math.exp(-far / 3) + 0.16 * Math.exp(-far / 11)
      const isCore = far < 1.5
      const glow = isCore ? 0.62 : power * wall * halo
      const dither = ((BAYER[((py + y) % 4) * 4 + ((px + x) % 4)] ?? 0) / 16 - 0.5) / 26
      const alpha = Math.round((glow + dither) * 26) / 26

      if (alpha <= 0) {
        continue
      }

      lit.fillStyle = `rgba(${color},${alpha})`
      lit.fillRect(px, py, 1, 1)
    }
  }

  for (const [dx, dy] of dots) {
    lit.fillStyle = `rgb(${color.map((c) => Math.round(c + (255 - c) * 0.82))})`
    lit.fillRect(dx - x, dy - y, 1, 1)
  }

  return { image, x, y }
}

export function drawTube(ctx: Ctx, tube: Tube, power: number): void {
  if (power <= 0) {
    return
  }

  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = power
  ctx.drawImage(tube.image, tube.x, tube.y)
  ctx.restore()
}
