import { ROWS, TILE } from '../../constants'
import { DEPOT } from '../../level'
import { drawText, fillRect } from '../../pixel'

type Ctx = CanvasRenderingContext2D

const LEFT = (DEPOT.left + 1) * TILE
const TOP = 2 * TILE
const FLOOR = (ROWS - 2) * TILE
const AISLES = [{ x: LEFT + 132, text: 'LEGACY' }, { x: LEFT + 232, text: 'DEV DEPS' }, { x: LEFT + 314, text: 'TMP' }, { x: LEFT + 410, text: 'PEER DEPS' }]
const DISKS = ['#3a4a6a', '#20242c', '#6a3a3a', '#3a5a4a', '#20242c']
const SPIDER = { x: LEFT + 404, rest: 11 }

export function drawArchiveDetails(ctx: Ctx): void {
  for (const { x, text } of AISLES) {
    const width = text.length * 4 + 5
    for (const dx of [2, width - 3]) fillRect(ctx, '#6a6a74', x + dx, TOP, 1, 7)
    fillRect(ctx, '#3a5a48', x, TOP + 7, width, 9)
    drawText(ctx, text, x + 3, TOP + 9, '#f0e8c8')
  }
}

export function drawArchiveFloor(ctx: Ctx): void {
  for (const x of [LEFT + 277, LEFT + 531]) {
    DISKS.forEach((color, i) => {
      fillRect(ctx, color, x + (i * 3) % 2, FLOOR - 2 - i * 2, 9, 2)
      fillRect(ctx, '#c8c8b8', x + 3 + (i * 3) % 2, FLOOR - 2 - i * 2, 3, 1)
    })
  }
}

export function drawArchiveDetailLife(ctx: Ctx, clock: number): void {
  const drop = SPIDER.rest + Math.round(Math.sin(clock * 0.5) * 4)
  fillRect(ctx, 'rgba(190,200,212,.4)', SPIDER.x, TOP, 1, drop)
  fillRect(ctx, '#0c0a10', SPIDER.x - 1, TOP + drop, 3, 2)
  const legs = Math.floor(clock * 3) % 2
  for (const dx of [-3, 3]) fillRect(ctx, '#0c0a10', SPIDER.x + dx, TOP + drop + legs, 1, 1)
}
