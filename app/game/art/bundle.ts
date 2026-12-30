import { clamp } from '#engine/math'
import { addGlow, drawSheetFrame, fillEllipse, loadSheet, type Sheet } from '#engine/pixel'
import paperData from '~/assets/bosses/bundlePaper.json'
import paperUrl from '~/assets/bosses/bundlePaper.png'
import bundleData from '~/assets/bosses/bundle.json'
import bundleUrl from '~/assets/bosses/bundle.png'
import { heapOf, PIT_FLOOR, WAKE_TIME } from '../bundleFight'
import { frameAt, isTelling, type BundleMoveName } from '../bundleMoves'
import type { Enemy, Shot } from '../entities'
import type { World } from '../world'

type Ctx = CanvasRenderingContext2D
type SheetClip = keyof typeof bundleData.clips
type PaperClip = keyof typeof paperData.clips

interface BundleFrame {
  clip: BundleMoveName | 'fall' | 'walk' | 'idle' | 'heap'
  frame: number
}

const LAST_FALL = 8
const STRIDE = 2.56
const IDLE_RATE = 7
const PAPER_RATE = 12

const EYES = [
  { x: 7, y: 50 },
  { x: 25, y: 50 },
]

const SHADOW = 'rgba(0,0,0,.45)'

let sheet: Sheet<SheetClip> | undefined
let paperSheet: Sheet<PaperClip> | undefined

function drawFrame(
  ctx: Ctx,
  x: number,
  floor: number,
  facing: number,
  { clip, frame }: BundleFrame,
  flash = false,
): void {
  sheet ??= loadSheet(bundleUrl, bundleData)

  drawSheetFrame(ctx, sheet, {
    clip: facing > 0 ? `${clip}Right` : `${clip}Left`,
    frame,
    x,
    y: floor,
    flash,
  })
}

function frameOf({ state, timer, animTime, spin, vx, bundle }: Enemy): BundleFrame {
  if (state === 'drop') {
    return {
      clip: 'fall',
      frame: clamp(Math.floor((timer / WAKE_TIME) * (LAST_FALL + 1)), 0, LAST_FALL),
    }
  }

  if (state === 'burst') {
    return { clip: 'fall', frame: frameAt('fall', animTime) }
  }

  if (bundle) {
    return { clip: bundle.name, frame: frameAt(bundle.name, bundle.time) }
  }

  if (vx === 0) {
    return { clip: 'idle', frame: animTime * IDLE_RATE }
  }

  return { clip: 'walk', frame: spin / STRIDE }
}

export function drawBundleBoss(ctx: Ctx, enemy: Enemy): void {
  if (enemy.state !== 'burst') {
    fillEllipse(ctx, enemy.x, enemy.y, 44, 2, SHADOW)
  }

  drawFrame(ctx, enemy.x, enemy.y, enemy.facing, frameOf(enemy), enemy.flash > 0)
}

export function drawBundleGlow(ctx: Ctx, { x, y, facing, bundle }: Enemy): void {
  if (!bundle || !isTelling(bundle)) {
    return
  }

  for (const eye of EYES) {
    addGlow(ctx, 'rgba(255,60,30,.4)', x + facing * eye.x, y - eye.y, 9)
  }
}

export function drawBundleHeap(ctx: Ctx, world: World): void {
  const heap = heapOf(world)

  if (heap) {
    drawFrame(ctx, heap.x, PIT_FLOOR, heap.facing, { clip: 'heap', frame: 0 })
  }
}

export function drawPaper(ctx: Ctx, { x, y, time, paper = 'wad', liesUntil }: Shot): void {
  paperSheet ??= loadSheet(paperUrl, paperData)

  const isLying = liesUntil !== undefined

  if (isLying) {
    fillEllipse(ctx, x, y, 6, 1, SHADOW)
  }

  drawSheetFrame(ctx, paperSheet, {
    clip: paper,
    frame: isLying ? 1 : time * PAPER_RATE,
    x,
    y: isLying ? y : y + 6,
  })
}
