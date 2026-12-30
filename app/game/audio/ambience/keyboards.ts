import type { Space } from '#engine/audio'
import { visibleWorkers, type OfficeWorker } from '../../officeStaff'
import { typingLoop } from './typingLoops'

interface Keyboard {
  source: AudioBufferSourceNode
  gain: GainNode
  panner: StereoPannerNode
}

const VOLUME = 0.05
const FADE = 0.15
const FADE_OUT_TIME = 1
const UPDATE_TIME = 0.2
const PAN_WIDTH = 1.6

export function createKeyboards(space: Space): (viewX: number) => void {
  const keyboards = new Map<string, Keyboard>()
  let nextUpdate = 0

  function updateKeyboards(viewX: number): void {
    const now = space.context.currentTime

    if (now < nextUpdate) {
      return
    }

    nextUpdate = now + UPDATE_TIME

    const workers = visibleWorkers(viewX)
    const present = new Set(workers.map((worker) => worker.id))

    for (const [id, keyboard] of keyboards) {
      if (present.has(id)) {
        continue
      }

      stopKeyboard(space, keyboard)
      keyboards.delete(id)
    }

    for (const worker of workers) {
      const keyboard = keyboards.get(worker.id) ?? startKeyboard(space, worker)

      keyboards.set(worker.id, keyboard)
      keyboard.panner.pan.setTargetAtTime((worker.screenX - 0.5) * PAN_WIDTH, now, FADE)
    }
  }

  return updateKeyboards
}

function startKeyboard(space: Space, { scale }: OfficeWorker): Keyboard {
  const { context } = space
  const source = context.createBufferSource()
  const gain = context.createGain()
  const panner = context.createStereoPanner()
  const echo = context.createGain()

  source.buffer = typingLoop(context)
  source.loop = true
  source.playbackRate.value = 0.85 + Math.random() * 0.3
  gain.gain.setValueAtTime(0, context.currentTime)
  gain.gain.setTargetAtTime(VOLUME * scale ** 2, context.currentTime, FADE)
  echo.gain.value = 1.2 - scale
  source.connect(gain).connect(panner).connect(space.dry)
  panner.connect(echo).connect(space.wet)
  source.start(0, Math.random() * source.buffer.duration)
  space.sources.push(source)

  return { source, gain, panner }
}

function stopKeyboard(space: Space, { source, gain, panner }: Keyboard): void {
  const now = space.context.currentTime

  gain.gain.setTargetAtTime(0, now, FADE)
  source.stop(now + FADE_OUT_TIME)
  source.onended = () => panner.disconnect()
  space.sources.splice(space.sources.indexOf(source), 1)
}
