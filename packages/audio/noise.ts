import { getBus } from './bus.ts'

const FINE = 2
const COARSE = 18
const noiseBuffers = new Map<number, AudioBuffer>()

/** Creates one second of noise. Each value stays for the given number of samples. */
function noiseBuffer(context: AudioContext, hold: number): AudioBuffer {
  const cached = noiseBuffers.get(hold)

  if (cached) {
    return cached
  }

  const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate)
  const data = buffer.getChannelData(0)
  let value = 0

  for (let i = 0; i < data.length; i++) {
    if (i % hold === 0) {
      value = Math.random() < 0.5 ? -1 : 1
    }

    data[i] = value
  }

  noiseBuffers.set(hold, buffer)

  return buffer
}

/** Plays noise that fades out. Coarse noise sounds lower. */
export function noise(
  start: number,
  duration: number,
  volume: number,
  coarse = false,
  output?: AudioNode,
): void {
  const bus = getBus()

  if (!bus) {
    return
  }

  const { context } = bus
  const source = context.createBufferSource()
  const gain = context.createGain()

  const grain = coarse ? COARSE : FINE

  source.buffer = noiseBuffer(context, grain)
  source.loop = true
  gain.gain.value = volume
  gain.gain.setValueAtTime(volume, start)
  gain.gain.linearRampToValueAtTime(0, start + duration)
  source.connect(gain)
  gain.connect(output ?? bus.master)
  source.start(start, Math.random() * 0.5)
  source.stop(start + duration + 0.02)
}
