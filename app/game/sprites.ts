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
} satisfies Record<string, SpriteRows>

export type LegPose = keyof typeof GEORGE_LEGS
export type ArmPose = 'rest' | 'jab' | 'hook'

export const GEORGE_COLORS: Palette = {
  Y: '#f3d08a', H: '#c98f4a', h: '#7a4a22', s: '#ebb48a', a: '#e8c050', g: '#2a2230', G: '#8fd8ff',
  b: '#8c6a54', M: '#a65a48', e: '#ffd84a', k: '#1b1920', K: '#4a4658', w: '#f2efe6',
  j: '#4a6ea8', J: '#2e4a78', o: '#6a4426',
}

export interface GeorgePose {
  x: number
  y: number
  facing: number
  legs: LegPose
  arm: ArmPose
  reach: number
  palette: Palette
}

const GEORGE_WIDTH = 12
const SHOULDER_COL = 8

export function drawGeorge(ctx: CanvasRenderingContext2D, pose: GeorgePose): void {
  const left = pose.x - GEORGE_WIDTH / 2
  const top = pose.y - 20
  const flip = pose.facing < 0
  drawSprite(ctx, GEORGE_TOP, pose.palette, left, top, flip)
  drawSprite(ctx, GEORGE_LEGS[pose.legs], pose.palette, left, top + GEORGE_TOP.length, flip)
  drawGeorgeArm(ctx, pose, left, top, flip)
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

const BONE_TOP: SpriteRows = [
  '..wwwww...',
  '.wwwwwww..',
  '.wwwEwwE..',
  '.wwwwwwwn.',
  '..wdwdwd..',
  '...wwww...',
  '....rr....',
  '..wwwwww..',
  '..wdwwdw..',
  '..wwwwww..',
  '...wwww...',
]

const BONE_LEGS = {
  stand: ['...w..w...', '...w..w...', '..ww..ww..'],
  step: ['...w..w...', '..w....w..', '.ww....ww.'],
} satisfies Record<string, SpriteRows>

export const BONE_COLORS: Palette = { w: '#e8e2cc', d: '#9a947e', E: '#1a1018', n: '#3a3028', r: '#c0263a' }
export const BONE_WARNING_COLORS: Palette = { ...BONE_COLORS, E: '#ff3030' }

export type BoneArm = 'rest' | 'raised' | 'lunge'

export interface SkeletonPose {
  x: number
  y: number
  facing: number
  stepping: boolean
  arm: BoneArm
  palette: Palette
  scale: number
  bouncer: boolean
}

const BONE_WIDTH = 10
const BONE_HEIGHT = BONE_TOP.length + 3

export function drawSkeleton(ctx: CanvasRenderingContext2D, pose: SkeletonPose): void {
  const s = pose.scale
  const left = pose.x - (BONE_WIDTH / 2) * s
  const top = pose.y - BONE_HEIGHT * s
  const flip = pose.facing < 0
  const dot = (col: number, row: number, color: string, width = 1, height = 1) => {
    const drawCol = flip ? BONE_WIDTH - col - width : col
    fillRect(ctx, color, left + drawCol * s, top + row * s, width * s, height * s)
  }
  drawSprite(ctx, BONE_TOP, pose.palette, left, top, flip, s)
  drawSprite(ctx, pose.stepping ? BONE_LEGS.step : BONE_LEGS.stand, pose.palette, left, top + BONE_TOP.length * s, flip, s)

  const bone = pose.palette.w ?? '#fff'
  if (pose.bouncer) {
    dot(2, 7, '#16161c', 6, 4)
    dot(3, 2, '#0a0a0e', 6, 1)
  }
  if (pose.arm === 'rest') dot(8, 7, bone, 1, 4)
  if (pose.arm === 'raised') dot(8, 3, bone, 1, 5)
  if (pose.arm === 'lunge') dot(8, 7, bone, 4, 1)
}
