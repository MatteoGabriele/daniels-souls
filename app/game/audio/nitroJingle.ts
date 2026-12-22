import { getBus, kick, midiToFrequency as note, noise, organ, tone } from './synth'

const HARP = [59, 63, 66, 71, 75, 78, 83, 87]
const MOTIF: [offset: number, pitch: number, length: number][] = [[0, 78, 0.1], [0.12, 80, 0.1], [0.24, 83, 0.1], [0.36, 87, 0.62]]
const AMEN_FOUR = [64, 68, 71, 76]
const AMEN_ONE = [63, 66, 71, 78]

function choir(start: number, pitches: number[], duration: number, output?: AudioNode): void {
  for (const pitch of pitches) {
    for (const detune of [0.997, 1.003]) {
      const frequency = note(pitch) * detune
      tone(0.5, frequency, frequency, start, duration, 0.012, output, { attack: 0.18, hold: 0.7, vibrato: 3, vibratoRate: 5, vibratoDelay: 0.2 })
    }
  }
}

export function playNitroJingle(start: number): void {
  const echo = getBus()?.echo
  kick(start, undefined, 0.7)
  noise(start, 0.4, 0.14, true)
  HARP.forEach((pitch, i) => tone('triangle', note(pitch), note(pitch), start + i * 0.03, 0.35, 0.05, echo, { hold: 0.1 }))

  const sung = start + 0.32
  for (const [offset, pitch, length] of MOTIF) {
    const held = length > 0.3
    tone(0.25, note(pitch - 1), note(pitch), sung + offset, length, 0.075, echo, { slide: 0.025, hold: held ? 0.6 : 0.5, vibrato: held ? 9 : 0, vibratoRate: 6, vibratoDelay: 0.15 })
    tone('triangle', note(pitch - 12), note(pitch - 12), sung + offset, length, 0.08, undefined, { hold: 0.5 })
  }

  const amen = sung + 0.36
  organ(amen, AMEN_FOUR, 0.55, undefined, 0.05)
  organ(amen + 0.55, AMEN_ONE, 0.95, undefined, 0.05)
  choir(amen + 0.55, AMEN_ONE, 0.95, echo)
  tone('triangle', note(40), note(40), amen, 0.55, 0.14, undefined, { hold: 0.8 })
  tone('triangle', note(35), note(35), amen + 0.55, 0.95, 0.14, undefined, { hold: 0.8 })
}
