import { clamp } from '#engine/math'
import { sounds } from './audio/sounds'
import { hurtPlayer } from './combat'
import { ROAM } from './crabThrow'
import { setState } from './enemies'
import type { Enemy } from './entities'
import { startNap } from './crabNap'
import { groundImpact, type Impact } from './impact'
import type { World } from './world'

export interface Sprint {
  run: number
  runs: number
  targetX: number
}

export const SPRINT_SPEED = 500

const WINDUP = { first: 0.55, again: 0.3 }
const OVERRUN = 85
const LONGEST = 1.2
const BODY = { half: 26, height: 30 }
const DUST_RATE = 70
const DUST = ['#8a7a86', '#a8989e', '#d8c8cc']
const WALL_HIT: Impact = { radius: 6, chunks: 10, dust: 14, fallingRocks: 0, shake: 7 }

export function startSprint(enemy: Enemy, runs: number): void {
  enemy.sprint = { run: 1, runs, targetX: enemy.x }
  setState(enemy, 'sprintWindup', WINDUP.first, sounds.crabRev)
}

export function revUp(world: World, enemy: Enemy, dt: number): void {
  enemy.vx = 0
  enemy.facing = Math.sign(world.player.x - enemy.x) || enemy.facing
  kickDust(world, enemy, dt)

  if (enemy.timer > 0 || !enemy.sprint) {
    return
  }

  enemy.struckPlayer = false

  enemy.sprint.targetX = clamp(world.player.x + enemy.facing * OVERRUN, ROAM.left, ROAM.right)

  setState(enemy, 'sprint', LONGEST, sounds.crabDash)
}

export function runSprint(world: World, enemy: Enemy, dt: number): void {
  const { sprint, facing } = enemy

  if (!sprint) {
    return
  }

  enemy.vx = facing * SPRINT_SPEED
  kickDust(world, enemy, dt)
  hitDaniel(world, enemy)

  const hasArrived = (sprint.targetX - enemy.x) * facing <= SPRINT_SPEED * dt

  if (!hasArrived && enemy.timer > 0) {
    return
  }

  enemy.vx = 0

  if (sprint.targetX === ROAM.left || sprint.targetX === ROAM.right) {
    groundImpact(world, enemy.x, enemy.y, WALL_HIT)
  }

  if (sprint.run < sprint.runs) {
    sprint.run++
    setState(enemy, 'sprintWindup', WINDUP.again, sounds.crabRev)

    return
  }

  enemy.sprint = undefined
  startNap(enemy)
}

function hitDaniel(world: World, enemy: Enemy): void {
  const { player } = world

  if (
    enemy.struckPlayer ||
    Math.abs(player.x - enemy.x) > BODY.half ||
    player.y < enemy.y - BODY.height
  ) {
    return
  }

  enemy.struckPlayer = true
  hurtPlayer(world, enemy.x)
}

function kickDust(world: World, { x, y, facing }: Enemy, dt: number): void {
  if (Math.random() > DUST_RATE * dt) {
    return
  }

  world.particles.push({
    x: x - facing * (20 + Math.random() * 30),
    y: y - 1,
    vx: -facing * (40 + Math.random() * 70),
    vy: -15 - Math.random() * 45,
    life: 0.3 + Math.random() * 0.4,
    color: DUST[Math.floor(Math.random() * DUST.length)] ?? '#8a7a86',
    gravity: 60,
    floor: 'ground',
    size: 1 + Math.floor(Math.random() * 2),
  })
}
