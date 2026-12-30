import {
  drawSprite,
  fillEllipse,
  fillRect,
  type Palette,
  recolor,
  scaleColor,
  type SpriteRows,
} from '#engine/pixel'
import { line, reachOut, type Point, type Reach } from './agent'

type Ctx = CanvasRenderingContext2D

const BODY: SpriteRows = [
  '...h.hh...',
  '..hhhhhhh.',
  '..hhhzsss.',
  '...hsseso.',
  '...zsssss.',
  '....zzs...',
  '.bxjjdjj..',
  '.bxjjdjjj.',
  '.Bbxjjjjj.',
  '.Bbxjjjjj.',
  '.Bbxjjjjj.',
  '..xjjjjjj.',
  '..JJJJJJ..',
  '..pppppp..',
]

const LEGS: SpriteRows = ['...pp.pp..', '...pp.pp..', '...PP.PP..', '..www.www.']

const COLORS: Palette = {
  h: '#5a3a24',
  s: '#e0b090',
  e: '#1a1420',
  o: '#c09070',
  b: '#2a5a8a',
  j: '#7a4ab0',
  J: '#5a3488',
  d: '#e6edf5',
  p: '#3a5a8a',
  P: '#2a4268',
  w: '#e6edf5',
}

const STEPS: Record<Step, SpriteRows> = {
  stand: LEGS,
  stepA: ['..ppp.pp..', '..pp...pp.', '..PP...PP.', '.www...www'],
  stepB: ['...pppp...', '...pppp...', '...PPPP...', '...wwww...'],
}

const ARMS: Record<Arms, [Reach, Reach]> = {
  still: [
    { angle: 1.5, length: 6 },
    { angle: 1.4, length: 6 },
  ],
  swing: [
    { angle: 1.9, length: 6 },
    { angle: 1.1, length: 6 },
  ],
  phone: [
    { angle: 1.5, length: 6 },
    { angle: 0.3, length: 5 },
  ],
}

const OUTLINE = recolor(withShades(COLORS), '#140c10')
const HEIGHT = BODY.length + LEGS.length
const GLITCH = ['#3aff7a', '#ff3ad0']

const shaded = new WeakMap<Outfit, Outfit>()

function withShades(outfit: Outfit): Outfit {
  const { s = '#e0b090', j = '#7a4ab0', b = '#2a5a8a' } = outfit

  return { ...outfit, z: scaleColor(s, 0.82), x: scaleColor(j, 0.78), B: scaleColor(b, 0.76) }
}

function shadedOutfit(outfit: Outfit): Outfit {
  const known = shaded.get(outfit) ?? withShades(outfit)

  shaded.set(outfit, known)

  return known
}

type Step = 'stand' | 'stepA' | 'stepB'
type Arms = 'still' | 'swing' | 'phone'

export type Outfit = Palette

export interface Figure {
  x: number
  y: number
  facing: number
  step: Step
  arms: Arms
}

export interface StudentLook {
  x: number
  y: number
  facing: number
  time: number
  glitch: number
  rise: number
}

export function drawStudent(ctx: Ctx, look: StudentLook, outfit: Outfit = COLORS): void {
  if (look.rise >= 1) {
    return
  }

  const edge = Math.round(look.y - (HEIGHT + 2) * look.rise)

  ctx.save()
  ctx.beginPath()
  ctx.rect(look.x - 30, look.y - HEIGHT - 10, 60, edge - (look.y - HEIGHT - 10))
  ctx.clip()

  if (look.rise <= 0) {
    fillEllipse(ctx, look.x, look.y, 5, 1, 'rgba(0,0,0,.35)')
  }

  const tick = Math.floor(look.time * 14)
  const isJittering = look.glitch > 0 && tick % 3 === 0
  const side = tick % 2 ? 1 : -1
  const jitter = isJittering ? side : 0

  drawFigure(
    ctx,
    { x: look.x + jitter, y: look.y, facing: look.facing, step: 'stand', arms: 'still' },
    outfit,
  )

  if (look.glitch > 0) {
    drawGlitchRows(ctx, look, tick)
  }

  ctx.restore()
}

export function drawFigure(ctx: Ctx, look: Figure, outfit: Outfit): void {
  const legs = STEPS[look.step]
  const [backArm, frontArm] = ARMS[look.arms]
  const skin = outfit.s ?? '#e0b090'
  const flip = look.facing < 0
  const left = Math.round(look.x - 5)
  const top = Math.round(look.y - HEIGHT)

  for (const [dx, dy] of [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ] as const) {
    drawSprite(ctx, BODY, OUTLINE, left + dx, top + dy, flip)
    drawSprite(ctx, legs, OUTLINE, left + dx, top + BODY.length + dy, flip)
  }

  const backShoulder: Point = { x: look.x - look.facing * 2, y: top + 7 }
  const frontShoulder: Point = { x: look.x + look.facing * 2, y: top + 7 }

  drawArm(ctx, backShoulder, look.facing, backArm, outfit.J ?? '#5a3488', skin)
  drawSprite(ctx, BODY, shadedOutfit(outfit), left, top, flip)
  drawSprite(ctx, legs, outfit, left, top + BODY.length, flip)

  if (outfit.l) {
    let bagX: number

    if (look.facing > 0) {
      bagX = look.x - 4
    } else {
      bagX = look.x + 2
    }

    fillRect(ctx, outfit.l, bagX, look.y - 15, 2, 6)
  }

  drawArm(ctx, frontShoulder, look.facing, frontArm, outfit.j ?? '#7a4ab0', skin)
}

function drawArm(
  ctx: Ctx,
  shoulder: Point,
  facing: number,
  reach: Reach,
  sleeve: string,
  skin: string,
): void {
  const hand = reachOut(shoulder, facing, reach)

  line(ctx, shoulder, hand, sleeve)
  fillRect(ctx, '#140c10', hand.x - 1.5, hand.y - 1.5, 3, 3)
  fillRect(ctx, skin, hand.x - 1, hand.y - 1, 2, 2)
}

function drawGlitchRows(ctx: Ctx, look: StudentLook, tick: number): void {
  ctx.globalAlpha = Math.min(1, look.glitch)

  for (let i = 0; i < 2; i++) {
    const row = (tick * 7 + i * 5) % HEIGHT
    const shift = ((tick + i) % 3) - 1

    fillRect(ctx, GLITCH[i] ?? '#fff', look.x - 5 + shift * 2, look.y - HEIGHT + row, 10, 1)
  }

  ctx.globalAlpha = 1
}
