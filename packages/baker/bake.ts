import { writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { Worker } from 'node:worker_threads'
import type { Model } from './model.ts'
import { encodePng, type Rgb } from './png.ts'
import { composeSheet } from './sheet.ts'
import { clamp } from '../math/index.ts'

export interface BakeOptions {
  /** The module that has the models as its `models` export. Each worker loads it. */
  source: URL
  /** The folder for the sheets. */
  output: URL
  /** The names of the models to bake. */
  names: readonly string[]
}

/** The main sheet of a frame, and then its layers. */
type FrameImages = (Rgb | null)[][]

const COLUMNS = 8
const FREE_CORES = 2
const WORKER_FILE = import.meta.url.endsWith('.ts') ? 'frameWorker.ts' : 'frameWorker.js'

function renderFrames(source: URL, name: string, count: number): Promise<FrameImages[]> {
  const frames: FrameImages[] = []
  let next = 0

  const work = (): Promise<void> => {
    const shift = new Promise<void>((resolve, reject) => {
      const worker = new Worker(new URL(WORKER_FILE, import.meta.url), {
        workerData: { source: source.href, name },
      })

      let index = -1

      const takeNext = (): void => {
        index = next++

        if (index < count) {
          worker.postMessage(index)
        } else {
          worker.terminate().then(() => resolve(), reject)
        }
      }

      worker.on('error', reject)

      worker.on('message', (images: FrameImages) => {
        frames[index] = images
        takeNext()
      })

      takeNext()
    })

    return shift
  }

  const crew = clamp(availableParallelism() - FREE_CORES, 1, count)

  return Promise.all(Array.from({ length: crew }, work)).then(() => frames)
}

function clipRanges(clips: Model['clips']): Record<string, { first: number; count: number }> {
  let first = 0

  const ranges = Object.entries(clips).map(([clip, { length: count }]) => {
    const range = { first, count }

    first += count

    return [clip, range]
  })

  return Object.fromEntries(ranges)
}

async function bakeModel(
  name: string,
  { clips, view, layers = [] }: Model,
  { source, output }: BakeOptions,
): Promise<void> {
  const { width, height, footX, footY } = view
  const frames = await renderFrames(source, name, Object.values(clips).flat().length)
  const files = [name, ...layers.map((layer) => `${name}-${layer}`)]

  files.forEach((file, image) => {
    const sheet = composeSheet(
      frames.map((images) => images[image] ?? []),
      view,
      COLUMNS,
    )

    writeFileSync(new URL(`${file}.png`, output), encodePng(width * COLUMNS, sheet))
  })

  const data = { width, height, footX, footY, columns: COLUMNS, clips: clipRanges(clips) }

  writeFileSync(new URL(`${name}.json`, output), `${JSON.stringify(data, null, 2)}\n`)
}

/** Renders the models and writes a PNG sheet and a JSON file for each one. */
export async function bakeModels(options: BakeOptions): Promise<void> {
  const { models }: { models: Readonly<Record<string, Model>> } = await import(options.source.href)

  for (const name of options.names) {
    const model = models[name]

    if (!model) {
      throw new Error(
        `There is no model "${name}". The models are: ${Object.keys(models).join(', ')}.`,
      )
    }

    // One model uses all the workers.
    // oxlint-disable-next-line eslint/no-await-in-loop
    await bakeModel(name, model, options)
  }
}
