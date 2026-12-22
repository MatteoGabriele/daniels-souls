import { drawSprite, fillRect, type Palette, type SpriteRows } from './pixel'

const DANIEL_TOP: SpriteRows = [
  '...H.HH.H...',
  '..HHYHHYHH..',
  '.HHYHHHHYHH.',
  '.HHHHYHHHHH.',
  '.hHHHHssHH..',
  '.hHhssssss..',
  '.hhsssgssg..',
  '.hssssssss..',
  '..sbbsbbs...',
  '..sbbbbMb...',
  '..kksskk....',
  '..KKKKKKK...',
  '..kkkkkkk...',
  '..KKKKKKK...',
  '..kkkkkkk...',
]

const DANIEL_LEGS = {
  stand: ['...jjjjj....', '...jjjJj....', '...jj.jj....', '...jj.jj....', '..ooo.ooo...'],
  stepA: ['...jjjjj....', '..jjj.jjj...', '..jj...jj...', '.jj.....jj..', '.oo.....ooo.'],
  stepB: ['...jjjjj....', '...jjjjj....', '...jjjj.....', '...jjjj.....', '...oooo.....'],
  air: ['...jjjjj....', '..jjjjjjj...', '.jjj...jjj..', '.oo.....oo..', '............'],
  stance: ['...jjjjj....', '..jjjJjjj...', '..jj...jj...', '.jj.....jj..', '.ooo....ooo.'],
} satisfies Record<string, SpriteRows>

export type LegPose = keyof typeof DANIEL_LEGS
export type ArmPose = 'rest' | 'jab' | 'hook' | 'grip'
export type Look = 'stripes' | 'nuxt'

const STRIPES_COLORS: Palette = {
  Y: '#a07450', H: '#7a5236', h: '#4e3220', s: '#ecb896', g: '#1a1420', b: '#b88a6c', M: '#a65a48',
  k: '#1c2238', K: '#c8362e', j: '#4a6ea8', J: '#2e4a78', o: '#8a5430',
}

const NUXT_COLORS: Palette = { ...STRIPES_COLORS, K: '#00dc82' }

export const LOOK_COLORS: Record<Look, Palette> = { stripes: STRIPES_COLORS, nuxt: NUXT_COLORS }

export interface DanielPose {
  x: number
  y: number
  facing: number
  legs: LegPose
  arm: ArmPose
  reach: number
  palette: Palette
}

const DANIEL_WIDTH = 12
const SHOULDER_COL = 8
const SLEEVE_LENGTH = 2

export function drawDaniel(ctx: CanvasRenderingContext2D, pose: DanielPose): void {
  const left = pose.x - DANIEL_WIDTH / 2
  const top = pose.y - 20
  const flip = pose.facing < 0
  drawSprite(ctx, DANIEL_TOP, pose.palette, left, top, flip)
  drawSprite(ctx, DANIEL_LEGS[pose.legs], pose.palette, left, top + DANIEL_TOP.length, flip)
  if (pose.arm !== 'grip') drawDanielArm(ctx, pose, left, top, flip)
}

function drawDanielArm(ctx: CanvasRenderingContext2D, pose: DanielPose, left: number, top: number, flip: boolean): void {
  const sleeve = pose.palette.k ?? '#000'
  const stripe = pose.palette.K ?? sleeve
  const skin = pose.palette.s ?? '#fff'
  const dot = (col: number, row: number, color: string) => {
    fillRect(ctx, color, flip ? left + DANIEL_WIDTH - 1 - col : left + col, top + row, 1, 1)
  }
  const length = Math.round(1 + 5 * pose.reach)

  if (pose.arm === 'rest') {
    dot(SHOULDER_COL, 11, stripe)
    dot(SHOULDER_COL, 12, sleeve)
    for (let row = 13; row <= 15; row++) dot(SHOULDER_COL, row, skin)
    return
  }

  const lift = (step: number) => (pose.arm === 'hook' ? Math.floor(step / 2) : 0)
  for (let i = 0; i < length; i++) {
    const covered = i < SLEEVE_LENGTH
    dot(SHOULDER_COL + i, 11 - lift(i), covered ? stripe : skin)
    dot(SHOULDER_COL + i, 12 - lift(i), covered ? sleeve : skin)
  }
  const fistRow = 11 - lift(length)
  for (const [col, row] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) dot(SHOULDER_COL + length + col, fistRow + row, skin)
}
