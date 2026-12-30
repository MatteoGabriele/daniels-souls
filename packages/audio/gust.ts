import { getBus } from './bus.ts'
import { noiseLoop } from './noiseLoop.ts'

/** Plays filtered noise that moves between two frequencies, like wind. The peak is a share of the time. */
export function gust(
  time: number,
  seconds: number,
  from: number,
  to: number,
  volume: number,
  output?: AudioNode,
  width = 2,
  peak = 0.45,
): void {
  const bus = getBus()

  if (!bus) {
    return
  }

  const { context } = bus
  const source = context.createBufferSource()
  const filter = context.createBiquadFilter()
  const gain = context.createGain()

  source.buffer = noiseLoop(context)
  source.loop = true
  filter.type = 'bandpass'
  filter.Q.value = width
  filter.frequency.setValueAtTime(from, time)
  filter.frequency.exponentialRampToValueAtTime(to, time + seconds)
  gain.gain.setValueAtTime(0, time)
  gain.gain.linearRampToValueAtTime(volume, time + seconds * peak)
  gain.gain.linearRampToValueAtTime(0, time + seconds)

  source
    .connect(filter)
    .connect(gain)
    .connect(output ?? bus.master)

  source.start(time, Math.random() * 10)
  source.stop(time + seconds + 0.05)
}
