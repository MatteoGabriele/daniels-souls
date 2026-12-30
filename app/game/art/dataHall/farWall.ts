import { noise, seededRandom } from '#engine/math'
import { addGlow, fillEllipse, fillRect, mixColor } from '#engine/pixel'
import { MAX_VIEW_WIDTH, VIEW_WIDTH } from '../../constants'
import { createCanvas } from '../backdrop'
import {
  DEPTH,
  floorAt,
  HALL,
  type HallScene,
  HORIZON,
  isInView,
  isPowered,
  machineClock,
  projectX,
} from './view'
import { viewport } from '../../viewport'

type Ctx = CanvasRenderingContext2D

const MARGIN = 60
const LEFT = HALL.left - VIEW_WIDTH

const WIDTH =
  Math.round((HALL.right - LEFT + MAX_VIEW_WIDTH) / DEPTH.wall) + MAX_VIEW_WIDTH + MARGIN

const HEIGHT = HALL.bottom - HALL.top
const FLOOR = floorAt(DEPTH.wall)
const CELL = { width: 5, height: 6 }
const RIB_GAP = 40

const COLOR = {
  high: '#070b15',
  low: '#152638',
  rib: '#0a111d',
  floorFar: '#2a4c62',
  floorNear: '#080c14',
}

const FAN_OFFSETS = [8, 418, 828]
const FANS = FAN_OFFSETS.map((x) => HALL.left + x)
const FAN = { y: 50, radius: 13, blades: 5, speed: 1.6 }
const TWINKLES = 36
const LANE_GAP = 96

export function bakeFarWall(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(WIDTH, HEIGHT)
  const random = seededRandom(29)

  for (let y = HALL.top; y < FLOOR; y++) {
    fillRect(
      ctx,
      mixColor(COLOR.high, COLOR.low, (y - HALL.top) / (FLOOR - HALL.top)),
      0,
      y - HALL.top,
      WIDTH,
      1,
    )
  }

  for (let y = 4; y < FLOOR - HALL.top - 4; y += CELL.height) {
    for (let x = 0; x < WIDTH; x += CELL.width) {
      if (random() < 0.25) {
        continue
      }

      fillRect(ctx, '#0b1521', x + 1, y, 3, 4)

      if (random() < 0.4) {
        const lightColor = random() < 0.8 ? '#1d4a48' : '#24507a'

        fillRect(ctx, lightColor, x + 2, y + 1, 1, 2)
      }
    }
  }

  for (let x = 0; x < WIDTH; x += RIB_GAP) {
    fillRect(ctx, COLOR.rib, x, 0, 5, FLOOR - HALL.top)
    fillRect(ctx, '#1c3042', x, 0, 1, FLOOR - HALL.top)
  }

  for (let y = FLOOR; y < HALL.bottom; y++) {
    fillRect(
      ctx,
      mixColor(COLOR.floorFar, COLOR.floorNear, (y - FLOOR) / (HALL.bottom - FLOOR)),
      0,
      y - HALL.top,
      WIDTH,
      1,
    )
  }

  return canvas
}

export function drawFarWall(ctx: Ctx, wall: HTMLCanvasElement, scene: HallScene): void {
  const left =
    projectX(scene.eye, LEFT, DEPTH.wall) - Math.round((viewport.width / 2) * (1 - 1 / DEPTH.wall))

  ctx.drawImage(wall, left, HALL.top)

  if (isPowered(scene, HALL.left)) {
    drawTwinkles(ctx, left, scene)
  }

  for (const x of FANS) {
    drawFan(ctx, x, scene)
  }

  drawFloorLanes(ctx, scene)
}

function drawTwinkles(ctx: Ctx, left: number, { clock }: HallScene): void {
  const rows = Math.floor((FLOOR - HALL.top - 12) / CELL.height)

  for (let i = 0; i < TWINKLES; i++) {
    const age = clock * 0.5 + i * 0.37
    const seed = i * 17 + Math.floor(age)
    const col = Math.floor((noise(seed) * WIDTH) / CELL.width)
    const row = Math.floor(noise(seed + 0.5) * rows)

    ctx.globalAlpha = Math.sin((age % 1) * Math.PI)
    fillRect(ctx, '#4ad8a0', left + col * CELL.width + 2, HALL.top + 5 + row * CELL.height, 1, 2)
  }

  ctx.globalAlpha = 1
}

function drawFan(ctx: Ctx, worldX: number, scene: HallScene): void {
  const x = projectX(scene.eye, worldX, DEPTH.wall)

  if (!isInView(scene.eye, x)) {
    return
  }

  fillEllipse(ctx, x, FAN.y, FAN.radius + 2, FAN.radius + 2, '#1e3346')
  fillEllipse(ctx, x, FAN.y, FAN.radius, FAN.radius, '#2c5468')

  const turn = machineClock(scene) * FAN.speed

  for (let blade = 0; blade < FAN.blades; blade++) {
    for (let r = 2; r < FAN.radius; r++) {
      const angle = turn + (blade / FAN.blades) * Math.PI * 2 + r * 0.05

      const bladeX = x + Math.cos(angle) * r
      const bladeY = FAN.y + Math.sin(angle) * r

      fillRect(ctx, '#0a121c', bladeX - 1, bladeY - 1, 3, 3)
    }
  }

  fillEllipse(ctx, x, FAN.y, 3, 3, '#0a121c')
  addGlow(ctx, 'rgba(90,190,220,.22)', x, FAN.y, 26, 0.6)
}

function drawFloorLanes(ctx: Ctx, { eye }: HallScene): void {
  ctx.fillStyle = 'rgba(90,170,200,.13)'

  const first = Math.ceil((eye - (viewport.width / 2) * DEPTH.wall) / LANE_GAP) * LANE_GAP

  for (let x = first; x < eye + (viewport.width / 2) * DEPTH.wall; x += LANE_GAP) {
    for (let y = FLOOR; y < HALL.bottom; y++) {
      const share = (y - HORIZON) / (HALL.bottom - HORIZON)

      ctx.fillRect(Math.round(eye + (x - eye) * share), y, 1, 1)
    }
  }
}
