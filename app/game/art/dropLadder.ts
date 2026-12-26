import { LATCH_HITS } from '../dropLadder'
import { ladderLatch, officeLadder } from '../level'
import { addGlow, fillRect } from '../pixel'
import type { World } from '../world'
import { CEILING_Y } from './headquarters'
import { drawLightCone } from './loft/props'

type Ctx = CanvasRenderingContext2D

const STEEL = { light: '#8a94a6', body: '#5a6272', dark: '#2c313c' }
const CHAIN = { light: '#9aa6b8', dark: '#4a5262' }
const HANDLE = { body: '#d8442e', light: '#ff9a70', dark: '#7a1c16', hot: '#ffc060' }
const HATCH = { half: 13, sag: 5 }
const GLINT_PERIOD = 3.2
const HALF = 5
const RUNG = 6
const JOLT_TIME = 0.15

export function drawDropLadder(ctx: Ctx, world: World): void {
  const { dropLadder, save, clock } = world
  if (save.ladderDown) {
    drawLadder(ctx, dropLadder.drop ** 2)
    return
  }
  const jolt = clock - dropLadder.joltAt < JOLT_TIME ? 1 : 0
  drawHatch(ctx, clock, dropLadder.hits)
  drawHandle(ctx, dropLadder.hits, jolt, clock)
}

function drawHatch(ctx: Ctx, clock: number, hits: number): void {
  const { x } = officeLadder
  const left = x - HATCH.half
  const width = HATCH.half * 2
  const sag = HATCH.sag + hits
  drawLightCone(ctx, x, CEILING_Y + 3, CEILING_Y + 74, 9, 20, '255,176,104', 0.13 + Math.sin(clock * 1.3) * 0.015)
  fillRect(ctx, STEEL.dark, left - 2, CEILING_Y - 3, width + 4, 4)
  fillRect(ctx, STEEL.body, left - 2, CEILING_Y - 3, width + 4, 1)
  fillRect(ctx, '#ffc88a', left, CEILING_Y - 1, width, 2)
  for (let dx = 0; dx < width; dx++) {
    const drop = Math.round((1 - dx / width) * sag)
    fillRect(ctx, STEEL.body, left + dx, CEILING_Y + drop, 1, 3)
    fillRect(ctx, dx % 8 < 4 ? '#c89a3a' : '#2a2a30', left + dx, CEILING_Y + drop + 2, 1, 1)
    fillRect(ctx, STEEL.light, left + dx, CEILING_Y + drop, 1, 1)
  }
  for (let i = 0; i < 4; i++) {
    const fall = (clock * 0.16 + i * 0.27) % 1
    fillRect(ctx, `rgba(255,214,164,${(0.6 * (1 - fall)).toFixed(2)})`, x - 9 + i * 6 + Math.sin(clock + i * 2) * 2, CEILING_Y + 6 + fall * 56, 1, 1)
  }
}

function drawHandle(ctx: Ctx, hits: number, jolt: number, clock: number): void {
  const y = ladderLatch.y - 5 + hits * 2
  const swing = Math.sin(clock * 1.4) * 1.4 + jolt * 2
  const top = CEILING_Y + HATCH.sag
  for (let link = top; link < y; link++) fillRect(ctx, link % 3 ? CHAIN.light : CHAIN.dark, ladderLatch.x + (swing * (link - top)) / (y - top), link, 1, 1)
  const x = Math.round(ladderLatch.x + swing)
  const color = hits > 0 && hits < LATCH_HITS ? HANDLE.hot : HANDLE.body
  fillRect(ctx, HANDLE.dark, x - 3, y, 7, 5)
  fillRect(ctx, color, x - 3, y, 7, 4)
  fillRect(ctx, HANDLE.light, x - 3, y, 7, 1)
  fillRect(ctx, '#2a1210', x - 1, y + 2, 3, 1)
  if (clock % GLINT_PERIOD < 0.25) addGlow(ctx, 'rgba(255,190,140,.8)', x, y + 1, 7)
}

function drawLadder(ctx: Ctx, drop: number): void {
  const { x, y } = officeLadder
  const bottom = CEILING_Y + Math.round((y - CEILING_Y) * drop)
  fillRect(ctx, STEEL.dark, x - HALF - 3, CEILING_Y - 2, HALF * 2 + 6, 4)
  fillRect(ctx, '#020304', x - HALF - 1, CEILING_Y - 1, HALF * 2 + 2, 3)
  for (let rung = bottom - 4; rung > CEILING_Y; rung -= RUNG) {
    fillRect(ctx, STEEL.body, x - HALF, rung, HALF * 2, 1)
    fillRect(ctx, STEEL.dark, x - HALF, rung + 1, HALF * 2, 1)
  }
  for (const side of [-HALF, HALF - 1]) {
    fillRect(ctx, STEEL.body, x + side, CEILING_Y, 2, bottom - CEILING_Y)
    fillRect(ctx, STEEL.light, x + side, CEILING_Y, 1, bottom - CEILING_Y)
  }
}
