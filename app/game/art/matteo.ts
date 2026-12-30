import { drawSheetFrame, fillEllipse, loadSheet, type Sheet } from '#engine/pixel'
import strangerData from '~/assets/stranger/stranger.json'
import strangerUrl from '~/assets/stranger/stranger.png'
import { matteoStance } from '../matteo'
import type { Stance } from '../matteoSneak'
import { warningStance } from '../matteoWarning'
import type { World } from '../world'

type Ctx = CanvasRenderingContext2D
type StrangerClip = keyof typeof strangerData.clips

const SHADOW = 8
const DUCK: StrangerClip[] = ['duck0', 'duck1', 'duck2', 'duck3', 'duck4', 'duck5']

const SNEAK: StrangerClip[] = [
  'sneak0',
  'sneak1',
  'sneak2',
  'sneak3',
  'sneak4',
  'sneak5',
  'sneak6',
  'sneak7',
]

let sheet: Sheet<StrangerClip> | undefined

export const drawMatteo = (ctx: Ctx, world: World) => drawStranger(ctx, world, matteoStance(world))

export const drawMatteoAtCan = (ctx: Ctx, world: World) =>
  drawStranger(ctx, world, warningStance(world))

function drawStranger(ctx: Ctx, world: World, stance: Stance | null): void {
  sheet ??= loadSheet(strangerUrl, strangerData)

  if (!stance) {
    return
  }

  fillEllipse(ctx, stance.x, stance.y, SHADOW, 1, 'rgba(0,0,0,.35)')

  drawSheetFrame(ctx, sheet, {
    clip: clipOf(stance),
    frame: world.clock * strangerData.rate,
    x: stance.x,
    y: stance.y,
  })
}

function clipOf({ crouch, walked }: Stance): StrangerClip {
  if (walked === null) {
    const depth = Math.round(crouch * (DUCK.length - 1))

    return DUCK[depth] ?? 'duck0'
  }

  const step = Math.floor(walked / strangerData.stepLength)

  return SNEAK[step % SNEAK.length] ?? 'duck0'
}
