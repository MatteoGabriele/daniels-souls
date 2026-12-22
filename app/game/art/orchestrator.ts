import { addGlow, drawSprite, fillRect, recolor, type Palette, type SpriteRows } from '../pixel'
import { line, reachOut, type AgentLook, type Point, type Reach } from './agent'

type Ctx = CanvasRenderingContext2D

const BODY: SpriteRows = [
  '....hhhhh...',
  '...hhhhhhh..',
  '..hhhhsssss.',
  '..heeskkkgk.',
  '...essssss..',
  '...emmmss...',
  '.....sss....',
  '..ccjwtwjcc.',
  '.cccjwtwjccc',
  '.cccjjtjjccc',
  '.cccjjtjjccc',
  '.ccccjljcccc',
  '.ccccjjjcccc',
  '.ccccjljcccc',
  '.cccccccccc.',
  '.cccccccccc.',
  '.ccccc.cccc.',
  '.cccc...ccc.',
  '.Cccc...ccC.',
]

const LEGS = {
  stand: ['...pp..pp...', '...pp..pp...', '...pp..pp...', '...pp..pp...', '...pp..pp...', '..bbb..bbb..'],
  step: ['...pp..pp...', '..pp....pp..', '..pp....pp..', '.pp......pp.', '.pp......pp.', '.bb......bbb'],
} satisfies Record<string, SpriteRows>

const CALM: Palette = {
  h: '#9a9ea8', s: '#d0a080', e: '#3a3e48', m: '#b48cff', k: '#0a0a0e', g: '#d0a8ff', c: '#16181f', C: '#2e323e',
  j: '#363a46', w: '#e6edf5', t: '#9a4ae0', l: '#5a6070', p: '#121418', b: '#050507',
}
const ANGRY: Palette = { ...CALM, k: '#ff3030', g: '#ffd0d0', m: '#ff6a6a' }
const OUTLINE = recolor(CALM, '#140c10')
const FLASH = recolor(CALM, '#ffffff')
const SLEEVE = '#4a5060'
const SKIN = '#d0a080'
const WIDTH = 12
const HEIGHT = BODY.length + LEGS.stand.length
const ARM = 8
const RAISED = 11
const OVERHEAD = -1.75
const SLAM_DOWN = 0.7
const CONDUCT_RATE = 4

interface ArmPair {
  front: Reach
  back: Reach
}

function armsFor(look: Omit<AgentLook, 'model'>): ArmPair {
  const reach = (angle: number, length = ARM): Reach => ({ angle, length })
  if (look.pose === 'calm') {
    const wave = Math.sin(look.time * CONDUCT_RATE) * 0.5
    return { front: reach(-0.7 + wave), back: reach(-2.4 + wave) }
  }
  if (look.pose === 'guard') return { front: reach(-0.6, 6), back: reach(-0.3, 5) }
  if (look.pose === 'raise') return { front: reach(OVERHEAD, RAISED), back: reach(OVERHEAD - 0.2, RAISED) }
  if (look.pose === 'low') return { front: reach(1.1, 6), back: reach(1.25, 6) }
  const angle = OVERHEAD + (SLAM_DOWN - OVERHEAD) * Math.min(1, look.strikeT)
  return { front: reach(angle, RAISED), back: reach(angle - 0.15, RAISED - 1) }
}

function drawArm(ctx: Ctx, shoulder: Point, fist: Point, sleeve: string): void {
  line(ctx, shoulder, fist, sleeve)
  line(ctx, { x: shoulder.x, y: shoulder.y + 1 }, { x: fist.x, y: fist.y + 1 }, sleeve)
  fillRect(ctx, '#140c10', fist.x - 2, fist.y - 1.5, 4, 4)
  fillRect(ctx, '#e6edf5', fist.x - 1.5, fist.y - 1, 3, 1)
  fillRect(ctx, SKIN, fist.x - 1.5, fist.y, 3, 2)
}

export function drawOrchestrator(ctx: Ctx, look: Omit<AgentLook, 'model'>): void {
  const flip = look.facing < 0
  const left = Math.round(look.x - WIDTH / 2)
  const top = look.y - HEIGHT
  const legs = look.stepping ? LEGS.step : LEGS.stand
  const palette = look.flash ? FLASH : look.angry ? ANGRY : CALM
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) {
    drawSprite(ctx, BODY, OUTLINE, left + dx, top + dy, flip)
    drawSprite(ctx, legs, OUTLINE, left + dx, top + BODY.length + dy, flip)
  }
  const arms = armsFor(look)
  const sleeve = look.flash ? '#ffffff' : SLEEVE
  const backShoulder: Point = { x: look.x - look.facing * 3, y: top + 8 }
  const frontShoulder: Point = { x: look.x + look.facing * 3, y: top + 8 }
  drawArm(ctx, backShoulder, reachOut(backShoulder, look.facing, arms.back), sleeve)
  drawSprite(ctx, BODY, palette, left, top, flip)
  drawSprite(ctx, legs, palette, left, top + BODY.length, flip)
  drawArm(ctx, frontShoulder, reachOut(frontShoulder, look.facing, arms.front), sleeve)
  if (look.pose === 'calm') addGlow(ctx, 'rgba(180,140,255,.35)', look.x + look.facing * 4, top + 5, 4, 0.6)
}

export function orchestratorEyeGlow(ctx: Ctx, look: { x: number; y: number; facing: number }): void {
  addGlow(ctx, 'rgba(255,40,40,.7)', look.x + look.facing * 3, look.y - HEIGHT + 3.5, 7)
}
