/** The time and the feedback of each delay. */
const TAPS = [
  [0.19, 0.38],
  [0.31, 0.3],
] as const

/** Creates the sound of a large hall. Connect a sound to the returned node. */
export function createHall(context: AudioContext, output: AudioNode): GainNode {
  const input = context.createGain()
  const wet = context.createGain()

  wet.gain.value = 0.32
  input.connect(output)
  wet.connect(output)

  for (const [time, feedback] of TAPS) {
    const delay = context.createDelay(1)
    const loop = context.createGain()
    const damping = context.createBiquadFilter()

    damping.type = 'lowpass'
    damping.frequency.value = 3200
    delay.delayTime.value = time
    loop.gain.value = feedback
    input.connect(delay)
    delay.connect(damping)
    damping.connect(loop)
    loop.connect(delay)
    damping.connect(wet)
  }

  return input
}
