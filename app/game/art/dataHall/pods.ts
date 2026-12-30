import { addGlow, drawSprite, fillRect, type Palette, type SpriteRows } from '#engine/pixel'
import { createCanvas } from '../backdrop'
import { DEPTH, HALL, type HallScene, isInView, isPowered, machineClock, projectX } from './view'

type Ctx = CanvasRenderingContext2D

export interface PodArt {
  empty: HTMLCanvasElement
  full: HTMLCanvasElement
}

const RAIL_Y = 40
const POD = { width: 12, height: 24, top: RAIL_Y + 6 }
const GAP = 92
const SPEED = 22
const MARGIN = 260
const RAIL = { left: HALL.left - MARGIN, right: HALL.right + MARGIN }
const PRINTER_X = HALL.left + 218
const PRINTER = { half: 11, bottom: POD.top + POD.height + 4 }
const FLASH_RANGE = 22

const AGENT: SpriteRows = [
  '..hhh...',
  '..hsss..',
  '..ggg...',
  '..sss...',
  '.jjwjj..',
  'jjjtjjj.',
  'jjjtjjj.',
  'jjjjjjj.',
  's.jjj.s.',
  '..ppp...',
  '..p.p...',
  '..p.p...',
  '..p.p...',
  '..b.b...',
]

const COLORS: Palette = {
  h: '#070a10',
  s: '#6a625c',
  g: '#05070a',
  j: '#1c2836',
  w: '#8aa0a8',
  t: '#3a8a6a',
  p: '#141d28',
  b: '#05070a',
}

export function bakePods(): PodArt {
  return { empty: bakePod(false), full: bakePod(true) }
}

function bakePod(full: boolean): HTMLCanvasElement {
  const { width, height } = POD
  const [canvas, ctx] = createCanvas(width, height)

  fillRect(ctx, '#2c4254', 1, 0, width - 2, height)
  fillRect(ctx, '#2c4254', 0, 2, width, height - 4)

  const glassColor = full ? '#14403c' : '#0e1e2a'

  fillRect(ctx, glassColor, 1, 3, width - 2, height - 6)

  if (full) {
    drawSprite(ctx, AGENT, COLORS, 2, 6)
  }

  fillRect(ctx, '#4a7084', 1, 3, 1, height - 7)
  fillRect(ctx, '#587c90', 1, 0, width - 2, 1)

  return canvas
}

export function drawPods(ctx: Ctx, art: PodArt, scene: HallScene): void {
  const { eye } = scene
  const clock = machineClock(scene)
  const powered = isPowered(scene, HALL.left)
  const travel = clock * SPEED

  drawRail(ctx, eye)

  const start = RAIL.left + travel
  const firstPod = Math.floor(-travel / GAP)
  const lastPod = Math.ceil((RAIL.right - start) / GAP) - 1

  for (let i = firstPod; i <= lastPod; i++) {
    const worldX = RAIL.left + i * GAP + travel

    if (worldX < RAIL.left) {
      continue
    }

    const x = projectX(eye, worldX, DEPTH.pods)

    if (isInView(eye, x)) {
      drawPod(ctx, art, x, worldX, clock, powered)
    }
  }

  drawPrinter(
    ctx,
    projectX(eye, PRINTER_X, DEPTH.pods),
    distanceToPod(PRINTER_X, travel),
    scene,
    powered,
  )
}

function drawRail(ctx: Ctx, eye: number): void {
  const left = projectX(eye, RAIL.left, DEPTH.pods)
  const right = projectX(eye, RAIL.right, DEPTH.pods)

  fillRect(ctx, '#0a121c', left, RAIL_Y, right - left, 3)
  fillRect(ctx, '#36506a', left, RAIL_Y, right - left, 1)

  for (let x = RAIL.left; x < RAIL.right; x += 120) {
    fillRect(ctx, '#0a121c', projectX(eye, x, DEPTH.pods), HALL.top, 2, RAIL_Y - HALL.top)
  }
}

function drawPod(
  ctx: Ctx,
  art: PodArt,
  x: number,
  worldX: number,
  clock: number,
  powered: boolean,
): void {
  const left = x - POD.width / 2

  fillRect(ctx, '#36506a', x - 1, RAIL_Y + 2, 2, POD.top - RAIL_Y - 2)

  const full = worldX >= PRINTER_X

  const podArt = full ? art.full : art.empty

  ctx.drawImage(podArt, left, POD.top)

  if (!powered) {
    return
  }

  if (full) {
    addGlow(ctx, 'rgba(60,230,150,.22)', x, POD.top + 12, 18, 0.7)
  } else {
    for (let i = 0; i < 3; i++) {
      const speed = 9 + i * 3
      const fall = (clock * speed + i * 7) % 15

      fillRect(ctx, '#2a9a6a', left + 3 + i * 3, POD.top + 4 + fall, 1, 2)
    }
  }
}

function distanceToPod(worldX: number, travel: number): number {
  const offset = (((worldX - RAIL.left - travel) % GAP) + GAP) % GAP

  return Math.min(offset, GAP - offset)
}

function drawPrinter(
  ctx: Ctx,
  x: number,
  distance: number,
  scene: HallScene,
  powered: boolean,
): void {
  if (!isInView(scene.eye, x)) {
    return
  }

  const { half, bottom } = PRINTER
  const top = RAIL_Y - 4

  const sides = [-half, half - 3]

  for (const side of sides) {
    fillRect(ctx, '#1a2a3a', x + side, top, 4, bottom - top)
    fillRect(ctx, '#4a6a80', x + side, top, 1, bottom - top)
  }

  fillRect(ctx, '#1a2a3a', x - half, HALL.top, half * 2 + 1, top + 4 - HALL.top)
  fillRect(ctx, '#1a2a3a', x - half, bottom, half * 2 + 1, 3)

  const busy = powered && distance < FLASH_RANGE

  const lampColor = busy ? '#8affc0' : '#1a4a3a'

  fillRect(ctx, lampColor, x - 2, top - 1, 5, 1)

  if (!busy) {
    return
  }

  const scan = POD.top + Math.abs(((scene.clock * 1.4) % 2) - 1) * POD.height

  fillRect(ctx, '#b8ffd8', x - half + 4, scan, half * 2 - 7, 1)
  addGlow(ctx, 'rgba(80,255,170,.5)', x, POD.top + 12, 30, 1 - distance / FLASH_RANGE)
}
