import { describe, expect, it } from 'vite-plus/test'
import { createFeatures, defineState, type Feature } from './index.ts'

interface World {
  start: number
  log: string[]
}

type TestFeature = Feature<World, 'early' | 'late', 'back'>

const createWorld = (start = 0): World => ({ start, log: [] })

const logger = (name: string, phase: 'early' | 'late'): TestFeature => ({
  name,
  update: { [phase]: (world: World, seconds: number) => world.log.push(`${name} ${seconds}`) },
})

describe('defineState', () => {
  const counter = defineState((world: World) => ({ count: world.start }))

  it('keeps one state for each world', () => {
    const first = createWorld(1)
    const second = createWorld(5)

    counter.of(first).count++
    expect(counter.of(first).count).toBe(2)
    expect(counter.of(second).count).toBe(5)
  })

  it('creates a new state on reset', () => {
    const world = createWorld(3)

    counter.set(world, { count: 40 })
    counter.reset(world)
    expect(counter.of(world).count).toBe(3)
  })

  it('keeps a state that is null', () => {
    let created = 0
    const slot = defineState(() => (created++, null))
    const world = createWorld()

    slot.of(world)
    slot.of(world)
    expect(created).toBe(1)
  })
})

describe('createFeatures', () => {
  it('runs only the features of the phase, in the order of the list', () => {
    const world = createWorld()

    createFeatures([logger('a', 'late'), logger('b', 'early'), logger('c', 'late')]).update(
      'late',
      world,
      2,
    )

    expect(world.log).toEqual(['a 2', 'c 2'])
  })

  it('resets each feature', () => {
    const world = createWorld()
    const feature: TestFeature = { name: 'a', reset: ({ log }) => log.push('reset') }

    createFeatures([feature, logger('b', 'early')]).reset(world)
    expect(world.log).toEqual(['reset'])
  })

  it('rejects two features with the same name', () => {
    const features = [logger('a', 'late'), logger('a', 'early')]

    expect(() => createFeatures(features)).toThrow('"a"')
  })
})
