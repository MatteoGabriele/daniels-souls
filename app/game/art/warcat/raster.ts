import { clamp } from '#engine/math'
import type { Point } from '../../level'

export const SCALE = 0.74
export const HEADROOM = 12
export const SHEET = { width: 58, height: 42 + HEADROOM }

export type Ramp = readonly [light: string, base: string, shade: string, edge: string]
export type Joint = Point & { r: number }

interface ShapeStyle {
  line?: boolean
  depth?: number
}

interface Bounds {
  left: number
  top: number
  right: number
  bottom: number
}

type Inside = (x: number, y: number) => boolean

export interface Raster {
  pixels: (string | null)[]
  dot: (at: Point, color: string) => void
  poly: (points: Point[], ramp: Ramp, style?: ShapeStyle) => void
  blob: (points: Point[], ramp: Ramp, style?: ShapeStyle) => void
  limb: (joints: Joint[], ramp: Ramp) => void
  stroke: (points: Point[], color: string) => void
  outline: (color: string) => void
}

export function createRaster(): Raster {
  const { width, height } = SHEET
  const pixels: (string | null)[] = new Array<string | null>(width * height).fill(null)
  const inSheet = (x: number, y: number) => x >= 0 && y >= 0 && x < width && y < height

  const read = (x: number, y: number) => {
    if (inSheet(x, y)) {
      return pixels[y * width + x] ?? null
    }

    return null
  }

  const put = (x: number, y: number, color: string) => {
    if (inSheet(x, y)) {
      pixels[y * width + x] = color
    }
  }

  function shape(
    inside: Inside,
    bounds: Bounds,
    ramp: Ramp,
    { line = true, depth = 2 }: ShapeStyle = {},
  ): void {
    const left = Math.max(0, Math.floor(bounds.left * SCALE) - 1)
    const right = Math.min(width - 1, Math.ceil(bounds.right * SCALE) + 1)
    const top = Math.max(0, Math.floor(bounds.top * SCALE) + HEADROOM - 1)
    const bottom = Math.min(height - 1, Math.ceil(bounds.bottom * SCALE) + HEADROOM + 1)
    const hit = (x: number, y: number) => inside((x + 0.5) / SCALE, (y - HEADROOM + 0.5) / SCALE)

    for (let y = top; y <= bottom; y++) {
      for (let x = left; x <= right; x++) {
        if (!hit(x, y)) {
          continue
        }

        const isBorder = !hit(x, y + 1) || !hit(x - 1, y)
        const isEdge = line && isBorder && read(x, y) !== null

        if (isEdge) {
          put(x, y, ramp[3])
        } else if (!hit(x, y - 1)) {
          put(x, y, ramp[0])
        } else if (!hit(x, y + depth)) {
          put(x, y, ramp[2])
        } else {
          put(x, y, ramp[1])
        }
      }
    }
  }

  const dot = (at: Point, color: string) =>
    put(Math.round(at.x * SCALE), Math.round(at.y * SCALE) + HEADROOM, color)

  const poly = (points: Point[], ramp: Ramp, style?: ShapeStyle) =>
    shape((x, y) => isInPolygon(points, x, y), boundsOf(points, 0), ramp, style)

  function blob(points: Point[], ramp: Ramp, style?: ShapeStyle): void {
    poly(smooth(points), ramp, style)
  }

  function limb(joints: Joint[], ramp: Ramp): void {
    shape(
      (x, y) => isInLimb(joints, x, y),
      boundsOf(joints, Math.max(...joints.map((joint) => joint.r))),
      ramp,
    )
  }

  function stroke(points: Point[], color: string): void {
    points.slice(1).forEach((to, i) => {
      const start = points[i] ?? to
      const steps = Math.ceil(Math.max(Math.abs(to.x - start.x), Math.abs(to.y - start.y), 1))

      for (let step = 0; step <= steps; step++) {
        dot(between(start, to, step / steps), color)
      }
    })
  }

  function outline(color: string): void {
    const rim: [number, number][] = []

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const hasSideNeighbour = read(x - 1, y) || read(x + 1, y)
        const hasFlatNeighbour = read(x, y - 1) || read(x, y + 1)

        if (!read(x, y) && (hasSideNeighbour || hasFlatNeighbour)) {
          rim.push([x, y])
        }
      }
    }

    for (const [x, y] of rim) {
      put(x, y, color)
    }
  }

  return {
    pixels,
    dot,
    poly,
    blob,
    limb,
    stroke,
    outline,
  }
}

export const between = (from: Point, to: Point, t: number): Point => ({
  x: from.x + (to.x - from.x) * t,
  y: from.y + (to.y - from.y) * t,
})

function boundsOf(points: Point[], margin: number): Bounds {
  const xs = points.map((point) => point.x)
  const ys = points.map((point) => point.y)

  return {
    left: Math.min(...xs) - margin,
    right: Math.max(...xs) + margin,
    top: Math.min(...ys) - margin,
    bottom: Math.max(...ys) + margin,
  }
}

function isInPolygon(points: Point[], x: number, y: number): boolean {
  let inside = false

  points.forEach((a, i) => {
    const b = points[(i + points.length - 1) % points.length] ?? a

    if (a.y > y === b.y > y) {
      return
    }

    const crossing = ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x

    if (x < crossing) {
      inside = !inside
    }
  })

  return inside
}

function isInLimb(joints: Joint[], x: number, y: number): boolean {
  const isInside = joints.slice(1).some((to, i) => {
    const start = joints[i] ?? to
    const dx = to.x - start.x
    const dy = to.y - start.y
    const offsetX = x - start.x
    const offsetY = y - start.y
    const along = offsetX * dx + offsetY * dy
    const squaredLength = dx * dx + dy * dy || 1
    const t = clamp(along / squaredLength)
    const distance = Math.hypot(offsetX - dx * t, offsetY - dy * t)

    return distance <= start.r + (to.r - start.r) * t
  })

  return isInside
}

const CURVE_STEPS = 5

function smooth(points: Point[]): Point[] {
  const count = points.length

  const smoothPoints = points.flatMap((b, i) => {
    const a = points[(i + count - 1) % count] ?? b
    const c = points[(i + 1) % count] ?? b
    const d = points[(i + 2) % count] ?? b

    const curvePoints = Array.from({ length: CURVE_STEPS }, (_, step) => {
      const t = step / CURVE_STEPS

      return { x: curve(a.x, b.x, c.x, d.x, t), y: curve(a.y, b.y, c.y, d.y, t) }
    })

    return curvePoints
  })

  return smoothPoints
}

const curve = (a: number, b: number, c: number, d: number, t: number) => {
  const slope = c - a
  const bend = 2 * a - 5 * b + 4 * c - d
  const twist = 3 * b - a - 3 * c + d
  const bent = 2 * b + slope * t + bend * t * t

  return 0.5 * (bent + twist * t * t * t)
}
