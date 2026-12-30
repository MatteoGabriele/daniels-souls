import { ROWS, TILE } from '../constants'
import {
  ARCHIVE,
  BACK_DOOR_X,
  CAVE_MOUTH_COL,
  floorY,
  HQ_DOOR_COL,
  hqEntrance,
  LAVA_Y,
  LOFT,
  SERVER_HALL_COL,
  SERVICE,
  SHAFT_COL,
  startSpot,
  terminals,
  UNDERGROUND_X,
  WATCH_ROOM,
} from '../level'
import { DC_CENTER, DISPLAY, SOCKET } from './dataCenter'
import { BOLLARDS } from './approach'
import { BAY } from './dataCenterFront'
import { CANOPY_LAMP } from './campus/entrance'
import { CARPORT, FORGE_BOARD, HACK_BANNER, KIOSK, SCOOTER_X, STREET_SIGN_X } from './campus/layout'
import { CORNER_LIGHTS } from './adminCorner/layout'
import { TAPE_ROOM_LIGHTS } from './tapeRoom/layout'
import { SEWER_LIGHTS } from './sewer/layout'
import { WATCH_ROOM_LIGHTS } from './watchRoom/layout'
import { LOBBY_LAMP } from './details/office'
import { HEARTH } from './forgeShop'
import { CEILING_Y } from './headquarters'
import { LAVA_SPANS } from './lava'
import { CAMPUS_LAMPS, lampHeadY } from './lamps'
import { STEADY_LIGHTS } from './officeLights'
import { ATTIC_LIGHTS } from './attic'
import { ROOF_LIGHTS } from './rooftop'
import { KITCHEN_LIGHTS } from './loft/kitchen/layout'
import { JAMES_LIGHTS } from './jamesLight'
import { GIANT_KITCHEN_LIGHTS } from './giantKitchen/life'
import { LOFT_LIGHTS } from './loft/layout'
import { HOME_LIGHTS } from './loft/living/layout'
import { ARCHIVE_LAMPS } from './archive'
import { PIT_LAMPS } from './pit/layout'
import { CATWALK_LAMPS } from './catwalk'
import { QUENCH_TANKS } from './quenchHall'
import { ENGINE_DECK_LIGHTS } from './engineDeck/layout'
import { DEN_GLOWS } from './denLights'
import { DOORWAYS } from '../doorways'
import { FORGE_TORCHES } from './underforge'
import { GATE_X } from './yard'

export interface Light {
  x: number
  y: number
  radius: number
  strength: number
  tint: [number, number, number]
}

interface Zone {
  from: number
  to: number
  scale: number
  edge: number
  farEdge?: number
}

const FLOOR = (ROWS - 2) * TILE
const SUNSET_LIGHT = 0.32

const ZONES: Zone[] = [
  { from: 0, to: (HQ_DOOR_COL + 1) * TILE, scale: 0.6, edge: 0 },
  { from: (HQ_DOOR_COL + 1) * TILE, to: SERVER_HALL_COL * TILE, scale: 0.5, edge: 0 },
  { from: SERVER_HALL_COL * TILE, to: UNDERGROUND_X, scale: 0.5, edge: 0 },
  { from: LOFT.left * TILE, to: (LOFT.right + 1) * TILE, scale: 0.6, edge: 0 },
  { from: SERVICE.left * TILE, to: (SERVICE.right + 1) * TILE, scale: 0.5, edge: 0 },
  { from: WATCH_ROOM.left * TILE, to: (WATCH_ROOM.right + 1) * TILE, scale: 0.52, edge: 0 },
  { from: UNDERGROUND_X, to: SHAFT_COL * TILE, scale: 0.7, edge: 0, farEdge: 5 * TILE },
  { from: UNDERGROUND_X, to: CAVE_MOUTH_COL * TILE + TILE, scale: 0.7, edge: 2 * TILE },
]

const SOFT_ROOMS = [ARCHIVE, SERVICE]
const GRAIN = { rough: { steps: 8, dither: 0.16 }, soft: { steps: 32, dither: 0.03 } }
const MAX_LIGHT = 0.95
const SUNSET_TINT: [number, number, number] = [12, 4, 26]
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

const SERVER_POOLS = [2680, 2800, 2928, 3018]

const LIT_DOORWAYS = DOORWAYS.filter(({ kind }) => kind !== 'rope')

const LIGHTS: Light[] = [
  { x: BACK_DOOR_X, y: 124, radius: 70, strength: 0.4, tint: [50, 26, 0] },
  { x: GATE_X, y: 130, radius: 60, strength: 0.4, tint: [46, 24, 0] },
  { x: startSpot.x, y: startSpot.y - 10, radius: 40, strength: 0.12, tint: [10, 14, 40] },
  ...CAMPUS_LAMPS.map((x): Light => ({
    x: x + 1,
    y: lampHeadY(floorY(Math.floor(x / TILE))) + 12,
    radius: 56,
    strength: 0.5,
    tint: [80, 44, 8],
  })),
  { x: FORGE_BOARD.x + 60, y: 44, radius: 90, strength: 0.14, tint: [50, 22, 6] },
  {
    x: HACK_BANNER.x + HACK_BANNER.width / 2,
    y: HACK_BANNER.y + 14,
    radius: 56,
    strength: 0.6,
    tint: [40, 26, 6],
  },
  { x: hqEntrance.x, y: hqEntrance.y - 16, radius: 36, strength: 0.4, tint: [44, 28, 10] },
  { x: STREET_SIGN_X, y: 96, radius: 34, strength: 0.5, tint: [20, 18, 10] },
  { ...CANOPY_LAMP, radius: 58, strength: 0.6, tint: [60, 40, 14] },
  { x: LOBBY_LAMP.x, y: LOBBY_LAMP.y + 26, radius: 60, strength: 0.42, tint: [44, 26, 8] },
  {
    x: (KIOSK.left + KIOSK.right) / 2,
    y: KIOSK.roof + 22,
    radius: 34,
    strength: 0.4,
    tint: [50, 30, 8],
  },
  {
    x: (CARPORT.left + CARPORT.right) / 2,
    y: FLOOR - 14,
    radius: 40,
    strength: 0.6,
    tint: [20, 16, 8],
  },
  { x: SCOOTER_X + 8, y: FLOOR - 8, radius: 26, strength: 0.45, tint: [20, 14, 6] },
  ...terminals.map(({ x, y }): Light => ({
    x,
    y: y - 26,
    radius: 44,
    strength: 0.55,
    tint: [24, 18, 10],
  })),
  ...STEADY_LIGHTS.map((x): Light => ({
    x: x + 9,
    y: CEILING_Y + 40,
    radius: 72,
    strength: 0.36,
    tint: [5, 8, 18],
  })),
  ...STEADY_LIGHTS.map((x): Light => ({
    x: x + 9,
    y: FLOOR - 4,
    radius: 40,
    strength: 0.3,
    tint: [5, 8, 18],
  })),
  ...CORNER_LIGHTS,
  ...SEWER_LIGHTS,
  ...WATCH_ROOM_LIGHTS,
  ...TAPE_ROOM_LIGHTS,
  ...SERVER_POOLS.map((x): Light => ({
    x,
    y: FLOOR,
    radius: 62,
    strength: 0.42,
    tint: [4, 14, 20],
  })),
  {
    x: (HEARTH.left + HEARTH.right) / 2,
    y: HEARTH.top - 6,
    radius: 64,
    strength: 0.34,
    tint: [60, 24, 0],
  },
  ...FORGE_TORCHES.map((torch): Light => ({
    x: torch.x,
    y: torch.y - 6,
    radius: 44,
    strength: 0.26,
    tint: [56, 22, 0],
  })),
  ...CATWALK_LAMPS.map(({ x, y }): Light => ({
    x,
    y,
    radius: 34,
    strength: 0.42,
    tint: [26, 16, 4],
  })),
  ...ARCHIVE_LAMPS.map((x, i): Light => ({
    x,
    y: 90,
    radius: 84,
    strength: 0.18 + i * 0.04,
    tint: [44, 26, 6],
  })),
  ...PIT_LAMPS.map((x): Light => ({ x, y: 92, radius: 96, strength: 0.24, tint: [40, 24, 6] })),
  ...QUENCH_TANKS.map((x): Light => ({ x, y: 120, radius: 70, strength: 0.26, tint: [0, 34, 38] })),
  ...ENGINE_DECK_LIGHTS,
  ...JAMES_LIGHTS,
  ...GIANT_KITCHEN_LIGHTS,
  ...DEN_GLOWS.map(({ x, y, radius, tint }): Light => ({ x, y, radius, strength: 0.5, tint })),
  ...ATTIC_LIGHTS.map((x): Light => ({
    x: x + 14,
    y: 70,
    radius: 74,
    strength: 0.3,
    tint: [40, 16, 10],
  })),
  ...ROOF_LIGHTS.map((x): Light => ({
    x,
    y: 120,
    radius: 110,
    strength: 0.34,
    tint: [22, 18, 10],
  })),
  ...LOFT_LIGHTS,
  ...HOME_LIGHTS,
  ...KITCHEN_LIGHTS,
  ...LIT_DOORWAYS.map(({ x, y }): Light => ({
    x,
    y: y - 14,
    radius: 34,
    strength: 0.28,
    tint: [10, 20, 22],
  })),
  ...LAVA_SPANS.map((span): Light => ({
    x: (span.left + span.right) / 2,
    y: LAVA_Y,
    radius: 30 + span.right - span.left,
    strength: 0.32,
    tint: [64, 20, 0],
  })),
  ...BOLLARDS.map((x): Light => ({
    x,
    y: FLOOR - 8,
    radius: 30,
    strength: 0.45,
    tint: [40, 26, 8],
  })),
  { x: CAVE_MOUTH_COL * TILE - 20, y: 116, radius: 74, strength: 0.34, tint: [18, 16, 34] },
  { x: (BAY.left + BAY.right) / 2, y: BAY.top + 20, radius: 60, strength: 0.3, tint: [14, 20, 28] },
  { x: DC_CENTER, y: DISPLAY.y + 12, radius: 100, strength: 0.16, tint: [0, 24, 44] },
  { x: DC_CENTER, y: 120, radius: 240, strength: 0.12, tint: [0, 14, 36] },
  { x: SOCKET.x, y: SOCKET.y, radius: 60, strength: 0.2, tint: [40, 8, 6] },
]

export function applyLighting(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.putImageData(lightUp(ctx, 0, width, height, LIGHTS), 0, 0)
}

export function lightUpWith(
  ctx: CanvasRenderingContext2D,
  light: Light,
  height: number,
): ImageData {
  return lightUp(ctx, light.x - light.radius, light.radius * 2, height, [...LIGHTS, light])
}

function lightUp(
  ctx: CanvasRenderingContext2D,
  left: number,
  width: number,
  height: number,
  lights: Light[],
): ImageData {
  const image = ctx.getImageData(left, 0, width, height)
  const light = new Float32Array(width * height)
  const tint = new Float32Array(width * height * 3)
  const ambient = Array.from({ length: width }, (_, x) => ambientScale(left + x))

  for (let i = 0; i < light.length; i++) {
    const y = Math.floor(i / width)
    const scale = ambient[i % width] ?? 1

    light[i] = (SUNSET_LIGHT + (y / height) * 0.08) * scale
    tint[i * 3] = SUNSET_TINT[0] * scale
    tint[i * 3 + 1] = SUNSET_TINT[1] * scale
    tint[i * 3 + 2] = SUNSET_TINT[2] * scale
  }

  for (const source of lights) {
    addLight({ ...source, x: source.x - left }, light, tint, width, height)
  }

  shade(image.data, light, tint, left, width)

  return image
}

const edgeShare = (depth: number, edge: number) =>
  edge ? Math.min(1, Math.max(0, depth / edge)) : Number(depth >= 0)

function ambientScale(x: number): number {
  let scale = 1

  for (const zone of ZONES) {
    const near = edgeShare(x - zone.from, zone.edge)
    const far = edgeShare(zone.to - 1 - x, zone.farEdge ?? zone.edge)

    scale += (zone.scale - 1) * Math.min(near, far)
  }

  return scale
}

function addLight(
  source: Light,
  light: Float32Array,
  tint: Float32Array,
  width: number,
  height: number,
): void {
  const left = Math.max(0, Math.floor(source.x - source.radius))
  const right = Math.min(width - 1, Math.ceil(source.x + source.radius))
  const top = Math.max(0, Math.floor(source.y - source.radius))
  const bottom = Math.min(height - 1, Math.ceil(source.y + source.radius))

  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      const distance = Math.hypot(x - source.x, (y - source.y) * 1.25)

      if (distance >= source.radius) {
        continue
      }

      const amount = source.strength * (1 - distance / source.radius)
      const i = y * width + x

      light[i] = (light[i] ?? 0) + amount

      for (let channel = 0; channel < 3; channel++) {
        tint[i * 3 + channel] = (tint[i * 3 + channel] ?? 0) + (source.tint[channel] ?? 0) * amount
      }
    }
  }
}

function shade(
  pixels: Uint8ClampedArray,
  light: Float32Array,
  tint: Float32Array,
  from: number,
  width: number,
): void {
  const grains = Array.from({ length: width }, (_, x) => {
    const worldX = from + x

    const isInSoftRoom = SOFT_ROOMS.some(({ left, right }) => {
      return worldX >= left * TILE && worldX < (right + 1) * TILE
    })

    if (isInSoftRoom) {
      return GRAIN.soft
    }

    return GRAIN.rough
  })

  for (let i = 0; i < light.length; i++) {
    const p = i * 4

    if (!pixels[p + 3]) {
      continue
    }

    const x = i % width
    const y = Math.floor(i / width)
    const { steps, dither } = grains[x] ?? GRAIN.rough
    const offset = ((BAYER[(y & 3) * 4 + (x & 3)] ?? 0) / 16 - 0.5) * dither

    const level = Math.max(
      0,
      Math.min(MAX_LIGHT, Math.round(((light[i] ?? 0) + offset) * steps) / steps),
    )

    for (let channel = 0; channel < 3; channel++) {
      pixels[p + channel] = (pixels[p + channel] ?? 0) * level + (tint[i * 3 + channel] ?? 0)
    }
  }
}
