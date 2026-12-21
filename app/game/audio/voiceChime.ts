import { chordLadder } from './harmony'
import { nextTick } from './music'
import { getBus, isMuted, midiToFrequency, tone } from './synth'
import { STEP } from './tempo'

const STREAK_WINDOW = 1.6
const MAX_QUEUE_TIME = 1.5
const NOTE_GAP = STEP / 2 - 0.001

let streak = 0
let lastPickupTime = -Infinity
let lastNoteTime = 0

function ladderNote(ladder: number[], index: number): number {
  const top = ladder.length - 1
  if (top <= 0) return ladder[0] ?? 71
  const position = index % (top * 2)
  return ladder[position <= top ? position : top * 2 - position] ?? 71
}

function singVoice(note: number, time: number, echo: AudioNode): void {
  const grace = midiToFrequency(note)
  const top = midiToFrequency(note + 12)
  const scoop = midiToFrequency(note + 11)
  tone(0.125, grace, grace, time, 0.055, 0.06)
  tone(0.5, scoop, top, time + 0.05, 0.4, 0.055, echo, { slide: 0.03, hold: 0.4, vibrato: top * 0.025, vibratoRate: 7, vibratoDelay: 0.13 })
  tone('triangle', top, top, time + 0.05, 0.25, 0.08, undefined, { hold: 0.2 })
}

export function playVoiceChime(time: number): number {
  streak = time - lastPickupTime < STREAK_WINDOW ? streak + 1 : 0
  lastPickupTime = time
  const bus = getBus()
  if (!bus || isMuted()) return streak
  const now = bus.context.currentTime
  const tick = nextTick(Math.max(now + 0.005, lastNoteTime + NOTE_GAP))
  if (tick.time - now > MAX_QUEUE_TIME) return streak
  lastNoteTime = tick.time
  singVoice(ladderNote(chordLadder(tick.chord, 64, 83), streak), tick.time, bus.echo)
  return streak
}
