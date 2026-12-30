import { defineState } from '#engine/features'
import { createBurst } from '#engine/particles'
import { boxOf, overlaps, type Body } from '#engine/physics'
import { drawSprite, type Palette, type SpriteRows } from '#engine/pixel'
import type { LanternFeature } from './feature.ts'
import { FLOOR, isNeverBlocked, physics } from './room.ts'
import { sounds } from './sounds.ts'
import type { World } from './world.ts'

export interface Slime extends Body {
  facing: number
  isSquashed: boolean
}

const SPEED = 26
const BOUNCE_SPEED = 230
const SAFE_TIME = 1.4
const HEAD_MARGIN = 5
const FRAMES_PER_SECOND = 4

export const SLIME_COLORS: Palette = { g: '#4a9a5a', G: '#2c6a44', l: '#8ad68a', e: '#10201a' }

export const SLIME_FRAMES: readonly [SpriteRows, SpriteRows] = [
  [
    '............',
    '....gggg....',
    '..gglggggg..',
    '.gglggegge..',
    '.gggggeggeg.',
    'gggggggggggg',
    'GGGGGGGGGGGG',
  ],
  [
    '....gggg....',
    '...gglggg...',
    '..gglgegge..',
    '..ggggegge..',
    '.gggggggggg.',
    '.gggggggggg.',
    '.GGGGGGGGGG.',
  ],
]

const slime = defineState((): Slime => ({
  x: 300,
  y: FLOOR,
  width: 10,
  height: 6,
  vx: 0,
  vy: 0,
  onGround: true,
  hitWall: 0,
  facing: -1,
  isSquashed: false,
}))

export const slimeOf = slime.of

function updateSlime(world: World, seconds: number): void {
  const enemy = slimeOf(world)

  if (enemy.isSquashed) {
    return
  }

  enemy.vx = enemy.facing * SPEED
  physics.stepBody(enemy, seconds, isNeverBlocked)

  if (enemy.hitWall) {
    enemy.facing = -enemy.hitWall
  }

  if (overlaps(boxOf(world.player), boxOf(enemy))) {
    touch(world, enemy)
  }
}

function touch(world: World, enemy: Slime): void {
  const { player } = world
  const isStomp = player.vy > 0 && player.y < enemy.y - enemy.height + HEAD_MARGIN

  if (isStomp) {
    enemy.isSquashed = true
    player.vy = -BOUNCE_SPEED

    world.particles.push(
      ...createBurst({ x: enemy.x, y: enemy.y - 3, color: '#8ad68a', count: 12, gravity: 300 }),
    )

    sounds.stomp()

    return
  }

  if (player.safeTime > 0) {
    return
  }

  player.hearts--
  player.safeTime = SAFE_TIME
  world.shake = 3
  sounds.hurt()
}

function drawSlime(ctx: CanvasRenderingContext2D, world: World): void {
  const { x, y, facing, isSquashed } = slimeOf(world)

  if (isSquashed) {
    return
  }

  const frame = Math.floor(world.clock * FRAMES_PER_SECOND) % 2 ? 1 : 0
  const rows = SLIME_FRAMES[frame]

  drawSprite(ctx, rows, SLIME_COLORS, x - 6, y - rows.length, facing < 0)
}

export const slimeFeature: LanternFeature = {
  name: 'slime',
  reset: slime.reset,
  update: { play: updateSlime },
  draw: { actors: drawSlime },
}
