const COLUMNS = 3
const ADVANCE = 4

/** Each glyph is 3 pixels wide and 5 pixels high. A 1 is a filled pixel. */
const GLYPHS: Record<string, string> = {
  A: '010101111101101',
  B: '110101110101110',
  C: '111100100100111',
  D: '110101101101110',
  E: '111100110100111',
  F: '111100110100100',
  G: '111100101101111',
  H: '101101111101101',
  I: '111010010010111',
  J: '001001001101111',
  K: '101101110101101',
  L: '100100100100111',
  M: '101111111101101',
  N: '110101101101101',
  O: '111101101101111',
  P: '111101111100100',
  Q: '010101101110011',
  R: '110101110101101',
  S: '111100111001111',
  T: '111010010010010',
  U: '101101101101111',
  V: '101101101101010',
  W: '101101111111101',
  X: '101101010101101',
  Y: '101101010010010',
  Z: '111001010100111',
  '+': '000010111010000',
  '<': '001010100010001',
  '>': '100010001010100',
  '/': '001001010100100',
  '{': '011010110010011',
  '}': '110010011010110',
  '!': '010010010000010',
  '%': '101001010100101',
  '0': '111101101101111',
  '1': '010110010010111',
  '2': '111001111100111',
  '3': '111001111001111',
  '4': '101101111001001',
  '5': '111100111001111',
  '6': '111100111101111',
  '7': '111001010010010',
  '8': '111101111101111',
  '9': '111101111001111',
}

/** Draws capital letters, digits and some signs. Skips a character without a glyph. */
export function drawText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  color: string,
  scale = 1,
): void {
  ctx.fillStyle = color

  for (let index = 0; index < text.length; index++) {
    const glyph = GLYPHS[text.charAt(index)] ?? ''

    for (let i = 0; i < glyph.length; i++) {
      if (glyph.charAt(i) !== '1') {
        continue
      }

      const column = index * ADVANCE + (i % COLUMNS)
      const row = Math.floor(i / COLUMNS)

      ctx.fillRect(Math.round(x + column * scale), Math.round(y + row * scale), scale, scale)
    }
  }
}
