import { drawText, fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

interface Parcel {
  x: number
  bottom: number
  width: number
  height: number
}

interface Cardboard {
  fill: string
  light: string
  dark: string
}

const CARDBOARD: Cardboard[] = [
  { fill: '#8a6a44', light: '#a8845a', dark: '#5e462c' },
  { fill: '#a08050', light: '#bc9a68', dark: '#6e5634' },
  { fill: '#7a5c3c', light: '#967450', dark: '#523c26' },
]
const TAPE = '#c8b088'
const LABEL = { paper: '#e0d8c0', ink: '#a02430', width: 15, height: 7 }
const MIN_STACK_HEIGHT = 7

export function drawParcel(ctx: Ctx, { x, bottom, width, height }: Parcel, random: () => number): void {
  const color = CARDBOARD[Math.floor(random() * CARDBOARD.length)] ?? CARDBOARD[0]
  if (!color) return
  const top = bottom - height
  fillRect(ctx, color.fill, x, top, width, height)
  fillRect(ctx, color.light, x, top, width, 1)
  fillRect(ctx, color.dark, x + width - 1, top, 1, height)
  fillRect(ctx, color.dark, x, bottom - 1, width, 1)
  const center = x + Math.floor(width / 2)
  if (width < LABEL.width + 2 || height < LABEL.height + 2) {
    fillRect(ctx, TAPE, center - 1, top, 2, Math.min(4, height - 1))
    return
  }
  const labelX = center - Math.floor(LABEL.width / 2)
  const labelY = top + Math.floor((height - LABEL.height) / 2)
  fillRect(ctx, LABEL.paper, labelX, labelY, LABEL.width, LABEL.height)
  drawText(ctx, 'NPM', labelX + 2, labelY + 1, LABEL.ink)
}

export function drawParcelRow(ctx: Ctx, row: { left: number; right: number; bottom: number; room: number }, random: () => number): void {
  let x = row.left
  while (x + 8 <= row.right) {
    const width = Math.min(row.right - x, random() > 0.45 ? 17 + Math.floor(random() * 4) : 8 + Math.floor(random() * 5))
    const height = 9 + Math.floor(random() * 5)
    drawParcel(ctx, { x, bottom: row.bottom, width, height }, random)
    const left = row.room - height
    if (left >= MIN_STACK_HEIGHT && random() > 0.3) {
      drawParcel(ctx, { x: x + 1, bottom: row.bottom - height, width: width - 2, height: MIN_STACK_HEIGHT + Math.floor(random() * (left - MIN_STACK_HEIGHT)) }, random)
    }
    x += width + 1
  }
}

export function drawParcelPile(ctx: Ctx, pile: { x: number; floor: number; rows: number }, random: () => number): void {
  let bottom = pile.floor
  for (let row = 0; row < pile.rows; row++) {
    const count = pile.rows - row
    const height = 10 + Math.floor(random() * 3)
    for (let i = 0; i < count; i++) {
      drawParcel(ctx, { x: pile.x + row * 9 + i * 19, bottom, width: 18, height }, random)
    }
    bottom -= height
  }
}
