import { DEN } from './jamesLayout'
import { hangString } from './stringLights'

const HOOKS = [-30, 6, 48, 92, 136, 162].map((x) => ({ x: DEN.left + x, y: DEN.ceiling + 4 }))
const SAG = 9

export const JAMES_STRING = hangString(HOOKS, SAG)
