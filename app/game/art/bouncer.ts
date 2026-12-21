import { bouncer } from '../level'
import { drawSprite, fillEllipse, fillRect, type Palette, type SpriteRows } from '../pixel'

type Ctx = CanvasRenderingContext2D

const BOUNCER: SpriteRows = [
  '.......ssss.........',
  '......sSSsss........',
  '.....sSsssssss......',
  '.....ssssssssss.....',
  '.....skkkkkkkkk.....',
  '.....sskLLkkLLk.....',
  '.....essssssssss....',
  '.....ssssssmmms.....',
  '......esssssss......',
  '....bbbbbwwwbbbbb...',
  '..bbbbbbbwrwbbbbbbb.',
  '.Bbbbbbbbwrwbbbbbbbb',
  '.Bbbbbbbbwrwwbbbbbbb',
  '.Bbbbbbbbwrwwwbbbbbb',
  '.Bbbbbbbbwwwwwwbbbbb',
  '.Bbbbbbbbwwwwwwbbbbb',
  '.bbbbbbbbbwwwwbbbbb.',
  '..bbbbbbbbbbbbbbbbb.',
  '...bbbbbbbbbbbbbbb..',
  '....ppppppppppppp...',
  '....pppppp.pppppp...',
  '....ppppp...ppppp...',
  '....ppppp...ppppp...',
  '...ooooooo..ooooooo.',
]

const COLORS: Palette = {
  s: '#c58a64', S: '#e8b088', k: '#0c0c10', L: '#8a9aba', b: '#2c2c44', B: '#4a4a6a', w: '#e8e4dc',
  r: '#9a1a2a', p: '#16161e', o: '#050508', e: '#c8c8d0', m: '#6a3020',
}
const SEAM = '#0c0c14'
const WIDTH = BOUNCER[0]?.length ?? 0
const HEIGHT = BOUNCER.length
const ASIDE_DISTANCE = 26
const ASIDE_TIME = 0.8

export function drawBouncer(ctx: Ctx, openedAt: number | null, beat: number, clock: number, open: boolean): void {
  const aside = open ? Math.min(1, openedAt === null ? 1 : (clock - openedAt) / ASIDE_TIME) : 0
  const nod = ((beat % 1) + 1) % 1 < 0.15 ? 1 : 0
  const x = Math.round(bouncer.x + aside * ASIDE_DISTANCE)
  const left = x - WIDTH / 2
  const top = bouncer.y - HEIGHT + nod
  fillEllipse(ctx, x, bouncer.y, 10, 2, 'rgba(0,0,0,.4)')
  drawSprite(ctx, BOUNCER, COLORS, left, top, true)
  drawFoldedArms(ctx, left, top)
}

function drawFoldedArms(ctx: Ctx, left: number, top: number): void {
  const dot = (col: number, row: number, color: string) => fillRect(ctx, color, left + WIDTH - 1 - col, top + row, 1, 1)
  const skin = COLORS.s ?? '#fff'
  const sleeve = COLORS.b ?? '#000'
  const shine = COLORS.B ?? sleeve
  for (let col = 4; col <= 16; col++) {
    dot(col, 11, shine)
    dot(col, 12, sleeve)
    dot(col, 13, sleeve)
    dot(col, 14, SEAM)
  }
  for (const [col, row] of [[17, 11], [17, 12], [3, 12], [3, 13]] as const) dot(col, row, skin)
}
