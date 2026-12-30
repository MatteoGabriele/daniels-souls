const impulses = new Map<string, AudioBuffer>()

/** Creates the reverb of a room. */
export function roomImpulse(
  context: BaseAudioContext,
  seconds: number,
  damping: number,
): AudioBuffer {
  const key = `${seconds}/${damping}`
  const impulse = impulses.get(key) ?? createImpulse(context, seconds, damping)

  impulses.set(key, impulse)

  return impulse
}

function createImpulse(context: BaseAudioContext, seconds: number, damping: number): AudioBuffer {
  const length = Math.floor(context.sampleRate * seconds)
  const buffer = context.createBuffer(2, length, context.sampleRate)
  const fadeInLength = context.sampleRate * 0.02

  for (let channel = 0; channel < 2; channel++) {
    const data = buffer.getChannelData(channel)
    let smooth = 0
    let energy = 0

    for (let i = 0; i < length; i++) {
      const age = i / length
      const cutoff = Math.max(0.02, damping * (1 - age * 0.85))

      smooth += (Math.random() * 2 - 1 - smooth) * cutoff

      const early = Math.min(1, i / fadeInLength)
      const value = smooth * early * (1 - age) ** 3

      data[i] = value
      energy += value * value
    }

    const scale = 1 / Math.sqrt(energy)

    for (let i = 0; i < length; i++) {
      data[i] = (data[i] ?? 0) * scale
    }
  }

  return buffer
}
