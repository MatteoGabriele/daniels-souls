import { BLOCK, closeTone, drawStreaks, layCourses } from '#engine/materials'
import { noise } from '#engine/math'
import { addGlow, fillEllipse, fillRect, scaleColor } from '#engine/pixel'
import { FLOOR_Y, TILE } from '../constants'
import { ROOF, roofDoor } from '../level'
import { viewport } from '../viewport'

type Ctx = CanvasRenderingContext2D

const LEFT = (ROOF.left + 1) * TILE
const RIGHT = ROOF.right * TILE
const PARAPET = 14
const HUT = { left: roofDoor.x - 30, width: 60, height: 50 }
const HUT_LAMP = { x: roofDoor.x, y: FLOOR_Y - 40 }
const ANTENNA_X = LEFT + 196
const FANS = [LEFT + 116, LEFT + 146, RIGHT - 104]
const FLOODS = [LEFT + 12, RIGHT - 58]
const BAG = { x: (ROOF.left + 17) * TILE + 1, top: FLOOR_Y - 46, length: 22 }
export const ROOF_LIGHTS = [...FLOODS, HUT_LAMP.x]

export function drawRooftop(ctx: Ctx): void {
  layCourses(
    ctx,
    { left: LEFT, top: FLOOR_Y - PARAPET, width: RIGHT - LEFT, height: PARAPET },
    { ...BLOCK, color: '#6a6e7a', joint: 0.78 },
  )

  drawStreaks(
    ctx,
    { left: LEFT, top: FLOOR_Y - PARAPET, width: RIGHT - LEFT, height: PARAPET },
    40,
    3,
  )

  fillRect(ctx, '#9a9eaa', LEFT, FLOOR_Y - PARAPET - 2, RIGHT - LEFT, 3)

  for (let x = LEFT + 24; x < RIGHT; x += 40) {
    fillRect(ctx, '#6e727e', x, FLOOR_Y - PARAPET - 2, 1, 3)
  }

  for (const x of FANS) {
    drawCooler(ctx, x)
  }

  for (const x of FLOODS) {
    drawFloodlight(ctx, x)
  }

  drawWaterTank(ctx, RIGHT - 34)
  drawAntenna(ctx, ANTENNA_X)
  drawHut(ctx)
  drawBagFrame(ctx)
}

function drawHut(ctx: Ctx): void {
  const { left, width, height } = HUT
  const top = FLOOR_Y - height

  layCourses(ctx, { left, top, width, height }, { ...BLOCK, color: '#7e7a80', joint: 0.8, seed: 9 })
  drawStreaks(ctx, { left, top: top + 2, width, height: height - 6 }, 7, 40)
  fillRect(ctx, '#9a969a', left, top, 2, height)
  fillRect(ctx, 'rgba(24,18,34,.3)', left + width - 6, top, 6, height)
  fillRect(ctx, '#4e4a54', left, FLOOR_Y - 4, width, 4)
  fillRect(ctx, '#3a3640', left - 4, top - 5, width + 8, 6)
  fillRect(ctx, '#a8a4a8', left - 4, top - 5, width + 8, 1)
  fillRect(ctx, '#2a2730', left, top + 1, width, 2)
  drawHutVent(ctx, left + 9, top)
  drawDrainpipe(ctx, left + width - 10, top)
  fillRect(ctx, '#2a2730', HUT_LAMP.x - 4, HUT_LAMP.y - 2, 9, 3)
  fillRect(ctx, '#ffd9a0', HUT_LAMP.x - 3, HUT_LAMP.y + 1, 7, 2)
}

function drawHutVent(ctx: Ctx, x: number, top: number): void {
  fillRect(ctx, '#4a4e5a', x, top - 13, 5, 8)
  fillRect(ctx, '#6a707e', x, top - 13, 1, 8)
  fillRect(ctx, '#5a606c', x - 2, top - 15, 9, 3)
}

function drawDrainpipe(ctx: Ctx, x: number, top: number): void {
  fillRect(ctx, '#4a4652', x, top + 3, 2, HUT.height - 7)

  const clampRows = [top + 12, top + 32]

  for (const y of clampRows) {
    fillRect(ctx, '#38343e', x - 1, y, 4, 2)
  }
}

function drawCooler(ctx: Ctx, x: number): void {
  fillRect(ctx, '#4a4e5a', x - 13, FLOOR_Y - 27, 26, 27)
  fillRect(ctx, '#a8acb8', x - 12, FLOOR_Y - 26, 24, 25)
  fillRect(ctx, '#c8ccd6', x - 12, FLOOR_Y - 26, 24, 1)
  fillRect(ctx, '#7e828e', x + 11, FLOOR_Y - 25, 1, 24)
  fillRect(ctx, '#7e828e', x - 12, FLOOR_Y - 2, 24, 1)

  const cornerColumns = [-11, 9]

  for (const dx of cornerColumns) {
    const cornerHeights = [24, 5]

    for (const dy of cornerHeights) {
      fillRect(ctx, '#6a6e7a', x + dx, FLOOR_Y - dy, 1, 1)
    }
  }

  fillEllipse(ctx, x, FLOOR_Y - 14, 10, 10, '#80848f')
  fillEllipse(ctx, x, FLOOR_Y - 14, 9, 9, '#2a2e38')
}

function drawFloodlight(ctx: Ctx, x: number): void {
  fillRect(ctx, '#3a3e4a', x, FLOOR_Y - 74, 2, 74)
  fillRect(ctx, '#5a606c', x, FLOOR_Y - 74, 1, 74)
  fillRect(ctx, '#22262e', x - 7, FLOOR_Y - 80, 16, 7)

  const lampOffsets = [-5, 1, 6]

  for (const dx of lampOffsets) {
    fillRect(ctx, '#fff4d8', x + dx - 1, FLOOR_Y - 78, 3, 3)
  }
}

function drawWaterTank(ctx: Ctx, x: number): void {
  const legOffsets = [-14, 12]

  for (const dx of legOffsets) {
    fillRect(ctx, '#3a2e28', x + dx, FLOOR_Y - 40, 3, 40)
  }

  for (let dx = -17; dx < 17; dx++) {
    const stave = Math.floor((dx + 17) / 5)
    const staveColor = closeTone('#6a4e3a', noise(stave * 7))
    const brightness = 1.08 - Math.abs(dx + 6) * 0.018
    const tone = scaleColor(staveColor, brightness)

    const plankColor = (dx + 17) % 5 ? tone : '#4c3627'

    fillRect(ctx, plankColor, x + dx, FLOOR_Y - 74, 1, 36)
  }

  const hoopRows = [FLOOR_Y - 68, FLOOR_Y - 46]

  for (const y of hoopRows) {
    fillRect(ctx, '#2e2620', x - 18, y, 36, 2)
  }

  for (let row = 0; row < 9; row++) {
    fillRect(ctx, '#4a3a30', x - 18 + row * 2, FLOOR_Y - 75 - row, 36 - row * 4, 1)
  }
}

function drawAntenna(ctx: Ctx, x: number): void {
  fillRect(ctx, '#4a4e5a', x, FLOOR_Y - 96, 2, 82)

  for (const [y, half] of [
    [92, 9],
    [84, 13],
    [76, 9],
  ] as const) {
    fillRect(ctx, '#6a707e', x - half, FLOOR_Y - y, half * 2 + 2, 1)
  }
}

function drawBagFrame(ctx: Ctx): void {
  fillRect(ctx, '#3a3e4a', BAG.x + 14, FLOOR_Y - 52, 3, 52)
  fillRect(ctx, '#3a3e4a', BAG.x - 2, FLOOR_Y - 52, 18, 3)
  fillRect(ctx, '#22262e', BAG.x + 8, FLOOR_Y - 2, 15, 2)
}

export function drawRooftopLife(ctx: Ctx, clock: number, viewX: number): void {
  if (viewX + viewport.width < LEFT) {
    return
  }

  for (const [i, x] of FANS.entries()) {
    drawBlades(ctx, x, clock * 7 + i)
  }

  addGlow(ctx, 'rgba(255,190,110,.5)', HUT_LAMP.x, HUT_LAMP.y + 3, 20, 0.9)

  for (const x of FLOODS) {
    addGlow(ctx, 'rgba(255,240,200,.45)', x + 1, FLOOR_Y - 76, 26, 0.9)
  }

  if (Math.floor(clock * 0.8) % 2) {
    fillRect(ctx, '#ff3a3a', ANTENNA_X, FLOOR_Y - 98, 2, 2)
    addGlow(ctx, 'rgba(255,40,40,.6)', ANTENNA_X + 1, FLOOR_Y - 97, 10)
  }

  drawBag(ctx, clock)
}

function drawBlades(ctx: Ctx, x: number, angle: number): void {
  for (let blade = 0; blade < 4; blade++) {
    const turn = angle + (blade * Math.PI) / 2

    for (let r = 2; r < 8; r++) {
      fillRect(ctx, '#7a808e', x + Math.cos(turn) * r, FLOOR_Y - 14 + Math.sin(turn) * r, 2, 2)
    }
  }

  fillRect(ctx, '#c8ccd6', x - 1, FLOOR_Y - 15, 3, 3)
}

function drawBag(ctx: Ctx, clock: number): void {
  const swing = Math.sin(clock) * 0.6

  for (let row = 0; row < BAG.length + 6; row++) {
    const x = BAG.x + swing * (row / BAG.length)

    if (row < 6) {
      fillRect(ctx, '#8a909e', x, BAG.top - 3 + row, 1, 1)
    } else {
      const isLabel = row === 14 || row === 15
      const bagColor = isLabel ? '#f2ead8' : '#7a2a24'

      fillRect(ctx, bagColor, x - 4, BAG.top - 3 + row, 9, 1)
    }
  }
}
