import {
  drawSprite,
  fillRect,
  mixColor,
  type Palette,
  recolor,
  type SpriteRows,
} from '#engine/pixel'
import { drawBlownLocks, tuftShift, type Wind } from './blownHair'
import { armFrame, type ArmPose, type StrikePhase } from './danielArms'

export type { ArmPose, StrikePhase } from './danielArms'

const DANIEL_TOP: SpriteRows = [
  '...H.HH.H...',
  '..HHYHHYHH..',
  '.HHYHhHHYHH.',
  '.hHHHYHHHHH.',
  '.hHhHHssHh..',
  '.hHhdddsss..',
  '.hhdssgssg..',
  '.hdsssssds..',
  '..dbbsbbs...',
  '..dnbbbMb...',
  '..kkddsk....',
  '..rKKKKKK...',
  '..kkkkkkk...',
  '..rKKKKKK...',
  '..kkkkkkk...',
]

export const DANIEL_HEAD: SpriteRows = DANIEL_TOP.slice(0, 10)

const HERO_TOP: SpriteRows = [
  ...DANIEL_HEAD,
  '.GGkssskkGG.',
  '.DGDKKKKDGD.',
  '.kkkDkkDkkk.',
  '..KKKBBKKK..',
  '...GDBBDG...',
]

const DANIEL_LEGS = {
  stand: ['...Jjjjj....', '...JjjJj....', '...Jj.jj....', '...Jj.jj....', '..Ooo.Ooo...'],
  stepA: ['...Jjjjj....', '..Jjj.jjj...', '..Jj...jj...', '.Jj.....jj..', '.Oo.....Ooo.'],
  stepB: ['...Jjjjj....', '...Jjjjj....', '...Jjjj.....', '...Jjjj.....', '...Oooo.....'],
  air: ['...Jjjjj....', '..Jjjjjjj...', '.Jjj...jjj..', '.Oo.....oo..', '............'],
  stance: ['...Jjjjj....', '..JjjJjjj...', '..Jj...jj...', '.Jj.....jj..', '.Ooo....Ooo.'],
} satisfies Record<string, SpriteRows>

export type LegPose = keyof typeof DANIEL_LEGS
export type Look = 'stripes' | 'nuxt' | 'hero'

const STRIPES_COLORS: Palette = {
  Y: '#a07450',
  H: '#7a5236',
  h: '#4e3220',
  s: '#ecb896',
  g: '#1a1420',
  b: '#b88a6c',
  M: '#a65a48',
  k: '#1c2238',
  K: '#c8362e',
  j: '#4a6ea8',
  J: '#2e4a78',
  o: '#8a5430',
  G: '#f2b632',
  D: '#a8701c',
  B: '#d8ffe9',
  d: '#d09a7a',
  n: '#9a7058',
  r: '#a02a28',
  O: '#6a3e22',
}

const NUXT_COLORS: Palette = { ...STRIPES_COLORS, K: '#00dc82', r: '#00a866' }

const HERO_COLORS: Palette = {
  ...NUXT_COLORS,
  Y: '#ffd86a',
  H: '#b87a34',
  h: '#6e4420',
  k: '#0a5a3c',
  j: '#3c5a90',
  o: '#f2b632',
  O: '#a8701c',
}

export const LOOK_COLORS: Record<Look, Palette> = {
  stripes: STRIPES_COLORS,
  nuxt: NUXT_COLORS,
  hero: HERO_COLORS,
}

const RED_SHOES = { o: '#e0303a', O: '#a8202a' }
const ownShoes = ({ o = '#8a5430', O = '#6a3e22' }: Palette) => ({ o, O })

const OWN_SHOES = {
  stripes: ownShoes(STRIPES_COLORS),
  nuxt: ownShoes(NUXT_COLORS),
  hero: ownShoes(HERO_COLORS),
}

export function wearShoes(red: boolean): void {
  for (const look of ['stripes', 'nuxt', 'hero'] as const) {
    const shoes = red ? RED_SHOES : OWN_SHOES[look]

    Object.assign(LOOK_COLORS[look], shoes)
  }
}

const SOUL_SHADES = 6
const SOUL_BLUE = '#6ac0ff'

const tinted = (palette: Palette, amount: number): Palette =>
  Object.fromEntries(
    Object.entries(palette).map(([key, color]) => [key, mixColor(color, SOUL_BLUE, amount)]),
  )

const SOUL_COLORS = Array.from({ length: SOUL_SHADES + 1 }, (_, i) =>
  tinted(STRIPES_COLORS, (i / SOUL_SHADES) * 0.9),
)

export const soulPalette = (strength: number) =>
  SOUL_COLORS[Math.ceil(strength * SOUL_SHADES)] ?? null

export const FLASH_COLORS = recolor(NUXT_COLORS, '#ffffff')

export interface DanielPose {
  x: number
  y: number
  facing: number
  legs: LegPose
  arm: ArmPose
  strike?: StrikePhase
  look: Look
  palette: Palette
  wind?: Wind | null
}

const TUFT_ROWS = 2
const DANIEL_WIDTH = 12

const inkColor = (palette: Palette, ink: string) => palette[ink] ?? palette.s ?? '#fff'

function drawWindySprite(
  ctx: CanvasRenderingContext2D,
  rows: SpriteRows,
  palette: Palette,
  left: number,
  top: number,
  flip: boolean,
  wind: Wind,
): void {
  for (let row = 0; row < TUFT_ROWS; row++) {
    drawSprite(ctx, rows.slice(row, row + 1), palette, left - tuftShift(wind, row), top + row, flip)
  }

  drawSprite(ctx, rows.slice(TUFT_ROWS), palette, left, top + TUFT_ROWS, flip)
  drawBlownLocks(ctx, palette, left, top, wind)
}

export function drawDaniel(ctx: CanvasRenderingContext2D, pose: DanielPose): void {
  const left = pose.x - DANIEL_WIDTH / 2
  const top = pose.y - 20
  const flip = pose.facing < 0
  const frame = armFrame(pose.arm, pose.strike ?? 'hit')
  const lean = flip ? -frame.lean : frame.lean
  const torso = left + lean
  const upper = pose.look === 'hero' ? HERO_TOP : DANIEL_TOP

  if (pose.wind) {
    drawWindySprite(ctx, upper, pose.palette, torso, top, flip, pose.wind)
  } else {
    drawSprite(ctx, upper, pose.palette, torso, top, flip)
  }

  drawSprite(ctx, DANIEL_LEGS[pose.legs], pose.palette, left, top + DANIEL_TOP.length, flip)

  const cells = [...frame.back, ...frame.front]

  for (const [col, row, ink] of cells) {
    let x: number

    if (flip) {
      x = torso + DANIEL_WIDTH - 1 - col
    } else {
      x = torso + col
    }

    fillRect(ctx, inkColor(pose.palette, ink), x, top + row, 1, 1)
  }
}
