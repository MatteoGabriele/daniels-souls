import { drawSheetFrame, loadSheet, type Sheet } from '#engine/pixel'
import jamesData from '~/assets/bosses/james.json'
import jamesUrl from '~/assets/bosses/james.png'
import nearArmUrl from '~/assets/bosses/james-near.png'
import { isJamesListening, isJamesTalking, JAMES_WORK, workFrame } from '../james'
import { jamesSpot } from '../level'
import { lookFrame } from '../jamesReveal'
import type { World } from '../world'
import type { JamesHeap } from './jamesHeap'
import { DEN } from './jamesLayout'
import { drawDependencyDust, drawFloatingPackage, drawVanish } from './jamesMagic'
import { drawLiftCorner } from './liftCorner'
import { JAMES_STRING } from './jamesString'
import { drawTube, drawTubeLight } from './jamesTube'
import { castNeon } from './jamesNeonLight'
import { drawLatestSign, neonPower } from './latestSign'
import { drawStringLights } from './stringLights'

type Ctx = CanvasRenderingContext2D
type JamesClip = keyof typeof jamesData.clips

const { x: X, y: Y } = jamesSpot
const LISTEN_RATE = 2.5

let sheets: Record<'body' | 'nearArm', Sheet<JamesClip>> | undefined

export function drawJames(ctx: Ctx, world: World, heap: JamesHeap): void {
  const { james } = world
  const goneFor = james.trick?.goneFor ?? null

  drawLatestSign(ctx, james.clock)
  ctx.drawImage(heap.far, DEN.left, 0)
  drawStringLights(ctx, JAMES_STRING, james.clock)
  ctx.drawImage(heap.rear, DEN.left, 0)
  drawTubeLight(ctx, james.clock)
  drawLayer(ctx, world, 'body')

  if (goneFor === null && james.cargo !== 'none') {
    const packageArt = james.cargo === 'isEven' ? heap.isEven : heap.floating

    drawFloatingPackage(ctx, packageArt, james.work, james.clock)
  }

  if (goneFor !== null) {
    drawVanish(ctx, goneFor)
  } else if (!isWaiting(world) && james.cargo === 'package') {
    drawDependencyDust(ctx, james.work)
  }

  drawLayer(ctx, world, 'nearArm')
  drawTube(ctx, james.clock)
  ctx.drawImage(heap.front, DEN.left, 0)
  drawLiftCorner(ctx, world)
}

const isWaiting = (world: World) => world.james.trick?.isReady === true && isJamesListening(world)

function poseOf(world: World): { clip: JamesClip; frame: number } {
  const { james } = world
  const isTalking = isJamesTalking(world)
  const look = lookFrame(james.reveal)

  if (look !== null) {
    return { clip: 'look', frame: look }
  }

  if (isWaiting(world) || james.reveal !== null) {
    const rate = isTalking ? JAMES_WORK.rate : LISTEN_RATE

    return {
      clip: isTalking ? 'talk' : 'listen',
      frame: james.clock * rate,
    }
  }

  return { clip: isTalking ? 'workTalk' : 'work', frame: workFrame(james) }
}

function drawLayer(ctx: Ctx, world: World, layer: 'body' | 'nearArm'): void {
  const loaded = (sheets ??= {
    body: loadSheet(jamesUrl, jamesData),
    nearArm: loadSheet(nearArmUrl, jamesData),
  })

  ctx.save()
  ctx.beginPath()
  ctx.rect(DEN.left, DEN.ceiling, jamesData.width * 2, DEN.floor - DEN.ceiling)
  ctx.clip()

  const paint = (target: Ctx) =>
    drawSheetFrame(target, loaded[layer], { ...poseOf(world), x: X, y: Y })

  paint(ctx)
  castNeon(ctx, neonPower(world.james.clock), paint)
  ctx.restore()
}
