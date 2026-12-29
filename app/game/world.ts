import { TILE } from './constants'
import { cameraRange } from './camera'
import { createPlayer, looseSoul, type Dent, type Enemy, type Essence, type FloatingText, type NitroBlast, type Particle, type Player, type Shockwave, type Shot, type Smoke } from './entities'
import type { Horde } from './horde'
import type { HudState } from './hud'
import type { TerminalFx } from './terminal'
import type { Monologue } from './monologue'
import { createDisguise, type Disguise } from './disguise'
import type { Recovery } from './recovery'
import type { Rise } from './rise'
import type { Sink } from './sink'
import type { HeroScene } from './heroScene'
import { createDuctLife, type DuctLife } from './ductLife'
import type { Climb } from './climb'
import { createCracks, type BreakableId, type Crack } from './breakables'
import { createLoosePackages, type LoosePackage } from './loosePackages'
import type { Crossing } from './doorways'
import type { DoorSwing } from './doorSwing'
import type { Follower } from './followers'
import { createCrows, type Crow } from './crows'
import { createEntryDoor, type EntryDoor } from './entryDoor'
import { createMessageGlows } from './groundMessages'
import { createSoulGuide, type SoulGuide } from './soulGuide'
import { fogLevel } from './fog'
import type { Meltdown } from './meltdown'
import { createParty, type Party } from './party'
import { createVeil } from './veil'
import { createMatteo, type Matteo } from './matteo'
import { createTrashRats, type TrashRat } from './trashRats'
import { createWarning, type MatteoWarning } from './matteoWarning'
import { createPassersby, type Passerby } from './passersby'
import { createVacuum, type Vacuum } from './vacuum'
import { createVentState, type VentState } from './vent'
import { createCrabPlush, type CrabPlush } from './crabPlush'
import type { PadUse } from './wallPad'
import { createJames, type James } from './james'
import { createBookcase, type Bookcase } from './bookcase'
import { createDraught, type Draught } from './draught'
import { createAdminChair, type AdminChair } from './adminChair'
import { createTankGlass, type TankGlass } from './crabTank'
import type { HookScene } from './hookBox'
import { boxSpot } from './bundleFight'
import { createRestlessBox, type RestlessBox } from './restlessBox'
import { createChatter, type Chatter } from './chatter'
import type { SubAgent } from './subAgents'
import { createFan, type Fan } from './ventilation'
import { createCat, type Cat } from './cat'
import { rollAgents } from './spawns'
import { isBarrier } from './barriers'
import { firstSoul, standY, startSpot, terminals, soulCaches, type Point } from './level'
import type { Blocked } from './physics'
import { createSlabs, type LavaSlab } from './slabs'
import { hasBackupDuck, maxHealth, maxHotfixes, type SaveState } from './state'
import type { Tips } from './tips'

export interface World {
  save: SaveState
  hud: HudState
  tips: Tips
  guided: boolean
  player: Player
  enemies: Enemy[]
  smokes: Smoke[]
  essences: Essence[]
  particles: Particle[]
  waves: Shockwave[]
  dents: Dent[]
  floaters: FloatingText[]
  shots: Shot[]
  blast: NitroBlast | null
  horde: Horde | null
  rise: Rise | null
  sink: Sink | null
  climb: Climb | null
  recovery: Recovery | null
  rescue: number | null
  terminalFx: TerminalFx | null
  monologue: Monologue | null
  disguise: Disguise | null
  vent: VentState
  vacuum: Vacuum
  ductLife: DuctLife
  cracks: Record<BreakableId, Crack>
  packages: LoosePackage[]
  crossing: Crossing | null
  liftShutTime: number | null
  party: Party
  plush: CrabPlush
  pad: PadUse | null
  bookcase: Bookcase
  draught: Draught
  chair: AdminChair
  tankGlass: TankGlass
  subAgents: SubAgent[]
  chatter: Chatter
  valveTime: number | null
  hookScene: HookScene | null
  restlessBox: RestlessBox | null
  shutter: number
  fan: Fan
  cordPull: number | null
  veilTime: number
  rackExit: number | null
  doorSwing: DoorSwing | null
  followers: Follower[]
  entryDoor: EntryDoor
  crows: Crow[]
  matteo: Matteo
  warning: MatteoWarning
  james: James
  trashRats: TrashRat[]
  passersby: Passerby[]
  messageGlows: number[]
  guide: SoulGuide | null
  fog: number
  meltdowns: Meltdown[]
  cat: Cat | null
  unplug: number | null
  heroScene: HeroScene | null
  aftermath: number | null
  slabs: LavaSlab[]
  gatesClosed: boolean
  blocked: Blocked
  beat: number
  cameraX: number
  shake: number
  fade: number
  freeze: number
  clock: number
  timers: { toast: number; bubble: number; bossBubble: number; platform: number }
}

export function createWorld(save: SaveState, hud: HudState, tips: Tips, guided = false): World {
  const world: World = {
    save, hud, tips, guided, player: createPlayer({ x: 0, y: 0 }, maxHealth(save), maxHotfixes(save), hasBackupDuck(save)), enemies: [], smokes: [], essences: [],
    particles: [], waves: [], dents: [], floaters: [], shots: [], blast: null, horde: null, rise: null, sink: null, climb: null, recovery: null, rescue: null, terminalFx: null, monologue: null, disguise: null, vent: createVentState(), vacuum: createVacuum(), ductLife: createDuctLife(), cracks: createCracks(), packages: [], crossing: null, liftShutTime: null, party: createParty(save), plush: createCrabPlush(save), pad: null, bookcase: createBookcase(), draught: createDraught(), chair: createAdminChair(), tankGlass: createTankGlass(), subAgents: [], chatter: createChatter(), valveTime: null, hookScene: null, restlessBox: null, shutter: 0, fan: createFan(save), cordPull: null, veilTime: createVeil(save), rackExit: null, doorSwing: null, followers: [], entryDoor: createEntryDoor(), crows: createCrows(), matteo: createMatteo(save), warning: createWarning(save), james: createJames(), trashRats: createTrashRats(), passersby: createPassersby(save), messageGlows: createMessageGlows(), guide: null, fog: 0, meltdowns: [], cat: null, unplug: null, heroScene: null, aftermath: null, slabs: createSlabs(), gatesClosed: false, blocked: () => false, beat: 0, cameraX: 0, shake: 0, fade: 0, freeze: 0,
    clock: 0, timers: { toast: 0, bubble: 0, bossBubble: 0, platform: 0 },
  }
  world.blocked = (col, row) => isBarrier(world, col, row)
  resetLevel(world)
  return world
}

export function resetLevel(world: World): void {
  world.player = createPlayer(respawnSpot(world.save), maxHealth(world.save), maxHotfixes(world.save), hasBackupDuck(world.save))
  world.disguise = createDisguise(world.save)
  world.enemies = rollAgents(world.disguise !== null, world.save.cycle)
  world.essences = createCacheEssences(world.save)
  world.guide = world.guided && !world.save.heardSoul ? createSoulGuide() : null
  if (!world.guided && !world.save.heardSoul) world.essences.push(looseSoul(firstSoul))
  world.smokes = []
  world.particles = []
  world.waves = []
  world.dents = []
  world.shots = []
  world.blast = null
  world.recovery = null
  world.rescue = null
  world.sink = null
  world.horde = null
  world.aftermath = null
  world.gatesClosed = false
  world.climb = null
  world.vent = createVentState()
  world.ductLife = createDuctLife()
  world.cracks = createCracks()
  world.packages = createLoosePackages(world.save)
  world.crossing = null
  world.liftShutTime = null
  world.party = createParty(world.save)
  world.plush = createCrabPlush(world.save)
  world.pad = null
  world.tankGlass = createTankGlass()
  world.subAgents = []
  world.chatter = createChatter()
  world.hud.chatterBubble.visible = false
  world.valveTime = null
  world.hookScene = null
  world.restlessBox = world.save.bundleHeap && createRestlessBox(boxSpot(world.save.bundleHeap))
  world.shutter = 0
  world.fan = createFan(world.save)
  world.cordPull = null
  world.veilTime = createVeil(world.save)
  world.rackExit = null
  world.doorSwing = null
  world.followers = []
  world.entryDoor = createEntryDoor()
  world.crows = createCrows()
  world.matteo = createMatteo(world.save)
  world.warning = createWarning(world.save)
  world.trashRats = createTrashRats()
  world.passersby = createPassersby(world.save)
  world.fog = fogLevel(world)
  world.meltdowns = []
  world.cat = world.save.hasCat ? createCat(world.player) : null
  world.fade = 0
  const [min, max] = cameraRange(world.player.x)
  world.cameraX = Math.max(min, Math.min(max, world.player.x - 140))
  world.hud.bossVisible = false
  world.hud.bossBubble.visible = false
  world.timers.bossBubble = 0
}

function respawnSpot(save: SaveState): Point {
  const box = terminals[save.checkpoint]
  return box ? { x: box.x + 16, y: box.y } : { ...startSpot }
}

function createCacheEssences(save: SaveState): Essence[] {
  return soulCaches.flatMap((cache) =>
    Array.from({ length: cache.count }, (_, i) => ({
      x: cache.col * TILE + 4 + i * 8,
      y: standY(cache.col, cache.row),
      vy: 0,
      onGround: true,
      age: 1,
      cacheKey: cache.id * 10 + i,
      gone: false,
      fetched: false,
    })),
  ).filter((essence) => essence.cacheKey === null || !save.foundSouls.includes(essence.cacheKey))
}

const READ_BASE = 1.6
const READ_PER_CHAR = 0.06

export function showToast(world: World, text: string, seconds = 2.8): void {
  world.hud.toast = text
  world.hud.toastVisible = true
  world.timers.toast = Math.max(seconds, READ_BASE + text.length * READ_PER_CHAR)
}

export const isShowingToast = ({ hud }: World, text: string) => hud.toastVisible && hud.toast === text

export function hideToast(world: World, text: string): void {
  if (!isShowingToast(world, text)) return
  world.hud.toastVisible = false
  world.timers.toast = 0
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
