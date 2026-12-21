import { drawSprite, fillRect, type Palette, type SpriteRows } from './pixel'

const GEORGE_TOP: SpriteRows = [
  '....YYYY....',
  '..YYYYYYYY..',
  '.YHYYHYYYYY.',
  '.HHHHHHHHY..',
  '.hHHHsssss..',
  '.hHhsaaaaa..',
  '.hhssagGGa..',
  '.hssssssss..',
  '..esbbbbs...',
  '.eeebbbbM...',
  '..ekkwwk....',
  '..kkkwwkk...',
  '..kKkwwkk...',
  '..kKkwwkk...',
  '..kkkkkkk...',
]

const LATE_TOP: SpriteRows = [
  '............',
  '...hHHHH....',
  '..hHHYHYH...',
  '..hHHHHHHH..',
  '..hHHsssss..',
  '..hHsaaaaa..',
  '..hssagGGa..',
  '..ssssssss..',
  '..esssbbs...',
  '.eeesbbbM...',
  '..ekkwwk....',
  '..kKkwwKk...',
  '..kKkwwKk...',
  '..kKkwwKk...',
  '..kkkkkkk...',
]

const GEORGE_LEGS = {
  stand: ['...jjjjj....', '...jjjJj....', '...jj.jj....', '...jj.jj....', '..ooo.ooo...'],
  stepA: ['...jjjjj....', '..jjj.jjj...', '..jj...jj...', '.jj.....jj..', '.oo.....ooo.'],
  stepB: ['...jjjjj....', '...jjjjj....', '...jjjj.....', '...jjjj.....', '...oooo.....'],
  air: ['...jjjjj....', '..jjjjjjj...', '.jjj...jjj..', '.oo.....oo..', '............'],
  stance: ['...jjjjj....', '..jjjJjjj...', '..jj...jj...', '.jj.....jj..', '.ooo....ooo.'],
} satisfies Record<string, SpriteRows>

export type LegPose = keyof typeof GEORGE_LEGS
export type ArmPose = 'rest' | 'jab' | 'hook' | 'grip'
export type Look = 'faith' | 'late'

export const GEORGE_COLORS: Palette = {
  Y: '#f3d08a', H: '#c98f4a', h: '#7a4a22', s: '#ebb48a', a: '#e8c050', g: '#2a2230', G: '#8fd8ff',
  b: '#8c6a54', M: '#a65a48', e: '#ffd84a', k: '#1b1920', K: '#4a4658', w: '#f2efe6',
  j: '#4a6ea8', J: '#2e4a78', o: '#6a4426',
}

const LATE_COLORS: Palette = {
  Y: '#c8c2ca', H: '#6a6268', h: '#3a3236', s: '#ebb48a', a: '#0e0e12', g: '#0e0e12', G: '#5a4a78',
  b: '#2a201c', M: '#a65a48', e: '#ffd84a', k: '#1c1c26', K: '#4a4a5e', w: '#7a1a28',
  j: '#2a2a36', J: '#1a1a22', o: '#0a0a0e',
}

export const LOOK_COLORS: Record<Look, Palette> = { faith: GEORGE_COLORS, late: LATE_COLORS }
const LOOK_TOPS: Record<Look, SpriteRows> = { faith: GEORGE_TOP, late: LATE_TOP }

export interface GeorgePose {
  x: number
  y: number
  facing: number
  legs: LegPose
  arm: ArmPose
  reach: number
  palette: Palette
  look: Look
}

const GEORGE_WIDTH = 12
const SHOULDER_COL = 8

export function drawGeorge(ctx: CanvasRenderingContext2D, pose: GeorgePose): void {
  const left = pose.x - GEORGE_WIDTH / 2
  const top = pose.y - 20
  const flip = pose.facing < 0
  const body = LOOK_TOPS[pose.look]
  drawSprite(ctx, body, pose.palette, left, top, flip)
  drawSprite(ctx, GEORGE_LEGS[pose.legs], pose.palette, left, top + body.length, flip)
  if (pose.arm !== 'grip') drawGeorgeArm(ctx, pose, left, top, flip)
}

function drawGeorgeArm(ctx: CanvasRenderingContext2D, pose: GeorgePose, left: number, top: number, flip: boolean): void {
  const sleeve = pose.palette.k ?? '#000'
  const shine = pose.palette.K ?? sleeve
  const skin = pose.palette.s ?? '#fff'
  const dot = (col: number, row: number, color: string) => {
    fillRect(ctx, color, flip ? left + GEORGE_WIDTH - 1 - col : left + col, top + row, 1, 1)
  }
  const length = Math.round(1 + 5 * pose.reach)

  if (pose.arm === 'rest') {
    for (let row = 11; row <= 14; row++) dot(SHOULDER_COL, row, shine)
    dot(SHOULDER_COL, 15, skin)
    return
  }

  const lift = (step: number) => (pose.arm === 'hook' ? Math.floor(step / 2) : 0)
  for (let i = 0; i < length; i++) {
    dot(SHOULDER_COL + i, 11 - lift(i), shine)
    dot(SHOULDER_COL + i, 12 - lift(i), sleeve)
  }
  const fistRow = 11 - lift(length)
  for (const [col, row] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) dot(SHOULDER_COL + length + col, fistRow + row, skin)
}
