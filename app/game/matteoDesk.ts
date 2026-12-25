import { isAwake } from './agent'
import { hasArrived, STAND_STILL, walkTowards } from './approach'
import { sounds } from './audio/sounds'
import type { Cat } from './cat'
import { isBigCat } from './catGait'
import { walkCatTo } from './catMotion'
import type { HeldActions } from './input'
import { areaAt, matteoDesk } from './level'
import { createMatteo, HOP_OUT } from './matteo'
import { startMonologue, type Line } from './monologue'
import { burst, type World } from './world'

export const HUMAN_SCAN_TIME = 2.4
export const HUMAN_DETECT_TIME = 1.6

type DeskPhase = 'wait' | 'point' | 'approach' | 'talk' | 'scan' | 'reveal' | 'land' | 'thank'

export interface DeskFind {
  phase: DeskPhase
  time: number
  meowIn: number
  calledAt: number
}

const REVEAL_TIME = 0.8
const NOTICE_RANGE = 96
const LOSE_RANGE = 150
const TALK_RANGE = 44
const SAFE_RANGE = 130
const LEVEL_HEIGHT = 4
const CAT_SPOT = matteoDesk.x + 22
const TALK_SPOT = matteoDesk.x + 40
const APPROACH_TIMEOUT = 3
const CAT_SPEED = 90
const MEOW_PAUSE = 2.6
const HINT_PAUSE = 11
const SEAT = { x: matteoDesk.x + 2, y: matteoDesk.y - 8 }
const SUIT_SCRAPS = ['#2a2e38', '#5a6070', '#e6edf5', '#3aff7a']

const daniel = (text: string): Line => ({ speaker: 'Daniel', text })
const matteo = (text: string): Line => ({ speaker: 'Matteo', text })

const foundTalk = (battle: boolean): Line[] => [
  daniel('What is it, buddy? Who is this?'),
  { speaker: 'Patak', text: battle ? 'Grrraow.' : 'Meow.' },
  daniel('Hold on...'),
]

const REUNION: Line[] = [
  daniel('Matteo, is that you? Why the moustache?'),
  matteo('Thank you, Daniel! I got so lost in work, I forgot to even look around.'),
  matteo("I did make this app... I call it Agent Scan. We'll have an easier time filtering PRs ahead, I think."),
  matteo('It finds lost Souls, too.'),
]

export const createDeskFind = (): DeskFind => ({ phase: 'wait', time: 0, meowIn: HINT_PAUSE, calledAt: -Infinity })

export const isPointingAtDesk = (world: World) => world.deskFind.phase === 'point'

export const isScanningDesk = (world: World) => world.deskFind.phase === 'scan'

export const isMeetingMatteo = (world: World) => world.deskFind.phase !== 'wait' && world.deskFind.phase !== 'point'

export const isNearDeskFind = (world: World) =>
  isPointingAtDesk(world) && Math.abs(world.player.x - matteoDesk.x) < TALK_RANGE && isOnDeskFloor(world.player.y)

const isOnDeskFloor = (y: number) => Math.abs(y - matteoDesk.y) < LEVEL_HEIGHT

const isDeskSafe = (world: World) =>
  !world.enemies.some((enemy) => !enemy.dead && isAwake(enemy) && Math.abs(enemy.x - matteoDesk.x) < SAFE_RANGE)

function setPhase(find: DeskFind, phase: DeskPhase): void {
  find.phase = phase
  find.time = 0
}

export function startDeskFind(world: World): void {
  const player = world.player
  Object.assign(player, { attack: null, dashTime: 0, healTime: 0, trail: [] })
  world.hud.prompt = ''
  setPhase(world.deskFind, 'approach')
}

export function deskInput(world: World): HeldActions {
  return world.deskFind.phase === 'approach' ? walkTowards(world.player, TALK_SPOT) : STAND_STILL
}

export function updateDeskFind(world: World, dt: number): void {
  const find = world.deskFind
  find.time += dt
  if (find.phase === 'wait') waitForCat(world, find, dt)
  else if (find.phase === 'point') keepPointing(world, find)
  else if (find.phase === 'approach') approach(world, find)
  else if (find.phase === 'scan') scan(world, find, dt)
  else if (find.phase === 'reveal' && find.time >= REVEAL_TIME) wakeMatteo(world, find)
  else if (find.phase === 'land' && world.matteo?.onGround) thank(world, find)
}

function waitForCat(world: World, find: DeskFind, dt: number): void {
  const cat = world.cat
  if (!cat || world.save.hasMatteo) return
  if (canPoint(world, cat)) {
    find.meowIn = 0
    Object.assign(cat, { fetchTime: 0, crouch: 0, landTime: 0 })
    setPhase(find, 'point')
    return
  }
  if (cat.mode !== 'idle' || cat.activity === 'loaf' || areaAt(world.player.x) !== 'servers') return
  find.meowIn -= dt
  if (find.meowIn > 0) return
  find.meowIn = HINT_PAUSE
  Object.assign(cat, { facing: -1, activity: 'sit', activityTime: 2 })
  callOut(world)
}

function canPoint(world: World, cat: Cat): boolean {
  if (cat.mode !== 'follow' && cat.mode !== 'idle') return false
  if (!cat.onGround || !isOnDeskFloor(cat.y) || !isOnDeskFloor(world.player.y)) return false
  return Math.abs(world.player.x - matteoDesk.x) < NOTICE_RANGE && isDeskSafe(world)
}

function keepPointing(world: World, find: DeskFind): void {
  if (world.cat && Math.abs(world.player.x - matteoDesk.x) < LOSE_RANGE && isDeskSafe(world)) return
  find.meowIn = HINT_PAUSE
  setPhase(find, 'wait')
}

export function pointAtDesk(world: World, cat: Cat, dt: number): void {
  const find = world.deskFind
  Object.assign(cat, { mode: 'idle', activity: 'sit', activityTime: 1, idleTime: 0, y: matteoDesk.y, vy: 0, onGround: true })
  if (!walkCatTo(cat, CAT_SPOT, -1, CAT_SPEED, dt) || !isPointingAtDesk(world)) return
  find.meowIn -= dt
  if (find.meowIn > 0) return
  find.meowIn = MEOW_PAUSE
  callOut(world)
}

function callOut(world: World): void {
  world.deskFind.calledAt = world.clock
  if (isBigCat(world)) sounds.battleGrowl()
  else sounds.catMeow()
}

function approach(world: World, find: DeskFind): void {
  const player = world.player
  if (!hasArrived(player, TALK_SPOT) && find.time < APPROACH_TIMEOUT) return
  Object.assign(player, { x: TALK_SPOT, vx: 0, facing: -1 })
  setPhase(find, 'talk')
  startMonologue(world, foundTalk(isBigCat(world)), startScan)
}

function startScan(world: World): void {
  setPhase(world.deskFind, 'scan')
  sounds.scan()
}

function scan(world: World, find: DeskFind, dt: number): void {
  if (find.time - dt < HUMAN_DETECT_TIME && find.time >= HUMAN_DETECT_TIME) sounds.humanDetected()
  if (find.time < HUMAN_SCAN_TIME) return
  setPhase(find, 'reveal')
  sounds.agentZap()
}

function wakeMatteo(world: World, find: DeskFind): void {
  world.save.hasMatteo = true
  world.matteo = { ...createMatteo(SEAT), mode: 'dodge', facing: 1, hopVx: HOP_OUT.vx, vx: HOP_OUT.vx, vy: HOP_OUT.vy }
  world.shake = Math.max(world.shake, 2)
  for (const scrap of SUIT_SCRAPS) burst(world, SEAT.x, SEAT.y, scrap, 7, 90, 300)
  sounds.ventBreak()
  setPhase(find, 'land')
}

function thank(world: World, find: DeskFind): void {
  if (world.matteo) Object.assign(world.matteo, { vx: 0, facing: 1 })
  setPhase(find, 'thank')
  startMonologue(world, REUNION, () => setPhase(find, 'wait'))
}
