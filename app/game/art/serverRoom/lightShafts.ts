import { noise } from '#engine/math'
import { addGlow } from '#engine/pixel'
import { createCanvas } from '../backdrop'
import {
  aisleAt,
  aisleCenter,
  DEPTH,
  type Eye,
  FLOOR,
  HALL,
  HORIZON,
  isCold,
  projectX,
  projectY,
} from './view'

type Ctx = CanvasRenderingContext2D

const SHAFT = { width: 38, height: FLOOR - HALL.top }
const LAMPS = [3.1, 2.1, 1.5]
const LAMP_WIDTH = 6
const BLOOM_REACH = 7
const MIST = 30
const FAILING = { aisle: 12, depth: 2.1 }

export function bakeShaft(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(SHAFT.width, SHAFT.height)

  for (let y = 0; y < SHAFT.height; y++) {
    const t = y / SHAFT.height
    const span = Math.round(LAMP_WIDTH + (SHAFT.width - LAMP_WIDTH) * t)

    for (const [part, alpha] of [
      [1, 0.1],
      [0.6, 0.12],
    ] as const) {
      const width = Math.round(span * part)

      ctx.fillStyle = `rgba(150,195,215,${(alpha * (1 - t * 0.55)).toFixed(3)})`
      ctx.fillRect(Math.round((SHAFT.width - width) / 2), y, width, 1)
    }
  }

  return canvas
}

export function bakeShade(width: number): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(width, SHAFT.height)
  const horizon = HORIZON - HALL.top
  const top = ctx.createLinearGradient(0, 0, 0, horizon)

  top.addColorStop(0, 'rgba(2,3,5,.85)')
  top.addColorStop(1, 'rgba(2,3,5,0)')
  ctx.fillStyle = top
  ctx.fillRect(0, 0, width, horizon)

  const sides = ctx.createRadialGradient(width / 2, horizon, 40, width / 2, horizon, width * 0.55)

  sides.addColorStop(0, 'rgba(2,3,5,0)')
  sides.addColorStop(1, 'rgba(2,3,5,.7)')
  ctx.fillStyle = sides
  ctx.fillRect(0, 0, width, SHAFT.height)

  return canvas
}

export function bakeMist(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(1, MIST)
  const fade = ctx.createLinearGradient(0, 0, 0, MIST)

  fade.addColorStop(0, 'rgba(84,112,126,0)')
  fade.addColorStop(1, 'rgba(84,112,126,.42)')
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, 1, MIST)

  return canvas
}

const isLit = (aisle: number, depth: number, clock: number) => {
  return (
    aisle !== FAILING.aisle ||
    depth !== FAILING.depth ||
    noise(Math.floor(clock * 0.5)) < 0.75 ||
    noise(Math.floor(clock * 7)) > 0.5
  )
}

export function drawShafts(
  ctx: Ctx,
  shaft: HTMLCanvasElement,
  eye: Eye,
  walls: Float32Array,
  clock: number,
): void {
  const middle = aisleAt(eye.x)

  ctx.globalCompositeOperation = 'lighter'

  for (let aisle = middle - 3; aisle <= middle + 3; aisle++) {
    if (!isCold(aisle)) {
      continue
    }

    for (const depth of LAMPS) {
      if (isLit(aisle, depth, clock)) {
        drawShaft(ctx, shaft, eye, walls, aisleCenter(aisle), depth)
      }
    }
  }

  ctx.globalCompositeOperation = 'source-over'
}

function drawShaft(
  ctx: Ctx,
  shaft: HTMLCanvasElement,
  eye: Eye,
  walls: Float32Array,
  x: number,
  depth: number,
): void {
  const width = Math.round(SHAFT.width / depth)
  const left = Math.round(projectX(eye, x, depth) - width / 2)
  const top = Math.round(projectY(HALL.top, depth))
  const height = Math.round(projectY(FLOOR, depth)) - top

  for (let i = 0; i < width; i++) {
    const wall = walls[left + i - eye.left]

    if (wall === undefined || wall < depth) {
      continue
    }

    ctx.drawImage(
      shaft,
      Math.floor(((i + 0.5) * SHAFT.width) / width),
      0,
      1,
      SHAFT.height,
      left + i,
      top,
      1,
      height,
    )
  }
}

export function drawBacklight(ctx: Ctx, eye: Eye): void {
  const middle = aisleAt(eye.x)

  for (let aisle = middle - 1; aisle <= middle + 1; aisle++) {
    if (!isCold(aisle)) {
      continue
    }

    const x = projectX(eye, aisleCenter(aisle), DEPTH.wall)

    addGlow(ctx, 'rgba(150,200,220,.6)', x, HORIZON, 18)
    addGlow(ctx, 'rgba(90,140,165,.4)', x, HORIZON + 6, 40)
  }
}

export function drawBloom(ctx: Ctx, eye: Eye): void {
  const aisle = aisleAt(eye.x)

  if (!isCold(aisle)) {
    return
  }

  const x = projectX(eye, aisleCenter(aisle), DEPTH.wall)
  const strength = Math.max(0, 1 - Math.abs(x - eye.x) / BLOOM_REACH)

  if (strength > 0) {
    addGlow(ctx, 'rgba(100,150,175,.35)', x, HORIZON + 4, 44, strength)
  }
}
