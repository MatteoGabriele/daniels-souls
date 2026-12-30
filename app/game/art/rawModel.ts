import {
  addGlow,
  drawRing,
  drawSprite,
  fillEllipse,
  fillRect,
  type Palette,
  recolor,
  type SpriteRows,
} from '#engine/pixel'
import { FUSE_TIME, MELTDOWN_RADIUS, type Meltdown } from '../meltdown'
import { line, reachOut, type AgentPose, type Reach } from './agent'

type Ctx = CanvasRenderingContext2D

export interface RawLook {
  x: number
  y: number
  facing: number
  stepping: boolean
  pose: AgentPose
  angry: boolean
  flash: boolean
  time: number
}

const BODY: SpriteRows = [
  '...hhhh...',
  '..hhhhhh..',
  '..hhkkkh..',
  '..hhhhhh..',
  '...hhhh...',
  '.rrrrrrrr.',
  'rrrlrrrrrr',
  'rrrllrrrrr',
  'rrrrlrrlrr',
  '.rrrllrlr.',
  '.rrrrlllr.',
  '.rrrrrrrr.',
  '..rrrrrr..',
  '..rrrrrr..',
]

const LEGS = {
  stand: ['..rr..rr..', '..rl..rr..', '..rr..lr..', '.rrr..rrr.'],
  step: ['..rr..rr..', '.rrl...rr.', '.rr....lr.', 'rrr....rrr'],
} satisfies Record<string, SpriteRows>

const CALM: Palette = { h: '#ff9a2a', k: '#4a1410', r: '#4a3436', l: '#ff7a22' }
const ANGRY: Palette = { h: '#fff0b0', k: '#ff2a1a', r: '#6a3a30', l: '#ffd060' }
const FLASH = recolor(CALM, '#ffffff')
const OUTLINE = recolor(CALM, '#140a0c')

const ARMS: Record<AgentPose, Reach> = {
  calm: { angle: 1.4, length: 8 },
  guard: { angle: 1, length: 8 },
  raise: { angle: -1.9, length: 9 },
  strike: { angle: 0.2, length: 11 },
  low: { angle: 1.5, length: 8 },
  flail: { angle: -0.6, length: 8 },
}

const HEIGHT = BODY.length + LEGS.stand.length

export function drawRawModel(ctx: Ctx, look: RawLook): void {
  const moodPalette = look.angry ? ANGRY : CALM
  const palette = look.flash ? FLASH : moodPalette
  const legs = look.stepping ? LEGS.step : LEGS.stand
  const rows = [...BODY, ...legs]
  const left = look.x - 5
  const top = look.y - HEIGHT
  const flip = look.facing < 0

  for (const [dx, dy] of [
    [-1, 0],
    [1, 0],
    [0, -1],
  ] as const) {
    drawSprite(ctx, rows, OUTLINE, left + dx, top + dy, flip)
  }

  const arm = ARMS[look.pose]

  drawArm(
    ctx,
    { x: look.x - look.facing * 3, y: top + 7 },
    look.facing,
    { ...arm, length: arm.length - 2 },
    palette,
  )

  drawSprite(ctx, rows, palette, left, top, flip)
  drawArm(ctx, { x: look.x + look.facing * 3, y: top + 7 }, look.facing, arm, palette)
  drawHeadFire(ctx, look, top)
}

function drawArm(
  ctx: Ctx,
  shoulder: { x: number; y: number },
  facing: number,
  reach: Reach,
  palette: Palette,
): void {
  const fist = reachOut(shoulder, facing, reach)

  line(ctx, shoulder, fist, palette.r ?? '#4a3436')
  fillRect(ctx, palette.h ?? '#ff9a2a', fist.x - 1, fist.y - 1, 3, 3)
}

function drawHeadFire(ctx: Ctx, look: RawLook, top: number): void {
  for (let k = -2; k <= 2; k++) {
    const flameSize = look.angry ? 3 : 1.8
    const flame = 2 + Math.round((Math.sin(look.time * 11 + k * 2.1) + 1) * flameSize)

    const flameColor = k % 2 ? '#ff7a22' : '#ffd060'

    fillRect(ctx, flameColor, look.x + k, top - flame, 1, flame)
  }

  const glowSize = look.angry ? 18 : 14

  addGlow(ctx, 'rgba(255,120,40,.5)', look.x, top + 2, glowSize, 0.7)
}

export function drawMeltdown(ctx: Ctx, meltdown: Meltdown): void {
  const heat = meltdown.time / FUSE_TIME
  const blink = Math.floor(meltdown.time * (8 + heat * 20)) % 2
  const half = 5 + Math.round(heat * 5)

  const coreColor = blink ? '#fff0b0' : '#ff7a22'

  fillEllipse(ctx, meltdown.x, meltdown.y - 3, half, 3 + Math.round(heat * 3), coreColor)

  addGlow(
    ctx,
    'rgba(255,130,40,.6)',
    meltdown.x,
    meltdown.y - 4,
    14 + Math.round(heat * 12),
    0.5 + heat * 0.5,
  )

  ctx.globalAlpha = 0.3 + heat * 0.5
  drawRing(ctx, meltdown.x, meltdown.y - 8, MELTDOWN_RADIUS, '#ff7a3a')
  ctx.globalAlpha = 1
}
