import { drawSprite, fillEllipse, fillRect, recolor, type Palette, type SpriteRows } from '../pixel'
import { line, reachOut, type Point, type Reach } from './agent'

type Ctx = CanvasRenderingContext2D

const BODY: SpriteRows = [
  '...h.hh...',
  '..hhhhhhh.',
  '..hhhssss.',
  '...hsseso.',
  '...ssssss.',
  '....sss...',
  '.bjjjdjj..',
  '.bjjjdjjj.',
  '.bbjjjjjj.',
  '.bbjjjjjj.',
  '.bbjjjjjj.',
  '..jjjjjjj.',
  '..JJJJJJ..',
  '..pppppp..',
]

const LEGS: SpriteRows = ['...pp.pp..', '...pp.pp..', '...PP.PP..', '..www.www.']

const COLORS: Palette = {
  h: '#5a3a24', s: '#e0b090', e: '#1a1420', o: '#c09070', b: '#2a5a8a', j: '#7a4ab0', J: '#5a3488',
  d: '#e6edf5', p: '#3a5a8a', P: '#2a4268', w: '#e6edf5',
}

const OUTLINE = recolor(COLORS, '#140c10')
const HEIGHT = BODY.length + LEGS.length
const SLEEVE = '#7a4ab0'
const BACK_SLEEVE = '#5a3488'
const SKIN = '#e0b090'
const GLITCH = ['#3aff7a', '#ff3ad0']

export interface StudentLook {
  x: number
  y: number
  facing: number
  time: number
  talking: boolean
  glitch: number
  rise: number
}

export function drawStudent(ctx: Ctx, look: StudentLook): void {
  if (look.rise >= 1) return
  const edge = Math.round(look.y - (HEIGHT + 2) * look.rise)
  ctx.save()
  ctx.beginPath()
  ctx.rect(look.x - 30, look.y - HEIGHT - 10, 60, edge - (look.y - HEIGHT - 10))
  ctx.clip()
  if (look.rise <= 0) fillEllipse(ctx, look.x, look.y, 5, 1, 'rgba(0,0,0,.35)')
  const tick = Math.floor(look.time * 14)
  const jitter = look.glitch > 0 && tick % 3 === 0 ? (tick % 2 ? 1 : -1) : 0
  drawBody(ctx, { ...look, x: look.x + jitter })
  if (look.glitch > 0) drawGlitchRows(ctx, look, tick)
  ctx.restore()
}

function drawBody(ctx: Ctx, look: StudentLook): void {
  const flip = look.facing < 0
  const left = Math.round(look.x - 5)
  const top = Math.round(look.y - HEIGHT)
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
    drawSprite(ctx, BODY, OUTLINE, left + dx, top + dy, flip)
    drawSprite(ctx, LEGS, OUTLINE, left + dx, top + BODY.length + dy, flip)
  }
  const backShoulder: Point = { x: look.x - look.facing * 2, y: top + 7 }
  const frontShoulder: Point = { x: look.x + look.facing * 2, y: top + 7 }
  drawArm(ctx, backShoulder, look.facing, { angle: 1.5, length: 6 }, BACK_SLEEVE)
  drawSprite(ctx, BODY, COLORS, left, top, flip)
  drawSprite(ctx, LEGS, COLORS, left, top + BODY.length, flip)
  drawArm(ctx, frontShoulder, look.facing, frontReach(look), SLEEVE)
}

function frontReach(look: StudentLook): Reach {
  if (!look.talking) return { angle: 1.4 + Math.sin(look.time * 2) * 0.05, length: 6 }
  return { angle: 0.6 + Math.sin(look.time * 7) * 0.35, length: 5 }
}

function drawArm(ctx: Ctx, shoulder: Point, facing: number, reach: Reach, sleeve: string): void {
  const hand = reachOut(shoulder, facing, reach)
  line(ctx, shoulder, hand, sleeve)
  fillRect(ctx, '#140c10', hand.x - 1.5, hand.y - 1.5, 3, 3)
  fillRect(ctx, SKIN, hand.x - 1, hand.y - 1, 2, 2)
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
