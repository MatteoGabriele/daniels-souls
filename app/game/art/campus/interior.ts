import { seededRandom } from '#engine/math'
import { fillEllipse, fillRect, mixColor } from '#engine/pixel'
import { createCanvas } from '../backdrop'
import { CUT_X, LOBBY, MIDDLE_FLOOR, TOP_FLOOR, WING } from './layout'

type Ctx = CanvasRenderingContext2D

interface Storey {
  top: number
  bottom: number
  left: number
}

interface Walker {
  storey: Storey
  speed: number
  start: number
}

const MARGIN = 30
const LEFT = WING.left - MARGIN
const WIDTH = CUT_X - LEFT + MARGIN
const DRIFT = 0.09
const CENTER_VIEW = 1344

const STOREYS: Record<'top' | 'middle' | 'lobby', Storey> = {
  top: { ...TOP_FLOOR, left: WING.topLeft + 2 },
  middle: { ...MIDDLE_FLOOR, left: WING.left + 1 },
  lobby: { ...LOBBY, left: WING.left + 1 },
}

const WALKERS: Walker[] = [
  { storey: STOREYS.top, speed: 7, start: 40 },
  { storey: STOREYS.middle, speed: -9, start: 10 },
  { storey: STOREYS.middle, speed: 6, start: 150 },
  { storey: STOREYS.lobby, speed: -8, start: 120 },
]

const PERSON = '#0a0b10'
const LAMP = '#f0c888'

export function bakeInterior(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(WIDTH, LOBBY.bottom)

  ctx.translate(-LEFT, 0)
  drawOfficeStorey(ctx, STOREYS.top, 5)
  drawOfficeStorey(ctx, STOREYS.middle, 12)
  drawLobby(ctx)

  return canvas
}

function drawOfficeStorey(ctx: Ctx, { top, bottom }: Storey, seed: number): void {
  const random = seededRandom(seed)

  for (let x = LEFT; x < LEFT + WIDTH; x += 28) {
    const roll = random()
    const officeWall = roll < 0.65 ? '#1a2434' : '#0c1018'
    const wall = roll < 0.3 ? '#3a2e22' : officeWall

    fillRect(ctx, wall, x, top, 28, bottom - top)
    fillRect(ctx, mixColor(wall, '#000000', 0.45), x, bottom - 5, 28, 5)

    const lampColor = roll < 0.65 ? '#c8d4e4' : '#141a24'

    fillRect(ctx, lampColor, x + 7, top + 1, 13, 1)

    if (roll < 0.3) {
      drawMeetingScreen(ctx, x + 6, top + 5)
    }

    const deskOffsets = [2, 15]

    for (const dx of deskOffsets) {
      if (random() > 0.25) {
        drawDesk(ctx, x + dx, bottom, random() > 0.35)
      }
    }
  }
}

function drawMeetingScreen(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, '#0a0c12', x, y, 15, 8)

  for (const [dx, height] of [
    [2, 2],
    [5, 4],
    [8, 3],
    [11, 5],
  ] as const) {
    fillRect(ctx, '#3a9a6a', x + dx, y + 7 - height, 2, height)
  }
}

function drawDesk(ctx: Ctx, x: number, floor: number, busy: boolean): void {
  fillRect(ctx, PERSON, x, floor - 5, 11, 1)
  fillRect(ctx, PERSON, x + 1, floor - 5, 1, 5)
  fillRect(ctx, PERSON, x + 9, floor - 5, 1, 5)

  const screenColor = busy ? '#5a92b8' : '#141a22'

  fillRect(ctx, screenColor, x + 6, floor - 9, 4, 3)

  if (!busy) {
    return
  }

  fillRect(ctx, PERSON, x + 1, floor - 11, 3, 3)
  fillRect(ctx, PERSON, x, floor - 8, 5, 4)
}

function drawLobby(ctx: Ctx): void {
  const { top, bottom } = LOBBY

  for (let y = top; y < bottom; y++) {
    fillRect(ctx, mixColor('#2a1e16', '#4a3422', (y - top) / (bottom - top)), LEFT, y, WIDTH, 1)
  }

  for (let x = LEFT; x < LEFT + WIDTH; x += 5) {
    fillRect(ctx, '#251a12', x, top, 1, bottom - top - 6)
  }

  fillRect(ctx, '#6a5038', LEFT, bottom - 6, WIDTH, 1)
  fillRect(ctx, '#38281c', LEFT, bottom - 5, WIDTH, 5)
  drawStaircase(ctx, 1534)

  const lamps = [1396, 1420, 1464, 1496]

  for (const x of lamps) {
    drawPendant(ctx, x, top + 12 + (x % 3) * 3)
  }

  drawSofa(ctx, 1390, bottom - 3)
  drawIndoorTree(ctx, 1458, bottom - 3)
  drawReception(ctx, 1480, bottom - 3)
}

function drawStaircase(ctx: Ctx, x: number): void {
  for (let step = 0; step < 14; step++) {
    fillRect(ctx, '#a8845a', x + step * 4, LOBBY.bottom - 6 - step * 3, 6, 1)
    fillRect(ctx, '#1a120c', x + step * 4, LOBBY.bottom - 5 - step * 3, 6, 2)
    fillRect(ctx, '#80684c', x + step * 4 + 2, LOBBY.bottom - 15 - step * 3, 1, 9)
  }
}

function drawPendant(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, '#120c08', x, LOBBY.top, 1, y - LOBBY.top)
  fillRect(ctx, LAMP, x - 2, y, 5, 3)
  fillRect(ctx, 'rgba(240,190,110,.12)', x - 5, y + 3, 11, 9)
}

function drawSofa(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#2a3a44', x, floor - 9, 24, 6)
  fillRect(ctx, '#3a505c', x, floor - 6, 24, 4)
  fillRect(ctx, '#1a242c', x + 11, floor - 9, 1, 7)
}

function drawIndoorTree(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#8a8478', x - 4, floor - 6, 9, 6)
  fillRect(ctx, '#1e140e', x, floor - 20, 1, 14)
  fillEllipse(ctx, x, floor - 22, 7, 5, '#24382a')
  fillEllipse(ctx, x - 2, floor - 24, 4, 3, '#34503a')
}

function drawReception(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, PERSON, x + 13, floor - 17, 4, 4)
  fillRect(ctx, PERSON, x + 12, floor - 13, 6, 5)
  fillRect(ctx, '#b0a490', x, floor - 10, 32, 10)
  fillRect(ctx, '#e0d4bc', x, floor - 10, 32, 1)
  fillRect(ctx, '#00a864', x, floor - 7, 32, 1)
}

export function drawInterior(
  ctx: Ctx,
  image: HTMLCanvasElement,
  viewX: number,
  clock: number,
): void {
  const shift = Math.round((viewX - CENTER_VIEW) * DRIFT)

  for (const storey of Object.values(STOREYS)) {
    const { left, top, bottom } = storey

    ctx.save()
    ctx.beginPath()
    ctx.rect(left, top, CUT_X - left, bottom - top)
    ctx.clip()
    ctx.drawImage(image, LEFT + shift, 0)

    for (const walker of WALKERS) {
      if (walker.storey === storey) {
        drawWalker(ctx, walker, shift, clock)
      }
    }

    ctx.restore()
  }
}

function drawWalker(
  ctx: Ctx,
  { storey, speed, start }: Walker,
  shift: number,
  clock: number,
): void {
  const travelled = (((start + clock * speed) % WIDTH) + WIDTH) % WIDTH
  const x = Math.round(LEFT + shift + travelled)
  const floor = storey.bottom - 1
  const stride = Math.floor(clock * 5) % 2

  fillRect(ctx, PERSON, x, floor - 14, 4, 4)
  fillRect(ctx, PERSON, x - 1, floor - 10, 6, 6)
  fillRect(ctx, PERSON, x - stride, floor - 4, 2, 4)
  fillRect(ctx, PERSON, x + 2 + stride, floor - 4, 2, 4)
}
