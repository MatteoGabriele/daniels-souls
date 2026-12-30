import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { createRecorder, readStored, restore, writeStored } from './index.ts'

describe('restore', () => {
  const defaults = { souls: 0, items: ['key'], stash: null as { x: number } | null }

  it('keeps the known fields and drops the others', () => {
    expect(restore({ souls: 4, old: true }, defaults)).toEqual({ ...defaults, souls: 4 })
  })

  it('uses the default when a field has the wrong shape', () => {
    expect(restore({ souls: 'many', items: {} }, defaults)).toEqual(defaults)
  })

  it('checks a nullable field against its example', () => {
    const examples = { stash: { x: 0 } }

    expect(restore({ stash: { x: 7 } }, defaults, examples).stash).toEqual({ x: 7 })
    expect(restore({ stash: { x: 'far' } }, defaults, examples).stash).toBeNull()
  })
})

describe('the local store', () => {
  const setItem = vi.fn()

  beforeEach(() => {
    const items = new Map<string, string>()

    setItem.mockReset().mockImplementation((key: string, text: string) => items.set(key, text))
    vi.stubGlobal('localStorage', { getItem: (key: string) => items.get(key) ?? null, setItem })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('reads what it writes', () => {
    writeStored('save', '{"souls":2}')
    expect(readStored('save')).toEqual({ souls: 2 })
  })

  it('returns null for a missing or a damaged value', () => {
    writeStored('damaged', '{')
    expect([readStored('missing'), readStored('damaged')]).toEqual([null, null])
  })

  it('does not throw when the browser blocks the storage', () => {
    vi.stubGlobal('localStorage', undefined)
    expect(() => writeStored('save', '1')).not.toThrow()
    expect(readStored('save')).toBeNull()
  })

  it('records only a changed value', () => {
    const recorder = createRecorder<{ souls: number }>('save')

    recorder.restart({ souls: 1 })

    const soulCounts = [1, 2, 2]

    for (const souls of soulCounts) {
      recorder.record({ souls })
    }

    expect(setItem).toHaveBeenCalledExactlyOnceWith('save', '{"souls":2}')
  })
})
