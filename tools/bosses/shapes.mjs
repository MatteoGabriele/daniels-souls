const hash = (x, y, z) => {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177)
  n = Math.imul(n ^ (n >>> 13), 1103515245)
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295
}
const mix = (from, to, share) => from + (to - from) * share
const ease = (share) => share * share * (3 - 2 * share)

export function noise(x, y, z) {
  const [col, row, layer] = [x, y, z].map(Math.floor)
  const [a, b, c] = [ease(x - col), ease(y - row), ease(z - layer)]
  const edge = (dy, dz) => mix(hash(col, row + dy, layer + dz), hash(col + 1, row + dy, layer + dz), a)
  return mix(mix(edge(0, 0), edge(1, 0), b), mix(edge(0, 1), edge(1, 1), b), c)
}

export const ball = (center, radii, material, blend = 0) => ({ distance: ballDistance, center, radii, material, blend })

export function limb(from, to, fromRadius, toRadius, material, blend = 0) {
  const span = to.map((value, axis) => value - from[axis])
  return { distance: limbDistance, from, span, length: span.reduce((sum, value) => sum + value ** 2, 0) || 1, fromRadius, toRadius, material, blend }
}

export const slab = (from, to, fromRadius, toRadius, bottom, top, round, material, blend = 0) => ({ distance: slabDistance, from, to, fromRadius, toRadius, bottom, top, round, material, blend })

function ballDistance({ center, radii: [a, b, c] }, x, y, z) {
  const [dx, dy, dz] = [x - center[0], y - center[1], z - center[2]]
  const near = Math.sqrt((dx / a) ** 2 + (dy / b) ** 2 + (dz / c) ** 2)
  const slope = Math.sqrt((dx / a / a) ** 2 + (dy / b / b) ** 2 + (dz / c / c) ** 2)
  return slope < 1e-6 ? -Math.min(a, b, c) : (near * (near - 1)) / slope
}

function limbDistance({ from, span, length, fromRadius, toRadius }, x, y, z) {
  const [dx, dy, dz] = [x - from[0], y - from[1], z - from[2]]
  const share = Math.max(0, Math.min(1, (dx * span[0] + dy * span[1] + dz * span[2]) / length))
  return Math.sqrt((dx - span[0] * share) ** 2 + (dy - span[1] * share) ** 2 + (dz - span[2] * share) ** 2) - mix(fromRadius, toRadius, share)
}

function slabDistance({ from, to, fromRadius, toRadius, bottom, top, round }, x, y, z) {
  const share = Math.max(0, Math.min(1, (x - from) / (to - from)))
  const flat = Math.hypot(x - mix(from, to, share), z) - mix(fromRadius, toRadius, share) + round
  const tall = Math.abs(y - (bottom + top) / 2) - (top - bottom) / 2 + round
  return Math.hypot(Math.max(flat, 0), Math.max(tall, 0)) + Math.min(Math.max(flat, tall), 0) - round
}

export function part(shapes, { at = [0, 0, 0], turn = 0, yaw = 0, flip = 1, size = 1, bound, bumps, basis = null } = {}) {
  return { basis, shapes, at, cos: Math.cos(turn), sin: Math.sin(turn), yawCos: Math.cos(yaw), yawSin: Math.sin(yaw), flip, size, bound, bumps }
}

function toLocal({ at, cos, sin, yawCos, yawSin, flip, size, basis }, x, y, z) {
  if (basis) return basis.map((axis) => (axis[0] * (x - at[0]) + axis[1] * (y - at[1]) + axis[2] * (z - at[2])) / size)
  const [dx, dy, dz] = [((x - at[0]) * flip) / size, (y - at[1]) / size, (z - at[2]) / size]
  const across = dx * cos + dy * sin
  return [across * yawCos - dz * yawSin, dy * cos - dx * sin, across * yawSin + dz * yawCos]
}

export const hit = { material: null, part: null, spot: [0, 0, 0] }

export function measure(parts, x, y, z, isBumpy = false) {
  let best = 1e9
  hit.material = null
  hit.part = null
  for (const piece of parts) {
    const spot = toLocal(piece, x, y, z)
    const [centerX, centerY, centerZ, radius] = piece.bound
    const outside = Math.sqrt((spot[0] - centerX) ** 2 + (spot[1] - centerY) ** 2 + (spot[2] - centerZ) ** 2) - radius
    if (outside * piece.size >= best) continue
    if (outside > 2) {
      best = outside * piece.size
      hit.material = null
      hit.part = null
      continue
    }
    const { distance, material } = measurePart(piece, spot, isBumpy)
    if (distance * piece.size >= best) continue
    best = distance * piece.size
    Object.assign(hit, { material, part: piece, spot })
  }
  return best
}

function measurePart({ shapes, bumps }, spot, isBumpy) {
  let distance = 1e9
  let material = null
  for (const shape of shapes) {
    const next = shape.distance(shape, ...spot)
    if (next < distance) material = shape.material
    const overlap = shape.blend > 0 ? Math.max(0, shape.blend - Math.abs(distance - next)) / shape.blend : 0
    distance = Math.min(distance, next) - overlap ** 2 * shape.blend * 0.25
  }
  if (isBumpy && bumps && distance < 2) distance += bumps(...spot, material)
  return { distance, material }
}
