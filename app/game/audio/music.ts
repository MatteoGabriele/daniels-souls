import { HORDE_BARS, playHordeSong } from './hordeSong'
import { MAIN_BARS, playLevelSong } from './levelSong'
import { chordFor, INTRO_BARS, playOrganBar, type ChordName } from './song'
import { createMusicBus, releaseMusicBus, type MusicBus } from './musicBus'
import { getBus, isMuted } from './synth'
import { STEP, STEPS_PER_BAR } from './tempo'

export type MusicSection = 'intro' | 'main' | 'organ' | 'horde'

export interface Tick {
  time: number
  chord: readonly number[]
}

const TICK = STEP / 2

export const MUSIC_VOLUME = 0.4

const SECTION_BARS: Record<MusicSection, ChordName[]> = { intro: INTRO_BARS, main: MAIN_BARS, organ: INTRO_BARS, horde: HORDE_BARS }

const music = {
  enabled: true,
  paused: true,
  section: 'intro' as MusicSection,
  nextSection: null as MusicSection | null,
  step: 0,
  bar: 0,
  loop: 0,
  nextTime: 0,
  bossBeat: false,
  voiceLevel: 0,
  volume: MUSIC_VOLUME,
  bus: null as MusicBus | null,
  timer: 0,
}

export function startMusic(): void {
  const bus = getBus()
  if (!bus || music.timer) return
  music.bus = createMusicBus(bus.context, bus.master, music.volume)
  music.nextTime = bus.context.currentTime + 0.1
  music.timer = window.setInterval(scheduleAhead, 25)
}

export function stopMusic(): void {
  window.clearInterval(music.timer)
  music.timer = 0
  cutMusic(false)
}

export function setMusicSection(section: MusicSection): void {
  cutMusic(true)
  enterSection(section)
}

function cutMusic(renew: boolean): void {
  const bus = getBus()
  const old = music.bus
  if (!bus || !old) return
  releaseMusicBus(bus.context, old)
  music.bus = renew ? createMusicBus(bus.context, bus.master, music.volume) : null
}

function enterSection(section: MusicSection): void {
  music.section = section
  music.nextSection = null
  music.bar = 0
  music.step = 0
  music.loop = 0
}

export function queueMusicSection(section: MusicSection): void {
  music.nextSection = section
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
  const gain = music.bus?.input.gain
  if (!bus || !gain) return
  const now = bus.context.currentTime
  gain.cancelScheduledValues(now)
  gain.setTargetAtTime(volume, now, 0.15)
}

export function duckMusic(seconds: number): void {
  const bus = getBus()
  const gain = music.bus?.input.gain
  if (!bus || !gain) return
  const now = bus.context.currentTime
  gain.cancelScheduledValues(now)
  gain.setTargetAtTime(music.volume * 0.15, now, 0.04)
  gain.setTargetAtTime(music.volume, now + seconds, 0.3)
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
  if (!bus || !music.bus) return
  const now = bus.context.currentTime
  if (!music.enabled || music.paused || isMuted()) {
    music.nextTime = now + 0.06
    return
  }
  while (music.nextTime < now + 0.12) {
    playStep(music.nextTime, music.bus)
    music.nextTime += STEP
    advance()
  }
}

function advance(): void {
  music.step++
  if (music.step < STEPS_PER_BAR) return
  music.step = 0
  music.bar++
  if (music.nextSection) enterSection(music.nextSection)
  if (music.section === 'intro' && music.bar === INTRO_BARS.length) enterSection('main')
  else if (music.section === 'organ') music.bar %= INTRO_BARS.length
  else if (music.bar === SECTION_BARS[music.section].length) {
    music.bar = 0
    music.loop++
  }
}

function playStep(time: number, bus: MusicBus): void {
  const position = { ...music, output: bus.input, echo: bus.echo }
  if (music.section === 'main') playLevelSong(time, position)
  else if (music.section === 'horde') playHordeSong(time, position)
  else playOrganBar(time, position, music.section === 'intro' && music.bar === INTRO_BARS.length - 1)
}
