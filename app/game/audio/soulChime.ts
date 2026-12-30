import { chordLadder, getBus, isMuted, midiToFrequency, noise, tone } from '#engine/audio'
import { nextTick } from './music'
import { STEP } from './tempo'

const STREAK_WINDOW = 1.6
const MAX_QUEUE_TIME = 1.5
const NOTE_GAP = STEP / 2 - 0.001

let streak = 0
let lastPickupTime = -Infinity
let lastNoteTime = 0

function ladderNote(ladder: number[], index: number): number {
  const top = ladder.length - 1

  if (top <= 0) {
    return ladder[0] ?? 71
  }

  const position = index % (top * 2)

  let rung: number

  if (position <= top) {
    rung = position
  } else {
    rung = top * 2 - position
  }

  return ladder[rung] ?? 71
}

function sighSoul(note: number, time: number, echo: AudioNode): void {
  const target = midiToFrequency(note + 12)
  const below = midiToFrequency(note + 7)
  const fifth = midiToFrequency(note + 19)

  tone('triangle', below, target, time, 0.6, 0.09, echo, {
    attack: 0.07,
    slide: 0.12,
    hold: 0.25,
    vibrato: target * 0.012,
    vibratoRate: 5,
    vibratoDelay: 0.15,
  })

  tone(0.5, below, target, time, 0.45, 0.025, echo, { attack: 0.09, slide: 0.12, hold: 0.2 })
  tone('triangle', fifth, fifth, time + 0.08, 0.5, 0.02, echo, { attack: 0.12, hold: 0.2 })
  noise(time, 0.18, 0.012)
}

export function playSoulChime(time: number): void {
  const isStreak = time - lastPickupTime < STREAK_WINDOW

  streak = isStreak ? streak + 1 : 0
  lastPickupTime = time

  const bus = getBus()

  if (!bus || isMuted()) {
    return
  }

  const now = bus.context.currentTime
  const tick = nextTick(Math.max(now + 0.005, lastNoteTime + NOTE_GAP))

  if (tick.time - now > MAX_QUEUE_TIME) {
    return
  }

  lastNoteTime = tick.time
  sighSoul(ladderNote(chordLadder(tick.chord, 64, 83), streak), tick.time, bus.echo)
}
