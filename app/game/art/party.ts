import { addGlow, fillEllipse, fillRect } from '#engine/pixel'
import { boomboxSpot, denVent } from '../level'
import { createCanvas } from './backdrop'
import { drawMirrorBall } from './mirrorBall'
import { drawTikiBar } from './partyBar'
import { drawBanner } from './partyBanner'
import { drawFloorParty, drawLanterns, drawPalm, drawWallParty } from './partyDecor'
import { drawOfficeFloor, drawOfficeWall, MONITOR } from './partyOffice'
import { BULB_COLORS, BULBS, lightAt } from './partyLight'
import { drawSpinner } from './spinner'

type Ctx = CanvasRenderingContext2D

const LEFT = denVent.x + 44
const WIDTH = 316
const HEIGHT = 172
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const SHADES = 16
const PARTY_BEAT = 60 / 108
const TINT = [1, 0.92, 0.86]

let baked: HTMLCanvasElement | null = null

function bake(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(WIDTH, HEIGHT)

  ctx.translate(-LEFT, 0)
  drawOfficeWall(ctx)
  drawWallParty(ctx)
  drawBanner(ctx)
  drawLanterns(ctx)
  drawPalm(ctx, denVent.x + 90, 30)
  drawPalm(ctx, denVent.x + 256, 38)
  drawTikiBar(ctx)
  drawOfficeFloor(ctx)
  drawFloorParty(ctx)
  shade(ctx)

  return canvas
}

function shade(ctx: Ctx): void {
  const image = ctx.getImageData(0, 0, WIDTH, HEIGHT)

  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const at = (y * WIDTH + x) * 4

      if (!image.data[at + 3]) {
        continue
      }

      const dither = (BAYER[(y & 3) * 4 + (x & 3)] ?? 0) / 16 - 0.5
      const light = Math.round(lightAt(x + LEFT, y) * SHADES + dither) / SHADES

      TINT.forEach((tint, i) => {
        image.data[at + i] = (image.data[at + i] ?? 0) * light * tint + 8 * (1 - light)
      })
    }
  }

  ctx.putImageData(image, 0, 0)
}

export function drawParty(ctx: Ctx, clock: number): void {
  baked ??= bake()
  ctx.drawImage(baked, LEFT, 0)
  drawMirrorBall(ctx, clock)
  drawInstall(ctx, clock)
  drawBoomboxLife(ctx, clock)

  BULBS.forEach((bulb, i) => {
    const isFlickering = i === 1 && Math.sin(clock * 1.7) > 0.96
    const power = isFlickering ? 0.4 : 0.85

    fillRect(ctx, BULB_COLORS[i] ?? '#ffe6b0', bulb.x - 1, bulb.y - 1, 2, 3)
    addGlow(ctx, 'rgba(255,180,100,.4)', bulb.x, bulb.y, 22, power)
  })
}

function drawBoomboxLife(ctx: Ctx, clock: number): void {
  const { x, y } = boomboxSpot
  const beat = (clock / PARTY_BEAT) % 1

  const speakerOffsets = [-4, 4]

  for (const dx of speakerOffsets) {
    const coneSize = beat < 0.3 ? 2 : 1

    fillEllipse(ctx, x + dx, y - 4, coneSize, coneSize, '#5a4450')
  }

  if (beat < 0.5) {
    fillRect(ctx, '#7affc8', x - 2, y - 8, 1, 1)
  }
}

function drawInstall(ctx: Ctx, clock: number): void {
  const { x, y, width, height } = MONITOR

  drawSpinner(ctx, 'dots', MONITOR, '#7affc8', clock)

  addGlow(
    ctx,
    'rgba(90,255,190,.4)',
    x + width / 2,
    y + height / 2,
    24,
    0.7 + Math.sin(clock * 5) * 0.06,
  )
}
