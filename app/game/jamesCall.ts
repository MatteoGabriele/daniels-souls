import { sounds } from './audio/sounds'
import type { Line } from './monologue'
import type { World } from './world'

export interface JamesCall {
  lines: Line[]
  page: number
  shown: number
  wait: number
}

const CHAR_TIME = 0.045
const READ_TIME = 1.8
const START_DELAY = 0.8

export const createCall = (lines: Line[]): JamesCall => ({ lines, page: 0, shown: 0, wait: START_DELAY })

export const isCallTyping = ({ lines, page, shown }: JamesCall) => shown < (lines[page]?.text.length ?? 0)

const isBeforeFirstWord = ({ page, shown }: JamesCall) => page === 0 && shown === 0

export function endCall({ james, hud, monologue }: World): void {
  if (!james.call) return
  james.call = null
  if (!monologue) Object.assign(hud.dialogue, { visible: false, isPassive: false })
}

export function updateCall(world: World, dt: number): void {
  const { james: { call }, hud } = world
  if (!call) return
  if (world.monologue) {
    endCall(world)
    return
  }
  if ((call.wait -= dt) <= 0) step(call)
  if (isBeforeFirstWord(call)) return
  const line = call.lines[call.page]
  if (!line) endCall(world)
  else Object.assign(hud.dialogue, { visible: true, isAside: true, isPassive: true, shown: call.shown, ...line })
}

function step(call: JamesCall): void {
  if (!isCallTyping(call)) {
    call.page++
    call.shown = 0
    return
  }
  call.shown++
  if (call.shown % 2) sounds.typeKey()
  call.wait = isCallTyping(call) ? CHAR_TIME : READ_TIME
}
