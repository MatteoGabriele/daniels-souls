export interface Point { x: number; y: number }

export interface Pose extends Point { angle: number }

export interface Body extends Pose {
  vx: number
  vy: number
  spin: number
  inverseMass: number
  inverseInertia: number
}

export interface Contact { body: Body; other: Body | null; at: Point; normal: Point; depth: number; friction: number; bounce: number }

const SLOP = 0.05
const PUSH_OUT = 0.15
const REST_SPEED = 8

export function boxBody(x: number, y: number, width: number, height: number, mass: number): Body {
  return { x, y, angle: 0, vx: 0, vy: 0, spin: 0, inverseMass: 1 / mass, inverseInertia: 12 / (mass * (width ** 2 + height ** 2)) }
}

export function toWorld({ x, y, angle }: Pose, u: number, v: number): Point {
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)]
  return { x: x + u * cos - v * sin, y: y + u * sin + v * cos }
}

export function toLocal({ x, y, angle }: Pose, point: Point): Point {
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)]
  const [dx, dy] = [point.x - x, point.y - y]
  return { x: dx * cos + dy * sin, y: -dx * sin + dy * cos }
}

export function corners(body: Body, width: number, height: number): Point[] {
  return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u = 0, v = 0]) => toWorld(body, (u * width) / 2, (v * height) / 2))
}

export function move(body: Body, step: number): void {
  body.x += body.vx * step
  body.y += body.vy * step
  body.angle += body.spin * step
}

function speedAt(body: Body | null, at: Point): Point {
  if (!body) return { x: 0, y: 0 }
  return { x: body.vx - body.spin * (at.y - body.y), y: body.vy + body.spin * (at.x - body.x) }
}

function ease(body: Body | null, at: Point, axis: Point): number {
  if (!body) return 0
  const arm = (at.x - body.x) * axis.y - (at.y - body.y) * axis.x
  return body.inverseMass + arm * arm * body.inverseInertia
}

function push(body: Body | null, at: Point, axis: Point, amount: number): void {
  if (!body) return
  body.vx += axis.x * amount * body.inverseMass
  body.vy += axis.y * amount * body.inverseMass
  body.spin += ((at.x - body.x) * axis.y - (at.y - body.y) * axis.x) * amount * body.inverseInertia
}

export function resolve({ body, other, at, normal, depth, friction, bounce }: Contact, step: number): number {
  const ours = speedAt(body, at)
  const theirs = speedAt(other, at)
  const speed = (ours.x - theirs.x) * normal.x + (ours.y - theirs.y) * normal.y
  const correction = (PUSH_OUT * Math.max(0, depth - SLOP)) / step
  const wanted = Math.max(speed < -REST_SPEED ? -speed * bounce : 0, Math.min(correction, 6))
  const amount = (wanted - speed) / (ease(body, at, normal) + ease(other, at, normal))
  if (amount <= 0) return 0
  push(body, at, normal, amount)
  push(other, at, normal, -amount)

  const along = { x: -normal.y, y: normal.x }
  const slide = (ours.x - theirs.x) * along.x + (ours.y - theirs.y) * along.y
  const grip = Math.max(-friction * amount, Math.min(friction * amount, -slide / (ease(body, at, along) + ease(other, at, along))))
  push(body, at, along, grip)
  push(other, at, along, -grip)
  return amount
}
