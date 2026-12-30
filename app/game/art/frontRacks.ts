import { noise } from '#engine/math'
import { addGlow, fillEllipse, fillRect } from '#engine/pixel'
import { TILE } from '../constants'
import { rackHatch } from '../level'

type Ctx = CanvasRenderingContext2D

const FLOOR = 10 * TILE
const TOP = 101

const RACKS = [
  { x: 3012, seed: 3 },
  { x: 3035, seed: 11 },
]

const WIDTH = 20
const SIDE = 3
const LEDS = ['#7ae0f0', '#6affa0', '#ffb040', '#7ae0f0']

const RING_COLORS = ['#1c222c', '#10141c', '#05070a']

export function drawFrontRacks(ctx: Ctx, clock: number, open: number | null): void {
  for (const [i, rack] of RACKS.entries()) {
    drawRack(ctx, rack.x, rack.seed, clock, i === 1)
  }

  drawHatch(ctx, open, clock)
}

function drawRack(ctx: Ctx, x: number, seed: number, clock: number, hatch: boolean): void {
  fillEllipse(ctx, x + WIDTH / 2, FLOOR + 1, 12, 1, 'rgba(0,0,0,.6)')

  for (let i = 0; i < SIDE; i++) {
    const sideColor = i ? '#161a22' : '#2c323e'

    fillRect(ctx, sideColor, x - SIDE + i, TOP + 3 - i, 1, FLOOR - TOP - 3 + i)
  }

  fillRect(ctx, '#444e5e', x, TOP, WIDTH, FLOOR - TOP)
  fillRect(ctx, '#7a8698', x, TOP, WIDTH, 1)
  fillRect(ctx, '#525c6c', x - 3, TOP - 2, WIDTH + 1, 2)
  fillRect(ctx, '#0a0d13', x + 2, TOP + 3, WIDTH - 4, FLOOR - TOP - 6)

  const rails = [x + 3, x + WIDTH - 4]

  for (const rail of rails) {
    for (let y = TOP + 4; y < FLOOR - 5; y += 2) {
      fillRect(ctx, '#6a7484', rail, y, 1, 1)
    }
  }

  let last: number

  if (hatch) {
    last = FLOOR - rackHatch.height - 8
  } else {
    last = FLOOR - 9
  }

  for (let y = TOP + 5, unit = 0; y <= last; y += 6, unit++) {
    drawUnit(ctx, x + 4, y, seed + unit, clock)
  }

  const feet = [x + 2, x + WIDTH - 5]

  for (const foot of feet) {
    fillRect(ctx, '#0a0c10', foot, FLOOR - 1, 3, 1)
  }
}

function drawUnit(ctx: Ctx, x: number, y: number, seed: number, clock: number): void {
  const width = WIDTH - 8
  const kind = Math.floor(noise(seed * 3.7) * 3)

  fillRect(ctx, '#2a3240', x, y, width, 5)
  fillRect(ctx, '#465266', x, y, width, 1)

  if (kind === 0) {
    for (let bay = 0; bay < 3; bay++) {
      fillRect(ctx, '#12161e', x + 1 + bay * 3, y + 2, 2, 2)
      fillRect(ctx, '#5c687c', x + 1 + bay * 3, y + 2, 2, 1)
    }
  }

  if (kind === 1) {
    for (let hole = 0; hole < 4; hole++) {
      fillRect(ctx, '#0a0d13', x + 1 + hole * 2, y + 2 + (hole % 2), 1, 1)
    }
  }

  if (kind === 2) {
    for (let port = 0; port < 4; port++) {
      fillRect(ctx, '#0a0d13', x + 1 + port * 2, y + 2, 1, 2)

      if (port % 2) {
        const cableColor = port % 4 === 1 ? '#3a7ae0' : '#e0a030'

        fillRect(ctx, cableColor, x + 1 + port * 2, y + 3, 1, 3)
      }
    }
  }

  for (let led = 0; led < 2; led++) {
    if (Math.floor(clock * (2 + noise(seed + led) * 6) + seed) % 3 === 0) {
      continue
    }

    fillRect(
      ctx,
      LEDS[(seed + led) % LEDS.length] ?? '#7ae0f0',
      x + width - 3 + led * 2,
      y + 2,
      1,
      1,
    )
  }
}

function drawHatch(ctx: Ctx, open: number | null, clock: number): void {
  const { width, height } = rackHatch
  const x = rackHatch.x - width / 2
  const top = FLOOR - height - 1

  fillRect(ctx, '#7a8698', x - 1, top - 1, width + 2, height + 1)
  fillRect(ctx, '#020304', x, top, width, height)

  if (open === null) {
    fillRect(ctx, '#465062', x, top, width, height)

    for (let y = top + 3; y < FLOOR - 3; y += 3) {
      fillRect(ctx, '#0a0d13', x + 3, y, width - 6, 1)
    }

    const screwColumns = [1, width - 2]

    for (const dx of screwColumns) {
      const screwRows = [1, height - 2]

      for (const dy of screwRows) {
        fillRect(ctx, '#a0acbc', x + dx, top + dy, 1, 1)
      }
    }

    return
  }

  for (let ring = 0; ring < 3; ring++) {
    fillRect(
      ctx,
      RING_COLORS[ring] ?? '#05070a',
      x + 1 + ring * 2,
      top + 1 + ring * 2,
      width - 2 - ring * 4,
      height - 1 - ring * 2,
    )
  }

  addGlow(
    ctx,
    'rgba(100,230,200,.4)',
    x + width / 2,
    FLOOR - 6,
    14,
    0.5 + Math.sin(clock * 2) * 0.05,
  )

  const slide = Math.min(1, open / 0.35)
  const left = x - 20 * slide
  const tall = Math.max(2, Math.round(height * (1 - slide)))

  fillRect(ctx, '#7a8698', left, FLOOR - tall + 1, width, 1)
  fillRect(ctx, '#465062', left + 1, FLOOR - tall + 2, width, Math.max(1, tall - 1))
}
