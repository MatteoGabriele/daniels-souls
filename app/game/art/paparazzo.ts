import { addGlow, drawSprite, fillRect, type Palette, type SpriteRows } from '../pixel'

type Ctx = CanvasRenderingContext2D

const BODY: SpriteRows = [
  '...ffff...',
  '...fFFf...',
  '..ffffff..',
  '...hnnnn..',
  '...hnnyn..',
  '...nnnnm..',
  '....nnn...',
  '..lCwwnl..',
  '.lcCwwccl.',
  '.ccCccccc.',
  '.ccCccccc.',
  '.ccCbbbbc.',
  '.ccCccccc.',
  '.ccCcccc..',
  '.cc..ccc..',
]

const LEGS = {
  stand: ['..pp..pp..', '..pp..pp..', '.ooo..ooo.'],
  step: ['..pp...pp.', '.pp....pp.', '.oo....ooo'],
} satisfies Record<string, SpriteRows>

export const PAPARAZZO_COLORS: Palette = {
  f: '#2e2a30', F: '#7a2030', h: '#3a2a22', n: '#c88a6a', y: '#1b1214', m: '#7a4a3a', w: '#d8d2c0',
  l: '#b09a6a', c: '#8a7450', C: '#5e4e34', b: '#3a2c1c', p: '#2a2630', o: '#120e10',
  s: '#6e5a3c', k: '#1b1920', K: '#4a4658', L: '#8fd8ff', E: '#3a1018',
}
export const PAPARAZZO_WARNING_COLORS: Palette = { ...PAPARAZZO_COLORS, E: '#ff3030' }

export type CameraArm = 'rest' | 'raised' | 'snap'

export interface PaparazzoPose {
  x: number
  y: number
  facing: number
  stepping: boolean
  arm: CameraArm
  palette: Palette
}

const WIDTH = BODY[0]?.length ?? 0
const HEIGHT = BODY.length + LEGS.stand.length
const EYE_ROW = 4
const color = (palette: Palette, key: string) => palette[key] ?? '#fff'

export function drawPaparazzo(ctx: Ctx, pose: PaparazzoPose): void {
  const left = pose.x - WIDTH / 2
  const top = pose.y - HEIGHT
  const flip = pose.facing < 0
  const dot = (col: number, row: number, key: string, width = 1) => {
    const drawCol = flip ? WIDTH - col - width : col
    fillRect(ctx, color(pose.palette, key), left + drawCol, top + row, width, 1)
  }
  drawSprite(ctx, BODY, pose.palette, left, top, flip)
  drawSprite(ctx, pose.stepping ? LEGS.step : LEGS.stand, pose.palette, left, top + BODY.length, flip)

  if (pose.arm === 'rest') {
    for (let row = 8; row <= 12; row++) dot(7, row, 's')
    dot(7, 13, 'n')
    dot(6, 14, 'K', 3)
    dot(6, 15, 'k', 2)
    dot(8, 15, 'L')
    return
  }

  dot(7, 8, 's')
  dot(8, 7, 's')
  dot(8, 6, 'n')
  dot(7, EYE_ROW - 2, 'E')
  dot(8, EYE_ROW - 2, 'F', 2)
  dot(7, EYE_ROW - 1, 'K', 4)
  dot(7, EYE_ROW, 'k', 4)
  dot(11, EYE_ROW, 'L')
  dot(7, EYE_ROW + 1, 'k', 3)
}

export function cameraLens(pose: { x: number; y: number; facing: number }): { x: number; y: number } {
  return { x: pose.x + pose.facing * (WIDTH / 2 + 1.5), y: pose.y - HEIGHT + EYE_ROW }
}

export function drawFlash(ctx: Ctx, pose: { x: number; y: number; facing: number }, strength: number): void {
  const lens = cameraLens(pose)
  addGlow(ctx, 'rgba(255,255,255,.95)', lens.x, lens.y, 24, strength)
  ctx.globalAlpha = strength
  for (let step = 1; step <= 40; step += 2) {
    const spread = Math.floor(step / 4)
    fillRect(ctx, '#ffffff', lens.x + pose.facing * step, lens.y - spread, 1, spread * 2 + 1)
  }
  ctx.globalAlpha = 1
}
