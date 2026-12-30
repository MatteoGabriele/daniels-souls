import { createHall, getBus } from '#engine/audio'
import { PARTY_STEP, playPartyStep } from './partySong'

export interface BoomboxSound {
  nearness: number
  side: number
}

interface Speaker {
  input: GainNode
  tone: BiquadFilterNode
  level: GainNode
  panner: StereoPannerNode
}

const LOOK_AHEAD = 0.12
const FADE = 0.3
const VOLUME = { far: 0.34, near: 0.78 }
const TONE = { far: 950, near: 4200 }
const LOWEST = 150
const MAX_PAN = 0.6

const boombox = { speaker: null as Speaker | null, nextTime: 0, position: 0 }

export function updateBoombox({ nearness, side }: BoomboxSound): void {
  const bus = getBus()

  if (!bus) {
    return
  }

  const now = bus.context.currentTime

  if (nearness <= 0) {
    switchOff(now)

    return
  }

  if (!boombox.speaker) {
    boombox.speaker = createSpeaker(bus.context, bus.master)
    boombox.nextTime = now + 0.05
  }

  const { input, tone, level, panner } = boombox.speaker
  const share = nearness ** 1.6

  level.gain.setTargetAtTime(
    VOLUME.far * Math.min(1, nearness * 8) + (VOLUME.near - VOLUME.far) * share,
    now,
    FADE,
  )

  tone.frequency.setTargetAtTime(TONE.far + (TONE.near - TONE.far) * share, now, FADE)
  panner.pan.setTargetAtTime(side * MAX_PAN, now, FADE)

  while (boombox.nextTime < now + LOOK_AHEAD) {
    playPartyStep(boombox.nextTime, boombox.position, input)
    boombox.nextTime += PARTY_STEP
    boombox.position++
  }
}

function createSpeaker(context: AudioContext, output: AudioNode): Speaker {
  const input = context.createGain()
  const small = context.createBiquadFilter()
  const tone = context.createBiquadFilter()
  const level = context.createGain()
  const panner = context.createStereoPanner()

  small.type = 'highpass'
  small.frequency.value = LOWEST
  tone.type = 'lowpass'
  tone.frequency.value = TONE.far
  level.gain.value = 0
  input.connect(small).connect(tone).connect(level).connect(panner)
  panner.connect(createHall(context, output))

  return { input, tone, level, panner }
}

function switchOff(now: number): void {
  const { speaker } = boombox

  if (!speaker) {
    return
  }

  boombox.speaker = null
  speaker.level.gain.setTargetAtTime(0, now, FADE / 3)
  window.setTimeout(() => speaker.input.disconnect(), FADE * 4000)
}
