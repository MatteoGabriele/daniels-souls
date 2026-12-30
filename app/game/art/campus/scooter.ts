import { drawSprite, fillRect, type Palette, type SpriteRows } from '#engine/pixel'

type Ctx = CanvasRenderingContext2D

const SCOOTER: SpriteRows = [
  '.........hhhh....',
  '............s....',
  '............sl...',
  '............gg...',
  '............gg...',
  '............gg...',
  '............ss...',
  '.............s...',
  '.............s...',
  '.ff..........sff.',
  '.kk.........gskk.',
  'kwwkggggggggggwwk',
  'kwwkddddddddddwwk',
  '.kk...........kk.',
]

const SCOOTER_COLORS: Palette = {
  h: '#e8ecf0',
  s: '#c0c8d4',
  l: '#ffe8b0',
  g: '#ffd23a',
  d: '#b8801a',
  f: '#8a92a2',
  k: '#0c0e14',
  w: '#8a92a2',
}

const RIDER: SpriteRows = [
  '...hh....',
  '...ss....',
  '..bbb....',
  '..bbbsst.',
  '..bbb..t.',
  '..pp...t.',
  '..pp...t.',
  '..pp....t',
  '..pp....t',
  '.ddddddd.',
  'k.......k',
]

export function drawScooter(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#00000066', x, floor - 1, SCOOTER[0]?.length ?? 0, 1)
  drawSprite(ctx, SCOOTER, SCOOTER_COLORS, x, floor - SCOOTER.length)
}

export function drawScooterRider(
  ctx: Ctx,
  x: number,
  floor: number,
  coat: string,
  facing: number,
): void {
  const colors: Palette = {
    h: '#4a3430',
    s: '#c89a7c',
    b: coat,
    p: '#4c5478',
    t: '#9aa2b0',
    d: '#d8a83a',
    k: '#2a2c38',
  }

  drawSprite(ctx, RIDER, colors, x, floor - RIDER.length, facing < 0)

  const lampX = facing > 0 ? x + 8 : x

  fillRect(ctx, '#ffe2a0', lampX, floor - 6, 1, 1)
}
