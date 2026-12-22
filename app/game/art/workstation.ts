import { areaAt, type Area } from '../level'
import { fillEllipse, fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

export interface ScreenColors {
  screen: string
  text: string
  shine: string
  led: string
}

export interface ScreenRect {
  x: number
  y: number
  width: number
  height: number
}

export const SCREEN_OFF: ScreenColors = { screen: '#121816', text: '#1c2420', shine: '#26302c', led: '#3a1a1a' }
export const SCREEN_ON: ScreenColors = { screen: '#04301c', text: '#00dc82', shine: '#c8ffe6', led: '#00ff9a' }

const OUTDOOR: Area[] = ['yard', 'campus', 'peaks']
const CODE_LINES: [indent: number, width: number][] = [[0, 5], [2, 3]]

const isOutdoor = (x: number) => OUTDOOR.includes(areaAt(x))

export function screenOf(centerX: number, floor: number): ScreenRect {
  return isOutdoor(centerX)
    ? { x: centerX - 3, y: floor - 14, width: 6, height: 5 }
    : { x: centerX - 4, y: floor - 16, width: 8, height: 5 }
}

export function cursorOf(screen: ScreenRect): [x: number, y: number] {
  const last = CODE_LINES.length - 1
  const [indent, width] = CODE_LINES[last] ?? [0, 0]
  const end = Math.min(indent + width, screen.width - 3)
  return [screen.x + 2 + end, screen.y + 1 + last * 2]
}

export function drawWorkstation(ctx: Ctx, centerX: number, floor: number, colors: ScreenColors): void {
  if (isOutdoor(centerX)) drawLaptopSpot(ctx, centerX, floor, colors)
  else drawDesktopSpot(ctx, centerX, floor, colors)
}

function drawScreen(ctx: Ctx, screen: ScreenRect, colors: ScreenColors): void {
  fillRect(ctx, colors.screen, screen.x, screen.y, screen.width, screen.height)
  CODE_LINES.forEach(([indent, width], row) => {
    fillRect(ctx, colors.text, screen.x + 1 + indent, screen.y + 1 + row * 2, Math.min(width, screen.width - 2 - indent), 1)
  })
  fillRect(ctx, colors.shine, screen.x, screen.y, 1, 1)
}

function drawDesktopSpot(ctx: Ctx, c: number, f: number, colors: ScreenColors): void {
  fillEllipse(ctx, c + 2, f, 14, 2, '#00000066')
  drawChair(ctx, c + 9, f)
  fillRect(ctx, '#2c2a34', c + 1, f - 6, 4, 6)
  fillRect(ctx, '#3e3c48', c + 1, f - 6, 4, 1)
  fillRect(ctx, colors.led, c + 2, f - 4, 1, 1)
  fillRect(ctx, '#3a3440', c - 8, f - 8, 16, 2)
  fillRect(ctx, '#5a5262', c - 8, f - 8, 16, 1)
  fillRect(ctx, '#24202a', c - 7, f - 6, 2, 6)
  fillRect(ctx, '#24202a', c + 5, f - 6, 2, 6)
  fillRect(ctx, '#6a6672', c - 5, f - 17, 10, 7)
  fillRect(ctx, '#8a8692', c - 5, f - 17, 10, 1)
  fillRect(ctx, '#4a4652', c + 4, f - 17, 1, 7)
  fillRect(ctx, '#4a4652', c - 1, f - 10, 2, 1)
  drawScreen(ctx, screenOf(c, f), colors)
  fillRect(ctx, '#2a2a32', c - 5, f - 9, 9, 1)
  for (let k = 0; k < 9; k += 2) fillRect(ctx, '#4a4a56', c - 5 + k, f - 9, 1, 1)
}

function drawChair(ctx: Ctx, x: number, f: number): void {
  fillRect(ctx, '#1e2a40', x + 4, f - 12, 2, 7)
  fillRect(ctx, '#2c3c5a', x + 4, f - 12, 1, 6)
  fillRect(ctx, '#1e2a40', x, f - 6, 6, 2)
  fillRect(ctx, '#2c3c5a', x, f - 6, 6, 1)
  fillRect(ctx, '#3a3e48', x + 2, f - 4, 1, 3)
  fillRect(ctx, '#3a3e48', x, f - 1, 6, 1)
  fillRect(ctx, '#14161c', x, f, 1, 1)
  fillRect(ctx, '#14161c', x + 5, f, 1, 1)
}

function drawLaptopSpot(ctx: Ctx, c: number, f: number, colors: ScreenColors): void {
  fillEllipse(ctx, c + 3, f, 15, 2, '#00000066')
  fillRect(ctx, '#7a5434', c + 11, f - 4, 7, 1)
  fillRect(ctx, '#5a3c24', c + 12, f - 3, 1, 3)
  fillRect(ctx, '#5a3c24', c + 16, f - 3, 1, 3)
  fillRect(ctx, '#8a6040', c - 10, f - 7, 20, 2)
  fillRect(ctx, '#a87a50', c - 10, f - 7, 20, 1)
  fillRect(ctx, '#5a3c24', c - 8, f - 5, 2, 5)
  fillRect(ctx, '#5a3c24', c + 6, f - 5, 2, 5)
  fillRect(ctx, '#5a3c24', c - 7, f - 3, 14, 1)
  fillRect(ctx, '#8a8e9a', c - 4, f - 15, 8, 7)
  fillRect(ctx, '#aab0bc', c - 4, f - 15, 8, 1)
  drawScreen(ctx, screenOf(c, f), colors)
  fillRect(ctx, '#6a6e7a', c - 5, f - 8, 10, 1)
  fillRect(ctx, colors.led, c + 3, f - 8, 1, 1)
}
