import type { Area } from '../level'

const DEEP_FLOORS: Area[] = ['service']
const BOX_DEPTH = 8

export const boxDepthIn = (area: Area): number => (DEEP_FLOORS.includes(area) ? BOX_DEPTH : 0)
