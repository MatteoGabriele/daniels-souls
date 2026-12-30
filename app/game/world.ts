import { clamp } from '#engine/math'
import { createBurst, type Particle } from '#engine/particles'
import type { Blocked } from '#engine/physics'
import { TILE } from './constants'
import { cameraRange } from './camera'
import {
  createPlayer,
  looseSoul,
  type Dent,
  type Enemy,
  type Essence,
  type FloatingText,
  type NitroBlast,
  type Player,
  type Shockwave,
  type Shot,
  type Smoke,
} from './entities'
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
import { createMessageGlows } from './groundMessages'
import { createSoulGuide, type SoulGuide } from './soulGuide'
import { fogLevel } from './fog'
import { gameFeatures } from './gameFeatures'
import type { Meltdown } from './meltdown'
import { createParty, type Party } from './party'
import { createVeil } from './veil'
import { createMatteo, type Matteo } from './matteo'
import { createWarning, type MatteoWarning } from './matteoWarning'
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
  matteo: Matteo
  warning: MatteoWarning
  james: James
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
    save,
    hud,
    tips,
    guided,
    player: createPlayer({ x: 0, y: 0 }, maxHealth(save), maxHotfixes(save), hasBackupDuck(save)),
    enemies: [],
    smokes: [],
    essences: [],
    particles: [],
    waves: [],
    dents: [],
    floaters: [],
    shots: [],
    blast: null,
    horde: null,
    rise: null,
    sink: null,
    climb: null,
    recovery: null,
    rescue: null,
    terminalFx: null,
    monologue: null,
    disguise: null,
    vent: createVentState(),
    vacuum: createVacuum(),
    ductLife: createDuctLife(),
    cracks: createCracks(),
    packages: [],
    crossing: null,
    liftShutTime: null,
    party: createParty(save),
    plush: createCrabPlush(save),
    pad: null,
    bookcase: createBookcase(),
    draught: createDraught(),
    chair: createAdminChair(),
    tankGlass: createTankGlass(),
    subAgents: [],
    chatter: createChatter(),
    valveTime: null,
    hookScene: null,
    restlessBox: null,
    shutter: 0,
    fan: createFan(save),
    cordPull: null,
    veilTime: createVeil(save),
    rackExit: null,
    doorSwing: null,
    followers: [],
    matteo: createMatteo(save),
    warning: createWarning(save),
    james: createJames(),
    messageGlows: createMessageGlows(),
    guide: null,
    fog: 0,
    meltdowns: [],
    cat: null,
    unplug: null,
    heroScene: null,
    aftermath: null,
    slabs: createSlabs(),
    gatesClosed: false,
    blocked: () => false,
    beat: 0,
    cameraX: 0,
    shake: 0,
    fade: 0,
    freeze: 0,
    clock: 0,
    timers: { toast: 0, bubble: 0, bossBubble: 0, platform: 0 },
  }

  world.blocked = (col, row) => isBarrier(world, col, row)
  resetLevel(world)

  return world
}

export function resetLevel(world: World): void {
  world.player = createPlayer(
    respawnSpot(world.save),
    maxHealth(world.save),
    maxHotfixes(world.save),
    hasBackupDuck(world.save),
  )

  world.disguise = createDisguise(world.save)
  world.enemies = rollAgents(world.disguise !== null, world.save.cycle)
  world.essences = createCacheEssences(world.save)

  const needsGuide = world.guided && !world.save.heardSoul

  world.guide = needsGuide ? createSoulGuide() : null

  if (!world.guided && !world.save.heardSoul) {
    world.essences.push(looseSoul(firstSoul))
  }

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
  world.matteo = createMatteo(world.save)
  world.warning = createWarning(world.save)
  gameFeatures.reset(world)
  world.fog = fogLevel(world)
  world.meltdowns = []
  world.cat = world.save.hasCat ? createCat(world.player) : null
  world.fade = 0

  const [min, max] = cameraRange(world.player.x)

  world.cameraX = clamp(world.player.x - 140, min, max)
  world.hud.bossVisible = false
  world.hud.bossBubble.visible = false
  world.timers.bossBubble = 0
}

function respawnSpot(save: SaveState): Point {
  const box = terminals[save.checkpoint]

  return box ? { x: box.x + 16, y: box.y } : { ...startSpot }
}

function createCacheEssences(save: SaveState): Essence[] {
  const essences: Essence[] = []

  for (const cache of soulCaches) {
    for (let i = 0; i < cache.count; i++) {
      const cacheKey = cache.id * 10 + i

      if (save.foundSouls.includes(cacheKey)) {
        continue
      }

      essences.push({
        x: cache.col * TILE + 4 + i * 8,
        y: standY(cache.col, cache.row),
        vy: 0,
        onGround: true,
        age: 1,
        cacheKey,
        gone: false,
        fetched: false,
      })
    }
  }

  return essences
}

const READ_BASE = 1.6
const READ_PER_CHAR = 0.06

export function showToast(world: World, text: string, seconds = 2.8): void {
  world.hud.toast = text
  world.hud.toastVisible = true
  world.timers.toast = Math.max(seconds, READ_BASE + text.length * READ_PER_CHAR)
}

export const isShowingToast = ({ hud }: World, text: string) =>
  hud.toastVisible && hud.toast === text

export function hideToast(world: World, text: string): void {
  if (!isShowingToast(world, text)) {
    return
  }

  world.hud.toastVisible = false
  world.timers.toast = 0
}

export function say(world: World, text: string, seconds = 1.1): void {
  world.hud.bubble.text = text
  world.hud.bubble.visible = true
  world.timers.bubble = seconds
}

export function burst(
  world: World,
  x: number,
  y: number,
  color: string,
  count: number,
  speed?: number,
  gravity?: number,
): void {
  world.particles.push(...createBurst({ x, y, color, count, speed, gravity }))
}
