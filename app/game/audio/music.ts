import { DARK_BARS, playDarkGroove } from './darkSong'
import { chordFor, INTRO_BARS, MAIN_BARS, playGroove, playOrganBar, type ChordName } from './song'
import { getBus, isMuted } from './synth'
import { STEP, STEPS_PER_BAR } from './tempo'

export type MusicSection = 'intro' | 'main' | 'organ' | 'dark'

export interface Tick {
  time: number
  chord: readonly number[]
}

const TICK = STEP / 2

const SECTION_BARS: Record<MusicSection, ChordName[]> = { intro: INTRO_BARS, main: MAIN_BARS, organ: INTRO_BARS, dark: DARK_BARS }

const music = {
  enabled: true,
  paused: true,
  section: 'intro' as MusicSection,
  step: 0,
  bar: 0,
  loop: 0,
  nextTime: 0,
  bossBeat: false,
  voiceLevel: 0,
  volume: 0.5,
  gain: null as GainNode | null,
  timer: 0,
}

export function startMusic(): void {
  const bus = getBus()
  if (!bus || music.timer) return
  music.gain = bus.context.createGain()
  music.gain.gain.value = music.volume
  music.gain.connect(bus.master)
  music.nextTime = bus.context.currentTime + 0.1
  music.timer = window.setInterval(scheduleAhead, 25)
}

export function setMusicSection(section: MusicSection): void {
  music.section = section
  music.bar = 0
  music.step = 0
  music.loop = 0
}

export function setMusicPaused(paused: boolean): void {
  music.paused = paused
}

export function setMusicEnabled(enabled: boolean): void {
  music.enabled = enabled
}

export function setMusicVolume(volume: number): void {
  music.volume = volume
  const bus = getBus()
  if (!bus || !music.gain) return
  const now = bus.context.currentTime
  music.gain.gain.cancelScheduledValues(now)
  music.gain.gain.setTargetAtTime(volume, now, 0.15)
}

export function duckMusic(seconds: number): void {
  const bus = getBus()
  if (!bus || !music.gain) return
  const now = bus.context.currentTime
  music.gain.gain.cancelScheduledValues(now)
  music.gain.gain.setTargetAtTime(music.volume * 0.15, now, 0.04)
  music.gain.gain.setTargetAtTime(music.volume, now + seconds, 0.3)
}

export function setBossBeat(on: boolean): void {
  music.bossBeat = on
}

export function setVoiceLevel(level: number): void {
  music.voiceLevel = level
}

export function nextTick(after: number): Tick {
  const ticksAhead = Math.ceil((after - music.nextTime) / TICK - 1e-6)
  const bar = music.bar + Math.floor((music.step + Math.floor(ticksAhead / 2)) / STEPS_PER_BAR)
  return { time: music.nextTime + ticksAhead * TICK, chord: chordFor(SECTION_BARS[music.section], bar) }
}

export function musicBeat(): number | null {
  const bus = getBus()
  if (!bus || !music.timer || !music.enabled || music.paused || isMuted()) return null
  const stepsAhead = (music.nextTime - bus.context.currentTime) / STEP
  return (music.bar * STEPS_PER_BAR + music.step - stepsAhead) / 4
}

function scheduleAhead(): void {
  const bus = getBus()
  if (!bus) return
  const now = bus.context.currentTime
  if (!music.enabled || music.paused || isMuted()) {
    music.nextTime = now + 0.06
    return
  }
  while (music.nextTime < now + 0.12) {
    playStep(music.nextTime, bus.echo)
    music.nextTime += STEP
    advance()
  }
}

function advance(): void {
  music.step++
  if (music.step < STEPS_PER_BAR) return
  music.step = 0
  music.bar++
  if (music.section === 'intro' && music.bar === INTRO_BARS.length) setMusicSection('main')
  else if (music.section === 'organ') music.bar %= INTRO_BARS.length
  else if (music.bar === SECTION_BARS[music.section].length) {
    music.bar = 0
    music.loop++
  }
}

function playStep(time: number, echo: AudioNode): void {
  const position = { ...music, output: music.gain ?? undefined, echo }
  if (music.section === 'main') playGroove(time, position)
  else if (music.section === 'dark') playDarkGroove(time, position)
  else playOrganBar(time, position, music.section === 'intro' && music.bar === INTRO_BARS.length - 1)
}
