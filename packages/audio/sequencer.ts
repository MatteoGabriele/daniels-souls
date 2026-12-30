import { getBus, isMuted } from './bus.ts'
import { chordFor, type ChordName } from './chords.ts'
import { createMusicBus, releaseMusicBus, type MusicBus } from './musicBus.ts'
import { STEPS_PER_BAR } from './tempo.ts'

export interface Section {
  bars: readonly ChordName[]
  /** The length of a sixteenth note, in seconds. */
  stepLength: number
}

export interface Tick {
  time: number
  chord: readonly number[]
  stepLength: number
}

export interface SongStep<Name extends string> extends Tick {
  section: Name
  /** The section that starts at the next bar, if there is one. */
  nextSection: Name | null
  step: number
  bar: number
  output: AudioNode
  echo: AudioNode
  hall: AudioNode
}

export interface SequencerOptions<Name extends string> {
  sections: Readonly<Record<Name, Section>>
  first: Name
  volume: number
  /** Plays the notes of one step. */
  playStep: (step: SongStep<Name>) => void
  /** Runs on each timer tick, also while the music is silent. */
  onTimer?: () => void
}

export interface Sequencer<Name extends string> {
  start: () => void
  stop: () => void
  /** Changes the section immediately. */
  setSection: (section: Name) => void
  /** Changes the section at the next bar. */
  queueSection: (section: Name) => void
  setPaused: (isPaused: boolean) => void
  setEnabled: (isEnabled: boolean) => void
  setVolume: (volume: number) => void
  /** Sets the share of the volume, for example to mix the music with other sounds. */
  setLevel: (level: number) => void
  /** Makes the music quiet for some seconds. */
  duck: (seconds: number) => void
  /** Returns the first tick after a time, so that a sound effect can follow the music. */
  nextTick: (after: number, stepsPerTick?: number) => Tick
  /** Returns the current beat, or null while the music is silent. */
  beat: () => number | null
}

const TIMER_INTERVAL = 25
const LOOK_AHEAD = 0.12
const FIRST_DELAY = 0.1
const RESUME_DELAY = 0.06
const VOLUME_FADE = 0.15
const LEVEL_FADE = 0.4
const DUCK = { share: 0.15, fadeOut: 0.04, fadeIn: 0.3 }
const STEPS_PER_BEAT = 4

export function createSequencer<Name extends string>(
  options: SequencerOptions<Name>,
): Sequencer<Name> {
  const { sections, playStep, onTimer } = options
  let section = options.first
  let nextSection: Name | null = null
  let volume = options.volume
  let level = 1
  let isEnabled = true
  let isPaused = true
  let step = 0
  let bar = 0
  let nextTime = 0
  let timer = 0
  let bus: MusicBus | null = null

  const isOn = (): boolean => isEnabled && level > 0
  const isSilent = (): boolean => !isOn() || isPaused || isMuted()

  function cut(renew: boolean): void {
    const audio = getBus()

    if (!audio || !bus) {
      return
    }

    releaseMusicBus(audio.context, bus)
    bus = renew ? createMusicBus(audio.context, audio.master, volume * level) : null
  }

  function enter(name: Name): void {
    section = name
    nextSection = null
    bar = 0
    step = 0
  }

  function fadeVolume(change: (gain: AudioParam, now: number, full: number) => void): void {
    const audio = getBus()

    if (!audio || !bus) {
      return
    }

    const { gain } = bus.input
    const now = audio.context.currentTime

    gain.cancelScheduledValues(now)
    change(gain, now, volume * level)
  }

  function advance(): void {
    step++

    if (step < STEPS_PER_BAR) {
      return
    }

    step = 0
    bar = (bar + 1) % sections[section].bars.length

    if (nextSection !== null) {
      enter(nextSection)
    }
  }

  function schedule(): void {
    const audio = getBus()

    if (!audio || !bus) {
      return
    }

    onTimer?.()

    const now = audio.context.currentTime

    if (isSilent()) {
      nextTime = now + RESUME_DELAY

      return
    }

    while (nextTime < now + LOOK_AHEAD) {
      const { bars, stepLength } = sections[section]
      const { input: output, echo, hall } = bus

      playStep({
        time: nextTime,
        chord: chordFor(bars, bar),
        stepLength,
        section,
        nextSection,
        step,
        bar,
        output,
        echo,
        hall,
      })

      nextTime += stepLength
      advance()
    }
  }

  function start(): void {
    const audio = getBus()

    if (!audio || timer) {
      return
    }

    bus = createMusicBus(audio.context, audio.master, volume * level)
    nextTime = audio.context.currentTime + FIRST_DELAY
    timer = window.setInterval(schedule, TIMER_INTERVAL)
  }

  function stop(): void {
    window.clearInterval(timer)
    timer = 0
    cut(false)
  }

  function setSection(name: Name): void {
    cut(true)
    enter(name)
  }

  function queueSection(name: Name): void {
    if (section !== name) {
      nextSection = name
    }
  }

  function setPaused(value: boolean): void {
    isPaused = value
  }

  function setEnabled(value: boolean): void {
    if (isOn() && !value) {
      cut(true)
    }

    isEnabled = value
  }

  function setVolume(value: number): void {
    volume = value
    fadeVolume((gain, now, full) => gain.setTargetAtTime(full, now, VOLUME_FADE))
  }

  function setLevel(value: number): void {
    if (value === level) {
      return
    }

    const wasOn = isOn()

    level = value

    if (level === 0 && wasOn) {
      cut(true)
    }

    if (!wasOn) {
      step = 0
    }

    fadeVolume((gain, now, full) => gain.setTargetAtTime(full, now, LEVEL_FADE))
  }

  function duck(seconds: number): void {
    fadeVolume((gain, now, full) => {
      gain.setTargetAtTime(full * DUCK.share, now, DUCK.fadeOut)
      gain.setTargetAtTime(full, now + seconds, DUCK.fadeIn)
    })
  }

  function nextTick(after: number, stepsPerTick = 0.5): Tick {
    const { bars, stepLength } = sections[section]
    const position = step + (after - nextTime) / stepLength
    const target = Math.ceil(position / stepsPerTick - 1e-6) * stepsPerTick
    const targetBar = bar + Math.floor(target / STEPS_PER_BAR)

    return {
      time: nextTime + (target - step) * stepLength,
      chord: chordFor(bars, targetBar),
      stepLength,
    }
  }

  function beat(): number | null {
    const audio = getBus()

    if (!audio || !timer || isSilent()) {
      return null
    }

    const stepsAhead = (nextTime - audio.context.currentTime) / sections[section].stepLength

    return (bar * STEPS_PER_BAR + step - stepsAhead) / STEPS_PER_BEAT
  }

  return {
    start,
    stop,
    setSection,
    queueSection,
    setPaused,
    setEnabled,
    setVolume,
    setLevel,
    duck,
    nextTick,
    beat,
  }
}
