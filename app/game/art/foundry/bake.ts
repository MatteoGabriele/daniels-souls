import { seededRandom } from '#engine/math'
import { drawSprite, fillRect, mixColor, type Palette, type SpriteRows } from '#engine/pixel'
import { createCanvas } from '../backdrop'
import {
  layerX,
  slotsIn,
  spanOf,
  stageSpan,
  type Region,
  type Stage,
  type Terrace,
  type Window,
} from './layout'
import { bakePortal, type PortalArt } from './portal'
import { AGENT_LOOKS, AGENTS, WORKER_LOOKS, WORKERS } from './people'

type Ctx = CanvasRenderingContext2D
type AgentLook = keyof typeof AGENT_LOOKS

export interface TerraceArt {
  terrace: Terrace
  ground: HTMLCanvasElement
  groundTop: number
  span: Window
  stages: StageArt[]
  workers: HTMLCanvasElement[]
  agents: Record<AgentLook, HTMLCanvasElement[]>
  portal: PortalArt
}

export interface StageArt {
  kind: Stage['kind']
  span: Window
  slots: number[]
}

const PITCH: Record<Stage['kind'], number> = {
  melt: 74,
  smash: 44,
  tanks: 27,
  assembly: 30,
  march: 20,
}

const FOG = { warm: '#3a1614', cold: '#101c28' }
const FACE_DEPTH = 18

const ROCK = {
  top: '#8a5a48',
  face: '#3a2226',
  dark: '#24161a',
  coldTop: '#5a7480',
  coldFace: '#1e2a34',
}

export const fogOf = (terrace: Terrace, color: string, warm: boolean) => {
  const fogColor = warm ? FOG.warm : FOG.cold

  return mixColor(color, fogColor, terrace.fog)
}

const fogged = (terrace: Terrace, palette: Palette, warm: boolean): Palette => {
  const foggedColors = Object.entries(palette).map(([key, color]) => {
    const paint =
      key === 'g' ? mixColor(color, FOG.cold, terrace.fog * 0.4) : fogOf(terrace, color, warm)

    return [key, paint]
  })

  return Object.fromEntries(foggedColors)
}

function bakeSprite(rows: SpriteRows, palette: Palette): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(rows[0]?.length ?? 1, rows.length)

  drawSprite(ctx, rows, palette, 0, 0)

  return canvas
}

const isWarm = (kind: Stage['kind']) => kind === 'melt' || kind === 'smash'

export function bakeTerrace(region: Region, terrace: Terrace, index: number): TerraceArt {
  const span = spanOf(region, terrace.factor)
  const groundTop = terrace.floor - 2
  const [ground, ctx] = createCanvas(span.to - span.from, region.bottom - groundTop)

  ctx.translate(-span.from, -groundTop)

  const stages = region.stages.map((stage): StageArt => {
    const area = stageSpan(region, terrace, stage)

    return { kind: stage.kind, span: area, slots: slotsIn(area, PITCH[stage.kind] * terrace.scale) }
  })

  for (const stage of stages) {
    drawGround(ctx, region, terrace, stage, index)
  }

  const bakeAgent = (look: AgentLook) =>
    AGENTS[terrace.size].map((rows) => bakeSprite(rows, fogged(terrace, AGENT_LOOKS[look], false)))

  const portal = bakePortal(
    terrace,
    layerX(region, terrace, region.portal),
    span.to,
    AGENTS[terrace.size][0].length,
    {
      rock: fogOf(terrace, '#34424e', false),
      lit: fogOf(terrace, ROCK.coldTop, false),
      frame: fogOf(terrace, '#9aa8b8', false),
    },
  )

  const workers = WORKER_LOOKS.map((palette) =>
    bakeSprite(WORKERS[terrace.size], fogged(terrace, palette, true)),
  )

  return {
    terrace,
    ground,
    groundTop,
    span,
    stages,
    portal,
    workers,
    agents: { bare: bakeAgent('bare'), half: bakeAgent('half'), suited: bakeAgent('suited') },
  }
}

function drawGround(
  ctx: Ctx,
  region: Region,
  terrace: Terrace,
  stage: StageArt,
  index: number,
): void {
  const warm = isWarm(stage.kind)
  const { from, to } = stage.span
  const random = seededRandom(300 + index * 17 + Math.round(from))
  const topColor = warm ? ROCK.top : ROCK.coldTop
  const top = fogOf(terrace, topColor, warm)
  const faceColor = warm ? ROCK.face : ROCK.coldFace
  const face = fogOf(terrace, faceColor, warm)
  const dark = mixColor(face, '#000000', 0.45)

  fillRect(ctx, face, from, terrace.floor, to - from, region.bottom - terrace.floor)

  const depth = Math.min(FACE_DEPTH, region.bottom - terrace.floor)

  for (let y = 0; y < region.bottom - terrace.floor; y++) {
    fillRect(
      ctx,
      mixColor(face, dark, Math.min(1, y / depth)),
      from,
      terrace.floor + y,
      to - from,
      1,
    )
  }

  fillRect(ctx, top, from, terrace.floor, to - from, 1)

  for (let x = from; x < to; x += 5 + random() * 16) {
    const length = 3 + random() * 9
    const y = terrace.floor + 2 + random() * (depth - 6)

    fillRect(ctx, dark, x, y, 1, Math.round(length * 0.5))
    fillRect(ctx, mixColor(face, top, 0.35), x + 2, y, Math.round(length), 1)
  }
}
