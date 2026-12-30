import { context2d } from '#engine/pixel'
import { GLYPH_HEIGHT, GLYPHS } from './logoFont'

const LETTER_GAP = 2
const WORD_GAP = 9
const LINE_REACH = 34
const LINE_ROW = 8
const PADDING = 4

const FILL = [
  '#fffaf0',
  '#fbf2e2',
  '#f6ead4',
  '#f0e1c6',
  '#e9d7b7',
  '#e1cca8',
  '#d8c09a',
  '#cfb48b',
  '#c5a77d',
  '#ba9a70',
  '#ae8c63',
  '#a17e57',
  '#93704c',
  '#856342',
  '#775639',
]

const OUTLINE = '#0a0406'
const SHADOW = '#6e1608'
const GLOW = '#ff6a1a'
const LINE = '#f0e1c6'
const SPARK = '#fff6dc'

const GLOW_RINGS = [
  [3, 0.08],
  [2, 0.12],
] as const

type Ctx = CanvasRenderingContext2D
type Dot = (x: number, y: number) => void

function textWidth(text: string): number {
  const textLength = [...text].reduce((width, char, i) => {
    const glyph = GLYPHS[char]
    const advance = glyph ? (glyph[0]?.length ?? 0) : WORD_GAP

    const gap = i > 0 ? LETTER_GAP : 0

    return width + advance + gap
  }, 0)

  return textLength
}

function forEachPixel(text: string, draw: Dot): void {
  let left = 0

  for (const char of text) {
    const glyph = GLYPHS[char]

    if (!glyph) {
      left += WORD_GAP + LETTER_GAP

      continue
    }

    glyph.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row.charAt(x) === '#') {
          draw(left + x, y)
        }
      }
    })

    left += (glyph[0]?.length ?? 0) + LETTER_GAP
  }
}

function spread(text: string, radius: number): [number, number][] {
  const points = new Map<string, [number, number]>()

  forEachPixel(text, (x, y) => {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy <= radius * radius + 1) {
          points.set(`${x + dx},${y + dy}`, [x + dx, y + dy])
        }
      }
    }
  })

  return [...points.values()]
}

function drawLine(ctx: Ctx, left: number, width: number, y: number): void {
  const center = left + width / 2

  for (let x = left; x < left + width; x++) {
    ctx.globalAlpha = Math.min(1, (1 - Math.abs(x - center) / (width / 2)) * 2.2)
    ctx.fillStyle = LINE
    ctx.fillRect(x, y, 1, 1)
  }

  ctx.globalAlpha = 1
}

function drawSpark(ctx: Ctx, x: number, y: number): void {
  ctx.fillStyle = LINE
  ctx.globalAlpha = 0.55
  ctx.fillRect(x - 2, y, 5, 1)
  ctx.fillRect(x, y - 2, 1, 5)
  ctx.globalAlpha = 1
  ctx.fillStyle = SPARK
  ctx.fillRect(x - 1, y, 3, 1)
  ctx.fillRect(x, y - 1, 1, 3)
}

export function drawLogo(canvas: HTMLCanvasElement, text: string): void {
  const width = textWidth(text)
  const left = PADDING + LINE_REACH

  canvas.width = width + left * 2
  canvas.height = GLYPH_HEIGHT + PADDING * 2 + 1

  const ctx = context2d(canvas)

  const dot = (color: string, x: number, y: number) => {
    ctx.fillStyle = color
    ctx.fillRect(left + x, PADDING + y, 1, 1)
  }

  const lineY = PADDING + LINE_ROW

  drawLine(ctx, PADDING, canvas.width - PADDING * 2, lineY)
  drawSpark(ctx, PADDING + 9, lineY)
  drawSpark(ctx, canvas.width - PADDING - 10, lineY)

  for (const [radius, alpha] of GLOW_RINGS) {
    ctx.globalAlpha = alpha

    for (const [x, y] of spread(text, radius)) {
      dot(GLOW, x, y)
    }
  }

  ctx.globalAlpha = 1

  for (const [x, y] of spread(text, 1)) {
    dot(OUTLINE, x, y)
  }

  forEachPixel(text, (x, y) => dot(SHADOW, x, y + 1))
  forEachPixel(text, (x, y) => dot(FILL[y] ?? '#fff', x, y))
}
