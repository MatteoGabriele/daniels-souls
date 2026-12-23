import { catSpot, vent } from '../level'
import { drawText, fillRect } from '../pixel'
import { VENT_HITS, VENT_SIZE, type VentState } from '../vent'
import { drawSleepingCat } from './cat'

type Ctx = CanvasRenderingContext2D

const JOLT_TIME = 0.2
const SNORE_PERIOD = 4.2
const SNORE_GAP = 0.55
const SNORE_LIFE = 1.8
const SNORE_COLOR = '#a8b8d8'
const SNORES = ['z', 'Z', 'z'] as const
const { width, height } = VENT_SIZE

export function drawVent(ctx: Ctx, state: VentState, open: boolean, catAwake: boolean, clock: number): void {
  const top = vent.y - height
  fillRect(ctx, '#1a1e26', vent.x, top - 1, width + 1, height + 1)
  fillRect(ctx, '#05070a', vent.x, top, width, height)
  if (open) {
    if (!catAwake) drawSleepingCat(ctx, catSpot, clock)
    fillRect(ctx, '#4a505c', vent.x + width, top - 1, 1, height + 1)
  } else drawGrille(ctx, state, top, clock)
  if (!catAwake) drawSnores(ctx, top, clock)
}

function drawGrille(ctx: Ctx, state: VentState, top: number, clock: number): void {
  const shift = clock - state.joltAt < JOLT_TIME ? 1 : 0
  for (let y = top + 1; y < vent.y - 1; y += 3) {
    const dent = state.hits > 0 && y > top + 3 && y < vent.y - 4 ? state.hits : 0
    fillRect(ctx, '#5a606c', vent.x + shift + dent, y, width - dent, 2)
    fillRect(ctx, '#8a909e', vent.x + shift + dent, y, width - dent, 1)
  }
  if (state.hits >= VENT_HITS - 1) fillRect(ctx, '#05070a', vent.x + width - 3, top + 1, 2, 1)
  fillRect(ctx, '#c8ccd4', vent.x + width - 2 + shift, top + 1, 1, 1)
  fillRect(ctx, '#c8ccd4', vent.x + width - 2 + shift, vent.y - 2, 1, 1)
}

function drawSnores(ctx: Ctx, top: number, clock: number): void {
  const cycle = clock % SNORE_PERIOD
  SNORES.forEach((letter, i) => {
    const age = (cycle - i * SNORE_GAP) / SNORE_LIFE
    if (age < 0 || age > 1) return
    const x = vent.x - 2 - age * 10 - i * 2 + Math.sin(age * 6 + i) * 1.5
    const y = top + 4 - age * 12
    ctx.globalAlpha = Math.min(1, (1 - age) * 2) * 0.8
    if (letter === 'Z') drawText(ctx, 'Z', x, y - 2, SNORE_COLOR)
    else drawSmallZ(ctx, x, y)
  })
  ctx.globalAlpha = 1
}

function drawSmallZ(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, SNORE_COLOR, x, y, 3, 1)
  fillRect(ctx, SNORE_COLOR, x + 1, y + 1, 1, 1)
  fillRect(ctx, SNORE_COLOR, x, y + 2, 3, 1)
}
