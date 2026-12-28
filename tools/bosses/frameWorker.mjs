import { parentPort } from 'node:worker_threads'
import { BOSSES } from './models.mjs'
import { shadePixels } from './shade.mjs'
import { tracePixels } from './trace.mjs'

parentPort.on('message', ({ name, index }) => {
  const { clips, partsOf, materials, view, layers = [] } = BOSSES[name]
  const frame = Object.values(clips).flat()[index]
  const traced = tracePixels(partsOf(frame), materials, view)
  const shaded = shadePixels(traced, materials, view)
  const cutOut = (layer) => shaded.map((color, pixel) => (traced[pixel]?.part.layer === layer ? color : null))
  parentPort.postMessage([shaded, ...layers.map(cutOut)])
})
