import type { Space } from '#engine/audio'
import type { Area } from '../../level'
import { air, hum, type Bed } from './beds'
import { createKeyboards } from './keyboards'
import { createNeonBuzz } from './neonBuzz'
import {
  batteryChirp,
  crow,
  diskChatter,
  drip,
  fanSpin,
  hammer,
  lavaBubble,
  metalTick,
  packageShuffle,
  packageStack,
  shelfCreak,
  sprinkler,
  steam,
  trainHorn,
  tubeFlicker,
  waterCooler,
  type Voice,
} from './voices'
import { createVortex } from './vortex'

export interface AmbientEvent {
  play: Voice
  first: number
  gap: readonly [min: number, max: number]
  distance: number
}

export interface Scene {
  tail: number
  damping: number
  effectsEcho: number
  beds: Bed[]
  events: AmbientEvent[]
  followView?: (space: Space) => (viewX: number) => void
}

const BELT_MOTOR = hum(43, 0.014, 'triangle', 0.2, 0.3)
const BELT_ROLLERS = air(620, 1.2, 0.018, 0.09, 0.2)

function createArchiveSources(space: Space): (viewX: number) => void {
  const sources = [createVortex(space), createNeonBuzz(space)]

  function followView(viewX: number): void {
    sources.forEach((follow) => follow(viewX))
  }

  return followView
}

const on = (
  play: Voice,
  first: number,
  gap: AmbientEvent['gap'],
  distance: number,
): AmbientEvent => ({ play, first, gap, distance })

export const SCENES: Record<Area, Scene> = {
  yard: {
    tail: 1.6,
    damping: 0.35,
    effectsEcho: 0.2,
    beds: [air(240, 0.7, 0.045), hum(47, 0.006, 'sawtooth', 0.3, 0.1)],
    events: [on(trainHorn, 9, [30, 45], 0.95), on(drip, 3, [6, 12], 0.7)],
  },
  campus: {
    tail: 1.8,
    damping: 0.35,
    effectsEcho: 0.24,
    beds: [air(260, 0.7, 0.05), air(900, 0.8, 0.016, 0.11)],
    events: [
      on(trainHorn, 5, [26, 40], 0.9),
      on(sprinkler, 1.5, [13, 20], 0.4),
      on(crow, 12, [15, 26], 0.6),
    ],
  },
  office: {
    tail: 1.3,
    damping: 0.3,
    effectsEcho: 0.29,
    beds: [air(340, 0.8, 0.04, 0.05, 0.2), hum(47, 0.012, 'sawtooth', 0.3, 0.1)],
    events: [on(tubeFlicker, 5, [8, 16], 0.5), on(waterCooler, 9, [18, 30], 0.5)],
    followView: createKeyboards,
  },
  servers: {
    tail: 3,
    damping: 0.4,
    effectsEcho: 0.47,
    beds: [
      air(520, 0.6, 0.04, 0.05, 0.2),
      air(230, 1.2, 0.05, 5.5, 0.3),
      hum(42, 0.025, 'triangle', 0.7),
    ],
    events: [
      on(fanSpin, 2, [11, 19], 0.6),
      on(diskChatter, 6, [8, 15], 0.6),
      on(batteryChirp, 9, [17, 17], 0.8),
    ],
  },
  forge: {
    tail: 3.8,
    damping: 0.3,
    effectsEcho: 0.53,
    beds: [air(130, 0.8, 0.13, 0.09, 0.4), air(420, 1, 0.018, 0.13)],
    events: [
      on(hammer, 2, [7, 13], 0.9),
      on(lavaBubble, 1, [4, 8], 0.4),
      on(steam, 6, [11, 18], 0.5),
      on(drip, 4, [3, 7], 0.8),
    ],
  },
  peaks: {
    tail: 2.6,
    damping: 0.3,
    effectsEcho: 0.24,
    beds: [air(300, 1.2, 0.07, 0.08, 0.6), air(760, 2, 0.022, 0.13, 0.7)],
    events: [
      on(crow, 7, [14, 24], 0.7),
      on(hammer, 3, [14, 24], 0.97),
      on(lavaBubble, 5, [9, 16], 0.7),
    ],
  },
  dataCenter: {
    tail: 3.6,
    damping: 0.4,
    effectsEcho: 0.47,
    beds: [
      air(480, 0.6, 0.045, 0.05, 0.2),
      air(200, 1.2, 0.055, 4.5, 0.3),
      hum(38, 0.028, 'triangle', 0.6),
    ],
    events: [
      on(diskChatter, 3, [7, 13], 0.7),
      on(fanSpin, 6, [12, 20], 0.7),
      on(batteryChirp, 11, [21, 21], 0.85),
    ],
  },
  archive: {
    tail: 3.2,
    damping: 0.3,
    effectsEcho: 0.45,
    beds: [air(200, 0.9, 0.05, 0.05, 0.3), BELT_MOTOR, BELT_ROLLERS],
    events: [
      on(packageShuffle, 2, [5, 10], 0.7),
      on(packageStack, 5, [8, 15], 0.85),
      on(shelfCreak, 8, [12, 22], 0.75),
      on(diskChatter, 6, [14, 24], 0.7),
      on(tubeFlicker, 10, [18, 30], 0.7),
    ],
    followView: createArchiveSources,
  },
  quench: {
    tail: 4.5,
    damping: 0.35,
    effectsEcho: 0.55,
    beds: [air(170, 0.9, 0.08, 0.06, 0.3), hum(40, 0.016, 'triangle', 0.6, 0.5)],
    events: [
      on(drip, 1, [2, 5], 0.85),
      on(waterCooler, 4, [9, 16], 0.7),
      on(steam, 8, [14, 22], 0.7),
    ],
  },
  duct: {
    tail: 2.2,
    damping: 0.45,
    effectsEcho: 0.55,
    beds: [air(420, 2.5, 0.07, 0.12, 0.5), air(180, 1.2, 0.05, 0.07, 0.4)],
    events: [
      on(metalTick, 1.5, [4, 8], 0.75),
      on(packageStack, 3, [7, 12], 0.98),
      on(hammer, 8, [16, 26], 0.98),
    ],
  },
  service: {
    tail: 3,
    damping: 0.35,
    effectsEcho: 0.45,
    beds: [air(220, 0.9, 0.045, 0.05, 0.3), BELT_MOTOR, BELT_ROLLERS],
    events: [
      on(packageShuffle, 2.5, [7, 13], 0.85),
      on(drip, 1.5, [3, 6], 0.7),
      on(shelfCreak, 9, [15, 26], 0.85),
      on(tubeFlicker, 6, [12, 20], 0.6),
    ],
  },
  attic: {
    tail: 1,
    damping: 0.2,
    effectsEcho: 0.2,
    beds: [air(280, 1.5, 0.045, 0.08, 0.6)],
    events: [on(crow, 6, [16, 28], 0.8)],
  },
  loft: {
    tail: 1.1,
    damping: 0.45,
    effectsEcho: 0.22,
    beds: [air(300, 0.8, 0.035, 0.05, 0.2), hum(45, 0.012, 'triangle', 0.4, 0.2)],
    events: [
      on(diskChatter, 4, [9, 16], 0.5),
      on(metalTick, 2, [6, 11], 0.6),
      on(tubeFlicker, 8, [16, 26], 0.7),
    ],
  },
  sewer: {
    tail: 3.4,
    damping: 0.3,
    effectsEcho: 0.55,
    beds: [air(210, 1.4, 0.07, 0.1, 0.5), air(760, 1.6, 0.02, 0.14, 0.4)],
    events: [
      on(drip, 0.8, [1.5, 4], 0.5),
      on(tubeFlicker, 2, [4, 9], 0.45),
      on(metalTick, 5, [9, 16], 0.75),
      on(hammer, 9, [18, 28], 0.98),
    ],
  },
  watchRoom: {
    tail: 1.4,
    damping: 0.45,
    effectsEcho: 0.28,
    beds: [air(200, 0.8, 0.03, 0.05, 0.2), hum(50, 0.012, 'sawtooth', 0.3, 0.1)],
    events: [
      on(drip, 1.5, [3.5, 7], 0.6),
      on(diskChatter, 4, [8, 15], 0.5),
      on(tubeFlicker, 7, [14, 24], 0.7),
    ],
  },
  roof: {
    tail: 1.6,
    damping: 0.35,
    effectsEcho: 0.18,
    beds: [air(320, 1, 0.06, 0.08, 0.5), air(210, 1.2, 0.03, 4.5, 0.3)],
    events: [on(trainHorn, 5, [26, 40], 0.92), on(crow, 11, [16, 28], 0.6)],
  },
}
