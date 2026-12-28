import { writeFileSync } from 'node:fs'
import { encodePng } from '../bosses/png.mjs'
import { LOOP, simulateCape, wearCape } from './cloth.mjs'
import { drapeCape } from './drape.mjs'
import { POSES } from './poses.mjs'
import { drawFigure, sampleBody } from './render.mjs'
import { STEP_LENGTH } from './rig.mjs'
import { FRAME, SCALE } from './style.mjs'

const OUTPUT = new URL('../../app/assets/stranger/', import.meta.url)
const COLUMNS = LOOP.frames

const toRgb = (hex) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16))

function writeSheet(frames) {
  const { width, height } = FRAME
  const sheetWidth = width * COLUMNS
  const colors = new Array(sheetWidth * height * Math.ceil(frames.length / COLUMNS)).fill(null)
  frames.forEach((frame, index) => frame.forEach((line, row) => line.forEach((color, column) => {
    const top = Math.floor(index / COLUMNS) * height + row
    if (color) colors[top * sheetWidth + (index % COLUMNS) * width + column] = toRgb(color)
  })))
  writeFileSync(new URL('stranger.png', OUTPUT), encodePng(sheetWidth, colors))
}

const capes = simulateCape()
writeSheet(POSES.flatMap(({ pose }) => {
  const body = sampleBody(pose)
  return capes.map((cape) => drawFigure(pose, body, drapeCape(wearCape(cape, pose))))
}))

const clips = Object.fromEntries(POSES.map(({ name }, index) => [name, { first: index * LOOP.frames, count: LOOP.frames }]))
const data = { ...FRAME, columns: COLUMNS, rate: LOOP.frames / LOOP.seconds, stepLength: STEP_LENGTH * SCALE, clips }
writeFileSync(new URL('stranger.json', OUTPUT), `${JSON.stringify(data, null, 2)}\n`)
