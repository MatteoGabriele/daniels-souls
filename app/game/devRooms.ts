import { setMusicSection } from './audio/music'
import { centerCamera } from './camera'
import { bringCat } from './cat'
import { MAIN_COLS, TILE } from './constants'
import { isHoldingDaniel } from './disguise'
import { createJames } from './james'
import {
  archiveLift,
  areaAt,
  arena,
  atticDoor,
  DUCT,
  floorY,
  loftHatch,
  PARTY_END_COL,
  PIT,
  QUENCH_DOOR_COLS,
  RETURN_DUCT,
  roofDoor,
  SERVICE,
  sewerHatch,
  startSpot,
  terminals,
  UNDERGROUND_X,
  watchHatch,
  type Point,
} from './level'
import { stopMonologue } from './monologue'
import { sceneMusic } from './sceneMusic'
import { isStaged } from './staged'
import { resetLevel, type World } from './world'

export interface DevRoom {
  name: string
  spot: Point
}

const RUNG_ASIDE = 24

const atColumn = (col: number): Point => ({ x: col * TILE + 8, y: floorY(col) })

const inDuct = ({ left, floorRow }: typeof DUCT): Point => ({
  x: (left + 3) * TILE,
  y: floorRow * TILE,
})

const atTerminal = (index: number, col: number): Point => {
  const terminal = terminals[index]

  return terminal ? { x: terminal.x + 16, y: terminal.y } : atColumn(col)
}

export const DEV_ROOMS: DevRoom[] = [
  { name: 'Back yard', spot: startSpot },
  { name: 'Campus', spot: atColumn(50) },
  { name: 'Agent office', spot: atTerminal(0, 103) },
  { name: 'Server hall', spot: atColumn(168) },
  { name: 'Loft', spot: { x: loftHatch.x + RUNG_ASIDE, y: loftHatch.y } },
  { name: 'Sewer', spot: sewerHatch },
  { name: 'Watch room', spot: watchHatch },
  { name: 'Underground forge', spot: atTerminal(1, 219) },
  { name: 'Quench hall', spot: atColumn(QUENCH_DOOR_COLS.left) },
  { name: 'Mountain path', spot: atTerminal(2, 294) },
  { name: 'Data center', spot: atColumn(arena.left + 3) },
  { name: 'Second vent', spot: inDuct(RETURN_DUCT) },
  { name: 'Launch party', spot: atColumn(PARTY_END_COL + 2) },
  { name: 'Bundle', spot: atColumn(PIT.right - 2) },
  { name: 'Archive', spot: archiveLift },
  { name: 'Low vent', spot: inDuct(DUCT) },
  { name: 'Service room', spot: atColumn(SERVICE.left + 3) },
  { name: 'Attic', spot: atticDoor },
  { name: 'Rooftop', spot: roofDoor },
]

const isFighting = ({ hud, gatesClosed, horde }: World) =>
  hud.bossVisible || gatesClosed || horde !== null

const isInScene = (world: World) =>
  world.monologue !== null || world.crossing !== null || isStaged(world) || isHoldingDaniel(world)

function openWayBack(world: World, { x }: Point): void {
  if (areaAt(x) === 'watchRoom' || (x >= UNDERGROUND_X && x < MAIN_COLS * TILE)) {
    world.save.trapdoorOpen = true
  }

  if (areaAt(x) === 'loft') {
    world.save.ladderDown = true
  }
}

function leaveScene(world: World): void {
  stopMonologue(world)
  resetLevel(world)
  world.james = createJames()
  setMusicSection(sceneMusic(world.save))
}

export function visitRoom(world: World, { spot }: DevRoom): void {
  if (isFighting(world) || isInScene(world)) {
    leaveScene(world)
  }

  openWayBack(world, spot)

  Object.assign(world.player, {
    ...spot,
    vx: 0,
    vy: 0,
    attack: null,
    dashTime: 0,
    trail: [],
    onGround: true,
    wasOnGround: true,
    safeSpot: { ...spot },
  })

  world.climb = null
  world.terminalFx = null
  world.fade = 0
  bringCat(world)
  centerCamera(world)
}
