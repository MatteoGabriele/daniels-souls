import type { Body } from '#engine/physics'
import type { BundleMove } from './bundleMoves'
import type { Smash } from './crabSmash'
import type { CrabMove } from './crabBoss'
import type { Sprint } from './crabSprint'
import type { Toss } from './crabThrow'
import { floorY, standY, type AgentSpawn, type Point } from './level'
import { HORDE_MODELS, type AgentModel } from './agentModels'
import { enemyHealth } from './difficulty'
import type { Push } from './forcePush'
import { TILE } from './constants'

export interface Attack {
  combo: number
  timeLeft: number
  duration: number
  struck: Set<Enemy>
  queued: boolean
  lunged: boolean
  impact: boolean
  threwPackage?: boolean
}

export interface Player extends Body {
  facing: number
  health: number
  invulnerable: number
  stunned: number
  knockedBack: boolean
  dashTime: number
  dashCooldown: number
  airDashReady: boolean
  airJumps: number
  coyoteTime: number
  jumpBuffer: number
  hotfixes: number
  duckReady: boolean
  healTime: number
  brandish: number
  walkTime: number
  trail: Point[]
  safeSpot: Point
  lockedDirection: number
  attack: Attack | null
  dead: boolean
  wasOnGround: boolean
  soulGlow: number
}

export type EnemyState =
  | 'dormant'
  | 'rise'
  | 'walk'
  | 'chase'
  | 'search'
  | 'offline'
  | 'return'
  | 'windup'
  | 'charge'
  | 'tossWindup'
  | 'toss'
  | 'recover'
  | 'hurt'
  | 'blind'
  | 'drop'
  | 'speak'
  | 'slamWindup'
  | 'hop'
  | 'chargeWindup'
  | 'stunned'
  | 'burst'
  | 'sprintWindup'
  | 'sprint'
  | 'nap'
  | 'act'

export type BossId = 'sun' | 'crab' | 'bundle'

export interface Enemy extends Body {
  kind: 'agent' | 'boss'
  boss?: BossId
  model: AgentModel
  facing: number
  spin: number
  health: number
  maxHealth: number
  state: EnemyState
  timer: number
  cooldown: number
  flash: number
  animTime: number
  struckPlayer: boolean
  hunting: boolean
  stompGuard: number
  hopCooldown: number
  stuckTime: number
  unseenTime: number
  lastSeenX: number
  post: Point
  blind: number
  push: Push | null
  smash?: Smash
  toss?: Toss
  sprint?: Sprint
  napHealth?: number
  nextMove?: CrabMove
  bundle?: BundleMove
  moves?: number
  dead: boolean
}

export interface Smoke extends Point {
  time: number
  souls: number
  puffs: { angle: number; radius: number; size: number }[]
}

export interface Essence extends Point {
  vy: number
  onGround: boolean
  age: number
  cacheKey: number | null
  gone: boolean
  fetched: boolean
}

export interface Shockwave extends Point {
  direction: number
  scale: number
  time: number
  life: number
  friendly: boolean
  struck: Set<Enemy>
}

export interface Dent extends Point {
  radius: number
  time: number
  life: number
}

export interface NitroBlast extends Point {
  time: number
  struck: Map<Enemy, number>
}

export interface Shot extends Point {
  vx: number
  vy: number
  gravity: number
  time: number
  landing?: Point
  paper?: 'wad' | 'page'
  liesUntil?: number
}

export interface FloatingText extends Point {
  text: string
  time: number
}

export function createPlayer(
  spot: Point,
  health: number,
  hotfixes: number,
  duckReady: boolean,
): Player {
  return {
    x: spot.x,
    y: spot.y,
    width: 8,
    height: 18,
    vx: 0,
    vy: 0,
    onGround: false,
    hitWall: 0,
    facing: 1,
    health,
    invulnerable: 1,
    stunned: 0,
    knockedBack: false,
    dashTime: 0,
    dashCooldown: 0,
    airDashReady: true,
    airJumps: 0,
    coyoteTime: 0,
    jumpBuffer: 0,
    hotfixes,
    duckReady,
    healTime: 0,
    brandish: 0,
    walkTime: 0,
    trail: [],
    safeSpot: { ...spot },
    lockedDirection: 0,
    attack: null,
    dead: false,
    wasOnGround: true,
    soulGlow: 0,
  }
}

export const looseSoul = ({ x, y }: Point): Essence => ({
  x,
  y,
  vy: 0,
  onGround: true,
  age: 1,
  cacheKey: null,
  gone: false,
  fetched: false,
})

interface Build {
  width: number
  height: number
  health: number
}

const SUIT: Build = { width: 8, height: 18, health: 3 }

const BUILDS: Partial<Record<AgentModel, Build>> = {
  orchestrator: { width: 10, height: 21, health: 5 },
  raw: { width: 10, height: 18, health: 4 },
  scraper: { width: 12, height: 10, health: 2 },
}

export function createAgent({ col, row, model }: AgentSpawn, cycle: number): Enemy {
  const build = BUILDS[model] ?? SUIT
  const health = enemyHealth(build.health, cycle)
  const post = { x: col * TILE + 8, y: standY(col, row) }

  return {
    model,
    x: post.x,
    y: post.y,
    width: build.width,
    height: build.height,
    vx: 0,
    vy: 0,
    onGround: true,
    hitWall: 0,
    kind: 'agent',
    facing: Math.random() < 0.5 ? -1 : 1,
    spin: 0,
    health,
    maxHealth: health,
    state: 'dormant',
    timer: 0,
    cooldown: 0,
    flash: 0,
    animTime: Math.random() * 3,
    struckPlayer: false,
    hunting: false,
    stompGuard: 0,
    hopCooldown: 0,
    stuckTime: 0,
    unseenTime: 0,
    lastSeenX: post.x,
    post,
    blind: 0,
    push: null,
    dead: false,
  }
}

export function createHordeAgent(x: number, facing: number, cycle: number): Enemy {
  const health = enemyHealth(4, cycle)
  const col = Math.floor(x / TILE)
  const model = HORDE_MODELS[Math.floor(Math.random() * HORDE_MODELS.length)] ?? 'autocompleter'

  return {
    ...createAgent({ col, model }, cycle),
    x,
    y: floorY(col) - 40,
    onGround: false,
    vx: facing * 60,
    vy: -120,
    facing,
    state: 'chase',
    cooldown: 0.9,
    hunting: true,
    health,
    maxHealth: health,
  }
}

export function createBoss(x: number, cycle: number): Enemy {
  const health = enemyHealth(26, cycle)

  return {
    x,
    y: -10,
    width: 38,
    height: 50,
    vx: 0,
    vy: 0,
    onGround: false,
    hitWall: 0,
    kind: 'boss',
    boss: 'sun',
    model: 'refactorer',
    facing: -1,
    spin: 0,
    health,
    maxHealth: health,
    state: 'drop',
    timer: 0,
    cooldown: 1.4,
    flash: 0,
    animTime: 0,
    struckPlayer: false,
    hunting: true,
    stompGuard: 0,
    hopCooldown: 0,
    stuckTime: 0,
    unseenTime: 0,
    lastSeenX: x,
    post: { x, y: 0 },
    blind: 0,
    push: null,
    dead: false,
  }
}

export function createCrabBoss({ x, y }: Point, cycle: number): Enemy {
  const health = enemyHealth(36, cycle)

  return {
    ...createBoss(x, cycle),
    boss: 'crab',
    y,
    width: 46,
    height: 36,
    health,
    maxHealth: health,
  }
}

export function createBundleBoss(
  { x, y }: Point,
  facing: number,
  cycle: number,
  wakeTime: number,
): Enemy {
  const health = enemyHealth(28, cycle)

  return {
    ...createBoss(x, cycle),
    boss: 'bundle',
    y,
    facing,
    width: 62,
    height: 70,
    health,
    maxHealth: health,
    timer: wakeTime,
  }
}
