import { ROWS, TILE } from '../constants'
import { mainDoors } from '../level'
import { addGlow, drawText, fillRect, noise } from '../pixel'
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
const CABINET = { left: 88 * TILE, right: 90 * TILE, top: 8 * TILE }
const SHELF = { left: 90 * TILE, right: 93 * TILE, y: 6 * TILE }

export function drawOffice(ctx: Ctx): void {
  for (let x = LEFT + 70; x < RIGHT - 10; x += PILLAR_PITCH) drawPillar(ctx, x)
  drawLobbyWall(ctx, LEFT + 52)
  drawDoorWall(ctx, mainDoors.officeEnd.x, CEILING_Y)
  drawLightFixtures(ctx)
  fillRect(ctx, '#0a0d16', NEON.x - 4, NEON.y, 64, 12)
  fillRect(ctx, '#0a0d16', TICKER.x, TICKER.y, 52, 11)
  fillRect(ctx, '#0a0d16', EXIT.x - 2, EXIT.y - 2, 19, 9)
  drawPlant(ctx, LEFT + 37, FLOOR)
  drawPlant(ctx, 73 * TILE + 4, FLOOR)
  drawWaterCooler(ctx, 86 * TILE + 4, FLOOR)
  DESKS.forEach((desk) => drawSeatedAgent(ctx, desk))
}

function drawPillar(ctx: Ctx, x: number): void {
  fillRect(ctx, '#23262e', x, CEILING_Y, 8, FLOOR - CEILING_Y)
  fillRect(ctx, '#2e323c', x, CEILING_Y, 2, FLOOR - CEILING_Y)
  fillRect(ctx, '#121419', x + 7, CEILING_Y, 1, FLOOR - CEILING_Y)
}

function drawPlant(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#d8dce4', x, floor - 8, 8, 8)
  fillRect(ctx, '#a8acb4', x, floor - 8, 8, 1)
  for (const [dx, dy, h] of [[1, -14, 7], [3, -18, 11], [5, -15, 8], [6, -12, 5]] as const) fillRect(ctx, '#3e8a40', x + dx, floor + dy, 1, h)
  for (const [dx, dy] of [[0, -15], [2, -19], [4, -17], [6, -16], [7, -13]] as const) fillRect(ctx, '#4aa04a', x + dx, floor + dy, 2, 1)
}

function drawWaterCooler(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#d8dce4', x, floor - 16, 9, 16)
  fillRect(ctx, '#a8acb4', x + 8, floor - 16, 1, 16)
  fillRect(ctx, '#7ab0e0', x + 1, floor - 26, 7, 10)
  fillRect(ctx, '#a8d0f0', x + 2, floor - 25, 2, 7)
  fillRect(ctx, '#3a3e4a', x + 3, floor - 11, 3, 2)
}

export function drawOfficeFurniture(ctx: Ctx): void {
  drawCabinets(ctx)
  drawShelf(ctx)
  drawPullRequestStack(ctx, 58 * TILE + 3, 8 * TILE, 5)
  drawPullRequestStack(ctx, 60 * TILE + 6, 8 * TILE, 9)
}

function drawCabinets(ctx: Ctx): void {
  const { left, right, top } = CABINET
  for (let x = left; x < right; x += 16) {
    fillRect(ctx, '#6a707e', x, top, 15, FLOOR - top)
    fillRect(ctx, '#8a909e', x, top, 15, 1)
    for (let y = top + 3; y < FLOOR - 4; y += 10) {
      fillRect(ctx, '#4a505c', x + 1, y + 8, 13, 1)
      fillRect(ctx, '#c8ccd4', x + 5, y + 3, 5, 1)
    }
  }
}

function drawShelf(ctx: Ctx): void {
  const { left, right, y } = SHELF
  for (const x of [left + 6, right - 8]) {
    fillRect(ctx, '#3a3e4a', x, y + 3, 2, 6)
    fillRect(ctx, '#3a3e4a', x - 4, y + 8, 6, 1)
  }
  for (let x = left + 12; x < right - 14; x += 5) fillRect(ctx, x % 2 ? '#7a3aa8' : '#3a6ac0', x, y - 9, 4, 9)
}

function drawPullRequestStack(ctx: Ctx, x: number, floor: number, sheets: number): void {
  for (let i = 0; i < sheets; i++) {
    const shift = (i * 3) % 2
    fillRect(ctx, i % 2 ? '#c8ccd4' : '#e8ecf0', x + shift, floor - 1 - i, 9, 1)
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
  const stutter = noise(Math.floor(clock * 0.4) + 5) > 0.8 && noise(Math.floor(clock * 8)) > 0.5
  ;[...NEON.text].forEach((letter, i) => {
    if (i === dead && stutter) return
    drawText(ctx, letter, NEON.x + i * 8, NEON.y + 2, '#d8f0ff', 2)
  })
  addGlow(ctx, 'rgba(90,200,255,.3)', NEON.x + 28, NEON.y + 7, 34, 0.6)
}
