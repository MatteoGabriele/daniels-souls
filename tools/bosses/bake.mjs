import { bakeModels } from '#engine/baker'
import { models } from './models.mjs'

const wanted = process.argv.slice(2)

await bakeModels({
  source: new URL('models.mjs', import.meta.url),
  output: new URL('../../app/assets/bosses/', import.meta.url),
  names: wanted.length ? wanted : Object.keys(models),
})
