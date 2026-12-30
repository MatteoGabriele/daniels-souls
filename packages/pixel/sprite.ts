/** The color of each character. A character without a color is transparent. */
export type Palette = Record<string, string>
/** The rows of a sprite. Each character is one pixel. */
export type SpriteRows = readonly string[]

export function drawSprite(
  ctx: CanvasRenderingContext2D,
  rows: SpriteRows,
  palette: Palette,
  x: number,
  y: number,
  flip = false,
  scale = 1,
): void {
  const width = rows[0]?.length ?? 0
  const left = Math.round(x)
  const top = Math.round(y)

  rows.forEach((row, rowIndex) => {
    for (let col = 0; col < row.length; col++) {
      const color = palette[row.charAt(col)]

      if (!color) {
        continue
      }

      const drawCol = flip ? width - 1 - col : col

      ctx.fillStyle = color
      ctx.fillRect(left + drawCol * scale, top + rowIndex * scale, scale, scale)
    }
  })
}

/** Gives all characters of the palette one color. */
export function recolor(palette: Palette, color: string): Palette {
  return Object.fromEntries(Object.keys(palette).map((key) => [key, color]))
}

/** Removes rows and columns, so that a small sprite keeps the normal pixel size. */
export function shrinkSprite(rows: SpriteRows, scale: number): SpriteRows {
  const width = Math.max(1, Math.round((rows[0]?.length ?? 0) * scale))
  const height = Math.max(1, Math.round(rows.length * scale))

  const nearest = (index: number, length: number): number =>
    Math.min(length - 1, Math.floor(index / scale))

  const shrinkRow = (row: string): string => {
    const cells = Array.from({ length: width }, (_, x) => row.charAt(nearest(x, row.length)))

    return cells.join('')
  }

  return Array.from({ length: height }, (_, y) => shrinkRow(rows[nearest(y, rows.length)] ?? ''))
}
