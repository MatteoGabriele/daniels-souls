import { context2d, type SpriteRows } from '../pixel'

const GLYPHS: Record<string, SpriteRows> = {
  D: [
    '########..',
    '.##....##.',
    '.##.....##',
    '.##.....##',
    '.##.....##',
    '.##.....##',
    '.##.....##',
    '.##.....##',
    '.##.....##',
    '.##.....##',
    '.##....##.',
    '########..',
  ],
  A: [
    '....##....',
    '....##....',
    '...#.##...',
    '...#.##...',
    '..#...##..',
    '..#...##..',
    '..######..',
    '.#.....##.',
    '.#.....##.',
    '.#.....##.',
    '#......##.',
    '###...####',
  ],
  R: [
    '########..',
    '.##....##.',
    '.##.....##',
    '.##.....##',
    '.##....##.',
    '.######...',
    '.##..##...',
    '.##...##..',
    '.##...##..',
    '.##....##.',
    '.##....##.',
    '####...###',
  ],
  K: [
    '####..###',
    '.##....#.',
    '.##...#..',
    '.##..#...',
    '.##.#....',
    '.####....',
    '.##.##...',
    '.##..##..',
    '.##..##..',
    '.##...##.',
    '.##...##.',
    '####..###',
  ],
  G: [
    '..######.',
    '.##....##',
    '##......#',
    '##.......',
    '##.......',
    '##.......',
    '##...####',
    '##.....##',
    '##.....##',
    '.##....##',
    '.##...###',
    '..####..#',
  ],
  E: [
    '#########',
    '.##.....#',
    '.##......',
    '.##......',
    '.##...#..',
    '.######..',
    '.##...#..',
    '.##......',
    '.##......',
    '.##......',
    '.##.....#',
    '#########',
  ],
  O: [
    '..#####..',
    '.##...##.',
    '##.....##',
    '##.....##',
    '##.....##',
    '##.....##',
    '##.....##',
    '##.....##',
    '##.....##',
    '##.....##',
    '.##...##.',
    '..#####..',
  ],
}

const GLYPH_HEIGHT = 12
const LETTER_GAP = 2
const WORD_GAP = 8
const PADDING = 3
const SWASH_GAP = 3
const FILL = ['#fffaf0', '#f4ead6', '#ebdfc6', '#e0d2b6', '#d4c4a6', '#c8b696', '#bba886', '#ad9a78', '#9f8c6b', '#917e5f', '#837153', '#746448']
const OUTLINE = '#0a0406'
const SHADOW = '#5a0c14'

type Ctx = CanvasRenderingContext2D

function textWidth(text: string): number {
  return [...text].reduce((width, char, i) => {
    const glyph = GLYPHS[char]
    const advance = glyph ? (glyph[0]?.length ?? 0) : WORD_GAP
    return width + advance + (i > 0 ? LETTER_GAP : 0)
  }, 0)
}

function forEachPixel(text: string, draw: (x: number, y: number) => void): void {
  let left = 0
  for (const char of text) {
    const glyph = GLYPHS[char]
    if (!glyph) {
      left += WORD_GAP + LETTER_GAP
      continue
    }
    glyph.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) if (row.charAt(x) === '#') draw(left + x, y)
    })
    left += (glyph[0]?.length ?? 0) + LETTER_GAP
  }
}

function drawSwash(ctx: Ctx, width: number, y: number): void {
  const center = width / 2
  for (let x = 0; x < width; x++) {
    const fade = 1 - Math.abs(x - center) / center
    if (fade <= 0.04) continue
    ctx.globalAlpha = Math.min(1, fade * 1.6)
    ctx.fillStyle = FILL[Math.round((1 - fade) * (FILL.length - 1))] ?? '#fff'
    ctx.fillRect(PADDING + x, y, 1, 1)
  }
  ctx.globalAlpha = 1
}

export function drawLogo(canvas: HTMLCanvasElement, text: string): void {
  const width = textWidth(text)
  canvas.width = width + PADDING * 2
  canvas.height = GLYPH_HEIGHT + SWASH_GAP + 1 + PADDING * 2
  const ctx = context2d(canvas)
  const dot = (color: string, x: number, y: number) => {
    ctx.fillStyle = color
    ctx.fillRect(PADDING + x, PADDING + y, 1, 1)
  }
  forEachPixel(text, (x, y) => {
    for (let dy = -1; dy <= 2; dy++) for (let dx = -1; dx <= 1; dx++) dot(OUTLINE, x + dx, y + dy)
  })
  forEachPixel(text, (x, y) => dot(SHADOW, x, y + 1))
  forEachPixel(text, (x, y) => dot(FILL[y] ?? '#fff', x, y))
  drawSwash(ctx, width, PADDING + GLYPH_HEIGHT + SWASH_GAP)
}
