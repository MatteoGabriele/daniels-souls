import { addGlow, drawText, fillRect } from '../pixel'
import { DECK_CENTER, DECK_SIGN_Y, DECK_WATER, DECK_WATER_Y } from './poolDeck'

type Ctx = CanvasRenderingContext2D

const SIGN = 'CLUB TROPICANA'
const SIGN_WIDTH = SIGN.length * 8 - 2
const FLICKER_LETTER = 7
const NEON = '#ffd0e6'
const NEON_OFF = '#5a2a3a'
const FLIGHT_SPEED = 7
const FLIGHT_SPAN = 640
const FLIGHT_Y = 14

export function drawPoolDeckLights(ctx: Ctx, clock: number): void {
  drawNeon(ctx, clock)
  drawGlints(ctx, clock)
  drawNightFlight(ctx, clock)
}

function drawNeon(ctx: Ctx, clock: number): void {
  const left = DECK_CENTER - SIGN_WIDTH / 2
  const off = Math.floor(clock * 6) % 23 === 0
  ;[...SIGN].forEach((letter, i) => {
    const color = i === FLICKER_LETTER && off ? NEON_OFF : NEON
    drawText(ctx, letter, left + i * 8, DECK_SIGN_Y + 1, color, 2)
  })
  addGlow(ctx, 'rgba(255,61,139,.35)', DECK_CENTER, DECK_SIGN_Y + 6, 60, 0.45)
}

function drawGlints(ctx: Ctx, clock: number): void {
  const width = DECK_WATER.right - DECK_WATER.left
  for (let i = 0; i < 9; i++) {
    const drift = (i * 53 + clock * (6 + (i % 3) * 3)) % width
    const row = DECK_WATER_Y + 3 + (i % 4) * 4
    const length = 2 + (Math.floor(clock * 2 + i) % 3)
    fillRect(ctx, i % 2 ? '#5aa8c8' : '#9ad0e0', DECK_WATER.left + drift, row, length, 1)
  }
  addGlow(ctx, 'rgba(80,200,255,.25)', DECK_CENTER, DECK_WATER_Y + 10, 90, 0.35)
}

function drawNightFlight(ctx: Ctx, clock: number): void {
  const x = Math.round(DECK_CENTER - FLIGHT_SPAN / 2 + ((clock * FLIGHT_SPEED) % FLIGHT_SPAN))
  const y = FLIGHT_Y
  const body = '#2a2236'
  fillRect(ctx, body, x, y, 20, 2)
  fillRect(ctx, body, x + 20, y + 1, 2, 1)
  fillRect(ctx, body, x, y - 3, 2, 3)
  fillRect(ctx, body, x + 8, y + 2, 6, 1)
  for (let k = 4; k < 18; k += 2) fillRect(ctx, '#ffd890', x + k, y, 1, 1)
  if (Math.floor(clock * 1.5) % 2 === 0) fillRect(ctx, '#ff4a4a', x + 10, y + 3, 1, 1)
  if (Math.floor(clock * 4) % 5 === 0) fillRect(ctx, '#ffffff', x, y - 4, 1, 1)
}
