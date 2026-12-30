import { context2d } from '#engine/pixel'
import { drawFarLegs, drawNearLegs, drawNeck, drawSaddle, drawTail, drawTorso } from './body'
import { OUTLINE } from './colors'
import { drawHead } from './head'
import { MOTIONS, type MotionName, type WarcatPose } from './poses'
import { createRaster, SHEET } from './raster'

export interface WarcatFrames {
  color: Record<MotionName, HTMLCanvasElement[]>
  silhouette: HTMLCanvasElement[]
}

export function bakeWarcat(): WarcatFrames {
  const names = Object.keys(MOTIONS) as MotionName[]

  const color = Object.fromEntries(
    names.map((name) => [name, bakeMotion(name)]),
  ) as WarcatFrames['color']

  return { color, silhouette: color.stand.map(whiten) }
}

function bakeMotion(name: MotionName): HTMLCanvasElement[] {
  const { frames, pose } = MOTIONS[name]

  const images = Array.from({ length: frames }, (_, i) => {
    const reachesEnd = frames > 1 && isOneShot(name)
    const steps = reachesEnd ? frames - 1 : frames
    const share = i / steps

    return bakePose(pose(share))
  })

  return images
}

const isOneShot = (name: MotionName) =>
  name === 'leap' || name === 'stretch' || name === 'pounce' || name === 'butt'

function createSheet(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')

  canvas.width = SHEET.width
  canvas.height = SHEET.height

  return canvas
}

function bakePose(pose: WarcatPose): HTMLCanvasElement {
  const raster = createRaster()

  drawTail(raster, pose)
  drawFarLegs(raster, pose)
  drawTorso(raster, pose)
  drawNearLegs(raster, pose)
  drawSaddle(raster, pose)
  drawNeck(raster, pose)
  drawHead(raster, pose)
  raster.outline(OUTLINE)

  const canvas = createSheet()
  const ctx = context2d(canvas)

  raster.pixels.forEach((color, i) => {
    if (!color) {
      return
    }

    ctx.fillStyle = color
    ctx.fillRect(i % SHEET.width, Math.floor(i / SHEET.width), 1, 1)
  })

  return canvas
}

function whiten(source: HTMLCanvasElement): HTMLCanvasElement {
  const canvas = createSheet()
  const ctx = context2d(canvas)

  ctx.drawImage(source, 0, 0)
  ctx.globalCompositeOperation = 'source-in'
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, SHEET.width, SHEET.height)

  return canvas
}
