import { ROWS, TILE } from '../constants'
import { matteoDesk } from '../level'
import { addGlow, drawSprite, fillRect, mixColor, noise, recolor, type Palette, type SpriteRows } from '../pixel'

type Ctx = CanvasRenderingContext2D

export interface Desk {
  x: number
  facing: number
  tie: string
  phase: number
}

const FLOOR = (ROWS - 2) * TILE
export const WORKSTATION: SpriteRows = [
  '.....hhhh................',
  '....hhhhhh...........SMM.',
  '.cc.hhhsGGG..........SMM.',
  '.cc.hesssss..........SMM.',
  '.cc..ssss............SMM.',
  '.cc..jwtj............SMM.',
  '.cc.jjwtjja..........MMM.',
  '.cc.jjjjjj.a...KKKK...m..',
  '.cc.jjjjjj...dddddddddddd',
  '.cccccppppppp.l........l.',
  '.cccccppppppp.l........l.',
  '...m.......pp.l........l.',
  '...m.......pp.l........l.',
  '...m.......pp.l........l.',
  '...m.......pp.l........l.',
  '.mmmmm.....bbbl........l.',
]
const AGENT_ROWS: SpriteRows = WORKSTATION.map((row) => row.replace(/[dlKMSmc]/g, '.'))
const FURNITURE_ROWS: SpriteRows = WORKSTATION.map((row) => row.replace(/[^dlKMSmc]/g, '.'))
const MOUSTACHE_ROW = 4
const MATTEO_ROWS: SpriteRows = AGENT_ROWS.map((row, i) => (i === MOUSTACHE_ROW ? '.....sqqqq...............' : row))
export const WORKSTATION_PALETTE: Palette = {
  h: '#24202a', s: '#d8a888', G: '#0a0a0e', e: '#c8d4dc', j: '#2a2e38', w: '#e6edf5', a: '#3a3f4a',
  p: '#16181e', b: '#060608', c: '#4a5060', m: '#7a808e', d: '#e0e4ea', l: '#9a9eaa', K: '#3a3e48',
  M: '#14161c', S: '#1e2a40',
}
const OUTLINE = recolor(WORKSTATION_PALETTE, '#0a0c12')
const OFFICE_SHADE = 0.45
const shaded = (palette: Palette): Palette => Object.fromEntries(Object.entries(palette).map(([key, color]) => [key, mixColor(color, '#0a0c14', OFFICE_SHADE)]))
const MATTEO_COLORS = shaded({ ...WORKSTATION_PALETTE, h: '#5a3a24', q: '#3a2216', t: '#ff9f40' })
const MATTEO_FLASH = recolor(MATTEO_COLORS, '#d8ffe9')
const TIES = ['#00dc82', '#ff3a9a', '#ff9f40', '#7ab0ff']
const SCREEN_GLOW = ['#9ad0ff', '#7ab8e8', '#a8c4f0']
const WIDTH = WORKSTATION[0]?.length ?? 0
const HEIGHT = WORKSTATION.length
const HANDS = { col: 12, row: 7 }
export const SCREEN = { col: 21, top: 1, height: 5 }
const DESK_XS = [804, 840, 876, 912, 1060, 1096, 1132, 1168, matteoDesk.x, 1336, 1372]

export const DESKS: Desk[] = DESK_XS.map((x, i) => ({ x, facing: 1, tie: TIES[i % TIES.length] ?? '#00dc82', phase: (i * 7) % 11 }))

export const isMatteoDesk = (desk: Desk) => desk.x === matteoDesk.x

const leftOf = (desk: Desk) => desk.x - 6
const top = FLOOR - HEIGHT
const columnX = (desk: Desk, col: number) => (desk.facing > 0 ? leftOf(desk) + col : leftOf(desk) + WIDTH - 1 - col)

export function drawSeatedAgent(ctx: Ctx, desk: Desk): void {
  const flip = desk.facing < 0
  const palette: Palette = { ...WORKSTATION_PALETTE, t: desk.tie }
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1]] as const) drawSprite(ctx, AGENT_ROWS, OUTLINE, leftOf(desk) + dx, top + dy, flip)
  drawSprite(ctx, WORKSTATION, palette, leftOf(desk), top, flip)
}

export function drawEmptyDesk(ctx: Ctx, desk: Desk): void {
  drawSprite(ctx, FURNITURE_ROWS, WORKSTATION_PALETTE, leftOf(desk), top)
}

export function drawSeatedMatteo(ctx: Ctx, shake: number, flash: boolean): void {
  const left = matteoDesk.x - 6 + shake
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1]] as const) drawSprite(ctx, MATTEO_ROWS, OUTLINE, left + dx, top + dy)
  drawSprite(ctx, MATTEO_ROWS, flash ? MATTEO_FLASH : MATTEO_COLORS, left, top)
}

export function drawTyping(ctx: Ctx, desk: Desk, clock: number): void {
  const glow = noise(Math.floor(clock * 3) + desk.phase) > 0.96 ? '#ffffff' : SCREEN_GLOW[desk.phase % SCREEN_GLOW.length] ?? '#9ad0ff'
  fillRect(ctx, glow, columnX(desk, SCREEN.col), top + SCREEN.top, 1, SCREEN.height)
  addGlow(ctx, 'rgba(120,170,240,.3)', columnX(desk, SCREEN.col - 3), top + 4, 8, 0.6)
  const tap = Math.floor(clock * 16 + desk.phase) % 2
  fillRect(ctx, WORKSTATION_PALETTE.s ?? '#d8a888', columnX(desk, HANDS.col), top + HANDS.row - tap, 1, 1)
  fillRect(ctx, WORKSTATION_PALETTE.s ?? '#d8a888', columnX(desk, HANDS.col + 2), top + HANDS.row - (1 - tap), 1, 1)
  if (Math.floor(clock * 11 + desk.phase * 3) % 3 === 0) fillRect(ctx, '#ffffff', columnX(desk, 15 + (desk.phase % 4)), top + HANDS.row - 1, 1, 1)
  drawCodeGlyph(ctx, desk, clock)
}

function drawCodeGlyph(ctx: Ctx, desk: Desk, clock: number): void {
  const rise = (clock * 0.7 + desk.phase * 0.13) % 1
  if (rise > 0.6) return
  ctx.globalAlpha = 1 - rise / 0.6
  const x = columnX(desk, SCREEN.col + 1)
  const y = top - 4 - rise * 14
  fillRect(ctx, '#3ae89a', x - 1, y, 1, 3)
  fillRect(ctx, '#3ae89a', x + 2, y, 1, 3)
  fillRect(ctx, '#3ae89a', x, y + 1, 2, 1)
  ctx.globalAlpha = 1
}
