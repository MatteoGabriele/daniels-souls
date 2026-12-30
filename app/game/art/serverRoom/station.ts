import { noise } from '#engine/math'
import { addGlow, fillRect } from '#engine/pixel'
import type { TechnicianArt } from './technicianArt'
import { drawFigure } from './technicians'
import { type Eye, FLOOR, HALL, projectX, projectY } from './view'

type Ctx = CanvasRenderingContext2D

interface Screen {
  dx: number
  dy: number
  phase: number
}

const DEPTH = 1.12
const CENTER = 2740
const SCREEN = { width: 17, height: 12 }
const WALL = { width: 78, height: 44, top: 70 }
const CONSOLE = { width: 64, height: 11 }
const CODE = ['#5a8a98', '#7ab0bc', '#3e6472', '#a8ccd4']

const OPERATORS = [
  { x: CENTER - 20, phase: 0 },
  { x: CENTER + 17, phase: 7 },
]

const SCREENS: Screen[] = Array.from({ length: 12 }, (_, i) => ({
  dx: 3 + (i % 4) * 18.5,
  dy: 2 + Math.floor(i / 4) * 14,
  phase: i * 5,
}))

export function drawStation(
  ctx: Ctx,
  art: TechnicianArt,
  eye: Eye,
  walls: Float32Array,
  clock: number,
): void {
  const center = Math.round(projectX(eye, CENTER, DEPTH))
  const left = center - WALL.width / 2

  const hangerOffsets = [10, WALL.width - 12]

  for (const dx of hangerOffsets) {
    fillRect(ctx, '#0c1014', left + dx, HALL.top, 2, WALL.top - HALL.top)
  }

  fillRect(ctx, '#07090c', left, WALL.top, WALL.width, WALL.height)
  fillRect(ctx, '#1c252d', left, WALL.top, WALL.width, 1)

  for (const screen of SCREENS) {
    drawScreen(ctx, Math.round(left + screen.dx), WALL.top + screen.dy, screen.phase, clock)
  }

  addGlow(ctx, 'rgba(110,165,185,.28)', center, WALL.top + 24, 50, 0.6)
  drawConsole(ctx, center, clock)

  for (const { x, phase } of OPERATORS) {
    const reading = noise(Math.floor((clock + phase) / 4) + phase) > 0.65

    drawFigure(ctx, art, eye, walls, {
      x,
      depth: DEPTH - 0.03,
      pose: reading ? 'tablet' : 'away',
      flip: phase > 0,
    })
  }
}

function drawConsole(ctx: Ctx, center: number, clock: number): void {
  const floor = Math.round(projectY(FLOOR, DEPTH))
  const left = center - CONSOLE.width / 2
  const top = floor - CONSOLE.height

  fillRect(ctx, '#07090c', left + 2, top, CONSOLE.width - 4, CONSOLE.height)
  fillRect(ctx, '#3a505a', left, top, CONSOLE.width, 1)

  for (let i = 0; i < 4; i++) {
    const x = left + 4 + i * 15

    fillRect(ctx, '#0a0e14', x, top - 7, 11, 6)
    fillRect(ctx, '#1c3640', x + 1, top - 6, 9, 4)

    fillRect(
      ctx,
      '#8abcc8',
      x + 2,
      top - 5 + (Math.floor(clock * 2 + i) % 2),
      4 + ((Math.floor(clock) + i * 2) % 4),
      1,
    )

    fillRect(ctx, '#0a0e14', x + 5, top - 1, 1, 1)
  }
}

function drawScreen(ctx: Ctx, x: number, y: number, phase: number, clock: number): void {
  fillRect(ctx, '#05080d', x, y, SCREEN.width, SCREEN.height)

  if (phase % 3 === 0) {
    drawCode(ctx, x, y, phase, clock)
  } else if (phase % 3 === 1) {
    drawLoad(ctx, x, y, phase, clock)
  } else {
    drawHeatMap(ctx, x, y, phase, clock)
  }
}

function drawCode(ctx: Ctx, x: number, y: number, phase: number, clock: number): void {
  const scroll = Math.floor(clock * 4 + phase)

  for (let line = 0; line < 5; line++) {
    const index = scroll + line
    const indent = (index * 3) % 4

    fillRect(
      ctx,
      CODE[(index + phase) % CODE.length] ?? '#5a8a98',
      x + 1 + indent,
      y + 1 + line * 2,
      3 + ((index * 7 + phase) % 9),
      1,
    )
  }
}

function drawLoad(ctx: Ctx, x: number, y: number, phase: number, clock: number): void {
  const scroll = Math.floor(clock * 3) + phase * 20

  for (let i = 0; i < SCREEN.width - 2; i++) {
    const height = 2 + Math.floor(noise(Math.floor((scroll + i) / 2)) * 7)

    fillRect(ctx, '#12262e', x + 1 + i, y + SCREEN.height - 1 - height, 1, height)
    fillRect(ctx, '#7ab0bc', x + 1 + i, y + SCREEN.height - 1 - height, 1, 1)
  }
}

function drawHeatMap(ctx: Ctx, x: number, y: number, phase: number, clock: number): void {
  const beat = Math.floor(clock * 0.7)

  for (let i = 0; i < 15; i++) {
    const isBeating = i % 4 === beat % 4
    const change = isBeating ? beat : 0
    const heat = noise(phase * 40 + i + change)
    const coolColor = heat > 0.5 ? '#3e6472' : '#182a32'

    const heatColor = heat > 0.93 ? '#c07a30' : coolColor

    const col = i % 5
    const row = Math.floor(i / 5)

    fillRect(ctx, heatColor, x + 1 + col * 3, y + 2 + row * 3, 2, 2)
  }
}
