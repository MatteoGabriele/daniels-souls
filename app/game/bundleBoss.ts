import { clamp } from '#engine/math'
import { sounds } from './audio/sounds'
import { spitPaper } from './bundlePaper'
import { lengthOf, startOf, type BundleMove, type BundleMoveName } from './bundleMoves'
import { hurtPlayer } from './combat'
import { TILE } from './constants'
import { enemyPace } from './difficulty'
import type { Enemy } from './entities'
import { setState } from './enemies'
import { groundImpact, type Impact } from './impact'
import { PIT } from './level'
import { stepBody } from './physics'
import type { World } from './world'

const ORDER: BundleMoveName[] = ['hook', 'spit', 'hook', 'topple']
const RANGE: Record<BundleMoveName, number> = { hook: 108, topple: 92, spit: Infinity }
const WALK = { speed: 23, near: 34 }
const TURN_ROOM = 14
const SPEECH_TIME = 2.8
const ANGRY = { pace: 1.25, walk: 1.5 }
const PAUSE = { first: 0.5, least: 0.7, spread: 0.6 }
const CHASE_LIMIT = 2.4
const WALL_ROOM = 66
const ROAM = { left: (PIT.left + 1) * TILE + WALL_ROOM, right: PIT.right * TILE - WALL_ROOM }
const GLOVE = { from: 24, to: 116, top: 34, bottom: 13, hitTime: 0.24 }
const HUG = 30
const CRASH = { from: -20, to: 112, top: 66, damage: 2 }
const CRASH_IMPACT: Impact = { radius: 13, chunks: 26, dust: 24, fallingRocks: 0, shake: 10 }

const isAngry = ({ health, maxHealth }: Enemy) => health < maxHealth / 2

export function updateBundleBoss(world: World, enemy: Enemy, dt: number): void {
  const rage = isAngry(enemy) ? ANGRY.pace : 1
  const pace = enemyPace(world.save.cycle) * rage

  enemy.vx = 0

  if (enemy.state === 'drop' && enemy.timer <= 0) {
    speak(world, enemy)
  } else if (enemy.state === 'speak' && enemy.timer <= 0) {
    rest(enemy, PAUSE.first)
  } else if (enemy.state === 'walk') {
    walk(world, enemy, pace)
  } else if (enemy.state === 'act' && enemy.bundle) {
    act(world, enemy, enemy.bundle, dt * pace)
  }

  stepBody(enemy, dt, world.blocked)
  enemy.spin += Math.abs(enemy.vx) * dt
  enemy.x = clamp(enemy.x, ROAM.left, ROAM.right)
}

function speak(world: World, enemy: Enemy): void {
  enemy.facing = Math.sign(world.player.x - enemy.x) || enemy.facing
  world.timers.bossBubble = SPEECH_TIME

  const speechTime = world.save.speedrun ? 0 : SPEECH_TIME

  setState(enemy, 'speak', speechTime)
}

function rest(enemy: Enemy, cooldown: number): void {
  Object.assign(enemy, { state: 'walk', bundle: undefined, cooldown })
}

function walk(world: World, enemy: Enemy, pace: number): void {
  const dx = world.player.x - enemy.x
  const gap = Math.abs(dx)

  if (gap > TURN_ROOM) {
    enemy.facing = Math.sign(dx)
  }

  if (gap > WALK.near) {
    const hurry = isAngry(enemy) ? ANGRY.walk : 1

    enemy.vx = enemy.facing * WALK.speed * hurry * pace
  }

  if (enemy.cooldown > 0) {
    return
  }

  if (gap < HUG) {
    start(enemy, 'topple')

    return
  }

  const next = ORDER[(enemy.moves ?? 0) % ORDER.length] ?? 'hook'

  if (gap < RANGE[next]) {
    start(enemy, next)
  } else if (enemy.cooldown < -CHASE_LIMIT) {
    start(enemy, 'spit')
  }
}

function start(enemy: Enemy, name: BundleMoveName): void {
  enemy.moves = (enemy.moves ?? 0) + 1

  const isDoubleHook = name === 'hook' && isAngry(enemy)
  const rounds = isDoubleHook ? 2 : 1

  enemy.bundle = { name, time: 0, rounds }
  enemy.state = 'act'
  enemy.struckPlayer = false

  if (name === 'topple') {
    sounds.pileCreak()
  }
}

function act(world: World, enemy: Enemy, move: BundleMove, dt: number): void {
  const before = move.time

  move.time += dt

  const reaches = (frame: number) => {
    const at = startOf(move.name, frame)

    return before < at && move.time >= at
  }

  const spitFrames = [3, 4, 5]
  const isSpitting = spitFrames.some(reaches)

  if (move.name === 'hook') {
    throwHook(world, enemy, move, reaches)
  } else if (move.name === 'topple') {
    topple(world, enemy, reaches)
  } else if (isSpitting) {
    const pageCount = isAngry(enemy) ? 3 : 2

    spitPaper(world, enemy, pageCount)
  }

  if (move.time < lengthOf(move.name)) {
    return
  }

  if (move.rounds > 1) {
    again(world, enemy, move)
  } else {
    rest(enemy, PAUSE.least + Math.random() * PAUSE.spread)
  }
}

function again(world: World, enemy: Enemy, move: BundleMove): void {
  enemy.facing = Math.sign(world.player.x - enemy.x) || enemy.facing
  enemy.struckPlayer = false
  Object.assign(move, { time: 0, rounds: move.rounds - 1 })
}

function throwHook(
  world: World,
  enemy: Enemy,
  move: BundleMove,
  reaches: (frame: number) => boolean,
): void {
  const reachedLoops = [1, 2, 3]

  const completesLoop = reachedLoops.some(reaches)

  if (completesLoop) {
    sounds.boxHit()
  }

  if (reaches(4)) {
    sounds.hookSpring()
  }

  const age = move.time - startOf('hook', 5)

  if (enemy.struckPlayer || age < 0 || age > GLOVE.hitTime) {
    return
  }

  const { player } = world
  const ahead = (player.x - enemy.x) * enemy.facing

  const isInWay =
    player.y > enemy.y - GLOVE.top && player.y - player.height < enemy.y - GLOVE.bottom

  if (ahead < GLOVE.from || ahead > GLOVE.to || !isInWay) {
    return
  }

  enemy.struckPlayer = true
  hurtPlayer(world, enemy.x)
}

function topple(world: World, enemy: Enemy, reaches: (frame: number) => boolean): void {
  if (!reaches(6)) {
    return
  }

  const { player } = world
  const middle = enemy.x + (enemy.facing * CRASH.to) / 2

  groundImpact(world, middle, enemy.y, CRASH_IMPACT)
  sounds.pileCrash()

  const ahead = (player.x - enemy.x) * enemy.facing

  if (ahead > CRASH.from && ahead < CRASH.to && player.y > enemy.y - CRASH.top) {
    hurtPlayer(world, enemy.x, CRASH.damage)
  }
}
