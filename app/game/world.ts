import { TILE, VIEW_WIDTH, WORLD_WIDTH } from './constants'
import { createPaparazzo, createPlayer, WALL_HEALTH, type Enemy, type Essence, type FloatingText, type FaithBlast, type NoteShot, type Particle, type Player, type Shockwave, type Smoke, type Wall } from './entities'
import type { Horde } from './horde'
import type { HudState } from './hud'
import { isBarrier } from './barriers'
import { crackedWalls, floorY, jukeboxes, paparazzoSpawns, voiceCaches } from './level'
import type { Blocked } from './physics'
import { maxHealth, type SaveState } from './state'

export interface World {
  save: SaveState
  hud: HudState
  player: Player
  enemies: Enemy[]
  smokes: Smoke[]
  essences: Essence[]
  particles: Particle[]
  waves: Shockwave[]
  floaters: FloatingText[]
  notes: NoteShot[]
  blast: FaithBlast | null
  horde: Horde | null
  walls: Wall[]
  vipOpenedAt: number | null
  gatesClosed: boolean
  blocked: Blocked
  beat: number
  cameraX: number
  shake: number
  freeze: number
  clock: number
  timers: { toast: number; bubble: number; bossBubble: number; bouncerBubble: number }
}

export function createWorld(save: SaveState, hud: HudState): World {
  const world: World = {
    save, hud, player: createPlayer({ x: 0, y: 0 }, maxHealth(save)), enemies: [], smokes: [], essences: [],
    particles: [], waves: [], floaters: [], notes: [], blast: null, horde: null, walls: [], vipOpenedAt: null, gatesClosed: false, blocked: () => false, beat: 0, cameraX: 0, shake: 0, freeze: 0,
    clock: 0, timers: { toast: 0, bubble: 0, bossBubble: 0, bouncerBubble: 0 },
  }
  world.blocked = (col, row) => isBarrier(world, col, row)
  resetLevel(world)
  return world
}

export function resetLevel(world: World): void {
  const spot = jukeboxes[world.save.checkpoint] ?? jukeboxes[0] ?? { x: 24, y: 160 }
  world.player = createPlayer({ x: spot.x + 16, y: spot.y }, maxHealth(world.save))
  world.enemies = paparazzoSpawns.map(createPaparazzo)
  world.essences = createCacheEssences(world.save)
  world.walls = crackedWalls.filter((col) => !world.save.brokenWalls.includes(col)).map((col) => ({ col, health: WALL_HEALTH, hitAt: -1 }))
  world.vipOpenedAt = null
  world.smokes = []
  world.particles = []
  world.waves = []
  world.notes = []
  world.blast = null
  world.horde = null
  world.gatesClosed = false
  world.cameraX = Math.max(0, Math.min(WORLD_WIDTH - VIEW_WIDTH, world.player.x - 140))
  world.hud.bossVisible = false
  world.hud.bossBubble.visible = false
  world.hud.bouncerBubble.visible = false
}

function createCacheEssences(save: SaveState): Essence[] {
  return voiceCaches.flatMap((cache) =>
    Array.from({ length: cache.count }, (_, i) => ({
      x: cache.col * TILE + 4 + i * 8,
      y: floorY(cache.col),
      vy: 0,
      onGround: true,
      age: 1,
      cacheKey: cache.id * 10 + i,
      gone: false,
    })),
  ).filter((essence) => essence.cacheKey === null || !save.foundVoice.includes(essence.cacheKey))
}

export function showToast(world: World, text: string): void {
  world.hud.toast = text
  world.hud.toastVisible = true
  world.timers.toast = 2.8
}

export function say(world: World, text: string, seconds = 1.1): void {
  world.hud.bubble.text = text
  world.hud.bubble.visible = true
  world.timers.bubble = seconds
}

export function burst(world: World, x: number, y: number, color: string, count: number, speed = 60, gravity = 0): void {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2
    const velocity = speed * (0.5 + Math.random() * 0.5)
    world.particles.push({ x, y, vx: Math.cos(angle) * velocity, vy: Math.sin(angle) * velocity - speed * 0.3, life: 0.4 + Math.random() * 0.3, color, gravity, floor: null, size: 1 })
  }
}
