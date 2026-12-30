import { addGlow, drawSprite, fillRect, type Palette, type SpriteRows } from '#engine/pixel'
import { DRINK_END, DRINK_START, drinkProgress, POP_AT } from '../drink'

type Ctx = CanvasRenderingContext2D

interface DrinkPose {
  x: number
  y: number
  facing: number
  elapsed: number
  palette: Palette
}

const BODY_WIDTH = 12
const BODY_HEIGHT = 20
const ARM_COL = 7
const ARM_ROW = 5
const CORK_COL = 11
const CORK_ROW = 8
const FLICK_TIME = 0.08
const CORK_SPEED = { x: -30, y: -90 }
const CORK_GRAVITY = 300

const BOTTLE_COLORS: Palette = {
  a: '#9ad8c0',
  g: '#00dc82',
  d: '#00a862',
  e: '#7aa89a',
  c: '#d8a868',
}

const HOLD_CORKED: SpriteRows = [
  '.......',
  '.......',
  '.......',
  '...sc..',
  '...sas.',
  '..sggg.',
  '.Ksggg.',
  '.k.ddd.',
]

const FLICK: SpriteRows = [
  '.......',
  '.......',
  '...s...',
  '...sa..',
  '...sas.',
  '..sggg.',
  '.Ksggg.',
  '.k.ddd.',
]

const HOLD_OPEN: SpriteRows = [
  '.......',
  '.......',
  '.......',
  '...sa..',
  '...sas.',
  '..sggg.',
  '.Ksggg.',
  '.k.ddd.',
]

const HOLD_EMPTY: SpriteRows = [
  '.......',
  '.......',
  '.......',
  '...sa..',
  '...sas.',
  '..seee.',
  '.Kseee.',
  '.k.eee.',
]

const DRINK_FRAMES: SpriteRows[] = [
  ['.....gd', '....ggd', '...ggg.', '..ass..', '.a.s...', '..s....', '.K.....'],
  ['.....ee', '....gee', '...ggg.', '..ass..', '.a.s...', '..s....', '.K.....'],
  ['.....ee', '....eee', '...gee.', '..ass..', '.a.s...', '..s....', '.K.....'],
]

function armFrame(elapsed: number): SpriteRows {
  if (elapsed < POP_AT) {
    return HOLD_CORKED
  }

  if (elapsed < POP_AT + FLICK_TIME) {
    return FLICK
  }

  if (elapsed < DRINK_START) {
    return HOLD_OPEN
  }

  if (elapsed >= DRINK_END) {
    return HOLD_EMPTY
  }

  const index = Math.min(
    DRINK_FRAMES.length - 1,
    Math.floor(drinkProgress(elapsed) * DRINK_FRAMES.length),
  )

  return DRINK_FRAMES[index] ?? HOLD_EMPTY
}

function localX(pose: DrinkPose, col: number, width = 1): number {
  const left = Math.round(pose.x - BODY_WIDTH / 2)

  if (pose.facing < 0) {
    return left + BODY_WIDTH - col - width
  }

  return left + col
}

function drawArm(ctx: Ctx, pose: DrinkPose): void {
  const frame = armFrame(pose.elapsed)
  const width = frame[0]?.length ?? 0
  const top = Math.round(pose.y - BODY_HEIGHT) + ARM_ROW

  drawSprite(
    ctx,
    frame,
    { ...pose.palette, ...BOTTLE_COLORS },
    localX(pose, ARM_COL, width),
    top,
    pose.facing < 0,
  )
}

function drawCork(ctx: Ctx, pose: DrinkPose): void {
  const time = pose.elapsed - POP_AT

  if (time < 0) {
    return
  }

  const row = CORK_ROW + CORK_SPEED.y * time + CORK_GRAVITY * time * time

  if (row >= BODY_HEIGHT) {
    return
  }

  const x = localX(pose, CORK_COL) + CORK_SPEED.x * time * pose.facing
  const y = Math.round(pose.y - BODY_HEIGHT + row)
  const upright = Math.floor(time * 20) % 2 === 0

  const corkWidth = upright ? 1 : 2
  const corkHeight = upright ? 2 : 1

  fillRect(ctx, BOTTLE_COLORS.c ?? '#000', Math.round(x), y, corkWidth, corkHeight)

  if (time >= FLICK_TIME) {
    return
  }

  for (const [dx, dy] of [
    [-1, -1],
    [1, -1],
    [0, -2],
  ] as const) {
    fillRect(ctx, '#ffffff', localX(pose, CORK_COL + dx), y + dy, 1, 1)
  }
}

function drawHealLight(ctx: Ctx, pose: DrinkPose): void {
  if (pose.elapsed < DRINK_START) {
    return
  }

  addGlow(ctx, 'rgba(0,220,130,.16)', pose.x, pose.y - 10, 16)

  for (let i = 0; i < 3; i++) {
    const rise = (pose.elapsed * 0.8 + i / 3) % 1

    fillRect(ctx, '#a8ffd8', pose.x - 6 + i * 6, pose.y - 4 - rise * 18, 1, 2)
  }
}

export function drawDrink(ctx: Ctx, pose: DrinkPose): void {
  drawHealLight(ctx, pose)
  drawArm(ctx, pose)
  drawCork(ctx, pose)
}
