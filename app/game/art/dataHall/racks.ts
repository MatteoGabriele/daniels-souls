import { seededRandom } from '#engine/math'
import { addGlow, fillRect } from '#engine/pixel'
import { createCanvas } from '../backdrop'
import { DEPTH, floorAt, HALL, type HallScene, isInView, isPowered, projectX } from './view'

type Ctx = CanvasRenderingContext2D

interface Led {
  x: number
  y: number
  color: string
  rate: number
  phase: number
}

interface Rack {
  x: number
  leds: Led[]
}

export interface RackRow {
  depth: number
  width: number
  height: number
  image: HTMLCanvasElement
  racks: Rack[]
}

interface RowShape {
  depth: number
  height: number
  group: number
  aisle: number
  ledShare: number
  seed: number
  body: string
  slot: string
  rim: string
}

const RACK_WIDTH = 18
const MARGIN = 260
const LED_COLORS = ['#3aff8a', '#3aff8a', '#5ab0ff', '#ffb84a']
const FAR_LED_COLORS = ['#1f8a5a', '#2a6a9a']

const NEAR: RowShape = {
  depth: DEPTH.racks,
  height: 70,
  group: 3,
  aisle: 62,
  ledShare: 0.55,
  seed: 41,
  body: '#0a0e16',
  slot: '#141b27',
  rim: '#2c3a4c',
}

const FAR: RowShape = {
  depth: DEPTH.farRacks,
  height: 60,
  group: 4,
  aisle: 40,
  ledShare: 0.5,
  seed: 77,
  body: '#0c1520',
  slot: '#111d2a',
  rim: '#22384a',
}

export const bakeRackRows = () => ({
  near: bakeRow(NEAR, LED_COLORS),
  far: bakeRow(FAR, FAR_LED_COLORS),
})

function bakeRow(shape: RowShape, colors: string[]): RackRow {
  const width = Math.round(RACK_WIDTH / shape.depth)
  const height = Math.round(shape.height / shape.depth)
  const random = seededRandom(shape.seed)
  const racks: Rack[] = []

  let x = HALL.left - MARGIN

  while (x < HALL.right + MARGIN) {
    racks.push({ x, leds: createLeds(width, height, shape.ledShare, colors, random) })

    const isEndOfGroup = racks.length % shape.group === 0
    const aisle = isEndOfGroup ? shape.aisle : 0

    x += RACK_WIDTH + 1 + aisle
  }

  return { depth: shape.depth, width, height, image: bakeRack(shape, width, height), racks }
}

function createLeds(
  width: number,
  height: number,
  share: number,
  colors: string[],
  random: () => number,
): Led[] {
  const leds: Led[] = []

  for (let y = 4; y < height - 3; y += 4) {
    const ledColumns = width > 9 ? [2, 4] : [2]

    for (const x of ledColumns) {
      if (random() > share) {
        continue
      }

      leds.push({
        x,
        y,
        color: colors[Math.floor(random() * colors.length)] ?? '#3aff8a',
        rate: 1 + random() * 6,
        phase: random() * 4,
      })
    }
  }

  return leds
}

function bakeRack({ body, slot, rim }: RowShape, width: number, height: number): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(width, height)

  fillRect(ctx, body, 0, 0, width, height)
  fillRect(ctx, rim, 0, 0, width, 1)
  fillRect(ctx, rim, 0, 0, 1, height)

  for (let y = 3; y < height - 2; y += 4) {
    fillRect(ctx, slot, 2, y, width - 3, 3)
  }

  return canvas
}

export function drawRackRow(ctx: Ctx, row: RackRow, scene: HallScene): void {
  const top = floorAt(row.depth) - row.height

  for (const rack of row.racks) {
    const left = projectX(scene.eye, rack.x, row.depth)

    if (!isInView(scene.eye, left)) {
      continue
    }

    ctx.drawImage(row.image, left, top)

    if (!isPowered(scene, rack.x)) {
      continue
    }

    for (const led of rack.leds) {
      if (Math.floor(scene.clock * led.rate + led.phase) % 4 === 0) {
        continue
      }

      fillRect(ctx, led.color, left + led.x, top + led.y, 1, 1)
    }
  }
}

const BEACON_EVERY = 6

export function drawBeacons(ctx: Ctx, row: RackRow, scene: HallScene): void {
  if (!scene.alarm) {
    return
  }

  const top = floorAt(row.depth) - row.height

  row.racks.forEach((rack, i) => {
    if (i % BEACON_EVERY !== 1) {
      return
    }

    const x = projectX(scene.eye, rack.x + RACK_WIDTH / 2, row.depth)

    if (!isInView(scene.eye, x)) {
      return
    }

    const level = Math.max(0, Math.sin(scene.clock * 6 + i))
    const lampColor = level > 0.4 ? '#ff5a48' : '#5a1a18'

    fillRect(ctx, lampColor, x - 1, top - 3, 3, 3)

    if (level > 0) {
      addGlow(ctx, 'rgba(255,60,44,.45)', x, top - 2, 30, level * 0.7)
    }
  })
}
