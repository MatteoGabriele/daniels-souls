import { getBus } from './synth'

export function farSide(pan: number, brightness: number): AudioNode | undefined {
  const bus = getBus()
  if (!bus) return undefined
  const panner = bus.context.createStereoPanner()
  const muffle = bus.context.createBiquadFilter()
  panner.pan.value = pan
  muffle.type = 'lowpass'
  muffle.frequency.value = brightness
  panner.connect(muffle).connect(bus.master)
  return panner
}
