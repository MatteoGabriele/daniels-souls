export type Rgba = readonly [red: number, green: number, blue: number, alpha: number]

/** The pixels of a drawing, so that a test can check it without a browser. */
export interface Painting {
  width: number
  height: number
  /** Returns the color of a pixel, or null when it is transparent. */
  at: (x: number, y: number) => Rgba | null
  /** The rectangles that do not fit the pixel grid. */
  misfits: string[]
}

export interface Bounds {
  left: number
  top: number
  right: number
  bottom: number
}

const HEX_COLOR = /^#([\da-f]{3}|[\da-f]{6})$/i
const RGB_COLOR = /^rgba?\(([^)]+)\)$/

function parseHex(hex: string): Rgba {
  const isShort = hex.length === 3
  const digits = isShort ? hex.replaceAll(/./g, '$&$&') : hex
  const channel = (start: number): number => parseInt(digits.slice(start, start + 2), 16)

  return [channel(0), channel(2), channel(4), 1]
}

function parseColor(color: string): Rgba {
  const hexMatch = HEX_COLOR.exec(color)
  const hex = hexMatch?.[1]

  if (hex) {
    return parseHex(hex)
  }

  const rgbMatch = RGB_COLOR.exec(color)
  const channels = rgbMatch?.[1]?.split(',') ?? []
  const [red, green, blue, alpha = 1] = channels.map(Number)

  if (red === undefined || green === undefined || blue === undefined) {
    throw new Error(`The color "${color}" is not supported.`)
  }

  return [red, green, blue, alpha]
}

function blend(under: Rgba | null, [red, green, blue, alpha]: Rgba): Rgba {
  if (!under || alpha === 1) {
    return [red, green, blue, alpha]
  }

  const total = alpha + under[3] * (1 - alpha)

  const mix = (over: number, below: number): number =>
    (over * alpha + below * under[3] * (1 - alpha)) / total

  return [mix(red, under[0]), mix(green, under[1]), mix(blue, under[2]), total]
}

/** The part of the canvas context that pixel art uses. */
class PaintContext {
  fillStyle = '#000000'
  globalAlpha = 1
  globalCompositeOperation = 'source-over'
  readonly pixels: (Rgba | null)[]
  readonly misfits: string[] = []
  readonly width: number
  readonly height: number

  constructor(width: number, height: number) {
    this.width = width
    this.height = height
    this.pixels = Array.from({ length: width * height }, () => null)
  }

  fillRect(x: number, y: number, width: number, height: number): void {
    const rectangle = [x, y, width, height]
    const fitsPixelGrid = rectangle.every((value) => Number.isInteger(value))

    if (!fitsPixelGrid) {
      this.misfits.push(`${x}, ${y}, ${width} × ${height}`)
    }

    const [red, green, blue, alpha] = parseColor(this.fillStyle)
    const color: Rgba = [red, green, blue, alpha * this.globalAlpha]

    if (color[3] === 0) {
      return
    }

    const top = Math.max(0, Math.round(y))
    const bottom = Math.min(this.height, Math.round(y + height))
    const left = Math.max(0, Math.round(x))
    const right = Math.min(this.width, Math.round(x + width))

    for (let row = top; row < bottom; row++) {
      for (let col = left; col < right; col++) {
        const index = row * this.width + col

        this.pixels[index] = blend(this.pixels[index] ?? null, color)
      }
    }
  }
}

/** Runs a draw function on an empty canvas. It supports only `fillRect` with `#` and `rgb` colors. */
export function paint(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
): Painting {
  const context = new PaintContext(width, height)

  // The context has only the members that pixel art uses.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  draw(context as unknown as CanvasRenderingContext2D)

  const isInside = (x: number, y: number): boolean => x >= 0 && x < width && y >= 0 && y < height

  function at(x: number, y: number): Rgba | null {
    if (isInside(x, y)) {
      return context.pixels[y * width + x] ?? null
    }

    return null
  }

  return {
    width,
    height,
    misfits: context.misfits,
    at,
  }
}

/** Returns the first and the last column and row with a pixel, or null for an empty painting. */
export function boundsOf({ width, height, at }: Painting): Bounds | null {
  const bounds = { left: width, top: height, right: -1, bottom: -1 }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!at(x, y)) {
        continue
      }

      bounds.left = Math.min(bounds.left, x)
      bounds.right = Math.max(bounds.right, x)
      bounds.top = Math.min(bounds.top, y)
      bounds.bottom = y
    }
  }

  return bounds.right < 0 ? null : bounds
}
