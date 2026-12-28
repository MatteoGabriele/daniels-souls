import { context2d, drawSprite, type Palette, type SpriteRows } from '../pixel'

const ICON: SpriteRows = [
  '...aaaaaaaaaaaaa....',
  '..alllllllllllllaa..',
  '.alaaaaaaaaammmahha.',
  '.amakkkkkkkarmyaGGa.',
  '.amakkGkkkkammmaGWa.',
  '.amakGGGkGkahhhaGWa.',
  '.amakkGkkkkammmaGWa.',
  '.amakGkGkGkahhhaGWa.',
  '.amakkkkkkkammmaGGa.',
  '.amaaaaaaaaammmahha.',
  '.ahhhhhhhhhhhhhhaa..',
  '..aaaaddddddaaaa....',
  '.....ammmmdaRa......',
  '.....amhmhdara......',
  '....ammmmdaa........',
  '....amhmhda.........',
  '....allllda.........',
  '....aaaaaaa.........',
]
const COLORS: Palette = {
  a: '#222833', l: '#a4aebc', m: '#6a7284', h: '#434a59', d: '#3a414f',
  k: '#12201a', G: '#3aff7a', W: '#d8ffe4', r: '#b8262a', R: '#ff6a5a', y: '#ffd264',
}

export function drawScannerIcon(canvas: HTMLCanvasElement): void {
  canvas.width = ICON[0]?.length ?? 0
  canvas.height = ICON.length
  drawSprite(context2d(canvas), ICON, COLORS, 0, 0)
}
