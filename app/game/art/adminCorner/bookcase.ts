import { nudgesAt, pushShare, quakeAt, SHELF_COUNT, smooth, TIMES } from '../../bookcase'
import { BROOM, FALL, fallAt, LOOSE, PICTURE, type Fall } from '../../bookcaseFall'
import { VIEW_HEIGHT } from '../../constants'
import { fillRect, noise } from '../../pixel'
import { drawBacklight, type Box } from './backlight'
import { drawShelfBook, SHELVES, type Book } from './books'
import { drawPicture } from './colosseum'
import { drawCeilingDust, drawPuff } from './dust'
import { WIDTH } from './layout'
import { CASE, FULL, fullBookHeight, PLANT } from './library'
import { drawShaded } from './shaded'
import { drawShortCircuits, powerDip } from './shortCircuits'

type Ctx = CanvasRenderingContext2D

const TREMBLE = { rate: 16, chance: 0.2, idleChance: 0.05, last: 0.7 }
const RATTLE = { angle: 0.07, rate: 23, settle: 0.4 }
const DIM = { alpha: 0.42, dip: 0.25, fade: 48, step: 4 }
const AT_REST: Fall = {
  book: { x: LOOSE.x, y: LOOSE.y, angle: 0 },
  broom: BROOM.angle,
  picture: { x: PICTURE.x, y: PICTURE.y, angle: 0 },
}

export function drawBookScene(ctx: Ctx, time: number | null): void {
  drawShaded(ctx, (layer) => drawThings(layer, time))
  if (time === null) return
  drawDim(ctx, calm(time), powerDip(time))
  drawLightAndDust(ctx, time)
  drawShortCircuits(ctx, time)
}

function drawDim(ctx: Ctx, strength: number, dip: number): void {
  if (strength <= 0) return
  const { fade, step } = DIM
  const alpha = DIM.alpha + DIM.dip * dip
  const edge = WIDTH - fade
  fillRect(ctx, `rgba(4,5,14,${(strength * alpha).toFixed(3)})`, 0, 0, edge, VIEW_HEIGHT)
  for (let x = 0; x < fade; x += step) fillRect(ctx, `rgba(4,5,14,${(strength * alpha * (1 - x / fade)).toFixed(3)})`, edge + x, 0, step, VIEW_HEIGHT)
}

const calm = (time: number | null) => (time === null ? 0 : smooth(time) * (1 - smooth((time - TIMES.drop - 0.1) / 0.5)))

function drawThings(ctx: Ctx, time: number | null): void {
  const { book, broom, picture } = sceneAt(time)
  drawBooks(ctx, time)
  drawBroom(ctx, broom)
  drawPicture(ctx, picture)
  drawLooseBook(ctx, book)
}

function sceneAt(time: number | null): Fall {
  if (time === null) return AT_REST
  if (time >= TIMES.drop) return fallAt(time - TIMES.drop) ?? AT_REST
  const x = LOOSE.x - nudgesAt(time) * LOOSE.nudge + tremble(time, SHELF_COUNT - 1, 0)
  const settling = 1 - smooth((time - TIMES.drop + RATTLE.settle) / RATTLE.settle)
  const angle = Math.sin(time * RATTLE.rate) * RATTLE.angle * quakeAt(time) * settling
  return { ...AT_REST, book: { ...AT_REST.book, x }, picture: { ...AT_REST.picture, angle } }
}

function tremble(time: number | null, shelf: number, book: number): number {
  if (time === null || time > TIMES.drop) return 0
  const share = pushShare(time, shelf, book)
  const isMoving = share > 0 && share < 1
  const isLast = time > TIMES.drop - TREMBLE.last
  const chance = isMoving || isLast ? TREMBLE.chance : TREMBLE.idleChance
  const roll = noise(Math.floor(time * TREMBLE.rate) * 5.3 + shelf * 31 + book * 7.7)
  return roll < chance ? -1 : roll > 1 - chance ? 1 : 0
}

function drawLightAndDust(ctx: Ctx, time: number): void {
  const strength = calm(time) * (1 - powerDip(time) * 0.6)
  if (strength > 0) lightThrough(ctx, time, strength)
  drawCeilingDust(ctx, time)
  const fallen = time - TIMES.drop
  drawPuff(ctx, fallen - FALL.pictureHit, 122, 1, 145)
  drawPuff(ctx, fallen - FALL.bookLands, 138, 4)
  drawPuff(ctx, fallen - FALL.broomLands, 122, 8)
  drawPuff(ctx, fallen - FALL.pictureLands, 113, 6)
  drawPuff(ctx, fallen - FALL.pictureFlat, 101, 9)
}

function placeBook(time: number | null, shelf: number, i: number, book: Book): Box {
  const group = i - (book.level ?? 0)
  const x = Math.max(0, Math.min(CASE.width - 4 - book.width, book.x + tremble(time, shelf, group)))
  const floor = CASE.top + 9 + shelf * 8 + Number(pushShare(time, shelf, group) > 0.5)
  return { x: CASE.left + 2 + x, y: floor - book.height - (book.level ?? 0) * 2, width: book.width, height: book.height }
}

function drawBooks(ctx: Ctx, time: number | null): void {
  SHELVES.forEach((books, shelf) => books.forEach((book, i) => drawShelfBook(ctx, book, placeBook(time, shelf, i, book))))
}

function lightThrough(ctx: Ctx, time: number, strength: number): void {
  const openings: Box[] = []
  const things: Box[] = PLANT.map(([dx, dy, width]) => ({ x: FULL.left + dx, y: CASE.top + 17 - dy, width, height: 2 }))
  SHELVES.forEach((books, shelf) => {
    const top = CASE.top + 2 + shelf * 8
    for (const { left } of [CASE, FULL]) openings.push({ x: left + 2, y: top, width: 26, height: 7 })
    books.forEach((book, i) => things.push(placeBook(time, shelf, i, book)))
    for (let i = 0; i < (shelf === 1 ? 9 : 13); i++) {
      const height = fullBookHeight(shelf, i)
      things.push({ x: FULL.left + 2 + i * 2, y: top + 7 - height, width: 2, height })
    }
  })
  drawBacklight(ctx, time, strength, openings, things)
}

function drawLooseBook(ctx: Ctx, { x, y, angle }: Fall['book']): void {
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)]
  for (let along = -3; along <= 3; along += 0.5) {
    for (const across of [-0.5, 0.5]) fillRect(ctx, along > 2.5 ? '#e8d8b0' : '#b8543c', x + along * cos - across * sin - 0.5, y + along * sin + across * cos - 0.5, 1, 1)
  }
}

function drawBroom(ctx: Ctx, angle: number): void {
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)]
  for (let i = 4; i <= BROOM.length; i += 0.5) fillRect(ctx, i > BROOM.length - 1 ? '#e05a48' : '#c89a5c', BROOM.x + sin * i, BROOM.y - cos * i, 1, 1)
  for (let i = 0; i < 5; i += 0.5) for (let side = -3 + i * 0.4; side <= 3 - i * 0.4; side += 0.5) fillRect(ctx, Math.round(side) % 2 ? '#a87c3c' : '#d8b060', BROOM.x + sin * i + cos * side, BROOM.y - cos * i + sin * side - Math.abs(sin) * 1.5, 1, 1)
}
