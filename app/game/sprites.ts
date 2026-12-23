import { armFrame, type ArmPose, type StrikePhase } from './danielArms'
import { drawSprite, fillRect, type Palette, type SpriteRows } from './pixel'

export type { ArmPose, StrikePhase } from './danielArms'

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
  strike?: StrikePhase
  palette: Palette
}

const DANIEL_WIDTH = 12

const inkColor = (palette: Palette, ink: string) => palette[ink] ?? palette.s ?? '#fff'

export function drawDaniel(ctx: CanvasRenderingContext2D, pose: DanielPose): void {
  const left = pose.x - DANIEL_WIDTH / 2
  const top = pose.y - 20
  const flip = pose.facing < 0
  const frame = armFrame(pose.arm, pose.strike ?? 'hit')
  const torso = left + (flip ? -frame.lean : frame.lean)
  drawSprite(ctx, DANIEL_TOP, pose.palette, torso, top, flip)
  drawSprite(ctx, DANIEL_LEGS[pose.legs], pose.palette, left, top + DANIEL_TOP.length, flip)
  for (const [col, row, ink] of [...frame.back, ...frame.front]) {
    const x = flip ? torso + DANIEL_WIDTH - 1 - col : torso + col
    fillRect(ctx, inkColor(pose.palette, ink), x, top + row, 1, 1)
  }
}
