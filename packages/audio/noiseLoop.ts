const SECONDS = 11
const HOLD = 3
const noiseLoops = new WeakMap<BaseAudioContext, AudioBuffer>()

/** Returns a long noise that can repeat. */
export function noiseLoop(context: BaseAudioContext): AudioBuffer {
  const cached = noiseLoops.get(context)

  if (cached) {
    return cached
  }

  const buffer = context.createBuffer(1, context.sampleRate * SECONDS, context.sampleRate)
  const data = buffer.getChannelData(0)
  let value = 0

  for (let i = 0; i < data.length; i++) {
    if (i % HOLD === 0) {
      value = Math.random() < 0.5 ? -1 : 1
    }

    data[i] = value
  }

  noiseLoops.set(context, buffer)

  return buffer
}
