export type Palette = Record<string, string>
export type SpriteRows = readonly string[]

export function context2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas 2D context is not available.')
  return ctx
}

export function seededRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

export function fillRect(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, width: number, height: number): void {
  ctx.fillStyle = color
  ctx.fillRect(Math.round(x), Math.round(y), width, height)
}

export function fillEllipse(ctx: CanvasRenderingContext2D, centerX: number, centerY: number, radiusX: number, radiusY: number, color: string): void {
  const rows = Math.max(1, Math.round(radiusY))
  ctx.fillStyle = color
  for (let row = -rows; row <= rows; row++) {
    const half = Math.round(radiusX * Math.sqrt(Math.max(0, 1 - (row / rows) ** 2)))
    ctx.fillRect(Math.round(centerX - half), Math.round(centerY + row), half * 2 + 1, 1)
  }
}

export function drawRing(ctx: CanvasRenderingContext2D, centerX: number, centerY: number, radius: number, color: string, squash = 1): void {
  const points = Math.max(16, Math.round(radius * 7))
  ctx.fillStyle = color
  for (let i = 0; i < points; i++) {
    const angle = (i / points) * Math.PI * 2
    ctx.fillRect(Math.round(centerX + Math.cos(angle) * radius), Math.round(centerY + Math.sin(angle) * radius * squash), 1, 1)
  }
}

export function drawSprite(ctx: CanvasRenderingContext2D, rows: SpriteRows, palette: Palette, x: number, y: number, flip = false, scale = 1): void {
  const width = rows[0]?.length ?? 0
  const left = Math.round(x)
  const top = Math.round(y)
  rows.forEach((row, rowIndex) => {
    for (let col = 0; col < row.length; col++) {
      const color = palette[row.charAt(col)]
      if (!color) continue
      const drawCol = flip ? width - 1 - col : col
      ctx.fillStyle = color
      ctx.fillRect(left + drawCol * scale, top + rowIndex * scale, scale, scale)
    }
  })
}

export function recolor(palette: Palette, color: string): Palette {
  return Object.fromEntries(Object.keys(palette).map((key) => [key, color]))
}

export function shrinkSprite(rows: SpriteRows, scale: number): SpriteRows {
  const width = Math.max(1, Math.round((rows[0]?.length ?? 0) * scale))
  const height = Math.max(1, Math.round(rows.length * scale))
  return Array.from({ length: height }, (_, y) => {
    const source = rows[Math.min(rows.length - 1, Math.floor(y / scale))] ?? ''
    return Array.from({ length: width }, (_, x) => source.charAt(Math.min(source.length - 1, Math.floor(x / scale)))).join('')
  })
}

export function mixColor(from: string, to: string, amount: number): string {
  const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16)
  const mixed = [0, 1, 2].map((i) => Math.round(channel(from, i) + (channel(to, i) - channel(from, i)) * amount))
  return `#${mixed.map((value) => value.toString(16).padStart(2, '0')).join('')}`
}

export function noise(seed: number): number {
  const value = Math.sin(seed * 12.9898) * 43758.5453
  return value - Math.floor(value)
}

const GLYPHS: Record<string, string> = {
  A: '010101111101101', B: '110101110101110', C: '111100100100111', D: '110101101101110', E: '111100110100111', F: '111100110100100', G: '111100101101111', H: '101101111101101',
  I: '111010010010111', J: '001001001101111', K: '101101110101101', L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '111101101101111',
  P: '111101111100100', Q: '010101101110011', R: '110101110101101', S: '111100111001111', T: '111010010010010',
  U: '101101101101111', V: '101101101101010', W: '101101111111101', X: '101101010101101', Y: '101101010010010', Z: '111001010100111', '+': '000010111010000', '<': '001010100010001', '>': '100010001010100', '/': '001001010100100', '{': '011010110010011', '}': '110010011010110', '!': '010010010000010', '%': '101001010100101',
  '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111',
  '4': '101101111001001', '5': '111100111001111', '6': '111100111101111', '7': '111001010010010',
  '8': '111101111101111', '9': '111101111001111',
}

export function drawText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color: string, scale = 1): void {
  ctx.fillStyle = color
  ;[...text].forEach((char, index) => {
    const glyph = GLYPHS[char]
    if (!glyph) return
    for (let i = 0; i < 15; i++) {
      if (glyph[i] !== '1') continue
      ctx.fillRect(Math.round(x + index * 4 * scale + (i % 3) * scale), Math.round(y + Math.floor(i / 3) * scale), scale, scale)
    }
  })
}

const glowCache = new Map<string, HTMLCanvasElement>()

function glowImage(color: string, radius: number): HTMLCanvasElement {
  const key = `${color}|${radius}`
  const cached = glowCache.get(key)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = radius * 2
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const gradient = ctx.createRadialGradient(radius, radius, 0, radius, radius, radius)
    gradient.addColorStop(0, color)
    gradient.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, radius * 2, radius * 2)
  }
  glowCache.set(key, canvas)
  return canvas
}

export function addGlow(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, radius: number, alpha = 1): void {
  const size = Math.max(1, Math.round(radius / 2) * 2)
  ctx.globalCompositeOperation = 'lighter'
  ctx.globalAlpha = alpha
  ctx.drawImage(glowImage(color, size), Math.round(x - size), Math.round(y - size))
  ctx.globalAlpha = 1
  ctx.globalCompositeOperation = 'source-over'
}
