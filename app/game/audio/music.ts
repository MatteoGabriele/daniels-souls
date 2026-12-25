import { updateAmbience } from './ambience/ambience'
import { updateBoombox, type BoomboxSound } from './boombox'
import { BOSS_BARS, BOSS_STEP, playBossSong } from './bossSong'
import { HYMN_BARS, HYMN_STEP, playHymnLeadIn, playHymnSong } from './hymnSong'
import { INTRO_BARS, playOrganBar } from './organSong'
import { chordFor, type ChordName } from './song'
import { createMusicBus, releaseMusicBus, type MusicBus } from './musicBus'
import type { SoundMix } from './musicPlaces'
import { getBus, isMuted } from './synth'
import { STEP, STEPS_PER_BAR } from './tempo'
import { playTurboLayer } from './turboLayer'

export type MusicSection = 'main' | 'organ' | 'horde' | 'boss'

export interface Tick {
  time: number
  chord: readonly number[]
  stepLength: number
}

export const MUSIC_VOLUME = 0.4
const MIX_FADE = 0.4
const SILENT_PARTY: BoomboxSound = { nearness: 0, side: 0 }

const SECTION_BARS: Record<MusicSection, ChordName[]> = { main: HYMN_BARS, organ: INTRO_BARS, horde: HYMN_BARS, boss: BOSS_BARS }
const SECTION_STEP: Record<MusicSection, number> = { main: HYMN_STEP, organ: STEP, horde: HYMN_STEP, boss: BOSS_STEP }

const music = {
  enabled: true,
  mix: { music: 1, ambience: 0 } as SoundMix,
  paused: true,
  section: 'organ' as MusicSection,
  nextSection: null as MusicSection | null,
  step: 0,
  bar: 0,
  loop: 0,
  nextTime: 0,
  voiceLevel: 0,
  turboSteps: 0,
  volume: MUSIC_VOLUME,
  bus: null as MusicBus | null,
  timer: 0,
}

const isMusicOn = () => music.enabled && music.mix.music > 0

const busVolume = () => music.volume * music.mix.music

export function startMusic(): void {
  const bus = getBus()
  if (!bus || music.timer) return
  music.bus = createMusicBus(bus.context, bus.master, busVolume())
  music.nextTime = bus.context.currentTime + 0.1
  music.timer = window.setInterval(scheduleAhead, 25)
}

export function stopMusic(): void {
  window.clearInterval(music.timer)
  music.timer = 0
  cutMusic(false)
  updateAmbience(0)
  updateBoombox(SILENT_PARTY)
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
  music.bus = renew ? createMusicBus(bus.context, bus.master, busVolume()) : null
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

export function queueHymn(): void {
  if (music.section !== 'main') queueMusicSection('main')
}

export function setMusicPaused(paused: boolean): void {
  music.paused = paused
}

export function setMusicEnabled(enabled: boolean): void {
  if (isMusicOn() && !enabled) cutMusic(true)
  music.enabled = enabled
}

export function setSoundMix(mix: SoundMix): void {
  const before = music.mix.music
  const wasOn = isMusicOn()
  music.mix = mix
  if (mix.music === before) return
  if (mix.music === 0 && wasOn) cutMusic(true)
  if (!wasOn) music.step = 0
  fadeToVolume(MIX_FADE)
}

export function setMusicVolume(volume: number): void {
  music.volume = volume
  fadeToVolume(0.15)
}

function fadeToVolume(fade: number): void {
  const bus = getBus()
  const gain = music.bus?.input.gain
  if (!bus || !gain) return
  const now = bus.context.currentTime
  gain.cancelScheduledValues(now)
  gain.setTargetAtTime(busVolume(), now, fade)
}

export function duckMusic(seconds: number): void {
  const bus = getBus()
  const gain = music.bus?.input.gain
  if (!bus || !gain) return
  const now = bus.context.currentTime
  gain.cancelScheduledValues(now)
  gain.setTargetAtTime(busVolume() * 0.15, now, 0.04)
  gain.setTargetAtTime(busVolume(), now + seconds, 0.3)
}

export function boostMusic(bars: number): void {
  music.turboSteps = bars * STEPS_PER_BAR
}

export function setVoiceLevel(level: number): void {
  music.voiceLevel = level
}

export function nextTick(after: number, stepsPerTick = 0.5): Tick {
  const stepLength = SECTION_STEP[music.section]
  const position = music.step + (after - music.nextTime) / stepLength
  const target = Math.ceil(position / stepsPerTick - 1e-6) * stepsPerTick
  const bar = music.bar + Math.floor(target / STEPS_PER_BAR)
  return { time: music.nextTime + (target - music.step) * stepLength, chord: chordFor(SECTION_BARS[music.section], bar), stepLength }
}

export function musicBeat(): number | null {
  const bus = getBus()
  if (!bus || !music.timer || !isMusicOn() || music.paused || isMuted()) return null
  const stepsAhead = (music.nextTime - bus.context.currentTime) / SECTION_STEP[music.section]
  return (music.bar * STEPS_PER_BAR + music.step - stepsAhead) / 4
}

function partySound(): BoomboxSound {
  if (music.paused || isMuted() || !music.enabled) return SILENT_PARTY
  return music.mix.party ?? SILENT_PARTY
}

function ambienceLevel(): number {
  if (music.paused || isMuted()) return 0
  return music.enabled ? music.mix.ambience : 1
}

function scheduleAhead(): void {
  const bus = getBus()
  if (!bus || !music.bus) return
  updateAmbience(ambienceLevel())
  updateBoombox(partySound())
  const now = bus.context.currentTime
  if (!isMusicOn() || music.paused || isMuted()) {
    music.nextTime = now + 0.06
    return
  }
  while (music.nextTime < now + 0.12) {
    playStep(music.nextTime, music.bus)
    music.nextTime += SECTION_STEP[music.section]
    advance()
  }
}

function advance(): void {
  music.step++
  if (music.step < STEPS_PER_BAR) return
  music.step = 0
  music.bar++
  if (music.nextSection) enterSection(music.nextSection)
  if (music.section === 'organ') music.bar %= INTRO_BARS.length
  else if (music.bar === SECTION_BARS[music.section].length) {
    music.bar = 0
    music.loop++
  }
}

function playStep(time: number, bus: MusicBus): void {
  const position = { ...music, output: bus.input, echo: bus.echo, hall: bus.hall }
  if (music.section === 'organ') playOrganBar(time, position)
  else if (music.section === 'boss') playBossSong(time, position)
  else playHymnSong(time, position)
  if (music.section === 'organ' && music.nextSection === 'main') playHymnLeadIn(time, music.step, bus.input, bus.hall)
  if (music.turboSteps <= 0) return
  const chord = chordFor(SECTION_BARS[music.section], music.bar)
  playTurboLayer({ time, step: music.step, chord, stepLength: SECTION_STEP[music.section], fade: Math.min(1, music.turboSteps / STEPS_PER_BAR), output: bus.input, echo: bus.echo })
  music.turboSteps--
}
