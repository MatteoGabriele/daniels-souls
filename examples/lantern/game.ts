import { easeCamera, followTarget, rangeOf, shakeOffset } from '#engine/camera'
import { advanceTalk, createTalk, typeTalk } from '#engine/dialogue'
import { createLoop, type Loop } from '#engine/loop'
import { context2d, type Viewport } from '#engine/pixel'
import { readStored, writeStored } from '#engine/storage'
import { features } from './features.ts'
import { drawHud } from './hud.ts'
import { jump } from './keeper.ts'
import { isRoomLit } from './lamps.ts'
import { ROOM } from './room.ts'
import { bakeRoom } from './scenery.ts'
import { createWorld, type Action, type World } from './world.ts'

const BEST_TIME_KEY = 'lantern:best-time'
const FREE_ZONE = { left: 0.35, right: 0.65 }
const CAMERA_SHARE = 0.2
const SHAKE_FADE = 12
const INTRO = [{ text: 'THE CELLAR IS DARK. LIGHT THE LAMPS.' }]

export interface Game extends Loop {
  press: (action: Action) => void
  release: (action: Action) => void
}

function startWorld(): World {
  const world = createWorld()

  world.talk = createTalk(INTRO)
  features.reset(world)

  return world
}

function readBestTime(): number | null {
  const stored = readStored(BEST_TIME_KEY)

  return typeof stored === 'number' ? stored : null
}

export function createGame(canvas: HTMLCanvasElement, viewport: Viewport): Game {
  const ctx = context2d(canvas)
  const room = bakeRoom()
  const range = rangeOf({ left: 0, right: ROOM.width }, viewport.width)
  let world = startWorld()
  let bestTime = readBestTime()

  function update(seconds: number): void {
    if (world.talk) {
      typeTalk(world.talk, seconds)
    }

    const wasLit = isRoomLit(world)

    if (!world.talk && !wasLit) {
      world.clock += seconds
    }

    world.shake = Math.max(0, world.shake - seconds * SHAKE_FADE)
    features.update('play', world, seconds)

    if (!wasLit && isRoomLit(world)) {
      recordTime(world.clock)
    }

    if (world.player.hearts <= 0) {
      world = startWorld()
    }
  }

  function recordTime(time: number): void {
    if (bestTime !== null && bestTime <= time) {
      return
    }

    bestTime = time
    writeStored(BEST_TIME_KEY, String(time))
  }

  function render(): void {
    const goal = followTarget(world.cameraX, world.player.x, viewport.width, FREE_ZONE)

    world.cameraX = easeCamera(world.cameraX, goal, range, CAMERA_SHARE)

    const shake = shakeOffset(world.shake)
    const view = { x: Math.round(world.cameraX + shake.x), y: Math.round(shake.y) }

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, viewport.width, viewport.height)
    ctx.translate(-view.x, -view.y)
    ctx.drawImage(room, 0, 0)

    for (const layer of ['back', 'actors', 'front'] as const) {
      features.draw(layer, ctx, world, view)
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0)
    drawHud(ctx, world, viewport, bestTime)
  }

  function press(action: Action): void {
    world.held.add(action)

    if (world.talk) {
      if (advanceTalk(world.talk)) {
        world.talk = null
      }

      return
    }

    if (action === 'jump') {
      jump(world)
    }
  }

  function release(action: Action): void {
    world.held.delete(action)
  }

  return {
    ...createLoop({ update, render }),
    press,
    release,
  }
}
