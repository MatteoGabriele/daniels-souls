import { drawSprite, mixColor, type Palette, type SpriteRows } from '#engine/pixel'
import { createCanvas } from '../backdrop'

export type Pose =
  | 'toward'
  | 'towardStep'
  | 'away'
  | 'awayStep'
  | 'side'
  | 'sideStep'
  | 'tablet'
  | 'reach'

export const BODY = { width: 10, height: 20 }
export const HAZE_STEPS = 5

const LEGS: SpriteRows = [
  '..pppppp..',
  '..ppp.pp..',
  '..pp..pp..',
  '..pp..pp..',
  '..pp..pp..',
  '..pp..pp..',
  '..pp..pp..',
  '..bb..bb..',
]

const LEGS_STEP: SpriteRows = [
  '..pppppp..',
  '..ppp.pp..',
  '..pp..pp..',
  '..pp..pp..',
  '..pp..pp..',
  '..pp..bb..',
  '..pp......',
  '..bb......',
]

const SIDE_LEGS: SpriteRows = [
  '..pppp....',
  '..pppp....',
  '..pppp....',
  '..pppp....',
  '...ppp....',
  '...ppp....',
  '...ppp....',
  '...bbbb...',
]

const SIDE_STEP: SpriteRows = [
  '..pppp....',
  '..pppp....',
  '..ppppp...',
  '..pp.pp...',
  '.pp...pp..',
  '.pp...pp..',
  '.pp....pp.',
  '.bbb...bbb',
]

const TOWARD: SpriteRows = [
  '...hhhh...',
  '..hhhhhh..',
  '..hssssh..',
  '..sesses..',
  '...ssss...',
  '..vvwwvv..',
  '.vvvwyvvv.',
  '.vvvvyvvv.',
  '.vrrrrrrv.',
  '.vvvvvvvv.',
  '.vvvvvvvv.',
  '.s.vvvv.s.',
]

const AWAY: SpriteRows = [
  '...hhhh...',
  '..hhhhhh..',
  '..hhhhhh..',
  '..hhhhhh..',
  '...ssss...',
  '..vvvvvv..',
  '.vvvvvvvv.',
  '.vvvvvvvv.',
  '.vrrrrrrv.',
  '.vvvvvvvv.',
  '.vvvvvvvv.',
  '.s.vvvv.s.',
]

const SIDE_HEAD: SpriteRows = ['..hhhh....', '.hhhhhh...', '.hhhsss...', '.hhsses...', '..ssss....']

const SIDE: SpriteRows = [
  ...SIDE_HEAD,
  '..vvvv....',
  '..vvvv....',
  '..vavv....',
  '..rarr....',
  '..vavv....',
  '..vaav....',
  '..vvsv....',
]

const TABLET: SpriteRows = [
  ...SIDE_HEAD,
  '..vvvv..t.',
  '..vvvv..t.',
  '..vaaaast.',
  '..rrrr..t.',
  '..vvvv....',
  '..vvvv....',
  '..vvvv....',
]

const REACH: SpriteRows = [
  ...SIDE_HEAD,
  '..vvvaaaas',
  '..vaaa....',
  '..vvvv....',
  '..rrrr....',
  '..vvvv....',
  '..vvvv....',
  '..vvvv....',
]

const POSES: Record<Pose, SpriteRows> = {
  toward: [...TOWARD, ...LEGS],
  towardStep: [...TOWARD, ...LEGS_STEP],
  away: [...AWAY, ...LEGS],
  awayStep: [...AWAY, ...LEGS_STEP],
  side: [...SIDE, ...SIDE_LEGS],
  sideStep: [...SIDE, ...SIDE_STEP],
  tablet: [...TABLET, ...SIDE_LEGS],
  reach: [...REACH, ...SIDE_LEGS],
}

const PALETTE: Palette = {
  h: '#0c0e11',
  s: '#4e4440',
  e: '#0a0c0f',
  v: '#121a21',
  a: '#1c272f',
  w: '#3e4a52',
  y: '#6a8a96',
  r: '#6a5024',
  p: '#0a0e12',
  b: '#050608',
  t: '#b4dce8',
}

const HAZE_COLOR = '#04070a'

export type TechnicianArt = Record<Pose, HTMLCanvasElement[]>

export function bakeTechnicians(): TechnicianArt {
  const bake = (pose: Pose) =>
    Array.from({ length: HAZE_STEPS }, (_, step) => bakePose(POSES[pose], step / HAZE_STEPS))

  return {
    toward: bake('toward'),
    towardStep: bake('towardStep'),
    away: bake('away'),
    awayStep: bake('awayStep'),
    side: bake('side'),
    sideStep: bake('sideStep'),
    tablet: bake('tablet'),
    reach: bake('reach'),
  }
}

function bakePose(rows: SpriteRows, amount: number): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(BODY.width, BODY.height)

  const palette = Object.fromEntries(
    Object.entries(PALETTE).map(([key, color]) => [key, mixColor(color, HAZE_COLOR, amount)]),
  )

  drawSprite(ctx, rows, palette, 0, 0)

  return canvas
}
