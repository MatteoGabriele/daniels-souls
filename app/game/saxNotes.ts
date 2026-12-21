import { sounds } from './audio/sounds'
import { hurtPlayer } from './combat'
import { TILE, WORLD_HEIGHT } from './constants'
import type { Enemy } from './entities'
import { isFloor } from './physics'
import type { World } from './world'

const NOTE_GRAVITY = 260
const FLIGHT_TIME = 0.9
const MAX_AGE = 3

export function fireNotes(world: World, enemy: Enemy, count: number): void {
  const bellX = enemy.x - enemy.facing * 12
  const bellY = enemy.y - 26
  const spread = (count - 1) / 2
  for (let i = 0; i < count; i++) {
    const targetX = world.player.x + (i - spread) * 26
    world.notes.push({ x: bellX, y: bellY, vx: (targetX - bellX) / FLIGHT_TIME, vy: -190 - Math.abs(i - spread) * 20, time: 0 })
  }
  sounds.saxBlast()
}

export function updateNotes(world: World, dt: number): void {
  const player = world.player
  world.notes = world.notes.filter((note) => {
    note.time += dt
    note.vy += NOTE_GRAVITY * dt
    note.x += note.vx * dt
    note.y += note.vy * dt
    if (Math.abs(note.x - player.x) < 6 && note.y > player.y - 20 && note.y < player.y + 2) {
      hurtPlayer(world, note.x)
      return false
    }
    const landed = note.vy > 0 && isFloor(Math.floor(note.x / TILE), Math.floor(note.y / TILE), world.gatesClosed)
    return !landed && note.time < MAX_AGE && note.y < WORLD_HEIGHT
  })
}
