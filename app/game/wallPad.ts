import { sounds } from './audio/sounds'
import { isPadBare } from './bookcase'
import { stopDaniel } from './matteoSneak'
import { wallPad } from './level'
import { showToast, type World } from './world'

export type PadStatus = 'typing' | 'wrong' | 'right'

export interface PadUse {
  typed: string
  status: PadStatus
  time: number
}

const CODE = '7878'
const NUXT = '6898'
const REACH = 9
const STAND_AWAY = 9
const COVER_TIME = 0.35
const WRONG_TIME = 0.7
const RIGHT_TIME = 0.8
const LADDER_AT = 1.1
const LADDER_LANDS = LADDER_AT + 0.8
const LADDER_MESSAGE = 'Somewhere, a way has opened.'

export const standSpot = wallPad.x + STAND_AWAY

export const isNearPad = (world: World) => isPadBare(world) && isAtPad(world)

const isAtPad = ({ player, save, pad }: World) =>
  !save.ladderDown && pad === null && player.onGround && Math.abs(player.x - standSpot) < REACH && Math.abs(player.y - wallPad.floor) < 4

export const isUsingPad = (world: World) => world.pad !== null

export const isPadOpen = ({ pad }: World) => pad !== null && pad.time > COVER_TIME && !(pad.status === 'right' && pad.time > RIGHT_TIME)

export function openPad(world: World): void {
  stopDaniel(world)
  world.pad = { typed: '', status: 'typing', time: 0 }
  Object.assign(world.player, { x: standSpot, vx: 0, facing: -1 })
  sounds.padCover()
}

export function closePad(world: World): void {
  if (!world.pad || world.pad.status === 'right') return
  world.pad = null
  sounds.padCover()
}

export function typeDigit(world: World, digit: string): void {
  const { pad } = world
  if (!pad || pad.status !== 'typing' || !isPadOpen(world)) return
  pad.typed += digit
  sounds.padKey(Number(digit))
  if (pad.typed.length === CODE.length) checkCode(world, pad)
}

export function eraseDigit({ pad }: World): void {
  if (!pad || pad.status !== 'typing' || pad.typed === '') return
  pad.typed = pad.typed.slice(0, -1)
  sounds.menuMove()
}

function checkCode(world: World, pad: PadUse): void {
  pad.time = COVER_TIME
  if (pad.typed !== CODE) {
    if (pad.typed === NUXT) showToast(world, 'NUXT. Nice try, Daniel.')
    pad.status = 'wrong'
    sounds.padWrong()
    return
  }
  pad.status = 'right'
  world.save.ladderDown = true
  sounds.padRight()
}

export function updatePad(world: World, dt: number): void {
  const { pad } = world
  if (!pad) return
  const before = pad.time
  pad.time += dt
  if (pad.status === 'wrong' && pad.time > COVER_TIME + WRONG_TIME) Object.assign(pad, { typed: '', status: 'typing' })
  if (pad.status === 'right') openHiddenWay(world, before, pad.time)
}

function openHiddenWay(world: World, before: number, time: number): void {
  const { speedrun } = world.save
  if (!speedrun && before < LADDER_AT && time >= LADDER_AT) sounds.farLadder()
  if (!speedrun && time < LADDER_LANDS) return
  world.pad = null
  showToast(world, LADDER_MESSAGE)
}
