import { context2d, drawSprite, type Palette, type SpriteRows } from '#engine/pixel'

const FLASK: SpriteRows = [
  '...CCC...',
  '...ccc...',
  '...oao...',
  '..oaaao..',
  '.olllllo.',
  'owlgggggo',
  'owggggggo',
  'oggggggdo',
  '.oggggdo.',
  '..ooooo..',
]

const FLASK_COLORS: Palette = {
  C: '#d8a868',
  c: '#8a5a30',
  o: '#0c2a1e',
  a: '#3a5a52',
  l: '#8affc8',
  g: '#00dc82',
  d: '#00a862',
  w: '#e8fff4',
}

const FLASK_WIDTH = FLASK[0]?.length ?? 0

function drawFlask(ctx: CanvasRenderingContext2D, x: number, y: number): void {
  drawSprite(ctx, FLASK, FLASK_COLORS, x, y)
}

export function drawFlaskIcon(canvas: HTMLCanvasElement): void {
  canvas.width = FLASK_WIDTH
  canvas.height = FLASK.length
  drawFlask(context2d(canvas), 0, 0)
}
