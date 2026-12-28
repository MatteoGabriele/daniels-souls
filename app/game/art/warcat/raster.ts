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
  const read = (x: number, y: number) => (inSheet(x, y) ? pixels[y * width + x] ?? null : null)
  const put = (x: number, y: number, color: string) => {
    if (inSheet(x, y)) pixels[y * width + x] = color
  }

  function shape(inside: Inside, bounds: Bounds, ramp: Ramp, { line = true, depth = 2 }: ShapeStyle = {}): void {
    const left = Math.max(0, Math.floor(bounds.left * SCALE) - 1)
    const right = Math.min(width - 1, Math.ceil(bounds.right * SCALE) + 1)
    const top = Math.max(0, Math.floor(bounds.top * SCALE) + HEADROOM - 1)
    const bottom = Math.min(height - 1, Math.ceil(bounds.bottom * SCALE) + HEADROOM + 1)
    const hit = (x: number, y: number) => inside((x + 0.5) / SCALE, (y - HEADROOM + 0.5) / SCALE)
    for (let y = top; y <= bottom; y++) {
      for (let x = left; x <= right; x++) {
        if (!hit(x, y)) continue
        const edge = line && read(x, y) !== null && (!hit(x, y + 1) || !hit(x - 1, y))
        put(x, y, edge ? ramp[3] : !hit(x, y - 1) ? ramp[0] : !hit(x, y + depth) ? ramp[2] : ramp[1])
      }
    }
  }

  const dot = (at: Point, color: string) => put(Math.round(at.x * SCALE), Math.round(at.y * SCALE) + HEADROOM, color)
  const poly = (points: Point[], ramp: Ramp, style?: ShapeStyle) => shape((x, y) => isInPolygon(points, x, y), boundsOf(points, 0), ramp, style)

  return {
    pixels,
    dot,
    poly,
    blob: (points, ramp, style) => poly(smooth(points), ramp, style),
    limb: (joints, ramp) => shape((x, y) => isInLimb(joints, x, y), boundsOf(joints, Math.max(...joints.map((joint) => joint.r))), ramp),
    stroke: (points, color) => points.slice(1).forEach((to, i) => {
      const start = points[i] ?? to
      const steps = Math.ceil(Math.max(Math.abs(to.x - start.x), Math.abs(to.y - start.y), 1))
      for (let step = 0; step <= steps; step++) dot(between(start, to, step / steps), color)
    }),
    outline: (color) => {
      const rim: [number, number][] = []
      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          if (!read(x, y) && (read(x - 1, y) || read(x + 1, y) || read(x, y - 1) || read(x, y + 1))) rim.push([x, y])
        }
      }
      for (const [x, y] of rim) put(x, y, color)
    },
  }
}

export const between = (from: Point, to: Point, t: number): Point => ({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t })

function boundsOf(points: Point[], margin: number): Bounds {
  const xs = points.map((point) => point.x)
  const ys = points.map((point) => point.y)
  return { left: Math.min(...xs) - margin, right: Math.max(...xs) + margin, top: Math.min(...ys) - margin, bottom: Math.max(...ys) + margin }
}

function isInPolygon(points: Point[], x: number, y: number): boolean {
  let inside = false
  points.forEach((a, i) => {
    const b = points[(i + points.length - 1) % points.length] ?? a
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside
  })
  return inside
}

function isInLimb(joints: Joint[], x: number, y: number): boolean {
  return joints.slice(1).some((to, i) => {
    const start = joints[i] ?? to
    const dx = to.x - start.x
    const dy = to.y - start.y
    const t = Math.max(0, Math.min(1, ((x - start.x) * dx + (y - start.y) * dy) / (dx * dx + dy * dy || 1)))
    return Math.hypot(x - start.x - dx * t, y - start.y - dy * t) <= start.r + (to.r - start.r) * t
  })
}

const CURVE_STEPS = 5

function smooth(points: Point[]): Point[] {
  const count = points.length
  return points.flatMap((b, i) => {
    const a = points[(i + count - 1) % count] ?? b
    const c = points[(i + 1) % count] ?? b
    const d = points[(i + 2) % count] ?? b
    return Array.from({ length: CURVE_STEPS }, (_, step) => {
      const t = step / CURVE_STEPS
      return { x: curve(a.x, b.x, c.x, d.x, t), y: curve(a.y, b.y, c.y, d.y, t) }
    })
  })
}

const curve = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
