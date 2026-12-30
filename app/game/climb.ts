import { sounds } from './audio/sounds'
import { centerCamera } from './camera'
import { hallLadder, hatchLadder, loftHatch, shaftLadder, type Point } from './level'
import type { World } from './world'

type Stage = 'wait' | 'leave' | 'dark' | 'arrive' | 'exit'

export interface Ladder {
  top: Point
  bottom: Point
  ceiling: number
  exitSide: 1 | -1
  isOpen: (world: World) => boolean
  isOpenBelow: (world: World) => boolean
}

export interface Climb {
  ladder: Ladder
  down: boolean
  stage: Stage
  time: number
  wait: number
  onLadder: boolean
}

const CLIMB_SPEED = 70
const WALK_SPEED = 60
const RUNG = 6
const DARK_TIME = 0.3
const LIGHT_TIME = 0.5
const HATCH_DEPTH = 24
const SHAFT_TOP = 4
const EXIT_STEP = 15
const HALL_CEILING = 46
const REACH = 10

const nearLadder = (world: World, ladder: Point) => {
  const player = world.player

  return (
    player.onGround && Math.abs(player.x - ladder.x) < REACH && Math.abs(player.y - ladder.y) < 2
  )
}

export const isClimbing = (world: World) => world.climb !== null

export const TRAPDOOR_LADDER: Ladder = {
  top: hatchLadder,
  bottom: shaftLadder,
  ceiling: 0,
  exitSide: -1,
  isOpen: ({ save }) => save.trapdoorOpen,
  isOpenBelow: () => true,
}

const isLoftOpen = (world: World) => world.save.ladderDown && !world.hud.bossVisible

const LOFT_LADDER: Ladder = {
  top: loftHatch,
  bottom: hallLadder,
  ceiling: HALL_CEILING,
  exitSide: 1,
  isOpen: isLoftOpen,
  isOpenBelow: isLoftOpen,
}

const LADDERS = [TRAPDOOR_LADDER, LOFT_LADDER]

export function nearbyLadder(world: World): { ladder: Ladder; down: boolean; foot: Point } | null {
  for (const ladder of LADDERS) {
    if (ladder.isOpen(world) && nearLadder(world, ladder.top)) {
      return { ladder, down: true, foot: ladder.top }
    }

    if (ladder.isOpenBelow(world) && nearLadder(world, ladder.bottom)) {
      return { ladder, down: false, foot: ladder.bottom }
    }
  }

  return null
}

export function climbNearbyLadder(world: World): void {
  const near = nearbyLadder(world)

  if (near) {
    startClimb(world, near.ladder, near.down)
  }
}

export function startClimb(world: World, ladder: Ladder, down: boolean, wait = 0): void {
  const player = world.player

  if (world.climb || player.healTime > 0) {
    return
  }

  world.climb = { ladder, down, stage: 'wait', time: 0, wait, onLadder: false }
  player.vx = 0
  player.vy = 0
  player.attack = null
  player.dashTime = 0
  player.trail = []
  world.hud.prompt = ''
}

export function updateClimb(world: World, dt: number): void {
  const climb = world.climb

  if (climb?.stage !== 'dark') {
    world.fade = Math.max(0, world.fade - dt / LIGHT_TIME)
  }

  if (!climb) {
    return
  }

  climb.time += dt

  if (climb.stage === 'wait' && climb.time >= climb.wait) {
    climb.stage = 'leave'
  }

  if (climb.stage === 'leave') {
    leave(world, climb, dt)
  } else if (climb.stage === 'dark') {
    darken(world, climb)
  } else if (climb.stage === 'arrive') {
    arrive(world, climb, dt)
  } else if (climb.stage === 'exit') {
    exit(world, climb.ladder, dt)
  }
}

function leave(world: World, climb: Climb, dt: number): void {
  const { top, bottom, ceiling } = climb.ladder

  if (!climb.onLadder) {
    const start = climb.down ? top : bottom

    if (walkTo(world, start.x, dt)) {
      climb.onLadder = true
    }

    return
  }

  const target = climb.down ? top.y + HATCH_DEPTH : ceiling

  if (!climbTo(world, target, dt)) {
    return
  }

  climb.stage = 'dark'
  climb.time = 0
}

function darken(world: World, climb: Climb): void {
  world.fade = Math.min(1, climb.time / DARK_TIME)

  if (climb.time < DARK_TIME) {
    return
  }

  const { ladder, down } = climb

  if (!down && ladder === TRAPDOOR_LADDER) {
    pushLidOpen(world)
  }

  const player = world.player

  const landing = down ? ladder.bottom : ladder.top

  player.x = landing.x
  player.y = down ? ladder.ceiling + SHAFT_TOP : ladder.top.y + HATCH_DEPTH
  centerCamera(world)
  climb.stage = 'arrive'
  climb.time = 0
}

function pushLidOpen(world: World): void {
  if (world.save.trapdoorOpen) {
    return
  }

  world.save.trapdoorOpen = true
  sounds.hatch()
}

function arrive(world: World, climb: Climb, dt: number): void {
  const goal = climb.down ? climb.ladder.bottom : climb.ladder.top

  if (!climbTo(world, goal.y, dt)) {
    return
  }

  climb.onLadder = false

  if (climb.down) {
    finish(world, 1)
  } else {
    climb.stage = 'exit'
  }
}

function exit(world: World, { top, exitSide }: Ladder, dt: number): void {
  if (walkTo(world, top.x + exitSide * EXIT_STEP, dt)) {
    finish(world, exitSide)
  }
}

function walkTo(world: World, x: number, dt: number): boolean {
  const player = world.player
  const distance = x - player.x

  player.onGround = true

  if (Math.abs(distance) < 0.5) {
    player.x = x
    player.vx = 0

    return true
  }

  player.facing = Math.sign(distance)
  player.vx = player.facing * WALK_SPEED
  player.x += Math.sign(distance) * Math.min(Math.abs(distance), WALK_SPEED * dt)
  player.walkTime += dt

  return false
}

function climbTo(world: World, y: number, dt: number): boolean {
  const player = world.player
  const before = Math.floor(player.y / RUNG)
  const distance = y - player.y

  player.onGround = false
  player.vx = 0
  player.y += Math.sign(distance) * Math.min(Math.abs(distance), CLIMB_SPEED * dt)

  if (Math.floor(player.y / RUNG) !== before) {
    sounds.rung()
  }

  return player.y === y
}

function finish(world: World, facing: number): void {
  const player = world.player

  world.climb = null
  player.facing = facing
  player.vx = 0
  player.vy = 0
  player.onGround = true
  player.wasOnGround = true
}
