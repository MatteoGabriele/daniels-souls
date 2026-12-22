import { chordLadder } from './harmony'
import { nextTick } from './music'
import { bassRoot } from './song'
import { getBus, isMuted, kick, midiToFrequency as note, noise, tone } from './synth'

const KEY_CLICKS = 5

function typeCommand(start: number): void {
  for (let i = 0; i < KEY_CLICKS; i++) {
    noise(start + i * 0.035, 0.015, 0.12, false)
    tone(0.125, note(90 + (i % 3)), note(90), start + i * 0.035, 0.02, 0.03)
  }
}

function dropBass(drop: number, chord: readonly number[]): void {
  const root = bassRoot(chord)
  const echo = getBus()?.echo
  kick(drop, undefined, 1)
  noise(drop, 0.6, 0.22, true)
  tone('triangle', note(root), note(root - 12), drop, 0.7, 0.22, undefined, { slide: 0.5, hold: 0.6 })
  tone(0.125, note(96), note(60), drop, 0.22, 0.04, echo, { slide: 0.22 })
  for (const pitch of chordLadder(chord, 64, 76).slice(0, 3)) tone(0.5, note(pitch), note(pitch), drop, 0.35, 0.03, echo, { hold: 0.5 })
}

export function playNitroJingle(): void {
  const bus = getBus()
  if (!bus || isMuted()) return
  const start = bus.context.currentTime + 0.01
  typeCommand(start)
  dropBass(start, nextTick(start).chord)
}
