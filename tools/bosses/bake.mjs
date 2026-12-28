import { writeFileSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { Worker } from 'node:worker_threads'
import { BOSSES } from './models.mjs'
import { encodePng } from './png.mjs'

const OUTPUT = new URL('../../app/assets/bosses/', import.meta.url)
const COLUMNS = 8
const FREE_CORES = 2

function renderFrames(name, count) {
  const frames = []
  let next = 0
  const work = () => new Promise((resolve, reject) => {
    const worker = new Worker(new URL('frameWorker.mjs', import.meta.url))
    let index = -1
    const takeNext = () => {
      index = next++
      if (index < count) worker.postMessage({ name, index })
      else worker.terminate().then(resolve)
    }
    worker.on('error', reject)
    worker.on('message', (images) => {
      frames[index] = images
      takeNext()
    })
    takeNext()
  })
  const crew = Math.max(1, Math.min(count, availableParallelism() - FREE_CORES))
  return Promise.all(Array.from({ length: crew }, work)).then(() => frames)
}

function writeSheet(file, frames, { width, height }) {
  const sheetWidth = width * COLUMNS
  const colors = new Array(sheetWidth * height * Math.ceil(frames.length / COLUMNS)).fill(null)
  frames.forEach((pixels, index) => {
    const left = (index % COLUMNS) * width
    const top = Math.floor(index / COLUMNS) * height
    pixels.forEach((color, pixel) => {
      colors[(top + Math.floor(pixel / width)) * sheetWidth + left + (pixel % width)] = color
    })
  })
  writeFileSync(new URL(`${file}.png`, OUTPUT), encodePng(sheetWidth, colors))
}

async function bakeBoss(name, { clips, view, layers = [] }) {
  const { width, height, footX, footY } = view
  const frames = await renderFrames(name, Object.values(clips).flat().length)
  ;[name, ...layers.map((layer) => `${name}-${layer}`)].forEach((file, sheet) => writeSheet(file, frames.map((images) => images[sheet]), view))
  let first = 0
  const ranges = Object.fromEntries(Object.entries(clips).map(([clip, { length }]) => [clip, { first: (first += length) - length, count: length }]))
  writeFileSync(new URL(`${name}.json`, OUTPUT), `${JSON.stringify({ width, height, footX, footY, columns: COLUMNS, clips: ranges }, null, 2)}\n`)
}

const wanted = process.argv.slice(2)
for (const [name, boss] of Object.entries(BOSSES)) if (!wanted.length || wanted.includes(name)) await bakeBoss(name, boss)
