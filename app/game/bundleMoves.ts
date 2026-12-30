export type BundleMoveName = 'hook' | 'topple' | 'spit'

export interface BundleMove {
  name: BundleMoveName
  time: number
  rounds: number
}

const FRAME_TIMES: Record<BundleMoveName | 'fall', number[]> = {
  hook: [0.12, 0.13, 0.11, 0.11, 0.11, 0.06, 0.06, 0.38, 0.16],
  topple: [0.16, 0.14, 0.17, 0.42, 0.09, 0.08, 0.07, 0.26, 0.9, 0.15, 0.14, 0.15],
  spit: [0.16, 0.2, 0.36, 0.11, 0.11, 0.11, 0.42],
  fall: [0.26, 0.24, 0.08, 0.08, 0.08, 0.08, 0.08, 0.09, 0.4],
}

type Timed = keyof typeof FRAME_TIMES

export const LIE = { from: 6, to: 8 }
const TELL_ENDS: Record<BundleMoveName, number> = { hook: 4, topple: 4, spit: 3 }

export const startOf = (name: Timed, frame: number) =>
  FRAME_TIMES[name].slice(0, frame).reduce((sum, time) => sum + time, 0)

export const lengthOf = (name: Timed) => startOf(name, FRAME_TIMES[name].length)

export function frameAt(name: Timed, time: number): number {
  const index = FRAME_TIMES[name].findIndex((_, frame) => time < startOf(name, frame + 1))

  return index < 0 ? FRAME_TIMES[name].length - 1 : index
}

export const isTelling = ({ name, time }: BundleMove) => frameAt(name, time) < TELL_ENDS[name]
