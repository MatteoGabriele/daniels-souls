import { context2d, createCanvas } from './canvas.ts'

type Ctx = CanvasRenderingContext2D

interface Clip {
  first: number
  count: number
}

export interface SheetData<Name extends string> {
  width: number
  height: number
  /** The point of a frame that stands on the floor. */
  footX: number
  footY: number
  columns: number
  clips: Record<Name, Clip>
}

export interface Sheet<Name extends string> {
  data: SheetData<Name>
  image: HTMLImageElement
  /** The white copy of the image. The first flash creates it. */
  white: HTMLCanvasElement | null
}

export interface FramePose<Name extends string> {
  clip: Name
  frame: number
  x: number
  y: number
  /** Draws the frame in white. */
  flash?: boolean
}

export function loadSheet<Name extends string>(url: string, data: SheetData<Name>): Sheet<Name> {
  const image = new Image()

  image.src = url

  return { data, image, white: null }
}

const isLoaded = ({ image }: Sheet<string>): boolean => image.complete && image.naturalWidth > 0

/** Draws one frame. A frame number outside the clip starts the clip again. */
export function drawSheetFrame<Name extends string>(
  ctx: Ctx,
  sheet: Sheet<Name>,
  { clip, frame, x, y, flash = false }: FramePose<Name>,
): void {
  if (!isLoaded(sheet)) {
    return
  }

  const { width, height, footX, footY, columns, clips } = sheet.data
  const { first, count } = clips[clip]
  const index = first + (((Math.floor(frame) % count) + count) % count)
  const source = flash ? whiteOf(sheet) : sheet.image
  const sourceX = (index % columns) * width
  const sourceY = Math.floor(index / columns) * height

  ctx.drawImage(
    source,
    sourceX,
    sourceY,
    width,
    height,
    Math.round(x) - footX,
    Math.round(y) - footY,
    width,
    height,
  )
}

/** Copies one frame to its own canvas. Returns null while the image loads. */
export function copySheetFrame<Name extends string>(
  sheet: Sheet<Name>,
  frame: Pick<FramePose<Name>, 'clip' | 'frame'>,
): HTMLCanvasElement | null {
  if (!isLoaded(sheet)) {
    return null
  }

  const { width, height, footX, footY } = sheet.data
  const canvas = createCanvas(width, height)

  drawSheetFrame(context2d(canvas), sheet, { ...frame, x: footX, y: footY })

  return canvas
}

function whiteOf<Name extends string>(sheet: Sheet<Name>): HTMLCanvasElement {
  if (sheet.white) {
    return sheet.white
  }

  const canvas = createCanvas(sheet.image.naturalWidth, sheet.image.naturalHeight)
  const ctx = context2d(canvas)

  ctx.drawImage(sheet.image, 0, 0)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  sheet.white = canvas

  return canvas
}
