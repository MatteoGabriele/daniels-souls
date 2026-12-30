import { ROWS, TILE, VIEW_WIDTH } from '../../constants'
import { CAVE_END_COL, QUENCH, SHAFT_COL } from '../../level'
import { viewport } from '../../viewport'

export type StageKind = 'melt' | 'smash' | 'tanks' | 'assembly' | 'march'

export interface Stage {
  kind: StageKind
  from: number
  to: number
}

export type Size = 'near' | 'mid' | 'far' | 'tiny'

export interface Terrace {
  size: Size
  floor: number
  scale: number
  factor: number
  fog: number
}

export interface Region {
  left: number
  right: number
  top: number
  bottom: number
  molten: boolean
  portal: number
  terraces: Terrace[]
  stages: Stage[]
}

export interface Window {
  from: number
  to: number
}

const FLOOR = (ROWS - 2) * TILE
const CULL = 30

export const CAVE: Region = {
  left: (SHAFT_COL + 2) * TILE,
  right: CAVE_END_COL * TILE,
  top: 0,
  bottom: FLOOR,
  molten: true,
  portal: 4062,
  terraces: [
    { size: 'near', floor: 144, scale: 0.8, factor: 0.8, fog: 0.5 },
    { size: 'mid', floor: 120, scale: 0.62, factor: 0.62, fog: 0.56 },
    { size: 'far', floor: 101, scale: 0.45, factor: 0.46, fog: 0.64 },
    { size: 'tiny', floor: 87, scale: 0.3, factor: 0.32, fog: 0.74 },
  ],
  stages: [
    { kind: 'melt', from: 3220, to: 3590 },
    { kind: 'smash', from: 3590, to: 3740 },
    { kind: 'tanks', from: 3740, to: 3860 },
    { kind: 'assembly', from: 3860, to: 3950 },
    { kind: 'march', from: 3950, to: 4720 },
  ],
}

export const QUENCH_HALL: Region = {
  left: (QUENCH.left + 1) * TILE,
  right: QUENCH.right * TILE,
  top: 2 * TILE,
  bottom: FLOOR,
  molten: false,
  portal: QUENCH.left * TILE + 628,
  terraces: [
    { size: 'near', floor: 144, scale: 0.8, factor: 0.76, fog: 0.58 },
    { size: 'mid', floor: 118, scale: 0.62, factor: 0.55, fog: 0.66 },
    { size: 'far', floor: 97, scale: 0.45, factor: 0.38, fog: 0.72 },
  ],
  stages: [
    { kind: 'tanks', from: QUENCH.left * TILE - 400, to: (QUENCH.left + 27) * TILE },
    { kind: 'assembly', from: (QUENCH.left + 27) * TILE, to: (QUENCH.left + 33) * TILE },
    { kind: 'march', from: (QUENCH.left + 33) * TILE, to: QUENCH.right * TILE + 400 },
  ],
}

const centerOf = (region: Region) => (region.left + region.right) / 2

export const layerX = (region: Region, terrace: Terrace, x: number) =>
  Math.round(centerOf(region) + (x - centerOf(region)) * terrace.factor)

export const shiftOf = (region: Region, factor: number, viewX: number) =>
  Math.round((viewX + viewport.width / 2 - centerOf(region)) * (1 - factor))

export function spanOf(region: Region, factor: number): Window {
  const center = centerOf(region)
  const halfRegion = (region.right - region.left) / 2
  const halfView = VIEW_WIDTH / 2
  const reach = (halfRegion + halfView) * factor + halfView + CULL

  return { from: Math.floor(center - reach), to: Math.ceil(center + reach) }
}

export function windowOf(viewX: number, shift: number): Window {
  return { from: viewX - shift - CULL, to: viewX - shift + viewport.width + CULL }
}

export function stageSpan(region: Region, terrace: Terrace, stage: Stage): Window {
  const span = spanOf(region, terrace.factor)

  return {
    from: Math.max(span.from, layerX(region, terrace, stage.from)),
    to: Math.min(span.to, layerX(region, terrace, stage.to)),
  }
}

export function slotsIn(span: Window, pitch: number): number[] {
  const count = Math.max(0, Math.floor((span.to - span.from) / pitch))

  return Array.from({ length: count }, (_, i) => Math.round(span.from + pitch * (i + 0.5)))
}
