import type { Cat } from '../cat'
import { drawText, fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

const MEOW = { text: 'MEOW', height: 12 }
const GROWL = { text: 'RAWR', height: 34 }
const WIDE_LETTERS: Record<string, string[]> = {
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
  W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'],
}
const COLOR = '#f2f0ea'
const SHADOW = '#140c10'
const LETTER_GAP = 0.12
const LETTER_LIFE = 2
const RISE = 12
const SIDE = 6

export function drawMeow(ctx: Ctx, cat: Cat, battle: boolean, age: number): void {
  const { text, height } = battle ? GROWL : MEOW
  const letters = [...text]
  let x = Math.round(cat.x + SIDE - letters.reduce((width, letter) => width + advance(letter), 0) / 2)
  letters.forEach((letter, i) => {
    const left = x
    x += advance(letter)
    const life = (age - i * LETTER_GAP) / LETTER_LIFE
    if (life < 0 || life > 1) return
    const y = Math.round(cat.y - height - life * RISE + Math.sin(life * 6 + i) * 1.2)
    ctx.globalAlpha = Math.min(1, (1 - life) * 2)
    drawLetter(ctx, letter, left + 1, y + 1, SHADOW)
    drawLetter(ctx, letter, left, y, COLOR)
  })
  ctx.globalAlpha = 1
}

function advance(letter: string): number {
  return letter in WIDE_LETTERS ? 7 : 5
}

function drawLetter(ctx: Ctx, letter: string, x: number, y: number, color: string): void {
  const rows = WIDE_LETTERS[letter]
  if (!rows) return drawText(ctx, letter, x, y, color)
  rows.forEach((row, dy) => {
    ;[...row].forEach((pixel, dx) => {
      if (pixel === '#') fillRect(ctx, color, x + dx, y + dy, 1, 1)
    })
  })
}
