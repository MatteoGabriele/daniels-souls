import { createSequencer, isMuted, STEPS_PER_BAR, type SongStep, type Tick } from '#engine/audio'
import { updateAmbience } from './ambience/ambience'
import { updateBoombox, type BoomboxSound } from './boombox'
import { BOSS_BARS, BOSS_STEP, playBossSong } from './bossSong'
import { HYMN_BARS, HYMN_STEP, playHymnLeadIn, playHymnSong } from './hymnSong'
import type { SoundMix } from './musicPlaces'
import { INTRO_BARS, playOrganBar } from './organSong'
import type { MusicSection } from './song'
import { STEP } from './tempo'
import { playTurboLayer } from './turboLayer'

export type { MusicSection } from './song'

export const MUSIC_VOLUME = 0.4
const SILENT_PARTY: BoomboxSound = { nearness: 0, side: 0 }

const HYMN = { bars: HYMN_BARS, stepLength: HYMN_STEP }

const sound = {
  enabled: true,
  paused: true,
  mix: { music: 1, ambience: 0 } as SoundMix,
  voiceLevel: 0,
  turboSteps: 0,
}

const sequencer = createSequencer<MusicSection>({
  sections: {
    main: HYMN,
    horde: HYMN,
    organ: { bars: INTRO_BARS, stepLength: STEP },
    boss: { bars: BOSS_BARS, stepLength: BOSS_STEP },
  },
  first: 'organ',
  volume: MUSIC_VOLUME,
  playStep,

  onTimer: () => {
    updateAmbience(ambienceLevel())
    updateBoombox(partySound())
  },
})

export const startMusic = sequencer.start
export const setMusicSection = sequencer.setSection
export const setMusicVolume = sequencer.setVolume
export const duckMusic = sequencer.duck
export const musicBeat = sequencer.beat
export const queueHymn = (): void => sequencer.queueSection('main')

export const nextTick = (after: number, stepsPerTick?: number): Tick =>
  sequencer.nextTick(after, stepsPerTick)

export function stopMusic(): void {
  sequencer.stop()
  updateAmbience(0)
  updateBoombox(SILENT_PARTY)
}

export function setMusicPaused(paused: boolean): void {
  sound.paused = paused
  sequencer.setPaused(paused)
}

export function setMusicEnabled(enabled: boolean): void {
  sound.enabled = enabled
  sequencer.setEnabled(enabled)
}

export function setSoundMix(mix: SoundMix): void {
  sound.mix = mix
  sequencer.setLevel(mix.music)
}

export function boostMusic(bars: number): void {
  sound.turboSteps = bars * STEPS_PER_BAR
}

export function setVoiceLevel(level: number): void {
  sound.voiceLevel = level
}

function partySound(): BoomboxSound {
  if (sound.paused || isMuted() || !sound.enabled) {
    return SILENT_PARTY
  }

  return sound.mix.party ?? SILENT_PARTY
}

function ambienceLevel(): number {
  if (sound.paused || isMuted()) {
    return 0
  }

  return sound.enabled ? sound.mix.ambience : 1
}

function playStep(position: SongStep<MusicSection>): void {
  const { time, section, nextSection, step, output, hall } = position
  const song = { ...position, voiceLevel: sound.voiceLevel }

  if (section === 'organ') {
    playOrganBar(time, song)
  } else if (section === 'boss') {
    playBossSong(time, song)
  } else {
    playHymnSong(time, song)
  }

  if (section === 'organ' && nextSection === 'main') {
    playHymnLeadIn(time, step, output, hall)
  }

  if (sound.turboSteps <= 0) {
    return
  }

  playTurboLayer({ ...position, fade: Math.min(1, sound.turboSteps / STEPS_PER_BAR) })
  sound.turboSteps--
}
