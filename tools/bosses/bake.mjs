import { writeFileSync } from 'node:fs'
import { KING_CLIPS } from './kingPoses.mjs'
import { KING_MATERIALS, kingParts } from './king.mjs'
import { encodePng } from './png.mjs'
import { shadePixels } from './shade.mjs'
import { BOSS_SIZE } from './style.mjs'
import { SUN_CLIPS, SUN_MATERIALS } from './sun.mjs'
import { tracePixels } from './trace.mjs'

const OUTPUT = new URL('../../app/assets/bosses/', import.meta.url)
const COLUMNS = 8

const BOSSES = {
  king: { clips: KING_CLIPS, partsOf: kingParts, materials: KING_MATERIALS, view: { width: 156, height: 92, footX: 78, footY: 80, tilt: 0.3, scale: BOSS_SIZE.sub } },
  sun: { clips: SUN_CLIPS, partsOf: (parts) => parts, materials: SUN_MATERIALS, view: { width: 74, height: 74, footX: 37, footY: 72, tilt: 0, scale: BOSS_SIZE.main } },
}

function bakeBoss(name, { clips, partsOf, materials, view }) {
  const { width, height, footX, footY } = view
  const frames = Object.values(clips).flat()
  const sheetWidth = width * COLUMNS
  const colors = new Array(sheetWidth * height * Math.ceil(frames.length / COLUMNS)).fill(null)
  frames.forEach((frame, index) => {
    const left = (index % COLUMNS) * width
    const top = Math.floor(index / COLUMNS) * height
    shadePixels(tracePixels(partsOf(frame), materials, view), materials, view).forEach((color, pixel) => {
      colors[(top + Math.floor(pixel / width)) * sheetWidth + left + (pixel % width)] = color
    })
  })
  let first = 0
  const ranges = Object.fromEntries(Object.entries(clips).map(([clip, { length }]) => [clip, { first: (first += length) - length, count: length }]))
  writeFileSync(new URL(`${name}.png`, OUTPUT), encodePng(sheetWidth, colors))
  writeFileSync(new URL(`${name}.json`, OUTPUT), `${JSON.stringify({ width, height, footX, footY, columns: COLUMNS, clips: ranges }, null, 2)}\n`)
}

const wanted = process.argv.slice(2)
for (const [name, boss] of Object.entries(BOSSES)) if (!wanted.length || wanted.includes(name)) bakeBoss(name, boss)
