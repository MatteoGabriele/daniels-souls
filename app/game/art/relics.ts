import {
  addGlow,
  context2d,
  drawRing,
  drawSprite,
  fillRect,
  type Palette,
  type SpriteRows,
} from '#engine/pixel'
import { floatingShoe } from '../lostShoe'
import { visibleRelics } from '../relics'
import type { FlyingShoe } from '../shoeRide'
import type { RelicId } from '../state'
import type { World } from '../world'
import { createCanvas } from './backdrop'

type Ctx = CanvasRenderingContext2D

const SHOE_LIGHT = 56
const SHOE_SPIN = 9

const COLORS: Palette = {
  y: '#ffd84a',
  Y: '#e0a020',
  o: '#ff8a2a',
  k: '#1a1418',
  d: '#7a7468',
  n: '#00dc82',
  c: '#5a3018',
  w: '#f2ead8',
  g: '#b8b0a0',
  r: '#e0303a',
  R: '#8a1420',
  D: '#4a1018',
  W: '#fff6ec',
}

type SpriteId = Exclude<RelicId, 'glove'>

const SPRITES: Record<SpriteId, SpriteRows> = {
  duck: ['...yyy...', '..yykyo..', '..yyyyoo.', 'y..yyy...', 'yyyyyyyy.', 'yyyYYyyy.', '.yyyyyy..'],
  mug: ['ccccccc..', 'wwwwwwwww', 'wwnwnww.w', 'wwnnnwwww', 'wwwnwww..', 'gwwwwwg..'],
  shoes: [
    '.DDDDD.......',
    '.RrrrrW......',
    '.RWWrrrW.....',
    '.RrrrrWr.....',
    '.RrrrrrWr....',
    'RRrrrrrrWrrr.',
    'RrrrrrrrrrrWW',
    'RRrrrrrrrrWWW',
    'wwwwwwwwwwwww',
    '.ggggggggggg.',
  ],
  backupDuck: [
    '...yyy...',
    '..yykyo..',
    '..yyyyoo.',
    'y..yyy...',
    'rrwwrrwwr',
    'rrwwrrwwr',
    '.yyyyyy..',
  ],
}

export function bakeRelic(id: SpriteId): HTMLCanvasElement {
  const rows = SPRITES[id]
  const [canvas, ctx] = createCanvas(rows[0]?.length ?? 1, rows.length)

  drawSprite(ctx, rows, COLORS, 0, 0)

  return canvas
}

export function drawRelicIcon(canvas: HTMLCanvasElement, id: SpriteId): void {
  const rows = SPRITES[id]

  canvas.width = rows[0]?.length ?? 1
  canvas.height = rows.length
  drawSprite(context2d(canvas), rows, COLORS, 0, 0)
}

export function drawTankShoe(ctx: Ctx, world: World): void {
  const { x, y } = floatingShoe(world)

  drawSprite(ctx, SPRITES.shoes, COLORS, x - 6, y - SPRITES.shoes.length)
}

export function drawFlyingShoe(ctx: Ctx, { x, y, airTime, ride }: FlyingShoe): void {
  ctx.save()
  ctx.translate(Math.round(x), Math.round(y) - 5)

  if (ride === null) {
    ctx.rotate((Math.floor(airTime * SHOE_SPIN) % 4) * (Math.PI / 2))
  }

  drawSprite(ctx, SPRITES.shoes, COLORS, -6, -5)
  ctx.restore()
}

function drawShoeLight(ctx: Ctx, x: number, floor: number, clock: number): void {
  const pulse = 0.75 + Math.sin(clock * 3) * 0.25

  ctx.globalCompositeOperation = 'lighter'

  const beamWidths = [9, 6, 3]

  for (const half of beamWidths) {
    for (let rise = 0; rise < SHOE_LIGHT; rise += 2) {
      fillRect(
        ctx,
        `rgba(255,214,120,${(0.13 * pulse * (1 - rise / SHOE_LIGHT)).toFixed(3)})`,
        x - half,
        floor - rise - 2,
        half * 2,
        2,
      )
    }
  }

  ctx.globalCompositeOperation = 'source-over'

  const spread = (clock * 0.8) % 1

  drawRing(
    ctx,
    x,
    floor,
    6 + spread * 18,
    `rgba(255,226,122,${((1 - spread) * 0.7).toFixed(2)})`,
    0.2,
  )
}

export function drawRelics(ctx: Ctx, world: World): void {
  for (const relic of visibleRelics(world)) {
    const rows = SPRITES[relic.id]
    let hover: number

    if (relic.id === 'shoes') {
      hover = 0
    } else {
      hover = 5 - Math.round(Math.sin(world.clock * 2.4) * 1.5)
    }

    const y = relic.y - hover - rows.length

    if (relic.id === 'shoes') {
      drawShoeLight(ctx, relic.x, relic.y, world.clock)
    }

    addGlow(ctx, 'rgba(255,210,100,.5)', relic.x, y + 3, 16, 0.7 + Math.sin(world.clock * 3) * 0.15)
    drawSprite(ctx, rows, COLORS, relic.x - (rows[0]?.length ?? 0) / 2, y)

    for (let i = 0; i < 3; i++) {
      const rise = (world.clock * 0.6 + i / 3) % 1

      ctx.globalAlpha = 1 - rise

      fillRect(
        ctx,
        '#ffe9a8',
        relic.x + Math.sin(i * 2.4 + world.clock) * 8,
        relic.y - 2 - rise * 18,
        1,
        1,
      )
    }

    ctx.globalAlpha = 1
  }
}
