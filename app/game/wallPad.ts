import { hasArrived, STAND_STILL, walkTowards } from './approach'
import { sounds } from './audio/sounds'
import { isPadBare } from './bookcase'
import type { HeldActions } from './input'
import { stopDaniel } from './matteoSneak'
import { wallPad } from './level'
import { showToast, type World } from './world'

export type PadStatus = 'typing' | 'wrong' | 'right' | 'leaving'

export interface PadUse {
  typed: string
  message: string
  status: PadStatus
  time: number
}

const CODE = '7878'
const NUXT = '6898'
const REACH = 18
const STAND_AWAY = 9
const COVER_TIME = 0.35
const WRONG_TIME = 0.7
const JOKE_TIME = 2.2
const LADDER_AT = 0.7
const LADDER_LANDS = LADDER_AT + 0.8
const WELCOME = 'Welcome back, Ema'
const NUXT_JOKE = 'NUXT. Nice try, Daniel.'
const LADDER_MESSAGE = 'Somewhere, a hidden path has opened.'

const standSpot = wallPad.x + STAND_AWAY

export const isNearPad = (world: World) => isPadBare(world) && isAtPad(world)

const isAtPad = ({ player, save, pad }: World) => {
  return (
    !save.ladderDown &&
    pad === null &&
    player.onGround &&
    Math.abs(player.x - standSpot) < REACH &&
    Math.abs(player.y - wallPad.floor) < 4
  )
}

export const isUsingPad = (world: World) => world.pad !== null

export const isPadOpen = ({ pad }: World) =>
  pad !== null && pad.time > COVER_TIME && pad.status !== 'leaving'

export function openPad(world: World): void {
  stopDaniel(world)
  world.pad = { typed: '', message: '', status: 'typing', time: 0 }
}

const isWalkingToPad = ({ player }: World, pad: PadUse) =>
  pad.time === 0 && !hasArrived(player, standSpot)

export function padInput(world: World): HeldActions {
  if (world.pad && isWalkingToPad(world, world.pad)) {
    return walkTowards(world.player, standSpot)
  }

  return STAND_STILL
}

function reachPad({ player }: World): void {
  Object.assign(player, { vx: 0, facing: -1 })
  sounds.padCover()
}

export function closePad(world: World): void {
  const { pad } = world

  if (!pad || !isPadOpen(world)) {
    return
  }

  sounds.padCover()

  if (pad.status === 'right') {
    Object.assign(pad, { status: 'leaving', time: COVER_TIME })
  } else {
    world.pad = null
  }
}

export function typeDigit(world: World, digit: string): void {
  const { pad } = world

  if (!pad || pad.status !== 'typing' || !isPadOpen(world)) {
    return
  }

  pad.typed += digit
  sounds.padKey(Number(digit))

  if (pad.typed.length === CODE.length) {
    checkCode(world, pad)
  }
}

export function eraseDigit({ pad }: World): void {
  if (!pad || pad.status !== 'typing' || pad.typed === '') {
    return
  }

  pad.typed = pad.typed.slice(0, -1)
  sounds.menuMove()
}

function checkCode(world: World, pad: PadUse): void {
  pad.time = COVER_TIME

  if (pad.typed !== CODE) {
    if (pad.typed === NUXT) {
      pad.message = NUXT_JOKE
    }

    pad.status = 'wrong'
    sounds.padWrong()

    return
  }

  pad.status = 'right'
  pad.message = WELCOME
  world.save.ladderDown = true
  sounds.padRight()
}

export function updatePad(world: World, dt: number): void {
  const { pad } = world

  if (!pad || isWalkingToPad(world, pad)) {
    return
  }

  if (pad.time === 0) {
    reachPad(world)
  }

  const before = pad.time

  pad.time += dt

  const messageTime = pad.message ? JOKE_TIME : WRONG_TIME

  if (pad.status === 'wrong' && pad.time > COVER_TIME + messageTime) {
    Object.assign(pad, { typed: '', message: '', status: 'typing' })
  }

  if (pad.status === 'leaving') {
    openHiddenWay(world, before, pad.time)
  }
}

function openHiddenWay(world: World, before: number, time: number): void {
  const { speedrun } = world.save

  if (!speedrun && before < LADDER_AT && time >= LADDER_AT) {
    sounds.farLadder()
  }

  if (!speedrun && time < LADDER_LANDS) {
    return
  }

  world.pad = null
  showToast(world, LADDER_MESSAGE)
}
