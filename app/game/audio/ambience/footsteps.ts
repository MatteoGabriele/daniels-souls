import { kick, noise, playNow, tone } from '#engine/audio'
import type { Area } from '../../level'
import { isAmbiencePlaying } from './ambience'

type Surface = 'stone' | 'carpet' | 'metal' | 'rock'

const FOOTSTEPS: Record<Surface, (time: number) => void> = {
  stone: (time) => {
    kick(time, undefined, 0.16)
    noise(time, 0.035, 0.07, true)
  },

  carpet: (time) => {
    kick(time, undefined, 0.17)
    noise(time, 0.03, 0.025, true)
  },

  metal: (time) => {
    kick(time, undefined, 0.13)
    tone('triangle', 640, 540, time, 0.06, 0.06)
    noise(time, 0.02, 0.05)
  },

  rock: (time) => {
    kick(time, undefined, 0.2)
    noise(time, 0.06, 0.1, true)
  },
}

const SURFACES: Partial<Record<Area, Surface>> = {
  office: 'carpet',
  servers: 'metal',
  dataCenter: 'metal',
  forge: 'rock',
  peaks: 'rock',
  quench: 'rock',
}

export function playFootstep(area: Area): void {
  if (isAmbiencePlaying()) {
    playNow(FOOTSTEPS[SURFACES[area] ?? 'stone'])
  }
}
