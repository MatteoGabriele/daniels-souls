import { axis } from '#engine/input'
import { drawSprite, type Palette, type SpriteRows } from '#engine/pixel'
import type { LanternFeature } from './feature.ts'
import { isNeverBlocked, physics } from './room.ts'
import { sounds } from './sounds.ts'
import type { Player, World } from './world.ts'

const SPEED = 78
const JUMP_SPEED = 318
const STEPS_PER_SECOND = 7
const BLINK_RATE = 14
const WIDTH = 12

export const KEEPER_COLORS: Palette = {
  c: '#5a4a3a',
  C: '#3a2e26',
  h: '#6a4426',
  s: '#e0b08c',
  e: '#1a1218',
  b: '#c8b8a4',
  k: '#3e5470',
  K: '#2c3c54',
  y: '#8a6a3a',
  L: '#7a6a50',
  Y: '#ffd870',
  t: '#4a4450',
  o: '#2a2028',
}

const TOP: SpriteRows = [
  '....cccc....',
  '...cccccc...',
  '..CCCCCCCC..',
  '...hsssss...',
  '...hsesse...',
  '...hsssss...',
  '....bbbb....',
  '...kkbbkk...',
  '..kkkkkkkk..',
  '..kKkkkkKk..',
  '..kKkkkkKk..',
  '..kKyyyyKk..',
  '..sKkkkkKsL.',
  '...kkkkkkYY.',
]

const LEGS = {
  stand: [
    '...tttttt...',
    '...tt..tt...',
    '...tt..tt...',
    '...tt..tt...',
    '...tt..tt...',
    '...ooo.ooo..',
  ],
  stride: [
    '...tttttt...',
    '..ttt..tt...',
    '..tt...ttt..',
    '.tt.....tt..',
    '.tt.....tt..',
    '.ooo....ooo.',
  ],
  air: [
    '...tttttt...',
    '..ttt.ttt...',
    '..tt...ttt..',
    '..tt....oo..',
    '..oo........',
    '............',
  ],
} satisfies Record<string, SpriteRows>

export type LegPose = keyof typeof LEGS

export const keeperRows = (legs: LegPose): SpriteRows => [...TOP, ...LEGS[legs]]

function legsOf({ onGround, vx, walkTime }: Player): LegPose {
  if (!onGround) {
    return 'air'
  }

  if (vx !== 0 && Math.floor(walkTime * STEPS_PER_SECOND) % 2) {
    return 'stride'
  }

  return 'stand'
}

function updateKeeper({ player, held, talk }: World, seconds: number): void {
  const direction = talk ? 0 : axis(held, 'left', 'right')

  player.vx = direction * SPEED
  player.facing = direction || player.facing
  player.walkTime = direction ? player.walkTime + seconds : 0
  player.safeTime = Math.max(0, player.safeTime - seconds)
  physics.stepBody(player, seconds, isNeverBlocked)
}

export function jump({ player, talk }: World): void {
  if (!player.onGround || talk) {
    return
  }

  player.vy = -JUMP_SPEED
  sounds.jump()
}

function drawKeeper(ctx: CanvasRenderingContext2D, { player, clock }: World): void {
  const isBlinking = player.safeTime > 0 && Math.floor(clock * BLINK_RATE) % 2 === 0

  if (isBlinking) {
    return
  }

  const rows = keeperRows(legsOf(player))

  drawSprite(
    ctx,
    rows,
    KEEPER_COLORS,
    player.x - WIDTH / 2,
    player.y - rows.length,
    player.facing < 0,
  )
}

export const keeperFeature: LanternFeature = {
  name: 'keeper',
  update: { play: updateKeeper },
  draw: { actors: drawKeeper },
}
