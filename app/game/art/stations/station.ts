import { fillRect } from '#engine/pixel'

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

export interface Station {
  screen: ScreenRect
  signTop: number
  draw: (ctx: Ctx, centerX: number, floor: number, colors: ScreenColors) => void
}

export const SCREEN_OFF: ScreenColors = {
  screen: '#121816',
  text: '#1c2420',
  shine: '#26302c',
  led: '#3a1a1a',
}

export const SCREEN_ON: ScreenColors = {
  screen: '#04301c',
  text: '#00dc82',
  shine: '#c8ffe6',
  led: '#00ff9a',
}

const CODE_LINES: [indent: number, width: number][] = [
  [0, 5],
  [2, 3],
]

export function cursorOf(screen: ScreenRect): [x: number, y: number] {
  const last = CODE_LINES.length - 1
  const [indent, width] = CODE_LINES[last] ?? [0, 0]
  const end = Math.min(indent + width, screen.width - 3)

  return [screen.x + 2 + end, screen.y + 1 + last * 2]
}

export function drawScreen(ctx: Ctx, screen: ScreenRect, colors: ScreenColors): void {
  fillRect(ctx, colors.screen, screen.x, screen.y, screen.width, screen.height)

  CODE_LINES.forEach(([indent, width], row) => {
    fillRect(
      ctx,
      colors.text,
      screen.x + 1 + indent,
      screen.y + 1 + row * 2,
      Math.min(width, screen.width - 2 - indent),
      1,
    )
  })

  fillRect(ctx, colors.shine, screen.x, screen.y, 1, 1)
}
