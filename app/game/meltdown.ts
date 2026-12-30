import { sounds } from './audio/sounds'
import { isAwake } from './agent'
import { damageEnemy, hurtPlayer } from './combat'
import type { Enemy } from './entities'
import type { Point } from './level'
import { burst, type World } from './world'

export interface Meltdown extends Point {
  time: number
}

export const FUSE_TIME = 0.8
export const MELTDOWN_RADIUS = 30
const BLAST_DAMAGE = 3
const BLAST_COLORS = ['#fff0b0', '#ffb040', '#e8561a']

export function startMeltdown(world: World, enemy: Enemy): void {
  world.meltdowns.push({ x: enemy.x, y: enemy.y, time: 0 })
  sounds.meltdownFuse()
}

export function updateMeltdowns(world: World, dt: number): void {
  const burning: Meltdown[] = []
  const ready: Meltdown[] = []

  for (const meltdown of world.meltdowns) {
    meltdown.time += dt

    const group = meltdown.time < FUSE_TIME ? burning : ready

    group.push(meltdown)
  }

  world.meltdowns = burning

  for (const meltdown of ready) {
    explode(world, meltdown)
  }
}

const isInside = (meltdown: Meltdown, x: number, centerY: number) =>
  Math.hypot(x - meltdown.x, centerY - meltdown.y + 8) < MELTDOWN_RADIUS

function explode(world: World, meltdown: Meltdown): void {
  const { x, y } = meltdown
  const player = world.player

  world.shake = Math.max(world.shake, 5)
  sounds.meltdown()

  for (const color of BLAST_COLORS) {
    burst(world, x, y - 8, color, 14, 130, 260)
  }

  if (isInside(meltdown, player.x, player.y - 9)) {
    hurtPlayer(world, x)
  }

  for (const enemy of world.enemies) {
    if (enemy.dead || !isAwake(enemy) || !isInside(meltdown, enemy.x, enemy.y - enemy.height / 2)) {
      continue
    }

    damageEnemy(world, enemy, BLAST_DAMAGE, Math.sign(enemy.x - x) || 1, 140)
  }
}
