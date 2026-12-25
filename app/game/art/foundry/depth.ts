import { VIEW_WIDTH } from '../../constants'
import { bakeCavern, drawCavern, type Cavern } from './cavern'
import { bakeTerrace, type TerraceArt } from './bake'
import { CAVE, QUENCH_HALL, shiftOf, windowOf, type Region } from './layout'
import { DRAW_STAGE } from './stages'

type Ctx = CanvasRenderingContext2D

export interface FoundryDepth {
  region: Region
  cavern: Cavern
  terraces: TerraceArt[]
}

const bakeDepth = (region: Region): FoundryDepth => ({ region, cavern: bakeCavern(region), terraces: region.terraces.map((terrace, i) => bakeTerrace(region, terrace, i)) })

export const bakeFoundry = (): FoundryDepth[] => [CAVE, QUENCH_HALL].map(bakeDepth)

export function drawFoundry(ctx: Ctx, depths: FoundryDepth[], viewX: number, clock: number): void {
  for (const depth of depths) {
    const { left, right } = depth.region
    if (viewX + VIEW_WIDTH > left && viewX < right) drawDepth(ctx, depth, viewX, clock)
  }
}

function drawDepth(ctx: Ctx, { region, cavern, terraces }: FoundryDepth, viewX: number, clock: number): void {
  ctx.save()
  ctx.beginPath()
  const hallEnd = region.tunnel?.from ?? region.right
  ctx.rect(region.left, region.top, hallEnd - region.left, region.bottom - region.top)
  if (region.tunnel) ctx.rect(hallEnd, region.tunnel.top, region.right - hallEnd, region.bottom - region.tunnel.top)
  ctx.clip()
  drawCavern(ctx, region, cavern, viewX, clock)
  for (const art of [...terraces].reverse()) {
    const shift = shiftOf(region, art.terrace.factor, viewX)
    const view = windowOf(viewX, shift)
    ctx.translate(shift, 0)
    ctx.drawImage(art.ground, art.span.from, art.groundTop)
    for (const stage of art.stages) {
      if (stage.span.to > view.from && stage.span.from < view.to) DRAW_STAGE[stage.kind](ctx, art, stage, clock, view)
    }
    ctx.translate(-shift, 0)
  }
  ctx.restore()
}
