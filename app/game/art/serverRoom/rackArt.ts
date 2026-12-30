import { seededRandom } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { createCanvas } from '../backdrop'
import { DEPTH, FLOOR, FOCAL, ROW } from './view'

type Ctx = CanvasRenderingContext2D

export type RackFace = 'intake' | 'exhaust'

export const FACE_FRAMES = 4

export const FACE = {
  width: Math.round((DEPTH.end - DEPTH.front) * FOCAL),
  height: FLOOR - ROW.top,
}

const RACK_WIDTH = 24
const SLED = { top: 6, pitch: 9, height: 8 }
const SHRINKS = 6

const BLADES = [
  [
    [0, -1],
    [0, 1],
  ],
  [
    [1, -1],
    [-1, 1],
  ],
  [
    [-1, 0],
    [1, 0],
  ],
  [
    [-1, -1],
    [1, 1],
  ],
] as const

const INTAKE_LEDS = ['#7ab4c0', '#5a94a4', '#5a94a4', '#a8d4dc']
const EXHAUST_LEDS = ['#a8702c', '#7a4a20', '#a8702c']
const HAZE: Record<RackFace, string> = { intake: '62,92,106', exhaust: '5,6,8' }

export function bakeFace(face: RackFace): HTMLCanvasElement[][] {
  return Array.from({ length: FACE_FRAMES }, (_, frame) => bakeShrinks(bakeFrame(face, frame)))
}

function bakeShrinks(full: HTMLCanvasElement): HTMLCanvasElement[] {
  const shrinks = [full]
  let last = full

  for (let i = 1; i < SHRINKS; i++) {
    const [canvas, ctx] = createCanvas(Math.ceil(last.width / 2), last.height)

    ctx.drawImage(last, 0, 0, canvas.width, canvas.height)
    shrinks.push(canvas)
    last = canvas
  }

  return shrinks
}

function bakeFrame(face: RackFace, frame: number): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(FACE.width, FACE.height)
  const seed = face === 'intake' ? 71 : 83
  const random = seededRandom(seed)

  for (let x = 0; x < FACE.width; x += RACK_WIDTH) {
    if (face === 'intake') {
      drawIntake(ctx, x, frame, random)
    } else {
      drawExhaust(ctx, x, frame, random)
    }
  }

  const fade = ctx.createLinearGradient(0, 0, FACE.width, 0)

  fade.addColorStop(0, `rgba(${HAZE[face]},0)`)
  fade.addColorStop(1, `rgba(${HAZE[face]},.8)`)
  ctx.fillStyle = fade
  ctx.fillRect(0, 0, FACE.width, FACE.height)

  return canvas
}

function drawCabinet(ctx: Ctx, x: number, body: string, inside: string): void {
  fillRect(ctx, body, x, 0, RACK_WIDTH, FACE.height)
  fillRect(ctx, inside, x + 2, 4, RACK_WIDTH - 4, FACE.height - 7)
  fillRect(ctx, '#26303a', x, 0, RACK_WIDTH, 1)
  fillRect(ctx, '#05070a', x, 0, 1, FACE.height)
}

const isOn = (steady: number, phase: number, frame: number) =>
  steady < 0.7 || (Math.floor(phase * FACE_FRAMES) + frame) % FACE_FRAMES < 2

function drawIntake(ctx: Ctx, x: number, frame: number, random: () => number): void {
  drawCabinet(ctx, x, '#10151b', '#040608')

  for (let y = SLED.top; y + SLED.height < FACE.height; y += SLED.pitch) {
    fillRect(ctx, '#0a0e13', x + 3, y, RACK_WIDTH - 6, SLED.height - 1)
    fillRect(ctx, '#18202a', x + 3, y, RACK_WIDTH - 6, 1)

    const turn = Math.floor(random() * BLADES.length)

    drawFan(ctx, x + 7, y + 4, turn + frame)
    drawFan(ctx, x + 13, y + 4, turn + frame + 1)

    const color = INTAKE_LEDS[Math.floor(random() * INTAKE_LEDS.length)] ?? '#3aff8a'

    if (isOn(random(), random(), frame)) {
      fillRect(ctx, color, x + 18, y + 2, 2, 4)
    }
  }
}

function drawFan(ctx: Ctx, x: number, y: number, turn: number): void {
  fillRect(ctx, '#05070a', x - 2, y - 2, 5, 5)
  fillRect(ctx, '#263039', x, y, 1, 1)

  for (const [dx, dy] of BLADES[turn % BLADES.length] ?? []) {
    fillRect(ctx, '#1e2831', x + dx, y + dy, 1, 1)
  }
}

function drawExhaust(ctx: Ctx, x: number, frame: number, random: () => number): void {
  drawCabinet(ctx, x, '#0e1013', '#060708')

  for (let y = 6; y < FACE.height - 6; y += 3) {
    fillRect(ctx, '#0d0f12', x + 3, y, RACK_WIDTH - 6, 1)
  }

  fillRect(ctx, '#141c24', x + 5, 4, 1, FACE.height - 14)
  fillRect(ctx, '#101820', x + 7, 4, 1, FACE.height - 24)
  fillRect(ctx, '#1e1618', x + 16, 8, 2, FACE.height - 8)

  for (let y = 10; y < FACE.height - 8; y += 9) {
    const color = EXHAUST_LEDS[Math.floor(random() * EXHAUST_LEDS.length)] ?? '#ffb84a'

    if (random() < 0.3 && isOn(random(), random(), frame)) {
      fillRect(ctx, color, x + 11, y, 2, 2)
    }
  }
}
