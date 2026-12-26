import { TAPS } from '../../catTap'
import { crabOf, isLeavingTank, isTankEmpty } from '../../crabTank'
import type { Enemy } from '../../entities'
import { crabPerch } from '../../level'
import { addGlow, fillEllipse, fillRect, noise } from '../../pixel'
import type { World } from '../../world'
import { drawCrab, drawCrabBoss } from '../crab'
import { TANK } from './layout'
import { drawTankNote } from './tankNote'
import { drawTankScape } from './tankScape'

type Ctx = CanvasRenderingContext2D

const { left: LEFT, right: RIGHT, top: TOP, water: WATER, sand: SAND, bottom: BOTTOM } = TANK
const WIDTH = RIGHT - LEFT
const JOLT_TIME = 0.35
const GREET_RANGE = 70
const CALM_RATE = 5
const PLANTS = [[10, 44, 'grass'], [14, 52, 'grass'], [18, 38, 'grass'], [23, 47, 'grass'], [40, 17, 'fern'], [47, 12, 'fern'], [116, 15, 'fern'], [128, 26, 'red'], [134, 33, 'red'], [140, 24, 'red'], [148, 41, 'grass'], [152, 34, 'grass']] as const
const LEAVES = { grass: ['#8ad068', '#4a9c56', '#2a6c4c'], fern: ['#a4d878', '#5cac5c', '#2f7450'], red: ['#f08a7a', '#c04a5a', '#74304c'] }
const SHOAL = 7

export function drawTankLife(ctx: Ctx, world: World): void {
  const { clock, tankGlass } = world
  const isEmpty = isTankEmpty(world)
  const anger = isEmpty ? 0 : tankGlass.taps / TAPS
  drawTankScape(ctx)
  drawRays(ctx, clock)
  drawShoal(ctx, clock, anger)
  for (const [i, [x, height, kind]] of PLANTS.entries()) drawPlant(ctx, x, height, LEAVES[kind], kind !== 'grass', clock + i)
  if (isEmpty) drawLeap(ctx, crabOf(world))
  else drawResident(ctx, world, anger)
  drawWater(ctx, clock, anger)
  drawGlass(ctx)
  drawTankNote(ctx)
}

function drawLeap(ctx: Ctx, crab: Enemy | undefined): void {
  if (crab && isLeavingTank(crab)) drawCrabBoss(ctx, crab)
}

function drawResident(ctx: Ctx, { player, clock, tankGlass }: World, anger: number): void {
  const isJolted = clock - tankGlass.joltAt < JOLT_TIME || anger === 1
  const isNear = Math.abs(player.x - crabPerch.x) < GREET_RANGE
  const clip = anger > 0.6 ? 'threat' : anger > 0.3 ? 'grumpy' : anger > 0 ? 'idle' : isNear ? 'wave' : 'happy'
  fillEllipse(ctx, crabPerch.x, SAND, 52, 2, 'rgba(20,24,34,.4)')
  drawCrab(ctx, crabPerch.x + (isJolted ? (Math.floor(clock * 30) % 2) * 2 - 1 : 0), crabPerch.y, { clip, frame: clock * (anger > 0.6 ? CALM_RATE * 2 : CALM_RATE) })
}

function drawRays(ctx: Ctx, clock: number): void {
  ctx.globalCompositeOperation = 'lighter'
  for (let ray = 0; ray < 6; ray++) {
    const from = LEFT + 14 + ray * 25 + Math.sin(clock * 0.3 + ray * 2) * 6
    const alpha = 0.05 + Math.sin(clock * 0.7 + ray * 1.7) * 0.03
    for (let y = WATER; y < SAND; y += 2) {
      const width = 4 + (y - WATER) * 0.12
      const x = Math.max(LEFT, from - (y - WATER) * 0.28)
      fillRect(ctx, `rgba(150,235,240,${(alpha * (1 - ((y - WATER) / (SAND - WATER)) * 0.7)).toFixed(3)})`, x, y, Math.min(width, RIGHT - x), 2)
    }
  }
  for (let x = LEFT; x < RIGHT; x += 3) {
    const shine = Math.sin(x * 0.21 + clock * 1.3) * Math.sin(x * 0.13 - clock * 0.9)
    if (shine > 0.35) fillRect(ctx, `rgba(190,245,230,${(shine * 0.4).toFixed(2)})`, x, SAND - 1, 3, 1)
  }
  ctx.globalCompositeOperation = 'source-over'
}

function drawPlant(ctx: Ctx, dx: number, height: number, [tip = '', leaf = '', shade = '']: string[], bushy: boolean, clock: number): void {
  for (let i = 0; i < height; i++) {
    const share = i / height
    const x = LEFT + dx + Math.sin(clock * 0.9 + share * 3) * share * 4
    const color = share > 0.75 ? tip : share > 0.35 ? leaf : shade
    fillRect(ctx, color, x, SAND - i, bushy ? 1 : 2, 1)
    if (!bushy || i % 3 || i < 3) continue
    const spread = Math.round((1 - share) * 4) + 2
    fillRect(ctx, color, x - spread, SAND - i - 1, spread, 1)
    fillRect(ctx, color, x + 1, SAND - i - 1, spread, 1)
    fillRect(ctx, tip, x - spread, SAND - i - 2, 1, 1)
    fillRect(ctx, tip, x + spread, SAND - i - 2, 1, 1)
  }
}

function drawShoal(ctx: Ctx, clock: number, anger: number): void {
  const pace = 0.28 + (anger > 0 ? 0.2 : 0)
  for (let i = 0; i < SHOAL; i++) {
    const turn = clock * pace + i * 0.13
    const x = Math.max(LEFT + 6, Math.min(RIGHT - 8, (LEFT + RIGHT) / 2 + Math.cos(turn) * (WIDTH * 0.4) + noise(i) * 9))
    const y = WATER + 13 + Math.sin(turn * 2) * 6 + noise(i + 20) * 10
    const heading = Math.sin(turn) > 0 ? -1 : 1
    fillRect(ctx, '#58e0f0', x, y, 4, 1)
    fillRect(ctx, '#e85a50', x + (heading > 0 ? 0 : 1), y + 1, 3, 1)
    fillRect(ctx, '#a8f4ff', x + (heading > 0 ? 3 : 0), y, 1, 1)
    fillRect(ctx, 'rgba(180,240,250,.6)', x + (heading > 0 ? -1 : 4), y, 1, 2)
  }
}

function drawWater(ctx: Ctx, clock: number, anger: number): void {
  if (anger > 0) fillRect(ctx, `rgba(170,30,36,${(anger * 0.26).toFixed(2)})`, LEFT, WATER, WIDTH, BOTTOM - WATER)
  fillRect(ctx, 'rgba(40,130,150,.16)', LEFT, WATER, WIDTH, SAND - WATER)
  for (let i = 0; i < 14 + anger * 46; i++) {
    const rise = (clock * (0.22 + noise(i) * 0.14 + (i > 13 ? 0.7 : 0)) + noise(i + 9)) % 1
    const from = i > 13 ? LEFT + 10 + noise(i + 3) * 136 : RIGHT - 23 + noise(i + 3) * 5
    const size = 1 + (i % 3 === 0 ? 1 : 0)
    fillRect(ctx, 'rgba(210,250,255,.65)', from + Math.sin(clock * 3 + i) * (1 + rise * 2), SAND - 3 - rise * (SAND - WATER - 5), size, size)
  }
  for (let x = LEFT; x < RIGHT; x += 3) {
    const wave = Math.round(Math.sin(clock * 1.6 + x * 0.1) * 0.7)
    fillRect(ctx, '#2c7c90', x, WATER - 3 + wave, 3, 3)
    fillRect(ctx, noise(x + Math.floor(clock * 3)) > 0.7 ? '#e0ffff' : '#8ae0e6', x, WATER + wave, 3, 1)
  }
  addGlow(ctx, anger > 0.6 ? 'rgba(255,60,40,.3)' : 'rgba(60,200,215,.28)', (LEFT + RIGHT) / 2, WATER + 26, 76, 0.7)
}

function drawGlass(ctx: Ctx): void {
  for (const [dx, width, alpha] of [[10, 5, 0.09], [18, 2, 0.12], [104, 8, 0.06]] as const) {
    for (let y = TOP + 1; y < BOTTOM; y++) fillRect(ctx, `rgba(225,250,255,${alpha})`, LEFT + dx + (BOTTOM - y) * 0.3, y, width, 1)
  }
  for (const x of [LEFT - 1, RIGHT]) fillRect(ctx, '#5a8a98', x, TOP, 1, BOTTOM - TOP)
  fillRect(ctx, 'rgba(210,250,255,.6)', LEFT + 1, TOP, 1, BOTTOM - TOP)
  fillRect(ctx, '#a8dce4', LEFT - 1, TOP, WIDTH + 2, 1)
  fillRect(ctx, '#0a1016', LEFT - 1, BOTTOM - 1, WIDTH + 2, 1)
}
