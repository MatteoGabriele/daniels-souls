import { DATA_CENTER_WALL_COL, mainPlug } from '../../level'
import { ROWS, TILE } from '../../constants'
import { UNPLUG } from '../../unplug'
import { viewport } from '../../viewport'

export const HALL = {
  left: (DATA_CENTER_WALL_COL + 1) * TILE,
  right: mainPlug.x - 64,
  top: 28,
  bottom: (ROWS - 2) * TILE,
}

export const HORIZON = 100
export const DEPTH = { racks: 1.4, crew: 1.8, pods: 2, farRacks: 2.5, core: 3.4, wall: 5 }

const POWER_CUT_SPEED = 400
const EDGE = 40

export interface HallScene {
  eye: number
  clock: number
  unplug: number | null
  alarm: boolean
}

export const projectX = (eye: number, x: number, depth: number) =>
  Math.round(eye + (x - eye) / depth)

export const floorAt = (depth: number) => Math.round(HORIZON + (HALL.bottom - HORIZON) / depth)

export const isInView = (eye: number, screenX: number) =>
  Math.abs(screenX - eye) < viewport.width / 2 + EDGE

const cutTime = (x: number) => UNPLUG.cut + Math.max(0, HALL.right - x) / POWER_CUT_SPEED

export const isPowered = ({ unplug }: HallScene, x: number) =>
  unplug === null || unplug < cutTime(x)

export const machineClock = ({ clock, unplug }: HallScene) =>
  clock - Math.max(0, (unplug ?? 0) - cutTime(HALL.left))
