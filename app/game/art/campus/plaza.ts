import { drawText, fillEllipse, fillRect } from '#engine/pixel'
import { drawBeanBag, drawHackBanner, drawPingPongTable, drawWhiteboard } from '../hackProps'
import { drawThread } from '../webs'
import { drawCarport } from './carport'
import { drawCourtyard } from './courtyard'
import { FAIRY_LIGHTS, FLOOR, HACK_BANNER, PALMS, SCOOTER_X, STREET_SIGN_X } from './layout'
import { drawKiosk } from './kiosk'
import { drawScooter } from './scooter'

type Ctx = CanvasRenderingContext2D

const TRUNK = { body: '#7a5c40', light: '#a07c58', ring: '#543e2a' }
const FROND = { body: '#2e6a3a', light: '#4a9450', dry: '#8a6c3e' }

const FRONDS = [
  [-15, 5],
  [-12, -4],
  [-6, -8],
  [6, -8],
  [12, -4],
  [15, 5],
  [-9, 9],
  [9, 9],
] as const

export function drawPlaza(ctx: Ctx): void {
  for (const { x, height } of PALMS) {
    drawPalm(ctx, x, height)
  }

  FAIRY_LIGHTS.slice(1).forEach((to, i) => {
    const from = FAIRY_LIGHTS[i]

    if (from) {
      for (const [a, b] of sagged(from, to)) {
        drawThread(ctx, a, b, '#5a5660')
      }
    }
  })

  drawStreetSign(ctx, STREET_SIGN_X)
  drawScooter(ctx, SCOOTER_X, FLOOR)
  drawWhiteboard(ctx, 1312, FLOOR)
  drawBeanBag(ctx, 1319, FLOOR, '#c0263a')
  drawBeanBag(ctx, 1338, FLOOR, '#4a6ea8')
  drawHackBanner(ctx, HACK_BANNER, FLOOR)
  drawPingPongTable(ctx, 1352, FLOOR)
  drawRecycling(ctx, 1410)
  drawCourtyard(ctx)
  drawKiosk(ctx)
  drawCarport(ctx)
}

function sagged(from: { x: number; y: number }, to: { x: number; y: number }) {
  const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 + 7 }

  return [
    [from, middle],
    [middle, to],
  ] as const
}

function drawPalm(ctx: Ctx, x: number, height: number): void {
  const top = FLOOR - height

  for (let i = 0; i < height; i++) {
    const lean = Math.round(Math.sin((i / height) * 2) * 2)
    const trunkColor = i % 4 ? TRUNK.body : TRUNK.ring
    const trunkWidth = i < 5 ? 5 : 3

    fillRect(ctx, trunkColor, x - 1 + lean, FLOOR - 1 - i, trunkWidth, 1)
    fillRect(ctx, TRUNK.light, x - 1 + lean, FLOOR - 1 - i, 1, 1)
  }

  const crown = { x: x + 3, y: top }

  for (const [dx, dy] of FRONDS) {
    drawFrond(ctx, crown, dx, dy)
  }

  fillRect(ctx, FROND.dry, crown.x - 2, top, 5, 3)
  fillEllipse(ctx, x + 1, FLOOR - 1, 9, 1, '#3a5a34')
}

function drawFrond(ctx: Ctx, crown: { x: number; y: number }, dx: number, dy: number): void {
  const steps = Math.abs(dx)

  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const y = crown.y + dy * t + t * t * 6

    const frondColor = dy < 0 ? FROND.light : FROND.body

    fillRect(ctx, frondColor, crown.x + dx * t, y, 1, 1)

    if (i > 2) {
      const leafLength = i % 2 ? 3 : 2

      fillRect(ctx, FROND.body, crown.x + dx * t, y + 1, 1, leafLength)
    }
  }
}

function drawStreetSign(ctx: Ctx, x: number): void {
  fillRect(ctx, '#8a909e', x, FLOOR - 62, 1, 62)
  fillRect(ctx, '#ffffff', x - 22, FLOOR - 68, 45, 9)
  fillRect(ctx, '#0e4a2c', x - 21, FLOOR - 67, 43, 7)
  drawText(ctx, 'MERGE LANE', x - 19, FLOOR - 66, '#ffffff')
}

function drawRecycling(ctx: Ctx, x: number): void {
  for (const [dx, color] of [
    [0, '#3a7ab0'],
    [7, '#4a9a58'],
  ] as const) {
    fillRect(ctx, color, x + dx, FLOOR - 11, 6, 11)
    fillRect(ctx, '#1a1c24', x + dx + 1, FLOOR - 9, 4, 1)
    fillRect(ctx, '#d8dce4', x + dx, FLOOR - 12, 6, 1)
  }
}
