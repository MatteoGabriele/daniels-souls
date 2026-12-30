import { noise } from '#engine/math'
import { fillEllipse, fillRect, mixColor } from '#engine/pixel'
import { DISPLAY, FACE, PAD_KEYS } from './layout'
import { drawScratch, drawStain, speckle } from './marks'

type Ctx = CanvasRenderingContext2D

const METAL = {
  top: '#a3a9b4',
  bottom: '#747b88',
  light: '#d2d7de',
  dark: '#3e434e',
  edge: '#1a1d24',
}

const RUST = ['#6a3820', '#80472a', 'rgba(140,84,50,.55)', 'rgba(140,84,50,.25)']
const GRIME = 'rgba(38,30,22,.28)'

const SCREWS = [
  [9, 21],
  [199, 21],
  [9, 273],
  [199, 273],
] as const

const GRILLE = { x: 128, y: 75 }

const CHIPS = [
  [0, 60, 2, 7],
  [205, 118, 3, 9],
  [70, 279, 13, 3],
  [204, 40, 4, 4],
  [0, 196, 3, 5],
] as const

const SCREW_SLOPES = [0.4, -0.9, 0, 0.8]

export function drawHousing(ctx: Ctx): void {
  drawPlate(ctx)
  drawHinge(ctx)
  drawWear(ctx)
  SCREWS.forEach(([x, y], i) => drawScrew(ctx, x, y, i))
  drawDisplay(ctx)
  drawGrille(ctx)
  drawSticker(ctx)
}

function drawPlate(ctx: Ctx): void {
  const { width, height } = FACE

  for (let y = 0; y < height; y++) {
    const base = mixColor(METAL.top, METAL.bottom, y / height)

    const grainColor = noise(y) > 0.5 ? '#ffffff' : '#000000'

    fillRect(ctx, mixColor(base, grainColor, noise(y + 40) * 0.07), 0, y, width, 1)
  }

  fillRect(ctx, METAL.light, 2, 2, width - 4, 2)
  fillRect(ctx, METAL.light, 2, 2, 2, height - 4)
  fillRect(ctx, METAL.dark, 2, height - 5, width - 4, 3)
  fillRect(ctx, METAL.dark, width - 5, 3, 3, height - 6)
  fillRect(ctx, METAL.edge, 0, 0, width, 2)
  fillRect(ctx, METAL.edge, 0, height - 2, width, 2)
  fillRect(ctx, METAL.edge, 0, 0, 2, height)
  fillRect(ctx, METAL.edge, width - 2, 0, 2, height)
}

function drawHinge(ctx: Ctx): void {
  fillRect(ctx, '#2a2e37', 2, 2, FACE.width - 4, 10)

  for (const [x, width] of [
    [22, 44],
    [142, 44],
  ] as const) {
    fillRect(ctx, '#5a616e', x, 3, width, 8)
    fillRect(ctx, '#a8afba', x, 4, width, 2)
    fillRect(ctx, '#3a3f4a', x, 9, width, 2)

    for (let i = 11; i < width; i += 11) {
      fillRect(ctx, '#1f222a', x + i, 3, 1, 8)
    }
  }

  fillRect(ctx, 'rgba(0,0,0,.3)', 4, 12, FACE.width - 9, 2)
}

function drawWear(ctx: Ctx): void {
  drawStain(ctx, 199, 272, 17, RUST, 5)
  drawStain(ctx, 8, 22, 11, RUST, 9)
  drawStain(ctx, 70, 278, 8, RUST, 14)

  for (const [x, length] of [
    [193, 34],
    [197, 52],
    [201, 24],
  ] as const) {
    for (let i = 0; i < length; i++) {
      if (noise(x + i) > i / length - 0.2) {
        fillRect(ctx, 'rgba(122,70,40,.35)', x, 222 + i, 1, 1)
      }
    }
  }

  speckle(ctx, { x: 5, y: 14, width: 196, height: 260 }, 190, GRIME, 21)
  speckle(ctx, { x: 5, y: 14, width: 196, height: 260 }, 70, 'rgba(255,255,255,.16)', 33)

  for (const [x, y, width, height] of CHIPS) {
    fillRect(ctx, '#23262e', x, y, width, height)

    const edgeShift = x === 0 ? width : -1

    fillRect(ctx, '#c4cad4', x + edgeShift, y + 1, 1, Math.max(1, height - 2))
  }

  drawScratch(ctx, 22, 79, 46, -0.12, '#dde1e8', '#565c68')
  drawScratch(ctx, 34, 83, 24, 0.1, '#cfd4dc', '#5e6470')
  drawScratch(ctx, 150, 18, 38, 0.2, '#e2e6ec', '#5e6470')
  drawScratch(ctx, 24, 273, 40, -0.06, '#c2c8d2', '#454b56')
}

function drawScrew(ctx: Ctx, x: number, y: number, i: number): void {
  fillEllipse(ctx, x, y, 5, 5, '#2c3039')

  const rimColor = i === 3 ? '#7c5a44' : '#8d95a2'

  fillEllipse(ctx, x, y, 4, 4, rimColor)

  const faceColor = i === 3 ? '#9a7256' : '#b9c0ca'

  fillEllipse(ctx, x - 1, y - 1, 2, 2, faceColor)

  const slope = SCREW_SLOPES[i] ?? 0

  for (let step = -3; step <= 3; step++) {
    fillRect(ctx, '#23262e', x + step, y + step * slope, 1, 2)
  }
}

function drawDisplay(ctx: Ctx): void {
  const { x, y, width, height } = DISPLAY

  fillRect(ctx, '#4a505c', x - 5, y - 5, width + 10, height + 10)
  fillRect(ctx, '#2c3039', x - 5, y - 5, width + 10, 2)
  fillRect(ctx, '#c0c6d0', x - 5, y + height + 4, width + 10, 1)
  fillRect(ctx, '#16181e', x - 2, y - 2, width + 4, height + 4)
  fillRect(ctx, '#0a1410', x, y, width, height)

  for (let row = 0; row < height; row += 2) {
    fillRect(ctx, '#0e1b16', x, y + row, width, 1)
  }

  fillRect(ctx, '#050a08', x, y, width, 3)

  for (let row = 0; row < height; row++) {
    fillRect(ctx, 'rgba(190,230,220,.06)', x + 142 - Math.floor(row * 0.6), y + row, 18, 1)
  }

  for (let row = 0; row < height; row++) {
    fillRect(ctx, 'rgba(190,230,220,.05)', x + 166 - Math.floor(row * 0.6), y + row, 5, 1)
  }

  drawScratch(ctx, x + 6, y + 31, 30, -0.35, 'rgba(180,215,205,.3)', 'rgba(0,0,0,.4)')
  drawCrack(ctx, x + width, y)
  speckle(ctx, { x, y: y + height - 4, width, height: 4 }, 60, 'rgba(120,104,80,.4)', 8)
}

function drawCrack(ctx: Ctx, right: number, top: number): void {
  for (const [slope, length] of [
    [0.45, 23],
    [1.3, 11],
    [0.05, 14],
  ] as const) {
    for (let i = 1; i <= length; i++) {
      fillRect(
        ctx,
        'rgba(200,230,222,.42)',
        right - i,
        top + i * slope + noise(i * slope + 3) * 1.6,
        1,
        1,
      )
    }
  }
}

function drawGrille(ctx: Ctx): void {
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 14; i++) {
      const isClogged = noise(row * 17 + i) > 0.82

      const holeColor = isClogged ? '#5c5548' : '#1c1f26'

      fillRect(ctx, holeColor, GRILLE.x + i * 4, GRILLE.y + row * 4, 2, 2)
      fillRect(ctx, '#b4bac4', GRILLE.x + i * 4, GRILLE.y + row * 4 + 2, 2, 1)
    }
  }
}

function drawSticker(ctx: Ctx): void {
  const x = 78
  const y = 75

  fillRect(ctx, 'rgba(0,0,0,.25)', x + 1, y + 1, 34, 10)
  fillRect(ctx, '#cfc49c', x, y, 34, 10)

  for (let i = 0; i < 26; i++) {
    if (noise(i + 60) > 0.45) {
      fillRect(ctx, '#3a352a', x + 3 + i, y + 2, 1, 5)
    }
  }

  for (let i = 0; i < 10; i++) {
    const curlWidth = i > 6 ? 1 : 2

    fillRect(ctx, '#8b919d', x + 34 - i, y, curlWidth, Math.max(1, 6 - i))
  }

  fillRect(ctx, 'rgba(96,70,36,.35)', x, y + 7, 13, 3)
}

export function drawKeyWell(ctx: Ctx): void {
  for (const { x, y, width, height } of PAD_KEYS) {
    fillRect(ctx, '#565c68', x - 3, y - 3, width + 6, height + 4)
    fillRect(ctx, '#15171d', x - 2, y - 2, width + 4, height + 3)
    fillRect(ctx, '#bcc2cc', x - 2, y + height + 1, width + 4, 1)
  }
}
