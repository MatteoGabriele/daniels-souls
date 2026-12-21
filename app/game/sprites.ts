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

const GEORGE_LEGS = {
  stand: ['...jjjjj....', '...jjjJj....', '...jj.jj....', '...jj.jj....', '..ooo.ooo...'],
  stepA: ['...jjjjj....', '..jjj.jjj...', '..jj...jj...', '.jj.....jj..', '.oo.....ooo.'],
  stepB: ['...jjjjj....', '...jjjjj....', '...jjjj.....', '...jjjj.....', '...oooo.....'],
  air: ['...jjjjj....', '..jjjjjjj...', '.jjj...jjj..', '.oo.....oo..', '............'],
  stance: ['...jjjjj....', '..jjjJjjj...', '..jj...jj...', '.jj.....jj..', '.ooo....ooo.'],
} satisfies Record<string, SpriteRows>

export type LegPose = keyof typeof GEORGE_LEGS
export type ArmPose = 'rest' | 'jab' | 'hook' | 'grip'
export type Look = 'faith' | 'shorts'

export const GEORGE_COLORS: Palette = {
  Y: '#f3d08a', H: '#c98f4a', h: '#7a4a22', s: '#ebb48a', a: '#e8c050', g: '#2a2230', G: '#8fd8ff',
  b: '#8c6a54', M: '#a65a48', e: '#ffd84a', k: '#1b1920', K: '#4a4658', w: '#f2efe6',
  j: '#4a6ea8', J: '#2e4a78', o: '#6a4426',
}

const SHORTS_COLORS: Palette = { ...GEORGE_COLORS, W: '#f6f2ea', V: '#c8c2b8', o: '#f2efe6' }

const SHORTS_ROWS = 2

function toShorts(rows: SpriteRows): SpriteRows {
  return rows.map((row, i) => (i < SHORTS_ROWS ? row.replace(/j/g, 'W').replace(/J/g, 'V') : row.replace(/[jJ]/g, 's')))
}

const LOOK_LEGS: Record<Look, Record<LegPose, SpriteRows>> = {
  faith: GEORGE_LEGS,
  shorts: {
    stand: toShorts(GEORGE_LEGS.stand),
    stepA: toShorts(GEORGE_LEGS.stepA),
    stepB: toShorts(GEORGE_LEGS.stepB),
    air: toShorts(GEORGE_LEGS.air),
    stance: toShorts(GEORGE_LEGS.stance),
  },
}

export const LOOK_COLORS: Record<Look, Palette> = { faith: GEORGE_COLORS, shorts: SHORTS_COLORS }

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
  drawSprite(ctx, GEORGE_TOP, pose.palette, left, top, flip)
  drawSprite(ctx, LOOK_LEGS[pose.look][pose.legs], pose.palette, left, top + GEORGE_TOP.length, flip)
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
