import { parentPort, workerData } from 'node:worker_threads'
import type { Model } from './model.ts'
import { shadePixels } from './shade.ts'
import { tracePixels } from './trace.ts'

const { source, name }: { source: string; name: string } = workerData
const { models }: { models: Readonly<Record<string, Model>> } = await import(source)
const model = models[name]

if (!model) {
  throw new Error(`There is no model "${name}".`)
}

const { clips, partsOf, materials, view, layers = [] } = model
const frames = Object.values(clips).flat()

parentPort?.on('message', (index: number) => {
  const traced = tracePixels(partsOf(frames[index]), materials, view)
  const shaded = shadePixels(traced, materials, view.width, view.style)

  const cutOut = (layer: string) =>
    shaded.map((color, pixel) => (traced[pixel]?.part.layer === layer ? color : null))

  parentPort?.postMessage([shaded, ...layers.map(cutOut)])
})
