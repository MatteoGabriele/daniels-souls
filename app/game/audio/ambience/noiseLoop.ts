const noiseLoops = new WeakMap<BaseAudioContext, AudioBuffer>()

export function noiseLoop(context: BaseAudioContext): AudioBuffer {
  const cached = noiseLoops.get(context)
  if (cached) return cached
  const buffer = context.createBuffer(1, context.sampleRate * 11, context.sampleRate)
  const data = buffer.getChannelData(0)
  let value = 0
  for (let i = 0; i < data.length; i++) {
    if (i % 3 === 0) value = Math.random() < 0.5 ? -1 : 1
    data[i] = value
  }
  noiseLoops.set(context, buffer)
  return buffer
}
