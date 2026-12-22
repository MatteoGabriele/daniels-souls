import { chordLadder } from './harmony'
import { nextTick } from './music'
import { bassRoot } from './song'
import { getBus, isMuted, kick, midiToFrequency as note, noise, tone } from './synth'

const MIN_CHARGE = 0.3
const SILENT_CHARGE = 0.4
const KEY_CLICKS = 5

function typeCommand(start: number): void {
  for (let i = 0; i < KEY_CLICKS; i++) {
    noise(start + i * 0.035, 0.015, 0.12, false)
    tone(0.125, note(90 + (i % 3)), note(90), start + i * 0.035, 0.02, 0.03)
  }
}

function riseTo(start: number, drop: number, ladder: number[]): void {
  tone(0.125, note(48), note(96), start, drop - start, 0.035, undefined, { slide: drop - start, hold: 0.9 })
  noise(start, drop - start, 0.02, false)
  let time = nextTick(start).time
  for (let i = 0; time < drop - 0.01; i++) {
    const pitch = note(ladder[i % ladder.length] ?? 76)
    tone(0.25, pitch, pitch, time, 0.05, 0.025 + 0.04 * ((time - start) / (drop - start)))
    time = nextTick(time + 0.001).time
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

export function playNitroJingle(): number {
  const bus = getBus()
  if (!bus || isMuted()) return SILENT_CHARGE
  const start = bus.context.currentTime + 0.01
  const beat = nextTick(start + MIN_CHARGE, 4)
  typeCommand(start)
  riseTo(start + KEY_CLICKS * 0.035, beat.time, chordLadder(beat.chord, 64, 91))
  dropBass(beat.time, beat.chord)
  return beat.time - start
}
