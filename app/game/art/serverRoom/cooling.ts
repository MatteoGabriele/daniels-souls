import { fillRect, mixColor } from '#engine/pixel'
import { createCanvas } from '../backdrop'
import { drawBigFan, FAN_FRAMES, ROW_END } from './rowEnds'
import {
  aisleAt,
  aisleCenter,
  DEPTH,
  type Eye,
  FLOOR,
  HALL,
  haze,
  HORIZON,
  isCold,
  projectX,
  projectY,
  ROW,
  rowLeft,
} from './view'
import { viewport } from '../../viewport'

type Ctx = CanvasRenderingContext2D

interface Pipe {
  offset: number
  y: number
  shades: string[]
}

const SHADES = 8
const HAZE_COLOR = '#101c25'

const shadesOf = (color: string) =>
  Array.from({ length: SHADES }, (_, i) => mixColor(color, HAZE_COLOR, i / (SHADES - 1)))

const shadeAt = (shades: string[], depth: number) =>
  shades[Math.round(haze(depth) * (SHADES - 1))] ?? HAZE_COLOR

const PIPES: Pipe[] = [
  { offset: 6, y: 68, shades: shadesOf('#1c2a36') },
  { offset: 16, y: 68, shades: shadesOf('#2c2224') },
]

const LIGHT = shadesOf('#a8c8d4')
const VENT = shadesOf('#50727f')
const DUCTS = [2.5, 1.65]
const DUCT = { top: 48, bottom: 62, pitch: 32 }
const DUCT_METAL = shadesOf('#161c23')
const DUCT_SHINE = shadesOf('#2a343e')
const DUCT_DARK = shadesOf('#080b0f')
const FAR = 12
const WALL_FAN = 5
const BACKLIT = { rim: '#0a1015', hole: '#b4d4de', blade: '#0a1015', hub: '#0a1015' }

export function bakeShell(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(1, HALL.bottom - HALL.top)

  for (let y = HALL.top; y < HALL.bottom; y++) {
    const edge = y < HORIZON ? HALL.top : FLOOR
    const near = Math.max(0, (y - HORIZON) / (edge - HORIZON))

    const baseColor = y < HORIZON ? '#020304' : '#0c1116'

    fillRect(ctx, mixColor(HAZE_COLOR, baseColor, near), 0, y - HALL.top, 1, 1)
  }

  return canvas
}

export function bakeWallFans(): HTMLCanvasElement[] {
  const fanFrames = Array.from({ length: FAN_FRAMES }, (_, frame) => {
    const [canvas, ctx] = createCanvas(WALL_FAN * 2 + 1, WALL_FAN * 2 + 1)

    drawBigFan(ctx, WALL_FAN, WALL_FAN, frame, WALL_FAN, BACKLIT)

    return canvas
  })

  return fanFrames
}

export function drawCooling(ctx: Ctx, eye: Eye, wallFan: HTMLCanvasElement | undefined): void {
  const middle = aisleAt(eye.x)

  for (let aisle = middle - 2; aisle <= middle + 2; aisle++) {
    if (wallFan && isCold(aisle)) {
      ctx.drawImage(
        wallFan,
        Math.round(projectX(eye, aisleCenter(aisle), DEPTH.wall)) - WALL_FAN,
        HORIZON - WALL_FAN,
      )
    }

    if (isCold(aisle)) {
      drawVentTiles(ctx, eye, aisle)
    }
  }

  drawFloorLines(ctx, eye, middle)

  for (let aisle = middle - FAR; aisle <= middle + FAR; aisle++) {
    if (isCold(aisle)) {
      drawAisleLights(ctx, eye, aisle)
    }
  }

  for (const depth of DUCTS) {
    drawDuct(ctx, eye, depth)
  }

  for (let row = middle - FAR; row <= middle + FAR; row++) {
    if (row % 2 === 0) {
      for (const pipe of PIPES) {
        drawPipe(ctx, eye, rowLeft(row) + pipe.offset, pipe)
      }
    }
  }
}

function drawVentTiles(ctx: Ctx, eye: Eye, aisle: number): void {
  const center = aisleCenter(aisle)

  const floorTop = Math.ceil(projectY(FLOOR, DEPTH.end))
  const floorBottom = projectY(FLOOR, DEPTH.front)

  for (let y = floorTop; y < floorBottom; y++) {
    const depth = (FLOOR - HORIZON) / (y + 0.5 - HORIZON)

    if (Math.floor(depth * 9) % 2) {
      continue
    }

    const left = Math.round(projectX(eye, center - 7, depth))

    fillRect(
      ctx,
      shadeAt(VENT, depth + 1.2),
      left,
      y,
      Math.round(projectX(eye, center + 7, depth)) - left,
      1,
    )
  }
}

function drawFloorLines(ctx: Ctx, eye: Eye, middle: number): void {
  const bottom = Math.round(projectY(FLOOR, DEPTH.front))

  const firstLine = rowLeft(middle - 4)
  const lastLine = rowLeft(middle + 5)

  for (let x = firstLine; x < lastLine; x += ROW.pitch / 4) {
    for (let y = bottom; y < FLOOR; y++) {
      const depth = (FLOOR - HORIZON) / (y + 0.5 - HORIZON)

      fillRect(ctx, '#0a0e15', projectX(eye, x, depth), y, 1, 1)
    }
  }

  const lineDepths = [1.08, 1.19]

  for (const depth of lineDepths) {
    fillRect(ctx, '#0a0e15', eye.left, projectY(FLOOR, depth), viewport.width, 1)
  }
}

function drawAisleLights(ctx: Ctx, eye: Eye, aisle: number): void {
  const center = aisleCenter(aisle)

  const ceilingBottom = projectY(HALL.top + 2, DEPTH.end)

  for (let y = HALL.top; y < ceilingBottom; y++) {
    const depth = (HALL.top + 2 - HORIZON) / (y + 0.5 - HORIZON)

    if (Math.floor(depth * 5) % 3 === 0) {
      continue
    }

    const left = Math.round(projectX(eye, center - 4, depth))

    if (left > eye.left + viewport.width || left < eye.left - 10) {
      continue
    }

    fillRect(ctx, shadeAt(LIGHT, depth), left, y, Math.max(1, Math.round(8 / depth)), 1)
  }
}

function drawDuct(ctx: Ctx, eye: Eye, depth: number): void {
  const top = Math.round(projectY(DUCT.top, depth))
  const height = Math.round(projectY(DUCT.bottom, depth)) - top

  fillRect(ctx, shadeAt(DUCT_METAL, depth), eye.left, top, viewport.width, height)
  fillRect(ctx, shadeAt(DUCT_SHINE, depth), eye.left, top + 1, viewport.width, 1)
  fillRect(ctx, shadeAt(DUCT_DARK, depth), eye.left, top + height - 1, viewport.width, 1)

  const reach = (viewport.width / 2) * depth
  const first = Math.ceil((eye.x - reach) / DUCT.pitch) * DUCT.pitch

  for (let x = first; x < eye.x + reach; x += DUCT.pitch) {
    fillRect(ctx, shadeAt(DUCT_DARK, depth), projectX(eye, x, depth), top, 1, height)
  }
}

function drawPipe(ctx: Ctx, eye: Eye, x: number, { y, shades }: Pipe): void {
  const from = { x: projectX(eye, x, DEPTH.front), y: projectY(y, DEPTH.front) }
  const to = { x: projectX(eye, x, DEPTH.end), y: projectY(y, DEPTH.end) }

  fillRect(ctx, shadeAt(shades, DEPTH.front), from.x, from.y, 3, ROW_END.top - Math.round(from.y))

  const steps = Math.ceil(Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y)))

  const near = 1 / DEPTH.front
  const far = 1 / DEPTH.end

  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const left = from.x + (to.x - from.x) * t

    if (left < eye.left - 3 || left > eye.left + viewport.width) {
      continue
    }

    const depth = 1 / (near + (far - near) * t)
    const size = Math.max(1, Math.round(3.6 / depth))

    fillRect(ctx, shadeAt(shades, depth), left, from.y + (to.y - from.y) * t, size, size)
  }
}
