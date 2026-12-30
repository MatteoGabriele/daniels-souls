import { drawFlange, drawPipe } from '#engine/materials'
import { noise } from '#engine/math'
import { fillEllipse, fillRect, mixColor } from '#engine/pixel'
import { AIR_FANS, COLUMN_WIDTH, COLUMNS, INTAKE, MAIN_FAN, ROOM } from './layout'
import { COPPER, drawGrate, IRON, PETROL, STEEL } from './props'

type Ctx = CanvasRenderingContext2D

const { left: LEFT, right: RIGHT, top: TOP, back: BACK, front: FRONT, ceiling: CEILING } = ROOM
const WIDTH = RIGHT - LEFT
const PANEL = { width: 46, height: 27 }
const PAINT_TOP = 116
const TILE_STEP = 34
const JOIST_STEP = 38

export function drawShell(ctx: Ctx): void {
  drawBackWall(ctx)
  drawStains(ctx)
  drawIntake(ctx)
  drawFloor(ctx)
  drawCeiling(ctx)
  drawBackPipes(ctx)
  drawAirUnit(ctx)
  drawEndWall(ctx)

  for (const x of COLUMNS) {
    drawPier(ctx, x)
  }
}

function wallTone(y: number): string {
  if (y >= PAINT_TOP) {
    return mixColor(
      '#6e4c42',
      '#3a282c',
      Math.floor(((y - PAINT_TOP) / (BACK - PAINT_TOP)) * 5) / 5,
    )
  }

  const shade = Math.floor(((y - CEILING) / (PAINT_TOP - CEILING)) * 6) / 6

  return mixColor('#3b4959', '#74879a', Math.min(1, shade * 1.3))
}

function drawBackWall(ctx: Ctx): void {
  for (let y = CEILING; y < BACK; y++) {
    fillRect(ctx, wallTone(y), LEFT, y, WIDTH, 1)
  }

  for (let x = LEFT + 14, col = 0; x < RIGHT; x += PANEL.width, col++) {
    for (let y = CEILING + 5, row = 0; y < PAINT_TOP; y += PANEL.height, row++) {
      const height = Math.min(PANEL.height, PAINT_TOP - y)
      const tone = noise(col * 7 + row * 31)

      let toneColor: string

      if (tone > 0.5) {
        toneColor = `rgba(190,214,232,${((tone - 0.5) * 0.16).toFixed(3)})`
      } else {
        toneColor = `rgba(12,20,32,${((0.5 - tone) * 0.3).toFixed(3)})`
      }

      fillRect(ctx, toneColor, x, y, PANEL.width, height)

      fillRect(ctx, 'rgba(206,226,240,.2)', x + 1, y + 1, PANEL.width - 2, 1)
      fillRect(ctx, '#323e4c', x, y, PANEL.width, 1)

      if (height > 18) {
        const holeOffsets = [9, 36]

        for (const dx of holeOffsets) {
          drawTieHole(ctx, x + dx, y + 13)
        }
      }
    }

    fillRect(ctx, '#323e4c', x, CEILING, 1, PAINT_TOP - CEILING)
    fillRect(ctx, 'rgba(206,226,240,.14)', x + 1, CEILING, 1, PAINT_TOP - CEILING)
  }

  fillRect(ctx, '#a8806a', LEFT, PAINT_TOP, WIDTH, 1)
  fillRect(ctx, '#241a20', LEFT, BACK - 5, WIDTH, 5)
  fillRect(ctx, '#5c4038', LEFT, BACK - 5, WIDTH, 1)

  for (let i = 0; i < 90; i++) {
    const paintColor = noise(i + 3) > 0.6 ? '#6a7c8c' : '#2e2024'

    fillRect(
      ctx,
      paintColor,
      LEFT + noise(i + 77) * WIDTH,
      PAINT_TOP + 1 + noise(i + 11) * 14,
      1 + noise(i) * 4,
      1,
    )
  }
}

function drawTieHole(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, '#222c38', x, y, 2, 2)
  fillRect(ctx, 'rgba(206,226,240,.3)', x, y + 2, 2, 1)
}

function drawStains(ctx: Ctx): void {
  for (let i = 0; i < 34; i++) {
    const x = LEFT + noise(i + 400) * WIDTH
    const length = 16 + noise(i + 30) * 44
    const color = i % 4 ? '14,24,36' : '120,62,34'

    for (let y = 0; y < length; y++) {
      const lowerWidth = y < length * 0.75 ? 2 : 1
      const width = y < length * 0.4 ? 3 : lowerWidth

      fillRect(
        ctx,
        `rgba(${color},${(0.24 * (1 - y / length)).toFixed(3)})`,
        x + Math.round(Math.sin(y * 0.2 + i)),
        80 + y,
        width,
        1,
      )
    }
  }

  for (let y = 0; y < 14; y++) {
    fillRect(ctx, `rgba(6,10,20,${(0.5 * (1 - y / 14)).toFixed(3)})`, LEFT, CEILING + y, WIDTH, 1)
  }

  for (let y = 0; y < 10; y++) {
    fillRect(ctx, `rgba(6,10,20,${(0.4 * (1 - y / 10)).toFixed(3)})`, LEFT, BACK - 1 - y, WIDTH, 1)
  }
}

function drawIntake(ctx: Ctx): void {
  const { x, y, width, height } = INTAKE

  fillRect(ctx, '#1a2430', x - 4, y - 4, width + 8, height + 8)
  fillRect(ctx, '#7d92a4', x - 4, y - 4, width + 8, 1)
  fillRect(ctx, '#4c5e6e', x - 3, y - 3, width + 6, height + 6)

  for (let i = 0; i < 5; i++) {
    fillRect(
      ctx,
      mixColor('#22303e', '#0a121c', i / 4),
      x + i * 2,
      y + i * 2,
      width - i * 4,
      height - i * 4,
    )
  }

  for (let bar = 0; bar <= 5; bar++) {
    fillRect(ctx, '#0a1018', x + 1 + bar * 8, y, 1, height)
    fillRect(ctx, '#6c8294', x + bar * 8, y, 1, height)
  }

  const slatRows = [10, 31]

  for (const dy of slatRows) {
    fillRect(ctx, '#54687a', x, y + dy, width, 1)
  }
}

function drawBackPipes(ctx: Ctx): void {
  fillRect(ctx, 'rgba(6,10,20,.4)', LEFT, 72, WIDTH, 11)
  drawPipe(ctx, LEFT, 68, WIDTH, 5, COPPER)
  drawPipe(ctx, LEFT, 75, WIDTH, 3, PETROL)

  for (let x = LEFT + 44; x < RIGHT; x += 92) {
    drawFlange(ctx, x, 68, 5, COPPER)
    fillRect(ctx, '#131b25', x + 40, 65, 4, 16)
    fillRect(ctx, '#4e6072', x + 40, 65, 1, 16)
  }
}

function drawFloor(ctx: Ctx): void {
  for (let y = BACK; y < FRONT; y++) {
    fillRect(ctx, mixColor('#46525f', '#5e6e7e', (y - BACK) / (FRONT - BACK)), LEFT, y, WIDTH, 1)
  }

  fillRect(ctx, '#7e90a0', LEFT, BACK, WIDTH, 1)

  for (let x = LEFT + 26; x < RIGHT; x += TILE_STEP) {
    fillRect(ctx, '#2a3440', x, BACK + 1, 1, FRONT - BACK - 1)
  }
}

function drawCeiling(ctx: Ctx): void {
  fillRect(ctx, '#141b26', LEFT, TOP, WIDTH, CEILING - TOP)

  for (let x = LEFT + 8; x < RIGHT; x += JOIST_STEP) {
    fillRect(ctx, '#2c3846', x, TOP, 9, 9)
    fillRect(ctx, '#53667a', x, TOP + 8, 9, 1)
  }
}

function drawPier(ctx: Ctx, x: number): void {
  fillRect(ctx, 'rgba(5,9,18,.4)', x + COLUMN_WIDTH, TOP, 5, BACK - TOP)

  for (let dx = 0; dx < COLUMN_WIDTH; dx++) {
    fillRect(
      ctx,
      mixColor('#a2b5c4', '#5c6d7d', Math.floor((dx / COLUMN_WIDTH) * 5) / 4),
      x + dx,
      TOP,
      1,
      BACK - TOP,
    )
  }

  for (let y = TOP + 12; y < 118; y += 25) {
    fillRect(ctx, 'rgba(16,26,38,.55)', x, y, COLUMN_WIDTH, 1)
    fillRect(ctx, 'rgba(230,242,250,.25)', x, y + 1, COLUMN_WIDTH, 1)
  }

  for (let y = 122; y < 138; y++) {
    for (let dx = 0; dx < COLUMN_WIDTH; dx++) {
      const isDark = Boolean(Math.floor((dx + y) / 5) % 2)
      const stripeColor = isDark ? '#1c232c' : '#a8863a'

      fillRect(ctx, stripeColor, x + dx, y, 1, 1)
    }
  }

  const seamRows = [121, 138]

  for (const y of seamRows) {
    fillRect(ctx, '#2a3540', x, y, COLUMN_WIDTH, 1)
  }

  fillRect(ctx, '#cddbe5', x, TOP, 1, BACK - TOP)
  fillRect(ctx, '#39475a', x - 1, BACK - 3, COLUMN_WIDTH + 2, 4)
  fillRect(ctx, '#7f93a5', x - 1, BACK - 3, COLUMN_WIDTH + 2, 1)
}

function drawPlate(ctx: Ctx, x: number, top: number, width: number, bottom: number): void {
  fillRect(ctx, 'rgba(5,9,18,.4)', x + 2, top + 2, width, bottom - top - 2)

  for (let y = top; y < bottom; y++) {
    fillRect(ctx, mixColor('#71869a', '#54687a', (y - top) / (bottom - top)), x, y, width, 1)
  }

  fillRect(ctx, '#aabfce', x, top, width, 1)
  fillRect(ctx, '#93a8b8', x, top, 1, bottom - top)
  fillRect(ctx, '#334250', x + width - 1, top, 1, bottom - top)
}

function drawFanHole(ctx: Ctx, { x, y, radius }: { x: number; y: number; radius: number }): void {
  fillEllipse(ctx, x + 2, y + 3, radius + 6, radius + 6, 'rgba(5,9,18,.45)')
  fillEllipse(ctx, x, y, radius + 6, radius + 6, '#24303c')
  fillEllipse(ctx, x, y, radius + 5, radius + 5, '#a4b9c8')
  fillEllipse(ctx, x + 1, y + 1, radius + 4, radius + 4, '#5d7182')
  fillEllipse(ctx, x, y, radius + 2, radius + 2, '#2a3744')
  fillEllipse(ctx, x, y, radius, radius, '#0b121b')

  for (let bolt = 0; bolt < 10; bolt++) {
    const dx = Math.cos(bolt * 0.628 + 0.3) * (radius + 4)
    const dy = Math.sin(bolt * 0.628 + 0.3) * (radius + 4)

    fillRect(ctx, '#d0e0ea', x + dx, y + dy, 1, 1)
    fillRect(ctx, '#24303c', x + dx, y + dy + 1, 1, 1)
  }
}

function drawAirUnit(ctx: Ctx): void {
  const [fan, small] = AIR_FANS

  if (!fan || !small) {
    return
  }

  const left = fan.x - 34

  drawPlate(ctx, fan.x - 15, 56, 26, 75)
  drawPlate(ctx, left, 73, 62, BACK)
  fillRect(ctx, '#3a4a58', left, 126, 62, 1)
  fillRect(ctx, 'rgba(230,242,250,.3)', left, 127, 62, 1)
  fillRect(ctx, '#1b242e', left + 1, BACK - 3, 60, 3)

  const boltRows = [76, 129, 153]

  for (const dy of boltRows) {
    const boltColumns = [2, 58]

    for (const dx of boltColumns) {
      fillRect(ctx, '#c4d6e2', left + dx, dy, 1, 1)
    }
  }

  drawFanHole(ctx, fan)
  drawGrate(ctx, left + 6, 130, 24, 12)
  fillRect(ctx, '#8a6a24', left + 38, 131, 11, 8)
  fillRect(ctx, '#d8aa48', left + 38, 131, 10, 7)
  fillRect(ctx, '#1a222a', left + 42, 132, 1, 5)
  drawPipe(ctx, left + 62, 122, 24, 6, IRON)
  drawFlange(ctx, left + 74, 122, 6, IRON)
  drawFanHole(ctx, small)
}

function drawEndWall(ctx: Ctx): void {
  const { x, y, radius } = MAIN_FAN
  const half = radius + 11

  drawPlate(ctx, x - half, y - half + 2, half * 2, y + half - 2)

  const boltColumns = [-half + 3, half - 5]

  for (const dx of boltColumns) {
    const boltRows = [-half + 5, half - 7]

    for (const dy of boltRows) {
      fillRect(ctx, '#d0e0ea', x + dx, y + dy, 2, 1)
      fillRect(ctx, '#2a3744', x + dx, y + dy + 1, 2, 1)
    }
  }

  drawFanHole(ctx, MAIN_FAN)
}

export function drawDuctwork(ctx: Ctx, y: number, height: number): void {
  for (let row = 0; row < 7; row++) {
    fillRect(ctx, `rgba(5,9,18,${(0.5 - row * 0.06).toFixed(2)})`, LEFT, y + height + row, WIDTH, 1)
  }

  for (let x = LEFT + 30; x < RIGHT; x += 59) {
    const strapOffsets = [0, 3]

    for (const dx of strapOffsets) {
      const strapColor = dx ? '#0d141d' : '#5a6d7e'

      fillRect(ctx, strapColor, x + dx, TOP + 4, 1, y - TOP - 3)
    }
  }

  drawPipe(ctx, LEFT, y, WIDTH, height, STEEL)

  for (let x = LEFT + 6; x < RIGHT; x += 10) {
    drawRib(ctx, x, y, height, 'rgba(8,16,28,.3)', 'rgba(214,232,244,.14)')
  }

  for (let x = LEFT + 60; x < RIGHT; x += 118) {
    drawRib(ctx, x, y - 1, height + 2, '#a9c0d0', '#6b8194')
    drawRib(ctx, x + 1, y - 1, height + 2, '#5c7082', '#6b8194')
    drawRib(ctx, x + 2, y - 1, height + 2, '#5c7082', '#6b8194')
    drawRib(ctx, x + 3, y - 1, height + 2, '#1a2430', '#0a1018')

    fillRect(ctx, '#a9c0d0', x + 57, y + 6, 32, 11)
    drawGrate(ctx, x + 58, y + 7, 30, 9)
  }
}

function drawRib(
  ctx: Ctx,
  x: number,
  y: number,
  height: number,
  color: string,
  light: string,
): void {
  fillRect(ctx, color, x, y, 1, height)
  fillRect(ctx, light, x + 1, y, 1, height)
}
