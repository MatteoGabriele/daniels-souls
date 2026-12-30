import type { ShadeStyle } from './shade.ts'
import type { Part, Vector } from './shapes.ts'

export interface Material {
  /** The colors from dark to light, as `#rrggbb`. */
  ramp: readonly string[]
  /** The color of the edge where another part is in front. */
  line?: string
  gloss?: number
  shine?: number
  glow?: number
  /** Uses all the colors of the ramp and does not smooth them. */
  isExact?: boolean
  /** Changes the light at a point, to add texture. */
  grain?: (x: number, y: number, z: number) => number
  /** Returns the name of another material for a point, or undefined to keep this one. */
  swap?: (x: number, y: number, z: number) => string | undefined
}

export type Materials = Readonly<Record<string, Material>>

/** A near light with a position. Without it, the light comes from the top left like the sun. */
export interface Lamp {
  at: Vector
  reach: number
  ambient: number
  direct: number
  fill: number
  /** Makes the model darker from one x to another. */
  dusk?: { from: number; to: number; share: number }
}

export interface ModelView {
  width: number
  height: number
  footX: number
  footY: number
  /** The number of pixels in one unit of the model. */
  scale: number
  /** The angle of the camera above the floor, in radians. */
  tilt: number
  style: ShadeStyle
  lamp?: Lamp
}

export interface Model<Frame = unknown> {
  /** The frames of each animation. */
  clips: Readonly<Record<string, readonly Frame[]>>
  partsOf: (frame: Frame) => Part[]
  materials: Materials
  view: ModelView
  /** The layers that get their own sheet. */
  layers?: readonly string[]
}

export function materialOf(materials: Materials, name: string): Material {
  const material = materials[name]

  if (!material) {
    throw new Error(`The model has no material "${name}".`)
  }

  return material
}
