import { drawSprite, type SpriteRows } from '#engine/pixel'
import { denVent } from '../level'
import { MOUSE_RUNS } from '../mouseRuns'
import { dim, lightAt } from './partyLight'

type Ctx = CanvasRenderingContext2D

const FUR = { f: '#b8a89c', d: '#7a6a60', p: '#d89a9a', e: '#1a1014' }
const SITTING: SpriteRows = ['....p.', '..fffe', '.fffff', 'pfd.d.']

const RUNNING: SpriteRows[] = [
  ['....p..', 'pffffe.', '.ffffff', '.d..d..'],
  ['....p..', 'pffffe.', '.ffffff', '..dd...'],
]

const COUNTER_MOUSE = { x: denVent.x + 192, y: denVent.y - 19 }

export function drawPartyMice(ctx: Ctx, clock: number): void {
  for (const route of MOUSE_RUNS) {
    const time = (clock + route.offset) % route.every
    const next = route.stops.findIndex(([at]) => at !== undefined && at > time)
    const from = route.stops[next - 1]
    const to = route.stops[next]

    if (!from || !to) {
      continue
    }

    const [startTime = 0, startX = 0] = from
    const [endTime = 0, endX = 0] = to
    const distance = endX - startX
    const walked = (distance * (time - startTime)) / (endTime - startTime)
    const x = denVent.x + startX + walked
    const colors = dim(FUR, lightAt(x, denVent.y) + 0.3)
    const isRunning = startX !== endX
    const stride = Math.floor(clock * 16) % 2
    const runningRows = RUNNING[stride] ?? SITTING
    const rows = isRunning ? runningRows : SITTING
    const isTwitching = !isRunning && clock % 0.4 < 0.2
    const nibble = isTwitching ? 1 : 0

    drawSprite(
      ctx,
      rows,
      colors,
      x - 3,
      denVent.y - rows.length,
      endX < startX || (!isRunning && nibble === 1 && time % 3 < 1.5),
    )
  }

  const hop = clock % 5 < 0.15 ? 1 : 0

  drawSprite(
    ctx,
    SITTING,
    dim(FUR, 0.95),
    COUNTER_MOUSE.x,
    COUNTER_MOUSE.y - 4 - hop,
    clock % 10 < 5,
  )
}
