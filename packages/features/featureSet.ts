import type { View } from '../camera/index.ts'

type Update<World> = (world: World, seconds: number) => void
type Draw<World> = (ctx: CanvasRenderingContext2D, world: World, view: View) => void

export interface Feature<World, Phase extends string, Layer extends string> {
  name: string
  /** Runs when the level starts again. */
  reset?: (world: World) => void
  update?: Partial<Record<Phase, Update<World>>>
  draw?: Partial<Record<Layer, Draw<World>>>
}

export interface FeatureSet<World, Phase extends string, Layer extends string> {
  reset: (world: World) => void
  update: (phase: Phase, world: World, seconds: number) => void
  draw: (layer: Layer, ctx: CanvasRenderingContext2D, world: World, view: View) => void
}

/** Runs the features in the order of the list. */
export function createFeatures<World, Phase extends string, Layer extends string>(
  features: readonly Feature<World, Phase, Layer>[],
): FeatureSet<World, Phase, Layer> {
  const names = new Set<string>()

  for (const { name } of features) {
    if (names.has(name)) {
      throw new Error(`Two features have the name "${name}".`)
    }

    names.add(name)
  }

  function reset(world: World): void {
    for (const feature of features) {
      feature.reset?.(world)
    }
  }

  function update(phase: Phase, world: World, seconds: number): void {
    for (const feature of features) {
      feature.update?.[phase]?.(world, seconds)
    }
  }

  function draw(layer: Layer, ctx: CanvasRenderingContext2D, world: World, view: View): void {
    for (const feature of features) {
      feature.draw?.[layer]?.(ctx, world, view)
    }
  }

  return {
    reset,
    update,
    draw,
  }
}
