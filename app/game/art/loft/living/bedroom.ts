import { clamp } from '#engine/math'
import { drawSprite, fillRect, mixColor, type Palette, type SpriteRows } from '#engine/pixel'
import { drawSticker } from '../sticker'
import { BED, BOOKCASE, LIVING, TABLE } from './layout'

type Ctx = CanvasRenderingContext2D

const { floor: FLOOR } = LIVING
const WOOD = { dark: '#3c281c', mid: '#6a4a34', light: '#9a7450' }
const FRAME = { dark: '#1c1416', mid: '#4a3230', light: '#a08070' }

const TOWER: SpriteRows = [
  'aaaaaaaa',
  'aaabaaaa',
  'aabbbaaa',
  'ccbdbccc',
  'ccbbbccc',
  'ccbdbccc',
  'ccbbbbbc',
  'cbbdbdbb',
  'cbbbbbbb',
  'bbbdbdbb',
  'eeeeeeee',
  'eefefeee',
]

const ROCKET: SpriteRows = [
  'aaaaaaaw',
  'awaawaaa',
  'aaawwaaa',
  'aawwwwaa',
  'aawvvwaa',
  'aawvvwaa',
  'aawwwwaa',
  'avwwwwva',
  'avaffava',
  'aaaffaaa',
  'waaafaaa',
  'aaaaaawa',
]

const CLIFF: SpriteRows = [
  'aaaaaaaa',
  'aawaaaaa',
  'aaraaaaa',
  'aawaaaaa',
  'ggggaaaa',
  'kggggaaa',
  'kkkkgaaa',
  'kkkkkaaa',
  'kkkkksss',
  'kkkkssfs',
  'kkksssss',
  'sfssssfs',
]

const PRINTS: { rows: SpriteRows; palette: Palette }[] = [
  {
    rows: TOWER,
    palette: { a: '#c05a3c', b: '#f4d8a4', c: '#dc8c50', d: '#7a3428', e: '#4a1c22', f: '#e8c890' },
  },
  { rows: ROCKET, palette: { a: '#2a2050', w: '#f0ecfa', v: '#8a6ad0', f: '#ffa050' } },
  {
    rows: CLIFF,
    palette: {
      a: '#a8c8d8',
      w: '#f4f4f0',
      r: '#c83c3c',
      g: '#4a9a58',
      k: '#5a5448',
      s: '#2c6c8c',
      f: '#d8ecf0',
    },
  },
]

const BLUES = [
  '#1c3a66',
  '#24487c',
  '#2f5c9c',
  '#3a72c0',
  '#4d8ce0',
  '#60a5fa',
  '#84bcff',
  '#a8ceff',
  '#dcebff',
]

export function drawBedroom(ctx: Ctx): void {
  drawPrints(ctx)
  drawBed(ctx)
  drawTable(ctx)
  drawBookcase(ctx)
}

function drawPrints(ctx: Ctx): void {
  PRINTS.forEach(({ rows, palette }, i) => {
    const x = BED.x + 8 + i * 15

    fillRect(ctx, 'rgba(0,0,0,.4)', x + 1, 107, 10, 14)
    fillRect(ctx, '#1c1612', x, 106, 10, 14)
    drawSprite(ctx, rows, palette, x + 1, 107)
  })
}

function drawBed(ctx: Ctx): void {
  const { x, width } = BED
  const inside = { left: x + 4, right: x + width - 4 }
  const length = inside.right - inside.left

  fillRect(ctx, '#120c10', inside.left, 156, length, 4)
  fillRect(ctx, '#8a6a46', x + 24, 157, 12, 3)
  fillRect(ctx, '#d0b080', x + 29, 158, 3, 1)
  fillRect(ctx, FRAME.mid, inside.left, 154, length, 3)
  fillRect(ctx, FRAME.light, inside.left, 154, length, 1)
  fillRect(ctx, '#fff6e4', inside.left, 146, length, 4)
  fillRect(ctx, '#c8b89c', inside.left, 150, length, 4)

  for (let dx = 1; dx < 14; dx += 3) {
    fillRect(ctx, '#8a9cb4', inside.left + dx, 151, 1, 3)
  }

  drawPillow(ctx, inside.left + 1, 141)
  drawQuilt(ctx, inside.left + 15, inside.right)
  drawBedEnd(ctx, x, 134)
  drawBedEnd(ctx, inside.right, 143)
}

function drawPillow(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, '#8c8478', x + 1, y + 6, 12, 1)
  fillRect(ctx, '#d4ccbc', x, y + 1, 12, 5)
  fillRect(ctx, '#ffffff', x + 1, y, 10, 4)
  fillRect(ctx, '#e8e0d0', x + 4, y + 2, 5, 1)
}

function drawQuilt(ctx: Ctx, left: number, right: number): void {
  const length = right - left

  fillRect(ctx, '#4a80c8', left, 145, length, 5)
  fillRect(ctx, '#8abcf4', left, 144, length, 1)
  fillRect(ctx, '#28487c', left, 150, length, 5)
  fillRect(ctx, '#3a66a4', left, 150, length, 1)

  for (let dx = 7; dx < length; dx += 5) {
    fillRect(ctx, '#7aace8', left + dx, 145, 1, 5)
    fillRect(ctx, '#1c3460', left + dx, 151, 1, 4)
    fillRect(ctx, '#28487c', left + dx + 1, 155, 3, 1)
  }

  fillRect(ctx, '#ffffff', left - 1, 143, 4, 7)
  fillRect(ctx, '#c0c8d0', left - 1, 150, 4, 5)
  fillRect(ctx, '#7c8a9a', left + 3, 144, 1, 11)

  const throwLeft = right - 9

  fillRect(ctx, '#d0683c', throwLeft, 143, 7, 7)
  fillRect(ctx, '#f8a070', throwLeft, 143, 7, 1)
  fillRect(ctx, '#8e3c24', throwLeft, 150, 7, 5)
  fillRect(ctx, '#f0c890', throwLeft, 146, 7, 1)
  fillRect(ctx, '#b89060', throwLeft, 152, 7, 1)

  for (let dx = 0; dx < 7; dx += 2) {
    fillRect(ctx, '#b89060', throwLeft + dx, 155, 1, 2)
  }
}

function drawBedEnd(ctx: Ctx, x: number, top: number): void {
  fillRect(ctx, FRAME.mid, x, top, 4, FLOOR - top)
  fillRect(ctx, FRAME.light, x, top, 1, FLOOR - top)
  fillRect(ctx, FRAME.light, x - 1, top, 6, 1)
  fillRect(ctx, FRAME.mid, x - 1, top + 1, 6, 1)
  fillRect(ctx, FRAME.dark, x + 3, top + 2, 1, FLOOR - top - 2)
}

function drawTable(ctx: Ctx): void {
  const { x, top, width } = TABLE

  fillRect(ctx, WOOD.mid, x, top, width, 9)
  fillRect(ctx, WOOD.light, x - 1, top, width + 2, 1)

  const drawerRows = [2, 5]

  for (const dy of drawerRows) {
    fillRect(ctx, '#7e5a40', x + 1, top + dy, width - 2, 2)
    fillRect(ctx, '#d8b478', x + 4, top + dy, 1, 1)
  }

  const legOffsets = [0, width - 1]

  for (const dx of legOffsets) {
    fillRect(ctx, WOOD.dark, x + dx, top + 9, 1, 1)
  }

  fillRect(ctx, '#c8b898', x + 4, top - 3, 1, 3)
  fillRect(ctx, '#8a7a60', x + 3, top - 1, 3, 1)
  fillRect(ctx, '#ffd694', x + 3, top - 8, 3, 1)
  fillRect(ctx, '#ffe2ac', x + 2, top - 7, 5, 2)
  fillRect(ctx, '#fff0c8', x + 1, top - 5, 7, 2)
}

function drawBookcase(ctx: Ctx): void {
  const { x, top, width } = BOOKCASE

  fillRect(ctx, WOOD.mid, x, top, width, FLOOR - top)
  fillRect(ctx, WOOD.light, x, top, width, 1)

  for (let shelf = 0; shelf < 4; shelf++) {
    const y = top + 2 + shelf * 9

    fillRect(ctx, '#1a1210', x + 2, y, width - 4, 8)
    fillRect(ctx, WOOD.light, x + 1, y + 8, width - 2, 1)

    if (shelf < 3) {
      for (let book = 0; book < 9; book++) {
        drawBook(
          ctx,
          x + 2 + book * 2,
          y + 8,
          7 - Math.floor(book / 4),
          BLUES[clamp(book + shelf - 1, 0, 8)] ?? '#3a72c0',
        )
      }
    }
  }

  const basketOffsets = [2, 11]

  for (const dx of basketOffsets) {
    fillRect(ctx, '#8a6a46', x + dx, top + 31, 9, 6)
    fillRect(ctx, '#b08c60', x + dx, top + 31, 9, 1)
    fillRect(ctx, '#3a2a1e', x + dx + 3, top + 33, 3, 1)
  }

  fillRect(ctx, '#c8c0b0', x + 3, top - 4, 5, 4)

  for (const [dx, dy] of [
    [1, 7],
    [4, 9],
    [7, 7],
    [2, 5],
    [6, 5],
    [9, 5],
  ] as const) {
    const leafColor = dy % 3 ? '#3c7a4a' : '#5aa868'

    fillRect(ctx, leafColor, x + dx, top - dy, 3, 2)
  }

  fillRect(ctx, '#7a4a30', x + 13, top - 4, 7, 4)
  fillRect(ctx, '#a06844', x + 13, top - 4, 7, 1)
  drawSticker(ctx, x + 14, top - 4)
}

function drawBook(ctx: Ctx, x: number, bottom: number, height: number, color: string): void {
  fillRect(ctx, color, x, bottom - height, 2, height)
  fillRect(ctx, mixColor(color, '#ffffff', 0.25), x, bottom - height, 1, height)
  fillRect(ctx, mixColor(color, '#000000', 0.3), x, bottom - 2, 2, 1)
}
