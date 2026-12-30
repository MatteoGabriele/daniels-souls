import { closeTone, drawHazard } from '#engine/materials'
import { noise } from '#engine/math'
import { addGlow, drawText, fillRect, scaleColor } from '#engine/pixel'
import { ROWS, TILE } from '../constants'
import { mainDoors } from '../level'
import { drawLobbyWall } from './campus/entrance'
import { CEILING_Y } from './headquarters'
import { drawLightFixtures, drawOfficeLights } from './officeLights'
import { OFFICE_LEFT as LEFT, OFFICE_RIGHT as RIGHT } from './officeRoom'
import { drawDoorWall } from './slidingDoor'
import { DESKS, drawSeatedAgent, drawTyping } from './seatedAgent'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const PILLAR_PITCH = 192
const NEON = { x: LEFT + 60, y: CEILING_Y + 8, text: 'NONSTOP' }
const TICKER = { x: LEFT + 420, y: CEILING_Y + 8 }
const EXIT = { x: LEFT + 3, y: 116 }
const CABINET = { left: 135 * TILE, right: 137 * TILE, top: 8 * TILE }
const SHELF = { left: 137 * TILE, right: 140 * TILE, y: 6 * TILE }

export function drawOffice(ctx: Ctx): void {
  for (let x = LEFT + 70; x < RIGHT - 10; x += PILLAR_PITCH) {
    drawPillar(ctx, x)
  }

  drawLobbyWall(ctx, LEFT + 52)
  drawDoorWall(ctx, mainDoors.officeEnd.x, CEILING_Y)
  drawLightFixtures(ctx)
  fillRect(ctx, '#0a0d16', NEON.x - 4, NEON.y, 64, 12)
  fillRect(ctx, '#0a0d16', TICKER.x, TICKER.y, 52, 11)
  fillRect(ctx, '#0a0d16', EXIT.x - 2, EXIT.y - 2, 19, 9)
  drawPlant(ctx, 120 * TILE + 4, FLOOR)
  drawWaterCooler(ctx, 133 * TILE + 4, FLOOR)
  DESKS.forEach((desk) => drawSeatedAgent(ctx, desk))
}

function drawPillar(ctx: Ctx, x: number): void {
  const height = FLOOR - CEILING_Y

  fillRect(ctx, 'rgba(4,6,12,.4)', x + 10, CEILING_Y, 3, height)

  for (let dx = 0; dx < 11; dx++) {
    fillRect(ctx, scaleColor('#2c313c', 1.35 - dx * 0.07), x - 1 + dx, CEILING_Y, 1, height)
  }

  for (let y = CEILING_Y + 12; y < 118; y += 20) {
    fillRect(ctx, '#15181f', x - 1, y, 11, 1)
    fillRect(ctx, 'rgba(200,214,230,.1)', x - 1, y + 1, 11, 1)
  }

  drawHazard(ctx, { left: x - 1, top: 126, width: 11, height: 11 }, '#15181f', '#5c4a22')
  fillRect(ctx, '#1a1d25', x - 2, FLOOR - 4, 13, 4)
  fillRect(ctx, '#3a404c', x - 2, FLOOR - 4, 13, 1)
}

function drawPlant(ctx: Ctx, x: number, floor: number): void {
  for (let dx = 0; dx < 8; dx++) {
    fillRect(ctx, scaleColor('#c4c8d0', 1.1 - dx * 0.05), x + dx, floor - 8, 1, 8)
  }

  fillRect(ctx, '#a8acb4', x - 1, floor - 8, 10, 1)
  fillRect(ctx, '#8a8e98', x, floor - 1, 8, 1)

  for (const [dx, dy, h] of [
    [1, -14, 7],
    [3, -18, 11],
    [5, -15, 8],
    [6, -12, 5],
  ] as const) {
    fillRect(ctx, '#2e6a34', x + dx, floor + dy, 1, h)
  }

  for (const [dx, dy] of [
    [-1, -14],
    [1, -17],
    [3, -15],
    [5, -14],
    [7, -11],
    [0, -11],
  ] as const) {
    fillRect(ctx, '#38803a', x + dx, floor + dy, 2, 1)
  }

  for (const [dx, dy] of [
    [0, -15],
    [2, -19],
    [4, -17],
    [6, -16],
    [7, -13],
  ] as const) {
    fillRect(ctx, '#4aa04a', x + dx, floor + dy, 2, 1)
  }
}

function drawWaterCooler(ctx: Ctx, x: number, floor: number): void {
  for (let dx = 0; dx < 9; dx++) {
    fillRect(ctx, scaleColor('#c8ccd4', 1.08 - dx * 0.04), x + dx, floor - 16, 1, 16)
  }

  fillRect(ctx, '#a0a4ae', x, floor - 6, 9, 1)
  fillRect(ctx, '#7a7e8a', x, floor - 1, 9, 1)

  for (let dx = 0; dx < 7; dx++) {
    let brightness: number

    if (dx === 1) {
      brightness = 1.3
    } else {
      brightness = 1.08 - dx * 0.05
    }

    fillRect(ctx, scaleColor('#7ab0e0', brightness), x + 1 + dx, floor - 26, 1, 10)
  }

  const ringHeights = [23, 19]

  for (const y of ringHeights) {
    fillRect(ctx, '#5e94c8', x + 1, floor - y, 7, 1)
  }

  fillRect(ctx, '#3a3e4a', x + 2, floor - 12, 5, 4)
  fillRect(ctx, '#4a80c0', x + 3, floor - 12, 1, 1)
  fillRect(ctx, '#c04a3a', x + 5, floor - 12, 1, 1)
}

export function drawOfficeFurniture(ctx: Ctx): void {
  drawCabinets(ctx)
  drawShelf(ctx)
  drawPullRequestStack(ctx, 105 * TILE + 3, 8 * TILE, 5)
  drawPullRequestStack(ctx, 107 * TILE + 6, 8 * TILE, 9)
}

function drawCabinets(ctx: Ctx): void {
  const { left, right, top } = CABINET

  for (let x = left; x < right; x += 16) {
    for (let dx = 0; dx < 15; dx++) {
      fillRect(ctx, scaleColor('#6a707e', 1.08 - dx * 0.012), x + dx, top, 1, FLOOR - top)
    }

    fillRect(ctx, '#8a909e', x, top, 15, 1)
    fillRect(ctx, '#444954', x + 14, top + 1, 1, FLOOR - top - 1)

    for (let y = top + 3; y < FLOOR - 4; y += 10) {
      fillRect(ctx, '#7c8290', x + 1, y - 1, 13, 1)
      fillRect(ctx, '#4a505c', x + 1, y + 8, 13, 1)
      fillRect(ctx, '#d0ccb8', x + 5, y + 1, 4, 2)
      fillRect(ctx, '#3e434e', x + 5, y + 5, 5, 1)
      fillRect(ctx, '#c8ccd4', x + 5, y + 4, 5, 1)
    }

    fillRect(ctx, '#2e323c', x, FLOOR - 2, 15, 2)
  }
}

function drawShelf(ctx: Ctx): void {
  const { left, right, y } = SHELF

  const brackets = [left + 6, right - 8]

  for (const x of brackets) {
    fillRect(ctx, '#3a3e4a', x, y + 3, 2, 6)
    fillRect(ctx, '#3a3e4a', x - 4, y + 8, 6, 1)
  }

  for (let x = left + 12; x < right - 14; x += 5) {
    const bookColor = x % 2 ? '#7a3aa8' : '#3a6ac0'
    const color = closeTone(bookColor, noise(x))
    const height = 8 + Math.floor(noise(x + 9) * 3)

    fillRect(ctx, color, x, y - height, 4, height)
    fillRect(ctx, scaleColor(color, 0.7), x + 3, y - height, 1, height)
    fillRect(ctx, '#c8ccd4', x + 1, y - height + 2, 2, 1)
  }
}

function drawPullRequestStack(ctx: Ctx, x: number, floor: number, sheets: number): void {
  for (let i = 0; i < sheets; i++) {
    const shift = (i * 3) % 2

    const paperColor = i % 2 ? '#c8ccd4' : '#e8ecf0'

    fillRect(ctx, paperColor, x + shift, floor - 1 - i, 9, 1)
  }

  fillRect(ctx, '#3ae89a', x + 2, floor - sheets, 3, 1)
  fillRect(ctx, '#ff5370', x + 6, floor - sheets, 2, 1)
}

export function drawOfficeLife(ctx: Ctx, clock: number): void {
  drawOfficeLights(ctx, clock)
  DESKS.forEach((desk) => drawTyping(ctx, desk, clock))
  drawNeon(ctx, clock)
  drawText(ctx, `PRS ${9000 + Math.floor(clock * 3)}`, TICKER.x + 4, TICKER.y + 3, '#3ae89a')
  drawText(ctx, 'EXIT', EXIT.x, EXIT.y, '#ff3a3a')
  addGlow(ctx, 'rgba(255,40,40,.35)', EXIT.x + 7, EXIT.y + 2, 14, 0.6)
}

function drawNeon(ctx: Ctx, clock: number): void {
  const dead = Math.floor(noise(Math.floor(clock * 0.8)) * 9)

  const isUnstable = noise(Math.floor(clock * 0.4) + 5) > 0.8
  const isOff = noise(Math.floor(clock * 8)) > 0.5
  const stutter = isUnstable && isOff

  const letters = [...NEON.text]

  letters.forEach((letter, i) => {
    if (i === dead && stutter) {
      return
    }

    drawText(ctx, letter, NEON.x + i * 8, NEON.y + 2, '#d8f0ff', 2)
  })

  addGlow(ctx, 'rgba(90,200,255,.3)', NEON.x + 28, NEON.y + 7, 34, 0.6)
}
