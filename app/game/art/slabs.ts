import { addGlow, fillRect } from '#engine/pixel'
import { LAVA_Y } from '../level'
import type { LavaSlab } from '../slabs'

type Ctx = CanvasRenderingContext2D

const STONE = { top: '#5a4a4a', body: '#2e2224', dark: '#1a1214' }
const CRACK = ['#ff9a2a', '#ffd060']

export function drawSlabs(ctx: Ctx, slabs: LavaSlab[], clock: number): void {
  slabs.forEach((slab, i) => drawSlab(ctx, slab, i, clock))
}

function drawSlab(ctx: Ctx, slab: LavaSlab, index: number, clock: number): void {
  const x = Math.round(slab.x)
  const top = Math.round(slab.y)
  const half = Math.round(slab.width / 2)
  const heat = slab.sunk > 0 ? 2 : 4

  const glowPower = slab.sunk > 0 ? 0.8 : 0.5

  addGlow(ctx, 'rgba(255,110,30,.35)', x, LAVA_Y + 2, half + 4, glowPower)

  if (top <= LAVA_Y) {
    fillRect(ctx, STONE.dark, x - half, top + 1, half * 2, LAVA_Y + 3 - top)
    fillRect(ctx, STONE.body, x - half + 1, top + 1, half * 2 - 2, Math.max(0, LAVA_Y + 1 - top))
  }

  const stoneColor = top > LAVA_Y ? STONE.dark : STONE.top

  fillRect(ctx, stoneColor, x - half + 1, Math.min(top, LAVA_Y + 1), half * 2 - 2, 1)

  for (let k = 0; k < 3; k++) {
    const room = half * 2 - 8
    const along = (k * 11 + index * 5) % room
    const crackX = x - half + 4 + along
    const hot = Math.floor(clock * 3 + k + index) % heat === 0

    const crackHeat = hot ? 1 : 0

    fillRect(ctx, CRACK[crackHeat] ?? '#ff9a2a', crackX, Math.min(top + 2, LAVA_Y + 1), 2, 1)
  }

  const sides = [-1, 1]

  for (const side of sides) {
    const lap = Math.floor(clock * 4 + index + side) % 2

    const edgeShift = side > 0 ? 0 : 1

    fillRect(ctx, '#ffe08a', x + side * (half + lap) - edgeShift, LAVA_Y, 1, 1)
  }
}
