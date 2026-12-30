import { clamp } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { MAX_VIEW_WIDTH, VIEW_WIDTH } from '../../constants'
import { bakeShell, bakeWallFans, drawCooling } from './cooling'
import { bakeFace, FACE, FACE_FRAMES, type RackFace } from './rackArt'
import { bakeMist, bakeShade, bakeShaft, drawBacklight, drawBloom, drawShafts } from './lightShafts'
import { bakeCoolers, bakeRowSign, ROW_END } from './rowEnds'
import { drawStation } from './station'
import { bakeTechnicians, type TechnicianArt } from './technicianArt'
import { drawTechnicians } from './technicians'
import {
  aisleAt,
  castToRacks,
  DEPTH,
  type Eye,
  eyeAt,
  FLOOR,
  FOCAL,
  HALL,
  isCold,
  projectX,
  projectY,
  ROW,
  rowLeft,
} from './view'
import { viewport } from '../../viewport'

type Ctx = CanvasRenderingContext2D

export interface ServerDepth {
  shell: HTMLCanvasElement
  wallFans: HTMLCanvasElement[]
  faces: Record<RackFace, HTMLCanvasElement[][]>
  coolers: HTMLCanvasElement[]
  signs: HTMLCanvasElement[]
  technicians: TechnicianArt
  shaft: HTMLCanvasElement
  shade: HTMLCanvasElement
  mist: HTMLCanvasElement
  walls: Float32Array
}

const FAN_RATE = 9
const BLINK_RATE = 3
const SIGNS = 10

export function bakeServerDepth(): ServerDepth {
  return {
    shell: bakeShell(),
    wallFans: bakeWallFans(),
    faces: { intake: bakeFace('intake'), exhaust: bakeFace('exhaust') },
    coolers: bakeCoolers(),
    signs: Array.from({ length: SIGNS }, (_, row) => bakeRowSign(row)),
    technicians: bakeTechnicians(),
    shaft: bakeShaft(),
    shade: bakeShade(VIEW_WIDTH),
    mist: bakeMist(),
    walls: new Float32Array(MAX_VIEW_WIDTH),
  }
}

export function drawServerDepth(ctx: Ctx, art: ServerDepth, viewX: number, clock: number): void {
  if (viewX + viewport.width < HALL.left || viewX > HALL.right) {
    return
  }

  const eye = eyeAt(viewX)

  ctx.save()
  ctx.beginPath()
  ctx.rect(HALL.left, HALL.top, HALL.right - HALL.left, HALL.bottom - HALL.top)
  ctx.clip()
  ctx.drawImage(art.shell, viewX, HALL.top, viewport.width, HALL.bottom - HALL.top)
  drawBacklight(ctx, eye)
  drawCooling(ctx, eye, art.wallFans[Math.floor(clock * FAN_RATE * 0.6) % art.wallFans.length])
  drawRacks(ctx, art, eye, clock)
  drawRowEnds(ctx, art, eye, clock)
  ctx.drawImage(art.shade, viewX, HALL.top, viewport.width, art.shade.height)
  drawBloom(ctx, eye)
  drawShafts(ctx, art.shaft, eye, art.walls, clock)
  drawTechnicians(ctx, art.technicians, eye, art.walls, clock)
  drawStation(ctx, art.technicians, eye, art.walls, clock)
  ctx.drawImage(art.mist, viewX, HALL.bottom - art.mist.height, viewport.width, art.mist.height)
  ctx.restore()
}

function drawRacks(ctx: Ctx, art: ServerDepth, eye: Eye, clock: number): void {
  for (let i = 0; i < viewport.width; i++) {
    const { depth, aisle } = castToRacks(eye, eye.left + i)

    art.walls[i] = depth

    if (depth === DEPTH.wall) {
      continue
    }

    const top = Math.round(projectY(ROW.top, depth))
    const height = Math.round(projectY(FLOOR, depth)) - top

    if (depth === DEPTH.front) {
      fillRect(ctx, '#0a0e12', eye.left + i, top, 1, height)

      continue
    }

    const frame = Math.floor(clock * BLINK_RATE + aisle) % FACE_FRAMES
    const faceName = isCold(aisle) ? 'intake' : 'exhaust'
    const shrinks = art.faces[faceName][frame] ?? []
    const texels = (FOCAL * depth) / Math.abs(eye.left + i + 0.5 - eye.x)
    const level = clamp(Math.round(Math.log2(texels)), 0, shrinks.length - 1)
    const face = shrinks[level]

    if (!face) {
      continue
    }

    const along = Math.min(face.width - 1, Math.floor(((depth - DEPTH.front) * FOCAL) / 2 ** level))

    ctx.drawImage(face, along, 0, 1, FACE.height, eye.left + i, top, 1, height)
  }
}

function drawRowEnds(ctx: Ctx, art: ServerDepth, eye: Eye, clock: number): void {
  const reach = (viewport.width / 2) * DEPTH.front
  const first = aisleAt(eye.x - reach)
  const last = aisleAt(eye.x + reach)

  for (let row = first; row <= last; row++) {
    const fanFrame = Math.floor(clock * FAN_RATE + row) % art.coolers.length
    const hasSign = row % 2 !== 0
    const image = hasSign ? art.signs[row % SIGNS] : art.coolers[fanFrame]

    if (image) {
      const left = Math.round(projectX(eye, rowLeft(row), DEPTH.front))

      ctx.drawImage(image, left, ROW_END.top)
    }
  }
}
