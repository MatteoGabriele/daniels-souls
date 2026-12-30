import { clamp } from '#engine/math'
import { addGlow, fillRect } from '#engine/pixel'
import { BODY, HAZE_STEPS, type Pose, type TechnicianArt } from './technicianArt'
import { aisleCenter, type Eye, FLOOR, FOCAL, haze, projectX, projectY } from './view'
import { viewport } from '../../viewport'

type Ctx = CanvasRenderingContext2D

interface Inspector {
  aisle: number
  side: 1 | -1
  near: number
  far: number
  check: number
  phase: number
}

interface Crosser {
  depth: number
  from: number
  to: number
  speed: number
  phase: number
  cart: boolean
}

interface Figure {
  x: number
  depth: number
  pose: Pose
  flip: boolean
}

const WALK_SPEED = 15
const STEP_RATE = 4
const RACK_REACH = 11

const INSPECTORS: Inspector[] = [
  { aisle: 9, side: 1, near: 1.4, far: 1.7, check: 7, phase: 3 },
  { aisle: 10, side: -1, near: 1.5, far: 2.9, check: 8, phase: 0 },
  { aisle: 10, side: 1, near: 2.2, far: 3.6, check: 10, phase: 17 },
  { aisle: 11, side: 1, near: 1.45, far: 2.4, check: 9, phase: 5 },
  { aisle: 12, side: -1, near: 1.6, far: 3.3, check: 7, phase: 12 },
  { aisle: 12, side: 1, near: 1.4, far: 2.1, check: 11, phase: 20 },
]

const CROSSERS: Crosser[] = [
  { depth: 4.3, from: 2368, to: 3368, speed: 16, phase: 24, cart: false },
  { depth: 1.18, from: 2528, to: 3188, speed: 15, phase: 14, cart: true },
]

function inspect({ aisle, side, near, far, check, phase }: Inspector, clock: number): Figure {
  const walk = ((far - near) * FOCAL) / WALK_SPEED
  const time = (clock + phase) % (2 * (walk + check))
  const x = aisleCenter(aisle) + side * RACK_REACH
  const step = Math.floor(clock * STEP_RATE + phase) % 2 === 1

  const checking = (depth: number, age: number): Figure => ({
    x,
    depth,
    pose: age % 5 < 3.4 ? 'tablet' : 'reach',
    flip: side < 0,
  })

  if (time < check) {
    return checking(near, time)
  }

  if (time < check + walk) {
    return {
      x,
      depth: near + ((time - check) / walk) * (far - near),
      pose: step ? 'awayStep' : 'away',
      flip: false,
    }
  }

  if (time < check * 2 + walk) {
    return checking(far, time - check - walk)
  }

  const wayBack = (time - check * 2 - walk) / walk

  return {
    x,
    depth: far - wayBack * (far - near),
    pose: step ? 'towardStep' : 'toward',
    flip: false,
  }
}

function cross({ depth, from, to, speed, phase }: Crosser, clock: number): Figure {
  const length = to - from
  const travel = (clock * speed + phase * speed) % (length * 2)
  const back = travel > length

  let x: number

  if (back) {
    x = to - (travel - length)
  } else {
    x = from + travel
  }

  return {
    x,
    depth,
    pose: Math.floor(clock * STEP_RATE) % 2 ? 'sideStep' : 'side',
    flip: back,
  }
}

export function drawTechnicians(
  ctx: Ctx,
  art: TechnicianArt,
  eye: Eye,
  walls: Float32Array,
  clock: number,
): void {
  const crossers = CROSSERS.map((crosser) => ({
    figure: cross(crosser, clock),
    cart: crosser.cart,
  }))

  const inspectors = INSPECTORS.map((inspector) => ({
    figure: inspect(inspector, clock),
    cart: false,
  }))

  const people = [...crossers, ...inspectors]

  for (const { figure, cart } of people.sort((a, b) => b.figure.depth - a.figure.depth)) {
    drawFigure(ctx, art, eye, walls, figure)

    if (cart) {
      drawCart(ctx, eye, figure)
    }
  }
}

export function drawFigure(
  ctx: Ctx,
  art: TechnicianArt,
  eye: Eye,
  walls: Float32Array,
  { x, depth, pose, flip }: Figure,
): void {
  const image = art[pose][Math.min(HAZE_STEPS - 1, Math.floor(haze(depth) * HAZE_STEPS))]

  if (!image) {
    return
  }

  const width = Math.max(2, Math.round(BODY.width / depth))
  const height = Math.max(4, Math.round(BODY.height / depth))
  const left = Math.round(projectX(eye, x, depth) - width / 2)
  const top = Math.round(projectY(FLOOR, depth)) - height

  for (let i = 0; i < width; i++) {
    const wall = walls[left + i - eye.left]

    if (wall === undefined || wall < depth) {
      continue
    }

    const sourceCol = flip ? width - 1 - i : i
    const col = Math.floor((sourceCol + 0.5) * (BODY.width / width))

    ctx.drawImage(image, col, 0, 1, BODY.height, left + i, top, 1, height)
  }

  if (pose === 'tablet') {
    const tabletShift = flip ? 0 : width

    glowTablet(ctx, eye, walls, left + tabletShift, top + height * 0.35, depth)
  }
}

function glowTablet(
  ctx: Ctx,
  eye: Eye,
  walls: Float32Array,
  x: number,
  y: number,
  depth: number,
): void {
  const column = clamp(x - eye.left, 0, viewport.width - 1)

  if ((walls[column] ?? 0) >= depth) {
    addGlow(ctx, 'rgba(130,190,210,.35)', x, y, 10 / depth, 0.7)
  }
}

function drawCart(ctx: Ctx, eye: Eye, { x, depth, flip }: Figure): void {
  const ahead = flip ? -1 : 1
  const left = Math.round(projectX(eye, x + ahead * 13, depth)) - 7
  const floor = Math.round(projectY(FLOOR, depth))

  fillRect(ctx, '#141b21', left, floor - 4, 14, 1)

  const handleX = flip ? left + 13 : left

  fillRect(ctx, '#1c262e', handleX, floor - 11, 1, 8)

  for (const [dy, color] of [
    [7, '#0c1115'],
    [10, '#10161b'],
  ] as const) {
    fillRect(ctx, color, left + 2, floor - dy, 10, 3)
    fillRect(ctx, '#7a5420', left + 9, floor - dy + 1, 2, 1)
  }

  const wheelOffsets = [1, 11]

  for (const dx of wheelOffsets) {
    fillRect(ctx, '#07090d', left + dx, floor - 2, 2, 2)
  }
}
