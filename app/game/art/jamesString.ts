import { DEN } from './jamesLayout'
import { hangString } from './stringLights'

const HOOK_OFFSETS = [48, 92, 136, 162]
const HOOKS = HOOK_OFFSETS.map((x) => ({ x: DEN.left + x, y: DEN.ceiling + 4 }))
const SAG = 9

export const JAMES_STRING = hangString(HOOKS, SAG)
