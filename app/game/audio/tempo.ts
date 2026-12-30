import { stepLength } from '#engine/audio'

const BEATS_PER_MINUTE = 102

export const STEP = stepLength(BEATS_PER_MINUTE)
export const BEAT = STEP * 4
