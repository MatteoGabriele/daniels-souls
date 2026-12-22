import { LAVA_Y } from '../level'
import { addGlow, fillRect } from '../pixel'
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
  addGlow(ctx, 'rgba(255,110,30,.35)', x, LAVA_Y + 2, half + 4, 0.5)
  fillRect(ctx, STONE.dark, x - half, top + 1, half * 2, LAVA_Y + 3 - top)
  fillRect(ctx, STONE.body, x - half + 1, top + 1, half * 2 - 2, LAVA_Y + 1 - top)
  fillRect(ctx, STONE.top, x - half + 1, top, half * 2 - 2, 1)
  for (let k = 0; k < 3; k++) {
    const crackX = x - half + 4 + ((k * 11 + index * 5) % (half * 2 - 8))
    const hot = Math.floor(clock * 3 + k + index) % 4 === 0
    fillRect(ctx, CRACK[hot ? 1 : 0] ?? '#ff9a2a', crackX, top + 2, 2, 1)
  }
  for (const side of [-1, 1]) {
    const lap = Math.floor(clock * 4 + index + side) % 2
    fillRect(ctx, '#ffe08a', x + side * (half + lap) - (side > 0 ? 0 : 1), LAVA_Y, 1, 1)
  }
}
