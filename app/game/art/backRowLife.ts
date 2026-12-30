import { noise } from '#engine/math'
import { addGlow, drawSprite, fillRect } from '#engine/pixel'
import type { RowArt } from './backRowArt'
import type { BackDesk, RowLayout } from './backRowLayout'
import { isLampOn } from './officeLights'
import { SCREEN } from './seatedAgent'

type Ctx = CanvasRenderingContext2D

interface Span {
  from: number
  to: number
}

const POP_TIME = 1.4
const SCREEN_COLOR = '#7aa0c8'
const POP_ROWS = 3

export function drawRowLife(
  ctx: Ctx,
  row: RowLayout,
  art: RowArt,
  clock: number,
  span: Span,
): void {
  drawLamps(ctx, row, art, clock, span)
  drawCouriers(ctx, row, art, clock, span)
  drawScreens(ctx, row, art, clock, span)
}

function drawLamps(ctx: Ctx, row: RowLayout, art: RowArt, clock: number, span: Span): void {
  const size = Math.max(2, Math.round(10 * row.scale))

  row.lamps.forEach((lamp, i) => {
    if (lamp.x < span.from - row.reach || lamp.x > span.to + row.reach) {
      return
    }

    const on = isLampOn(lamp.state, lamp.seed, clock)

    const darkTube = lamp.state === 'broken' ? '#16181e' : '#2a2e38'

    const tubeColor = on ? art.tube : darkTube

    fillRect(ctx, tubeColor, lamp.x - size / 2, row.ceiling, size, 1)

    if (!on) {
      return
    }

    ctx.globalCompositeOperation = 'lighter'
    ctx.drawImage(art.cone, lamp.x - row.reach, row.ceiling + 1)
    ctx.globalCompositeOperation = 'source-over'

    const reveal = art.reveals[i]

    ctx.globalAlpha = Math.min(1, 0.3 + row.light)

    if (reveal) {
      ctx.drawImage(reveal, lamp.x - row.reach, art.top)
    }

    ctx.globalAlpha = 1
    addGlow(ctx, 'rgba(110,135,190,.25)', lamp.x, row.floor, row.reach, 0.6 * row.light)
    addGlow(ctx, 'rgba(160,190,240,.25)', lamp.x, row.ceiling + 1, size * 1.2, row.light)
  })
}

function isLit(row: RowLayout, x: number, clock: number): boolean {
  return row.lamps.some(
    (lamp) => Math.abs(lamp.x - x) < row.reach * 0.7 && isLampOn(lamp.state, lamp.seed, clock),
  )
}

function drawCouriers(ctx: Ctx, row: RowLayout, art: RowArt, clock: number, span: Span): void {
  const width = row.right - row.left

  for (const walker of row.walkers) {
    const x = row.left + ((((walker.start + walker.speed * clock) % width) + width) % width)

    if (x < span.from || x > span.to) {
      continue
    }

    const frames = art.courier.frames
    const frame = frames[Math.floor(clock * 6 + walker.start) % frames.length]

    if (!frame) {
      continue
    }

    const palette = isLit(row, x, clock) ? art.courier.lit : art.courier.dark

    drawSprite(ctx, frame, palette, x, row.floor + 1 - frame.length, walker.speed < 0)
  }
}

function drawScreens(ctx: Ctx, row: RowLayout, art: RowArt, clock: number, span: Span): void {
  const deskTop = row.floor - art.desk.length
  const screenX = Math.floor(SCREEN.col * row.scale)
  const screenY = deskTop + Math.floor(SCREEN.top * row.scale)
  const screenHeight = Math.max(1, Math.round(SCREEN.height * row.scale))
  const dim = 0.2 + row.light * 0.8

  for (const desk of row.desks) {
    if (desk.x < span.from || desk.x > span.to) {
      continue
    }

    if (desk.dead) {
      continue
    }

    const x = desk.x + screenX
    const error = noise(Math.floor(clock * 0.2) + desk.phase) > 0.995

    ctx.globalAlpha = dim

    const screenColor = error ? '#c83040' : SCREEN_COLOR

    fillRect(ctx, screenColor, x, screenY, 1, screenHeight)
    ctx.globalAlpha = 1

    const glowColor = error ? 'rgba(200,40,60,.4)' : 'rgba(90,130,200,.3)'

    addGlow(ctx, glowColor, x - 2, screenY + 2, 10 * row.scale, 0.4 * dim)

    if (row.index < POP_ROWS) {
      drawPullRequestPop(ctx, row, art, desk, x, clock)
    }
  }
}

function drawPullRequestPop(
  ctx: Ctx,
  row: RowLayout,
  art: RowArt,
  desk: BackDesk,
  x: number,
  clock: number,
): void {
  const age = (clock + desk.phase * 0.37) % desk.period

  if (age > POP_TIME) {
    return
  }

  const t = age / POP_TIME
  const width = art.pullRequest[0]?.length ?? 0
  const y = row.floor - art.desk.length - 2 - width - t * 22 * row.scale

  ctx.globalAlpha = Math.min(1, (1 - t) * 1.6)
  drawSprite(ctx, art.pullRequest, art.pullRequestColors, x - Math.floor(width / 2), y)
  ctx.globalAlpha = 1
}
