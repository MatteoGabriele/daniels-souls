import { initAudio } from '#engine/audio'
import { listenToKeys } from '#engine/input'
import { createViewport } from '#engine/pixel'
import { createGame } from './game.ts'
import { ROOM } from './room.ts'
import { song } from './song.ts'
import type { Action } from './world.ts'

const KEYS: Record<string, Action> = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'jump',
  KeyW: 'jump',
  Space: 'jump',
}

const canvas = document.querySelector('canvas')

if (!canvas) {
  throw new Error('The page has no canvas.')
}

const viewport = createViewport({ height: ROOM.height, minWidth: 320, maxWidth: 320 })

canvas.width = viewport.width
canvas.height = viewport.height

const game = createGame(canvas, viewport)

function startSound(): void {
  initAudio()
  song.start()
  song.setPaused(false)
}

listenToKeys(window, { keys: KEYS, press: game.press, release: game.release })
window.addEventListener('keydown', startSound, { once: true })
document.addEventListener('visibilitychange', () => song.setPaused(document.hidden))
game.start()
