import { defineState } from '#engine/features'
import { createBurst } from '#engine/particles'
import { addGlow, drawSprite, type Palette, type SpriteRows } from '#engine/pixel'
import type { LanternFeature } from './feature.ts'
import { FLOOR, TILE } from './room.ts'
import { sounds } from './sounds.ts'
import type { World } from './world.ts'

export interface Lamp {
  x: number
  y: number
  isLit: boolean
}

const REACH = { x: 9, y: 4 }
const FLAME_HEIGHT = 20
const GLOW = { color: 'rgba(255,190,90,.5)', radius: 46 }

const COLORS: Palette = { m: '#4a4e5c', M: '#2e323e', l: '#6a7080' }
export const LAMP_OFF: Palette = { ...COLORS, f: '#1c1e28' }
export const LAMP_ON: Palette = { ...COLORS, f: '#ffd870' }

export const LAMP_ROWS: SpriteRows = [
  '...mm...',
  '..mmmm..',
  '.mffffM.',
  '.mffffM.',
  '.mffffM.',
  '..MMMM..',
  ...Array.from({ length: 15 }, () => '...lM...'),
  '..mmmM..',
  '.mmmmmM.',
]

const lamps = defineState((): Lamp[] => [
  { x: 8 * TILE, y: 8 * TILE, isLit: false },
  { x: 15 * TILE, y: 6 * TILE, isLit: false },
  { x: 29 * TILE, y: FLOOR, isLit: false },
])

export const lampsOf = lamps.of
export const isRoomLit = (world: World): boolean => lampsOf(world).every(({ isLit }) => isLit)

function updateLamps(world: World): void {
  const { x, y } = world.player

  for (const lamp of lampsOf(world)) {
    if (lamp.isLit || Math.abs(lamp.x - x) > REACH.x || Math.abs(lamp.y - y) > REACH.y) {
      continue
    }

    lamp.isLit = true

    world.particles.push(
      ...createBurst({ x: lamp.x, y: lamp.y - FLAME_HEIGHT, color: '#ffd870', count: 10 }),
    )

    sounds.light()
  }
}

function drawLamps(ctx: CanvasRenderingContext2D, world: World): void {
  for (const { x, y, isLit } of lampsOf(world)) {
    const palette = isLit ? LAMP_ON : LAMP_OFF

    drawSprite(ctx, LAMP_ROWS, palette, x - 4, y - LAMP_ROWS.length)
  }
}

function drawLight(ctx: CanvasRenderingContext2D, world: World): void {
  const lit = lampsOf(world).filter(({ isLit }) => isLit)

  for (const { x, y } of lit) {
    addGlow(ctx, GLOW.color, x, y - FLAME_HEIGHT, GLOW.radius)
  }
}

export const lampsFeature: LanternFeature = {
  name: 'lamps',
  reset: lamps.reset,
  update: { play: updateLamps },
  draw: { back: drawLamps, front: drawLight },
}
