import { drawGrain, drawPlanks, drawStreaks } from '#engine/materials'
import { noise, seededRandom } from '#engine/math'
import { addGlow, drawText, fillEllipse, fillRect, scaleColor } from '#engine/pixel'
import { FLOOR_Y, TILE } from '../constants'
import { ATTIC, atticDoor, atticHole } from '../level'
import { drawParcel } from './parcels'
import { drawStairTower, type Masonry } from './stairTower'
import { drawWeb } from './webs'
import { viewport } from '../viewport'

type Ctx = CanvasRenderingContext2D

const TOP = 2 * TILE
const LEFT = (ATTIC.left + 1) * TILE
const RIGHT = ATTIC.right * TILE
const BEAM_PITCH = 56
const TOWER_STONE: Masonry = { fill: '#66626a', light: '#827e84', dark: '#3e3a44' }
const CRACKS = [LEFT + 70, LEFT + 188, LEFT + 300]
export const ATTIC_LIGHTS = CRACKS

export function drawAttic(ctx: Ctx): void {
  drawPlanks(
    ctx,
    { left: LEFT, top: TOP, width: RIGHT - LEFT, height: FLOOR_Y - TOP },
    '#3a3438',
    12,
  )

  drawStreaks(ctx, { left: LEFT, top: TOP + 14, width: RIGHT - LEFT, height: 90 }, 30, 12, 0.3)
  drawInsulation(ctx)
  drawBeams(ctx)
  drawPoster(ctx, LEFT + 196, 118)
  drawBoxes(ctx, LEFT + 96, 3)
  drawBoxes(ctx, LEFT + 232, 5)
  drawHole(ctx)

  drawStairTower(
    ctx,
    { left: atticDoor.x - 24, right: RIGHT, top: TOP, bottom: atticDoor.y },
    TOWER_STONE,
  )

  drawWeb(ctx, { x: LEFT, y: TOP, side: 1, down: 1, size: 24 })
  drawWeb(ctx, { x: LEFT + 132, y: TOP + 6, side: 1, down: 1, size: 16 })
}

function drawInsulation(ctx: Ctx): void {
  for (let i = 0; i < 60; i++) {
    const x = LEFT + noise(i) * (RIGHT - LEFT - 14)
    const woolColor = i % 3 ? '#8a5a66' : '#a87080'

    fillEllipse(ctx, x + 7, TOP + 2 + noise(i + 60) * 5, 7, 3, woolColor)
  }
}

function drawBeams(ctx: Ctx): void {
  for (let x = LEFT + 20; x < RIGHT; x += BEAM_PITCH) {
    drawPost(ctx, x)

    for (let step = 0; step < 22; step++) {
      fillRect(ctx, '#4a3a2c', x + 6 + step, TOP + 28 - step, 3, 2)
    }
  }

  fillRect(ctx, '#6a5240', LEFT, TOP + 8, RIGHT - LEFT, 5)
  drawGrain(ctx, '#6a5240', LEFT, TOP + 8, RIGHT - LEFT, 5)
  fillRect(ctx, '#46362a', LEFT, TOP + 12, RIGHT - LEFT, 1)
  fillRect(ctx, '#8a6c50', LEFT, TOP + 8, RIGHT - LEFT, 1)
}

function drawPost(ctx: Ctx, x: number): void {
  for (let dx = 0; dx < 6; dx++) {
    const brightness = dx ? 1.12 - dx * 0.07 : 1.35
    const color = scaleColor('#5a4636', brightness)

    fillRect(ctx, color, x + dx, TOP, 1, FLOOR_Y - TOP)

    for (let y = TOP + 4; y < FLOOR_Y; y += 11) {
      if (dx && noise(x + dx * 9 + y) > 0.55) {
        fillRect(ctx, scaleColor(color, 0.8), x + dx, y, 1, 4 + noise(y) * 6)
      }
    }
  }

  const nailRows = [TOP + 15, TOP + 24]

  for (const y of nailRows) {
    fillRect(ctx, '#2a2422', x + 2, y, 2, 1)
  }
}

function drawPoster(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, '#c8b890', x, y, 30, 34)
  fillRect(ctx, '#8a2a2e', x + 1, y + 1, 28, 9)
  drawText(ctx, 'HEAVY', x + 5, y + 3, '#f2ead8')

  const reels = [9, 21]

  for (const side of reels) {
    fillEllipse(ctx, x + side, y + 20, 5, 5, '#a8242e')
    fillRect(ctx, '#f2ead8', x + side - 3, y + 26, 7, 3)
  }
}

function drawBoxes(ctx: Ctx, x: number, count: number): void {
  const random = seededRandom(count)

  for (let i = 0; i < count; i++) {
    const tilt = i ? (random() - 0.5) * 0.09 : 0

    drawParcel(
      ctx,
      {
        x: x + i * 2 - (i % 2) * 3,
        bottom: FLOOR_Y - 13 * i,
        width: 26 - i * 2,
        height: 13,
        tilt,
        area: 'attic',
        label: { lines: ['DEPS'], isStamp: true },
      },
      random,
    )
  }
}

function drawHole(ctx: Ctx): void {
  fillRect(ctx, '#7a6048', atticHole.x - 11, FLOOR_Y - 3, 22, 3)
  fillRect(ctx, '#020304', atticHole.x - 9, FLOOR_Y - 2, 18, 2)

  const ropeSides = [-4, 3]

  for (const side of ropeSides) {
    fillRect(ctx, '#b89a6a', atticHole.x + side, FLOOR_Y - 16, 1, 16)
  }

  for (let y = FLOOR_Y - 14; y < FLOOR_Y; y += 5) {
    fillRect(ctx, '#8a6a44', atticHole.x - 4, y, 8, 1)
  }
}

export function drawAtticLife(ctx: Ctx, clock: number, viewX: number): void {
  if (viewX + viewport.width < LEFT || viewX > RIGHT) {
    return
  }

  for (const [i, x] of CRACKS.entries()) {
    for (let step = 0; step < 70; step++) {
      ctx.globalAlpha = 0.13 * (1 - step / 70)
      fillRect(ctx, '#ffb088', x + step * 0.5, TOP + step, 5 + step * 0.15, 1)
    }

    ctx.globalAlpha = 1
    fillRect(ctx, '#ffb088', x, TOP, 5, 1)
    addGlow(ctx, 'rgba(255,140,100,.3)', x + 2, TOP, 14, 0.8)

    const drift = (clock * 0.12 + i * 0.3) % 1

    fillRect(ctx, 'rgba(255,210,180,.6)', x + 8 + drift * 30, TOP + 10 + drift * 50, 1, 1)
  }
}
