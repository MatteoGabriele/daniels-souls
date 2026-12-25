import type { Junk, JunkKind } from '../junk'
import { drawSprite, fillEllipse, type Palette, type SpriteRows } from '../pixel'
import { createCanvas } from './backdrop'

type Ctx = CanvasRenderingContext2D

const SPIN_SPEED = 10
const JOLT_TIME = 0.15

const SPRITES: Record<JunkKind, { rows: SpriteRows; colors: Palette }> = {
  monitor: {
    rows: ['.LLLLLLLL.', 'LBBBBBBBBD', 'LBkkkkkkBD', 'LBkwkkgkBD', 'LBwkkgkkBD', 'LBkkkkkkBD', 'LBBBBBBrDD', '...SBBS...', '..DDDDDD..'],
    colors: { L: '#e2d9be', B: '#b8ae92', D: '#7a705a', S: '#5a5242', k: '#142422', g: '#4a7a72', w: '#a8e0d8', r: '#e05a3a' },
  },
  printer: {
    rows: ['....wwwwww....', '....wllllw....', '.LLLwwwwwwLLL.', 'LBBBBBBBBBBBBD', 'LBBBBBBBBBgBrD', 'LDkkkkkkkkkkBD', 'LBDwwwwwwwDBBD', 'LBBwllllwwBBBD', '.DDDDDDDDDDDD.'],
    colors: { L: '#d8dce4', B: '#9aa0ac', D: '#5a606c', k: '#16181e', w: '#f2f0ea', l: '#a8acb4', g: '#3aff8a', r: '#ff5a4a' },
  },
  bottle: {
    rows: ['..cccc..', '..cCCc..', '...uu...', '.duuuud.', 'dwvvvvud', 'dwvvvvud', 'dduuuudd', 'dwvvvvud', 'dwvvvvud', 'dduuuudd', 'dvvvvvud', '.dddddd.'],
    colors: { c: '#e8f2fa', C: '#a8bccc', u: '#4a9ad0', d: '#2a6a9c', v: '#7ac4f0', w: '#e0f6ff' },
  },
}

const baked = new Map<JunkKind, HTMLCanvasElement>()

function bake(kind: JunkKind): HTMLCanvasElement {
  const { rows, colors } = SPRITES[kind]
  const [canvas, ctx] = createCanvas(rows[0]?.length ?? 1, rows.length)
  drawSprite(ctx, rows, colors, 0, 0)
  baked.set(kind, canvas)
  return canvas
}

export function drawJunk(ctx: Ctx, junk: Junk, clock: number): void {
  const image = baked.get(junk.kind) ?? bake(junk.kind)
  const quarterTurns = Math.floor(junk.age * SPIN_SPEED) * Math.sign(junk.vx)
  if (!junk.thrown) fillEllipse(ctx, junk.x, junk.y, Math.round(junk.width / 2), 1, 'rgba(0,0,0,.4)')
  const jolt = clock - junk.joltAt < JOLT_TIME ? 1 : 0
  ctx.save()
  ctx.translate(Math.round(junk.x) + jolt, Math.round(junk.y) - Math.floor(junk.height / 2))
  ctx.rotate((quarterTurns * Math.PI) / 2)
  ctx.drawImage(image, -Math.floor(image.width / 2), -Math.ceil(image.height / 2))
  ctx.restore()
}
