/** Creates a short echo. Connect a sound to the returned node. */
export function createEcho(context: AudioContext, output: AudioNode): GainNode {
  const input = context.createGain()
  const delay = context.createDelay(0.5)
  const feedback = context.createGain()
  const damping = context.createBiquadFilter()
  const wet = context.createGain()

  damping.type = 'lowpass'
  damping.frequency.value = 4000
  delay.delayTime.value = 0.11
  feedback.gain.value = 0.22
  wet.gain.value = 0.35
  input.connect(output)
  input.connect(delay)
  delay.connect(damping)
  damping.connect(feedback)
  feedback.connect(delay)
  damping.connect(wet)
  wet.connect(output)

  return input
}
