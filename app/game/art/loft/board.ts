import { addGlow, drawText, fillRect, noise } from '../../pixel'
import { DUCT, PROJECTION } from './layout'

type Ctx = CanvasRenderingContext2D

interface Port {
  from: string
  to?: string
  isLost?: boolean
}

const PORTS: Port[] = [
  { from: 'BABEL', to: 'SWC' },
  { from: 'WEBPACK', to: 'RSPACK' },
  { from: 'ROLLUP', to: 'ROLLDOWN' },
  { from: 'ESLINT', to: 'OXLINT' },
  { from: 'PRETTIER', to: 'OXFMT' },
  { from: 'TYPESCRIPT', to: 'GO !', isLost: true },
  { from: 'NUXT' },
]
const LINE = 7
const INK = '#c4dcea'
const RUST = '#ff9c62'
const RED = '#ff6a62'
const DONE = '#7ae0b0'
const TICK = [[0, 2], [1, 3], [2, 4], [3, 2], [4, 1], [5, 0]] as const

export function drawProjector(ctx: Ctx): void {
  const x = PROJECTION.x + PROJECTION.width / 2
  fillRect(ctx, '#2a3540', x - 1, DUCT.y + DUCT.height, 2, 3)
  fillRect(ctx, '#141c24', x - 7, DUCT.y + DUCT.height + 2, 14, 5)
  fillRect(ctx, '#6a7c8a', x - 7, DUCT.y + DUCT.height + 2, 14, 1)
}

export function drawPortBoard(ctx: Ctx, clock: number): void {
  const { x, y, width, height } = PROJECTION
  const power = noise(Math.floor(clock * 12)) > 0.03 ? 1 : 0.7
  ctx.globalCompositeOperation = 'lighter'
  fillRect(ctx, `rgba(60,104,150,${0.26 * power})`, x, y, width, height)
  fillRect(ctx, `rgba(90,140,190,${0.12 * power})`, x + 3, y + 3, width - 6, height - 6)
  ctx.globalCompositeOperation = 'source-over'
  fillRect(ctx, '#e8f8ff', x + width / 2 - 1, DUCT.y + DUCT.height + 6, 3, 1)
  addGlow(ctx, 'rgba(150,205,255,.6)', x + width / 2, DUCT.y + DUCT.height + 6, 9, power)
  addGlow(ctx, 'rgba(80,140,200,.25)', x + width / 2, y + height / 2, 60, 0.6 * power)
  drawText(ctx, 'PORT TO RUST', x + 25, y + 4, RUST)
  PORTS.forEach((port, i) => drawPort(ctx, x + 6, y + 14 + i * LINE, port))
}

function drawPort(ctx: Ctx, x: number, y: number, { from, to, isLost }: Port): void {
  if (to && !isLost) for (const [dx, dy] of TICK) fillRect(ctx, DONE, x + dx, y + dy, 1, 1)
  else if (!to) for (const [dx, dy, width, height] of [[0, 0, 5, 1], [0, 4, 5, 1], [0, 0, 1, 5], [4, 0, 1, 5]] as const) fillRect(ctx, INK, x + dx, y + dy, width, height)
  drawText(ctx, from, x + 9, y, isLost ? '#7a94a6' : INK)
  if (to) drawText(ctx, `>${to}`, x + 10 + from.length * 4, y, isLost ? RED : RUST)
  if (!isLost) return
  fillRect(ctx, RED, x + 7, y + 2, from.length * 4 + 3, 1)
  for (let i = 0; i < 5; i++) for (const dx of [i, 4 - i]) fillRect(ctx, RED, x + dx, y + i, 1, 1)
}
