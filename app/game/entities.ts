import { floorY, type Point } from './level'
import type { Body } from './physics'
import { TILE } from './constants'

export interface Attack {
  combo: number
  timeLeft: number
  duration: number
  struck: Set<Enemy>
  queued: boolean
}

export interface Player extends Body {
  facing: number
  health: number
  invulnerable: number
  stunned: number
  dashTime: number
  dashCooldown: number
  airDashReady: boolean
  airJumps: number
  coyoteTime: number
  jumpBuffer: number
  tapes: number
  healTime: number
  walkTime: number
  trail: Point[]
  safeSpot: Point
  attack: Attack | null
  dead: boolean
  wasOnGround: boolean
}

export type EnemyState =
  | 'walk' | 'chase' | 'windup' | 'lunge' | 'recover' | 'hurt'
  | 'drop' | 'slamWindup' | 'hop' | 'chargeWindup' | 'charge' | 'blowWindup' | 'stunned'

export interface Enemy extends Body {
  kind: 'skeleton' | 'sax'
  facing: number
  health: number
  maxHealth: number
  state: EnemyState
  timer: number
  cooldown: number
  flash: number
  animTime: number
  struckPlayer: boolean
  dead: boolean
}

export interface Smoke extends Point {
  time: number
  voice: number
  puffs: { angle: number; radius: number; size: number }[]
}

export interface Essence extends Point {
  vy: number
  onGround: boolean
  age: number
  cacheKey: number | null
  gone: boolean
}

export interface Particle extends Point {
  vx: number
  vy: number
  life: number
  color: string
  gravity: number
  floor: number | null
  size: number
}

export interface Shockwave extends Point {
  direction: number
  time: number
}

export interface FaithBlast extends Point {
  time: number
  struck: Set<Enemy>
}

export interface NoteShot extends Point {
  vx: number
  vy: number
  time: number
}

export interface FloatingText extends Point {
  text: string
  time: number
}

export function createPlayer(spot: Point, health: number): Player {
  return {
    x: spot.x, y: spot.y, width: 8, height: 18, vx: 0, vy: 0, onGround: false, hitWall: 0,
    facing: 1, health, invulnerable: 1, stunned: 0, dashTime: 0, dashCooldown: 0, airDashReady: true,
    airJumps: 0, coyoteTime: 0, jumpBuffer: 0, tapes: 3, healTime: 0, walkTime: 0, trail: [],
    safeSpot: { ...spot }, attack: null, dead: false, wasOnGround: true,
  }
}

export function createSkeleton(col: number): Enemy {
  return {
    x: col * TILE + 8, y: floorY(col), width: 8, height: 14, vx: 0, vy: 0, onGround: true, hitWall: 0,
    kind: 'skeleton', facing: Math.random() < 0.5 ? -1 : 1, health: 3, maxHealth: 3, state: 'walk',
    timer: 0, cooldown: 0, flash: 0, animTime: Math.random() * 3, struckPlayer: false, dead: false,
  }
}

export function createSaxBoss(x: number): Enemy {
  return {
    x, y: -10, width: 28, height: 54, vx: 0, vy: 0, onGround: false, hitWall: 0,
    kind: 'sax', facing: -1, health: 26, maxHealth: 26, state: 'drop',
    timer: 0, cooldown: 1.4, flash: 0, animTime: 0, struckPlayer: false, dead: false,
  }
}
