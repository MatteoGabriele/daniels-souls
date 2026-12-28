import { context2d } from '../pixel'

type Ctx = CanvasRenderingContext2D

interface Clip {
  first: number
  count: number
}

interface SheetData<Name extends string> {
  width: number
  height: number
  footX: number
  footY: number
  columns: number
  clips: Record<Name, Clip>
}

export interface BossSheet<Name extends string> {
  data: SheetData<Name>
  image: HTMLImageElement
  white: HTMLCanvasElement | null
}

export function loadSheet<Name extends string>(url: string, data: SheetData<Name>): BossSheet<Name> {
  const image = new Image()
  image.src = url
  return { data, image, white: null }
}

interface FramePose<Name extends string> {
  clip: Name
  frame: number
  x: number
  y: number
  flash?: boolean
}

export function drawSheetFrame<Name extends string>(ctx: Ctx, sheet: BossSheet<Name>, { clip, frame, x, y, flash = false }: FramePose<Name>): void {
  const { width, height, footX, footY, columns, clips } = sheet.data
  if (!sheet.image.complete || !sheet.image.naturalWidth) return
  const { first, count } = clips[clip]
  const index = first + (((Math.floor(frame) % count) + count) % count)
  const source = flash ? whiteOf(sheet) : sheet.image
  ctx.drawImage(source, (index % columns) * width, Math.floor(index / columns) * height, width, height, Math.round(x) - footX, Math.round(y) - footY, width, height)
}

export function copySheetFrame<Name extends string>(sheet: BossSheet<Name>, frame: Pick<FramePose<Name>, 'clip' | 'frame'>): HTMLCanvasElement | null {
  if (!sheet.image.complete || !sheet.image.naturalWidth) return null
  const { width, height, footX, footY } = sheet.data
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  drawSheetFrame(context2d(canvas), sheet, { ...frame, x: footX, y: footY })
  return canvas
}

function whiteOf<Name extends string>(sheet: BossSheet<Name>): HTMLCanvasElement {
  if (sheet.white) return sheet.white
  const canvas = document.createElement('canvas')
  canvas.width = sheet.image.naturalWidth
  canvas.height = sheet.image.naturalHeight
  const ctx = context2d(canvas)
  ctx.drawImage(sheet.image, 0, 0)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  sheet.white = canvas
  return canvas
}
