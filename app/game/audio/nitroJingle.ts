import {
  bassRoot,
  chordLadder,
  getBus,
  isMuted,
  kick,
  midiToFrequency as note,
  noise,
  tone,
} from '#engine/audio'
import { nextTick } from './music'

function surge(start: number): void {
  const echo = getBus()?.echo

  noise(start, 0.18, 0.12, false)
  tone(0.25, note(72), note(96), start, 0.16, 0.04, echo, { slide: 0.14 })
  tone(0.5, note(84), note(108), start, 0.12, 0.025, undefined, { slide: 0.1 })
}

function dropBass(drop: number, chord: readonly number[]): void {
  const root = bassRoot(chord)
  const echo = getBus()?.echo

  kick(drop, undefined, 1)
  noise(drop, 0.6, 0.22, true)

  tone('triangle', note(root), note(root - 12), drop, 0.7, 0.22, undefined, {
    slide: 0.5,
    hold: 0.6,
  })

  tone(0.125, note(96), note(60), drop, 0.22, 0.04, echo, { slide: 0.22 })

  for (const pitch of chordLadder(chord, 64, 76).slice(0, 3)) {
    tone(0.5, note(pitch), note(pitch), drop, 0.35, 0.03, echo, { hold: 0.5 })
  }
}

export function playNitroJingle(): void {
  const bus = getBus()

  if (!bus || isMuted()) {
    return
  }

  const start = bus.context.currentTime + 0.01

  surge(start)
  dropBass(start, nextTick(start).chord)
}
