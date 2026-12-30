import type { Space } from '#engine/audio'
import { denVent } from '../../level'
import { sway } from './beds'
import { createNearSource } from './nearSource'

const PLACE = { x: denVent.x + 60, range: 260, volume: 0.035, echo: 0.25 }

const TONES = [
  { frequency: 100, volume: 0.5 },
  { frequency: 200.6, volume: 0.3 },
  { frequency: 401, volume: 0.12 },
]

export function createNeonBuzz(space: Space): (viewX: number) => void {
  const { context } = space
  const { input, followView } = createNearSource(space, PLACE)

  for (const { frequency, volume } of TONES) {
    const oscillator = context.createOscillator()
    const gain = context.createGain()

    oscillator.type = 'square'
    oscillator.frequency.value = frequency
    gain.gain.value = volume
    oscillator.connect(gain).connect(input)
    sway(space, gain.gain, 0.7 + volume, volume * 0.15)
    oscillator.start()
    space.sources.push(oscillator)
  }

  return followView
}
