export type Vector = readonly [x: number, y: number, z: number]

/** A solid shape. A model can add its own kind of shape with its own fields. */
export interface Shape {
  /** Returns the distance to the surface of the shape. It is negative inside the shape. */
  distance(shape: Shape, x: number, y: number, z: number): number
  material: string
  /** The size of the smooth joint with the shapes before this one. */
  blend: number
}

export interface Ball extends Shape {
  distance(shape: Ball, x: number, y: number, z: number): number
  center: Vector
  radii: Vector
}

/** A round bar between two points. Each end has its own radius. */
export interface Limb extends Shape {
  distance(shape: Limb, x: number, y: number, z: number): number
  from: Vector
  /** The way from the first point to the second point. */
  span: Vector
  /** The square of the length of the span. */
  squaredLength: number
  fromRadius: number
  toRadius: number
}

/** A flat plate with a round outline, for example a sole. */
export interface Slab extends Shape {
  distance(shape: Slab, x: number, y: number, z: number): number
  from: number
  to: number
  fromRadius: number
  toRadius: number
  bottom: number
  top: number
  /** The softness of the edges. */
  round: number
}

export type Bumps = (x: number, y: number, z: number, material: string) => number

/** A group of shapes that moves as one piece. */
export interface Part {
  shapes: readonly Shape[]
  at: Vector
  cos: number
  sin: number
  yawCos: number
  yawSin: number
  flip: number
  size: number
  /** The center and the radius of a ball around all the shapes. */
  bound: readonly [x: number, y: number, z: number, radius: number]
  bumps?: Bumps
  /** The three axes of the part. They replace the turn and the yaw. */
  basis: readonly [Vector, Vector, Vector] | null
  /** The name of the extra sheet that shows only this part. */
  layer?: string
}

export interface PartOptions {
  bound: Part['bound']
  at?: Vector
  turn?: number
  yaw?: number
  flip?: number
  size?: number
  bumps?: Bumps
  basis?: Part['basis']
}

/** The surface that the last call of `measure` found. */
interface Hit {
  material: string | null
  part: Part | null
  spot: Vector
}

const FAR = 1e9
const BOUND_MARGIN = 2

const mix = (from: number, to: number, share: number): number => from + (to - from) * share
const ease = (share: number): number => share * share * (3 - 2 * share)
const shareOf = (value: number): number => Math.max(0, Math.min(1, value))

function hash(x: number, y: number, z: number): number {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177)

  n = Math.imul(n ^ (n >>> 13), 1103515245)

  return ((n ^ (n >>> 16)) >>> 0) / 4294967295
}

/** Returns smooth noise from 0 to 1. */
export function noise(x: number, y: number, z: number): number {
  const col = Math.floor(x)
  const row = Math.floor(y)
  const layer = Math.floor(z)
  const a = ease(x - col)
  const b = ease(y - row)
  const c = ease(z - layer)

  const edge = (dy: number, dz: number): number =>
    mix(hash(col, row + dy, layer + dz), hash(col + 1, row + dy, layer + dz), a)

  const front = mix(edge(0, 0), edge(1, 0), b)
  const back = mix(edge(0, 1), edge(1, 1), b)

  return mix(front, back, c)
}

export function ball(center: Vector, radii: Vector, material: string, blend = 0): Ball {
  return { distance: ballDistance, center, radii, material, blend }
}

export function limb(
  from: Vector,
  to: Vector,
  fromRadius: number,
  toRadius: number,
  material: string,
  blend = 0,
): Limb {
  const span: Vector = [to[0] - from[0], to[1] - from[1], to[2] - from[2]]
  const squaredLength = span[0] ** 2 + span[1] ** 2 + span[2] ** 2 || 1

  return {
    distance: limbDistance,
    from,
    span,
    squaredLength,
    fromRadius,
    toRadius,
    material,
    blend,
  }
}

export function slab(
  from: number,
  to: number,
  fromRadius: number,
  toRadius: number,
  bottom: number,
  top: number,
  round: number,
  material: string,
  blend = 0,
): Slab {
  return {
    distance: slabDistance,
    from,
    to,
    fromRadius,
    toRadius,
    bottom,
    top,
    round,
    material,
    blend,
  }
}

function lengthOf(x: number, y: number, z: number): number {
  return Math.sqrt(x ** 2 + y ** 2 + z ** 2)
}

function ballDistance({ center, radii: [a, b, c] }: Ball, x: number, y: number, z: number): number {
  const dx = x - center[0]
  const dy = y - center[1]
  const dz = z - center[2]
  const near = lengthOf(dx / a, dy / b, dz / c)
  const slope = lengthOf(dx / a / a, dy / b / b, dz / c / c)

  if (slope < 1e-6) {
    return -Math.min(a, b, c)
  }

  return (near * (near - 1)) / slope
}

function limbDistance(
  { from, span, squaredLength, fromRadius, toRadius }: Limb,
  x: number,
  y: number,
  z: number,
): number {
  const dx = x - from[0]
  const dy = y - from[1]
  const dz = z - from[2]
  const share = shareOf((dx * span[0] + dy * span[1] + dz * span[2]) / squaredLength)
  const near = lengthOf(dx - span[0] * share, dy - span[1] * share, dz - span[2] * share)

  return near - mix(fromRadius, toRadius, share)
}

function slabDistance(
  { from, to, fromRadius, toRadius, bottom, top, round }: Slab,
  x: number,
  y: number,
  z: number,
): number {
  const share = shareOf((x - from) / (to - from))
  const flat = Math.hypot(x - mix(from, to, share), z) - mix(fromRadius, toRadius, share) + round
  const tall = Math.abs(y - (bottom + top) / 2) - (top - bottom) / 2 + round

  const outside = Math.hypot(Math.max(flat, 0), Math.max(tall, 0))
  const inside = Math.min(Math.max(flat, tall), 0)

  return outside + inside - round
}

export function part(shapes: readonly Shape[], options: PartOptions): Part {
  const {
    at = [0, 0, 0],
    turn = 0,
    yaw = 0,
    flip = 1,
    size = 1,
    bound,
    bumps,
    basis = null,
  } = options

  return {
    shapes,
    at,
    cos: Math.cos(turn),
    sin: Math.sin(turn),
    yawCos: Math.cos(yaw),
    yawSin: Math.sin(yaw),
    flip,
    size,
    bound,
    bumps,
    basis,
  }
}

function toLocal(
  { at, cos, sin, yawCos, yawSin, flip, size, basis }: Part,
  x: number,
  y: number,
  z: number,
): Vector {
  if (basis) {
    const offsetX = x - at[0]
    const offsetY = y - at[1]
    const offsetZ = z - at[2]

    const along = (axis: Vector): number =>
      (axis[0] * offsetX + axis[1] * offsetY + axis[2] * offsetZ) / size

    return [along(basis[0]), along(basis[1]), along(basis[2])]
  }

  const dx = ((x - at[0]) * flip) / size
  const dy = (y - at[1]) / size
  const dz = (z - at[2]) / size
  const across = dx * cos + dy * sin

  return [across * yawCos - dz * yawSin, dy * cos - dx * sin, across * yawSin + dz * yawCos]
}

/** One shared object, because the tracer measures millions of points. */
export const hit: Hit = { material: null, part: null, spot: [0, 0, 0] }

function setHit(material: string | null, piece: Part | null, spot: Vector): void {
  hit.material = material
  hit.part = piece
  hit.spot = spot
}

/** Returns the distance to the nearest surface and writes that surface to `hit`. */
export function measure(parts: readonly Part[], [x, y, z]: Vector, isBumpy = false): number {
  let best = FAR

  setHit(null, null, hit.spot)

  for (const piece of parts) {
    const spot = toLocal(piece, x, y, z)
    const [centerX, centerY, centerZ, radius] = piece.bound
    const fromCenter = lengthOf(spot[0] - centerX, spot[1] - centerY, spot[2] - centerZ)
    const outside = fromCenter - radius

    if (outside * piece.size >= best) {
      continue
    }

    if (outside > BOUND_MARGIN) {
      best = outside * piece.size
      setHit(null, null, hit.spot)

      continue
    }

    const { distance, material } = measurePart(piece, spot, isBumpy)

    if (distance * piece.size >= best) {
      continue
    }

    best = distance * piece.size
    setHit(material, piece, spot)
  }

  return best
}

function measurePart(
  { shapes, bumps }: Part,
  [x, y, z]: Vector,
  isBumpy: boolean,
): { distance: number; material: string } {
  let distance = FAR
  let material = ''

  for (const shape of shapes) {
    const next = shape.distance(shape, x, y, z)

    if (next < distance) {
      material = shape.material
    }

    const gap = Math.abs(distance - next)
    let overlap = 0

    if (shape.blend > 0) {
      overlap = Math.max(0, shape.blend - gap) / shape.blend
    }

    distance = Math.min(distance, next) - overlap ** 2 * shape.blend * 0.25
  }

  if (isBumpy && bumps && distance < BOUND_MARGIN) {
    distance += bumps(x, y, z, material)
  }

  return { distance, material }
}
