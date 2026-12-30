import { noise } from '#engine/math'
import { addGlow, fillRect } from '#engine/pixel'
import { liftSpot } from '../../level'
import { drawStringLights, hangString, joinStrings } from '../stringLights'
import { CLOCK, COUNTER, CUPBOARD, FLOOR, KETTLE, OVEN } from './layout'
import { MUG } from './worktop'

type Ctx = CanvasRenderingContext2D
type Tint = [number, number, number]

const HOOK_PAIRS = [
  [-26, -7],
  [7, 20],
]

const STRING = joinStrings(
  HOOK_PAIRS.map((hooks) =>
    hangString(
      hooks.map((x) => ({ x: liftSpot.x + x, y: CUPBOARD.shelf + 3 })),
      3,
    ),
  ),
)

const STEAM = [
  { x: KETTLE.x + 21, y: KETTLE.y - 17, strength: 0.5 },
  { x: MUG.x + 6, y: COUNTER.top - MUG.height - 2, strength: 0.28 },
]

const PUFFS = 30
const WARM: Tint = [44, 24, 6]

export const KITCHEN_BULBS = STRING.bulbs

export const GIANT_KITCHEN_LIGHTS = [
  { x: liftSpot.x, y: FLOOR - 42, radius: 56, strength: 0.5, tint: WARM },
  {
    x: (OVEN.left + OVEN.right) / 2,
    y: FLOOR - 26,
    radius: 74,
    strength: 0.62,
    tint: [54, 24, 2] as Tint,
  },
  {
    x: liftSpot.x + 70,
    y: COUNTER.top - 8,
    radius: 110,
    strength: 0.32,
    tint: [26, 14, 4] as Tint,
  },
]

export function drawKitchenLife(ctx: Ctx, clock: number): void {
  drawStringLights(ctx, STRING, clock)
  drawFire(ctx, clock)
  STEAM.forEach((spout, i) => drawSteam(ctx, spout, clock + i * 9))
  drawHands(ctx, clock)
}

function drawFire(ctx: Ctx, clock: number): void {
  const flicker = 0.9 + Math.sin(clock * 7) * 0.03 + Math.sin(clock * 2.3) * 0.05

  addGlow(
    ctx,
    'rgba(255,130,40,.5)',
    (OVEN.left + OVEN.right) / 2,
    OVEN.bottom - 6,
    36,
    0.36 * flicker,
  )

  for (let i = 0; i < 7; i++) {
    const tall = 1 + Math.floor(noise(Math.floor(clock * 11) + i * 13) * 2)

    fillRect(ctx, '#4a9aff', KETTLE.x - 9 + i * 3, COUNTER.top - 2 - tall, 1, tall)
    fillRect(ctx, '#d0ecff', KETTLE.x - 9 + i * 3, COUNTER.top - 2, 1, 1)
  }

  addGlow(ctx, 'rgba(80,150,255,.4)', KETTLE.x, COUNTER.top - 3, 14, 0.5)
}

function drawSteam(
  ctx: Ctx,
  { x, y, strength }: { x: number; y: number; strength: number },
  clock: number,
): void {
  for (let i = 0; i < PUFFS; i++) {
    const rise = (clock * 0.22 + i / PUFFS) % 1
    const wave = Math.sin(clock * 0.9 + rise * 7) * 3 * rise
    const drift = (noise(i) - 0.5) * 7 * rise
    const sway = wave + drift

    ctx.globalAlpha = strength * 0.42 * Math.sin(rise * Math.PI) ** 0.8

    const puffWidth = rise > 0.5 ? 2 : 1
    const puffHeight = rise > 0.25 ? 2 : 1

    fillRect(ctx, '#cfd6d8', x + rise * 4 + sway, y - rise * 26, puffWidth, puffHeight)
  }

  ctx.globalAlpha = 1
}

function drawHands(ctx: Ctx, clock: number): void {
  const { x, y } = CLOCK

  for (const [turn, long] of [
    [clock / 60, 6],
    [clock / 720 + 0.8, 4],
  ] as const) {
    const angle = turn * Math.PI * 2

    for (let i = 0; i < long; i++) {
      fillRect(ctx, '#0c0910', x + Math.sin(angle) * i, y - Math.cos(angle) * i, 1, 1)
    }
  }
}
