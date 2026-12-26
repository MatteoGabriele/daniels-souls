import { sounds } from './audio/sounds'
import type { Attack } from './entities'
import { ladderLatch, officeLadder } from './level'
import { overlaps, type Box } from './physics'
import type { SaveState } from './state'
import { burst, type World } from './world'

export interface DropLadder {
  hits: number
  struck: Attack | null
  joltAt: number
  timeLeft: number
  drop: number
}

export const LATCH_HITS = 3
const HOLD_TIME = 3.5
const DROP_TIME = 0.55
const RUST = '#c8622e'
const DUST = '#8a8e9a'
const latchBox: Box = { left: ladderLatch.x - 5, top: ladderLatch.y - 12, right: ladderLatch.x + 5, bottom: ladderLatch.y + 3 }

export const createDropLadder = ({ ladderDown }: SaveState): DropLadder => ({ hits: 0, struck: null, joltAt: -Infinity, timeLeft: 0, drop: Number(ladderDown) })

export const isLadderDown = ({ dropLadder }: World) => dropLadder.drop >= 1

export function strikeLatch(world: World, attack: Attack, hitbox: Box): void {
  const { dropLadder, save } = world
  if (save.ladderDown || dropLadder.struck === attack || !overlaps(hitbox, latchBox)) return
  if (dropLadder.hits === 0) dropLadder.timeLeft = HOLD_TIME
  dropLadder.struck = attack
  dropLadder.hits++
  dropLadder.joltAt = world.clock
  world.shake = Math.max(world.shake, 1)
  burst(world, ladderLatch.x, ladderLatch.y - 4, RUST, 5, 50, 220)
  sounds.ventHit()
  if (dropLadder.hits < LATCH_HITS) return
  save.ladderDown = true
  sounds.ladderDrop()
}

export function updateDropLadder(world: World, dt: number): void {
  const { dropLadder, save } = world
  if (save.ladderDown) {
    fall(world, dt)
    return
  }
  if (dropLadder.hits === 0 || (dropLadder.timeLeft -= dt) > 0) return
  dropLadder.hits = 0
  sounds.latchSlip()
}

function fall(world: World, dt: number): void {
  const { dropLadder } = world
  if (dropLadder.drop >= 1) return
  dropLadder.drop = Math.min(1, dropLadder.drop + dt / DROP_TIME)
  if (dropLadder.drop < 1) return
  world.shake = Math.max(world.shake, 4)
  burst(world, officeLadder.x, officeLadder.y - 2, DUST, 14, 70, 160)
}
